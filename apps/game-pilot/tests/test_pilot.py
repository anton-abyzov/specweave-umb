import json
import os
import shutil
import sys
import tempfile
import threading
import time
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from game_pilot import plan as planlib  # noqa: E402
from game_pilot.actuator import Actuator, command  # noqa: E402
from game_pilot.codex_session import CodexSession, TurnError  # noqa: E402
from game_pilot.frames import FrameError, WindowSource  # noqa: E402
from game_pilot.pilot import Pilot, is_limit  # noqa: E402

ALLOWED = planlib.allowed_controls()


def reply(*actions, scene="street"):
    return json.dumps({"scene": scene, "actions": list(actions)})


def act(control, hold=300, x=0, y=0):
    return {"control": control, "x": x, "y": y, "hold_ms": hold}


class PlanTests(unittest.TestCase):
    def test_parses_stick_and_button(self):
        scene, actions, dropped = planlib.parse(reply(act("left_stick", 900, 0.2, 1), act("cross", 120)), ALLOWED)
        self.assertEqual(scene, "street")
        self.assertEqual(actions, [{"control": "left_stick", "x": 0.2, "y": 1.0, "hold_ms": 900},
                                   {"control": "cross", "hold_ms": 120}])
        self.assertEqual(dropped, [])

    def test_guarded_controls_are_dropped_unless_named(self):
        for c in planlib.GUARDED:
            _, actions, dropped = planlib.parse(reply(act(c)), ALLOWED)
            self.assertEqual(actions, [], c)
            self.assertTrue(dropped, c)
        _, actions, _ = planlib.parse(reply(act("options")), planlib.allowed_controls(["options"]))
        self.assertEqual(actions, [{"control": "options", "hold_ms": 300}])

    def test_unknown_guarded_name_is_refused(self):
        with self.assertRaises(ValueError):
            planlib.allowed_controls(["share"])

    def test_hold_and_axes_are_clamped(self):
        _, actions, _ = planlib.parse(reply(act("r2", 60000), act("left_stick", 1, 7, -9)), ALLOWED)
        self.assertEqual(actions[0]["hold_ms"], planlib.MAX_HOLD_MS)
        self.assertEqual(actions[1], {"control": "left_stick", "x": 1.0, "y": -1.0, "hold_ms": planlib.MIN_HOLD_MS})

    def test_bad_replies_give_no_actions(self):
        for bad in ("", "walk forward", "[1]", '{"actions": "cross"}', '{"actions": [5, {"control": "cross", "hold_ms": "x"}]}',
                    '{"actions": [{"control": "left_stick", "x": NaN, "y": 0, "hold_ms": 100}]}'):
            _, actions, _ = planlib.parse(bad, ALLOWED)
            self.assertEqual(actions, [], bad)

    def test_infinite_and_boolean_numbers_are_dropped(self):
        for bad in ('{"control": "left_stick", "x": Infinity, "y": 0, "hold_ms": 100}',
                    '{"control": "left_stick", "x": 0, "y": -1e309, "hold_ms": 100}',
                    '{"control": "left_stick", "x": true, "y": false, "hold_ms": 100}',
                    '{"control": "cross", "x": 0, "y": 0, "hold_ms": true}',
                    '{"control": "cross", "x": 0, "y": 0, "hold_ms": 1e400}',
                    '{"control": ["cross"], "x": 0, "y": 0, "hold_ms": 100}'):
            _, actions, dropped = planlib.parse('{"scene": "s", "actions": [%s]}' % bad, ALLOWED)
            self.assertEqual(actions, [], bad)
            self.assertTrue(dropped, bad)

    def test_duplicate_key_cannot_smuggle_a_guarded_control(self):
        _, actions, _ = planlib.parse('{"actions": [{"control": "cross", "control": "ps", "x": 0, "y": 0, "hold_ms": 100}]}', ALLOWED)
        self.assertEqual(actions, [])

    def test_wait_and_extra_actions(self):
        many = [act("cross")] * 5
        _, actions, dropped = planlib.parse(reply(act("wait"), *many), ALLOWED)
        self.assertEqual(len(actions), planlib.MAX_ACTIONS - 1)
        self.assertIn("3 extra actions", dropped)

    def test_schema_offers_only_allowed_controls(self):
        enum = planlib.schema(ALLOWED)["properties"]["actions"]["items"]["properties"]["control"]["enum"]
        self.assertNotIn("ps", enum)
        self.assertIn("wait", enum)


class ActuatorTests(unittest.TestCase):
    def test_commands(self):
        self.assertEqual(command("ctl", {"control": "left_stick", "x": 0.5, "y": 1.0, "hold_ms": 800}),
                         ["ctl", "stick", "left", "0.5", "1.0", "--hold", "800"])
        self.assertEqual(command("ctl", {"control": "r2", "hold_ms": 120}), ["ctl", "press", "r2", "--hold", "120"])

    def test_dry_run_prints_and_sends_nothing(self):
        calls, lines = [], []
        a = Actuator("ctl", dry_run=True, run=calls.append, log=lines.append)
        a.send([{"control": "cross", "hold_ms": 120}])
        a.stop_and_release()
        self.assertEqual(calls, [])
        self.assertEqual(lines, ["dry-run: ctl press cross --hold 120", "dry-run: ctl release"])

    def test_release_runs_and_errors_are_kept(self):
        def boom(argv):
            raise RuntimeError("refused: local control is off")
        a = Actuator("ctl", run=boom)
        a.stop_and_release()
        self.assertEqual(a.errors, ["release: refused: local control is off"])

    def test_action_scheduled_before_stop_never_runs_after_release(self):
        order, gate = [], threading.Event()

        def run(argv):
            if argv[1] == "press":
                gate.wait(2)   # the press is slow to start
            order.append(argv[1])
        a = Actuator("ctl", run=run)
        real_exec = a._exec

        def slow_exec(argv, gen=None):
            if gen is not None:
                gate.wait(2)   # hold the press back until stop has been requested
            real_exec(argv, gen)
        a._exec = slow_exec
        a.send([{"control": "r2", "hold_ms": 1500}])
        stopper = threading.Thread(target=a.stop_and_release)
        stopper.start()
        time.sleep(0.05)
        gate.set()
        stopper.join(5)
        self.assertEqual(order, ["release"])

    def test_nothing_is_sent_after_stop(self):
        calls = []
        a = Actuator("ctl", run=calls.append)
        a.stop_and_release()
        a.send([{"control": "cross", "hold_ms": 120}])
        time.sleep(0.05)
        self.assertEqual(calls, [["ctl", "release"]])

    def test_stop_ends_a_real_command_in_flight(self):
        for stubborn in (False, True):
            a = Actuator("ctl")
            argv = ["/bin/sh", "-c", "trap '' TERM; sleep 8"] if stubborn else ["/bin/sleep", "8"]
            t0 = time.perf_counter()
            with a._lock:
                t = threading.Thread(target=a._one, args=(argv, a._gen), daemon=True)
                t.start()
                a._threads.add(t)
            time.sleep(0.3)
            procs = list(a._procs)
            a._release = lambda: None
            a.stop_and_release()
            self.assertEqual(len(procs), 1)
            self.assertIsNotNone(procs[0].poll(), "stubborn" if stubborn else "plain")
            self.assertLess(time.perf_counter() - t0, 8)

    def test_wait_release_cancels_a_press_that_has_not_started(self):
        order, gate = [], threading.Event()
        a = Actuator("ctl", run=lambda argv: order.append(argv[1]))
        real_exec = a._exec

        def slow_exec(argv, gen=None):
            if gen is not None and argv[2] == "r2":
                gate.wait(2)
            real_exec(argv, gen)
        a._exec = slow_exec
        a.send([{"control": "r2", "hold_ms": 1500}])
        releaser = threading.Thread(target=a.release)
        releaser.start()
        time.sleep(0.05)
        gate.set()
        releaser.join(5)
        a.send([{"control": "cross", "hold_ms": 100}])   # a later plan still goes out
        time.sleep(0.1)
        self.assertEqual(order, ["release", "press"])
        self.assertEqual(a.sent[-1][2], "cross")

    def test_release_still_runs_when_draining_fails(self):
        calls = []
        a = Actuator("ctl", run=calls.append)
        a._drain = lambda: (_ for _ in ()).throw(RuntimeError("cannot join"))
        with self.assertRaises(RuntimeError):
            a.stop_and_release()
        self.assertEqual(calls, [["ctl", "release"]])


class ReplaceTests(unittest.TestCase):
    """A new plan ends the holds of the plan before it, using a stand-in for nocouchctl that just holds."""

    def setUp(self):
        self.dir = tempfile.mkdtemp(prefix="game-pilot-test-")
        self.addCleanup(shutil.rmtree, self.dir, True)
        self.ctl = os.path.join(self.dir, "ctl")
        with open(self.ctl, "w") as f:
            f.write("#!/bin/sh\n[ \"$1\" = release ] && exit 0\nexec sleep 5\n")
        os.chmod(self.ctl, 0o755)

    def _wait(self, cond, seconds=3.0):
        end = time.time() + seconds
        while time.time() < end and not cond():
            time.sleep(0.02)
        return cond()

    def test_new_plan_ends_the_old_hold(self):
        a = Actuator(self.ctl)
        try:
            a.send([{"control": "left_stick", "x": 0.0, "y": 1.0, "hold_ms": 1500}])
            self.assertTrue(self._wait(lambda: len(a.events) == 1))
            a.send([{"control": "left_stick", "x": 1.0, "y": 0.0, "hold_ms": 1500}])
            self.assertTrue(self._wait(lambda: len(a.events) == 2))
            self.assertEqual(a.events[0].get("ended_by"), "newer plan")
            self.assertNotIn("t_end", a.events[1])
            self.assertEqual(a.errors, [])
        finally:
            a.stop_and_release()
        self.assertEqual(a.events[1].get("ended_by"), "stop")

    def test_late_command_of_a_replaced_plan_never_starts(self):
        a = Actuator(self.ctl)
        try:
            a.send([{"control": "cross", "hold_ms": 1500}])
            self.assertTrue(self._wait(lambda: len(a.events) == 1))
            old = a._gen
            a.send([{"control": "square", "hold_ms": 1500}])         # replaces the plan numbered `old`
            self.assertTrue(self._wait(lambda: len(a.events) == 2))
            a._exec(command(self.ctl, {"control": "circle", "hold_ms": 1500}), old)   # a straggler
            self.assertEqual([e["command"][1] for e in a.events], ["cross", "square"])
            self.assertEqual(a.events[0].get("ended_by"), "newer plan")
            self.assertEqual(a.errors, [])
        finally:
            a.stop_and_release()

    def test_overlap_keeps_the_old_hold(self):
        a = Actuator(self.ctl, replace=False)
        try:
            a.send([{"control": "cross", "hold_ms": 1500}])
            self.assertTrue(self._wait(lambda: len(a.events) == 1))
            a.send([{"control": "circle", "hold_ms": 1500}])
            self.assertTrue(self._wait(lambda: len(a.events) == 2))
            self.assertNotIn("t_end", a.events[0])
        finally:
            a.stop_and_release()
        self.assertEqual(a.errors, [])

    def test_client_that_ignores_the_polite_stop_is_killed_and_its_event_is_complete(self):
        with open(self.ctl, "w") as f:
            f.write("#!/bin/sh\n[ \"$1\" = release ] && exit 0\ntrap '' TERM\nexec sleep 30\n")
        a = Actuator(self.ctl, log=lambda *_: None)
        a.send([{"control": "cross", "hold_ms": 1500}])
        self.assertTrue(self._wait(lambda: len(a.events) == 1))
        time.sleep(0.2)   # let the shell reach its trap line
        a.stop_and_release()
        rows = a.event_rows()
        self.assertIn("t_end", rows[0])
        self.assertEqual(rows[0].get("ended_by"), "stop")
        self.assertEqual(rows[-1]["command"], ["release"])
        json.dumps(rows)
        a.send([{"control": "square", "hold_ms": 100}])   # nothing after a stop
        self.assertEqual(len(a.event_rows()), len(rows))


class FakeSource:
    def __init__(self, fail=False):
        self.fail, self.n = fail, 0

    def grab(self):
        if self.fail:
            raise FrameError("no window matches")
        self.n += 1
        path = os.path.join(os.path.dirname(__file__), "frame-%d.tmp" % self.n)
        open(path, "w").close()
        return path, 0.03


class FakeSession:
    closed = False

    def __init__(self, clock, replies, seconds=2.5):
        self.clock, self.replies, self.seconds = clock, list(replies), seconds

    def start_thread(self, model, instructions):
        self.model = model
        return "t1"

    def drop_thread(self, tid):
        pass

    def turn(self, tid, text, image, schema, effort, tier):
        r = self.replies.pop(0)
        if isinstance(r, Exception):
            raise r
        self.clock.now += self.seconds
        return r, self.seconds - 0.2, self.seconds


class Clock:
    now = 100.0

    def __call__(self):
        return self.now


def make(replies, seconds=2.5, models=("a", "b"), source=None):
    clock = Clock()
    calls = []

    def run(argv):
        calls.append(argv)
    actuator = Actuator("ctl", run=run)
    actuator.send = lambda actions: calls.extend(command("ctl", x) for x in actions)   # synchronous for asserts
    p = Pilot(source or FakeSource(), FakeSession(clock, replies, seconds), actuator, models, "walk", ALLOWED,
              clock=clock)
    return p, calls, clock


class PilotTests(unittest.TestCase):
    def test_fresh_plan_is_sent(self):
        p, calls, _ = make([reply(act("left_stick", 1000, 0, 1))])
        row = p.step()
        self.assertEqual(row["outcome"], "sent")
        self.assertEqual(calls, [["ctl", "stick", "left", "0.0", "1.0", "--hold", "1000"]])

    def test_stale_plan_is_dropped(self):
        p, calls, _ = make([reply(act("cross"))], seconds=4.5)
        self.assertEqual(p.step()["outcome"], "dropped: stale")
        self.assertEqual(calls, [])

    def test_plan_from_an_older_frame_is_dropped(self):
        p, calls, clock = make([])
        p.decide({"t_frame": clock.now, "actions": [{"control": "cross", "hold_ms": 100}]})
        older = p.decide({"t_frame": clock.now - 1, "actions": [{"control": "circle", "hold_ms": 100}]})
        self.assertEqual(older["outcome"], "dropped: older than the plan in use")
        self.assertEqual(len(calls), 1)

    def test_nothing_is_sent_after_stop(self):
        p, calls, clock = make([])
        p.halt("Ctrl-C")
        row = p.decide({"t_frame": clock.now, "actions": [{"control": "cross", "hold_ms": 100}]})
        self.assertEqual(row["outcome"], "dropped: stopped")
        self.assertEqual(calls, [])

    def test_limit_moves_to_next_model_then_stops(self):
        p, _, _ = make([TurnError("usage limit reached"), TurnError("429 Too Many Requests")])
        p.step()
        self.assertEqual(p.model(), "b")
        p.step()
        self.assertEqual(p.stop_reason, "every model refused on a usage limit")

    def test_limits_from_turns_already_in_flight_do_not_skip_models(self):
        p, _, _ = make([], models=("a", "b", "c"))
        p.session.turn = lambda *a, **k: (_ for _ in ()).throw(TurnError("usage limit reached"))
        rows = [{"model": "a"}, {"model": "a"}, {"model": "a"}]   # 3 turns started on the same model
        real_model = p.model
        for r in rows:
            p.model = lambda r=r: r["model"]
            p.step()
        p.model = real_model
        self.assertEqual(p.model(), "b")
        self.assertIsNone(p.stop_reason)

    def test_wait_releases_what_the_last_plan_held(self):
        p, calls, clock = make([reply(act("r2", 1500)), reply(act("wait")), reply(act("wait"))], seconds=1.0)
        p.step()
        p.step()
        p.step()
        self.assertEqual(calls, [["ctl", "press", "r2", "--hold", "1500"], ["ctl", "release"]])

    def test_five_invalid_plans_in_a_row_stop_the_run(self):
        p, calls, _ = make(['{"actions": "cross"}'] * 6, seconds=0.0)
        p.clock = time.perf_counter
        p.workers = 1
        s = p.run(30)
        self.assertTrue(s["stop_reason"].startswith("5 failures in a row"), s["stop_reason"])
        self.assertEqual(calls, [["ctl", "release"]])

    def test_invalid_plan_is_not_a_wait(self):
        p, calls, clock = make([reply(act("r2", 1500)), reply(act("ps")), "not json"], seconds=1.0)
        p.step()
        applied = p.newest_applied
        self.assertEqual(p.step()["outcome"], "dropped: invalid plan")
        self.assertEqual(p.step()["outcome"], "dropped: invalid plan")
        self.assertEqual(p.newest_applied, applied)
        self.assertEqual(len(calls), 1)

    def test_other_model_errors_keep_the_model(self):
        p, _, _ = make([TurnError("turn: no result in 20s")])
        self.assertTrue(p.step()["outcome"].startswith("model failed"))
        self.assertEqual(p.model(), "a")
        self.assertFalse(is_limit("connection reset"))

    def test_capture_failure_is_reported(self):
        p, calls, _ = make([], source=FakeSource(fail=True))
        self.assertEqual(p.step()["outcome"], "capture failed: no window matches")
        self.assertEqual(calls, [])

    def test_run_always_releases(self):
        for reason in ("time limit", "stop file"):
            p, calls, _ = make([])
            p.clock = time.perf_counter
            p._worker = lambda delay: time.sleep(5)
            stop = os.path.join(os.path.dirname(__file__), "stop.tmp")
            if reason == "stop file":
                open(stop, "w").close()
            try:
                s = p.run(0.2 if reason == "time limit" else 30, stop_file=stop)
            finally:
                if os.path.exists(stop):
                    os.remove(stop)
            self.assertEqual(s["stop_reason"], reason)
            self.assertEqual(calls, [["ctl", "release"]])
            self.assertTrue(p.actuator.stopped)

    def test_run_releases_when_interrupted(self):
        p, calls, _ = make([])
        real_wait = p.stop.wait

        def boom(_):
            p.stop.wait = real_wait
            raise KeyboardInterrupt
        p.stop.wait = boom
        p._worker = lambda delay: time.sleep(5)
        with self.assertRaises(KeyboardInterrupt):
            p.run(30)
        self.assertEqual(calls, [["ctl", "release"]])

    def test_dead_workers_stop_the_run_and_release(self):
        class Broken(FakeSource):
            def grab(self):
                raise BrokenPipeError("helper gone")
        p, calls, _ = make([], source=Broken())
        p.clock = time.perf_counter
        s = p.run(30)
        self.assertTrue(s["stop_reason"].startswith("worker failed"), s["stop_reason"])
        self.assertEqual(calls, [["ctl", "release"]])

    def test_plan_arriving_after_the_run_ended_is_not_sent(self):
        p, calls, clock = make([])
        p.clock = time.perf_counter
        p._worker = lambda delay: None
        p.run(0.1)
        row = p.decide({"t_frame": time.perf_counter(), "actions": [{"control": "cross", "hold_ms": 100}]})
        self.assertEqual(row["outcome"], "dropped: stopped")
        p.record(row)   # the log is closed by now; this must not raise

    def test_log_that_fails_on_close_still_returns_the_summary(self):
        p, calls, clock = make([], seconds=2.5)

        class BadLog:
            def write(self, text):
                pass

            def flush(self):
                raise OSError(28, "No space left on device")

            def close(self):
                raise OSError(28, "No space left on device")
        p._log = BadLog()
        p._worker = lambda delay: None
        s = p.run(0.1)
        self.assertIn("stop_reason", s)   # the summary comes back instead of an OSError
        self.assertIsNone(p._log)
        self.assertIn(["ctl", "release"], calls)

        self.assertEqual(calls, [["ctl", "release"]])

    def tearDown(self):
        d = os.path.dirname(__file__)
        for f in os.listdir(d):
            if f.endswith(".tmp"):
                os.remove(os.path.join(d, f))


FAKE_SERVER = r"""
import json, sys, time
mode = sys.argv[1]
for line in sys.stdin:
    m = json.loads(line)
    if "id" not in m:
        continue
    if m["method"] == "initialize":
        print("null", flush=True)                      # a non-object line must be skipped
        print(json.dumps({"id": m["id"], "result": {}}), flush=True)
    elif m["method"] == "thread/start":
        print(json.dumps({"id": m["id"], "result": {"thread": {"id": "T"}}}), flush=True)
    elif m["method"] == "turn/start":
        print(json.dumps({"id": m["id"], "result": {}}), flush=True)
        if mode == "ok":
            print(json.dumps({"method": "item/agentMessage/delta", "params": {"threadId": "T", "delta": "hi"}}), flush=True)
            print(json.dumps({"method": "turn/completed", "params": {"threadId": "T", "turn": {"status": "completed"}}}), flush=True)
        elif mode == "failed":
            print(json.dumps({"method": "turn/completed", "params": {"threadId": "T", "turn": {"status": "failed", "error": {"message": "usage limit reached"}}}}), flush=True)
        elif mode == "chatty":
            while True:
                print(json.dumps({"method": "item/started", "params": {"threadId": "T"}}), flush=True)
                time.sleep(0.002)
        elif mode == "exit":
            sys.exit(0)
"""


class CodexSessionTests(unittest.TestCase):
    def session(self, mode):
        s = CodexSession(argv=[sys.executable, "-c", FAKE_SERVER, mode])
        self.addCleanup(s.close)
        return s

    def test_turn_returns_reply(self):
        s = self.session("ok")
        tid = s.start_thread("m", "i")
        reply_text, first, total = s.turn(tid, "t", "/x.jpg", {})
        self.assertEqual(reply_text, "hi")
        self.assertLessEqual(first, total)

    def test_failed_turn_carries_the_limit_text(self):
        s = self.session("failed")
        with self.assertRaises(TurnError) as c:
            s.turn(s.start_thread("m", "i"), "t", "/x.jpg", {})
        self.assertTrue(is_limit(str(c.exception)), str(c.exception))

    def test_timeout_holds_under_a_stream_of_events(self):
        s = self.session("chatty")
        t0 = time.perf_counter()
        with self.assertRaises(TurnError):
            s.turn(s.start_thread("m", "i"), "t", "/x.jpg", {}, timeout=0.3)
        self.assertLess(time.perf_counter() - t0, 1.5)

    def test_server_exit_wakes_the_turn_and_later_calls_fail_fast(self):
        s = self.session("exit")
        t0 = time.perf_counter()
        with self.assertRaises(TurnError):
            s.turn(s.start_thread("m", "i"), "t", "/x.jpg", {}, timeout=10)
        with self.assertRaises(TurnError):
            s.call("thread/start", {}, timeout=10)
        self.assertLess(time.perf_counter() - t0, 3)
        self.assertEqual(s._replies, {})

    def test_close_ends_the_process_and_removes_its_folder(self):
        s = self.session("ok")
        s.close()
        self.assertIsNotNone(s.p.poll())
        self.assertFalse(os.path.exists(s.cwd))

    def test_api_keys_are_not_passed_on(self):
        os.environ["OPENAI_API_KEY"] = "test-value"
        try:
            s = CodexSession(argv=[sys.executable, "-c",
                                   "import os,sys,json\nfor l in sys.stdin:\n m=json.loads(l)\n"
                                   " if 'id' in m: print(json.dumps({'id':m['id'],'result':{'thread':{'id':str('OPENAI_API_KEY' in os.environ)}}}),flush=True)"])
            self.addCleanup(s.close)
            self.assertEqual(s.start_thread("m", "i"), "False")
        finally:
            del os.environ["OPENAI_API_KEY"]


FAKE_HELPER = r"""
import sys, time
mode = sys.argv[1]
for line in sys.stdin:
    if mode == "ok":
        open(line.strip(), "w").close()
        print("ok 12 512x288 NoCouch | PS5", flush=True)
    elif mode == "err":
        print("err no window matches", flush=True)
    elif mode == "hang":
        time.sleep(30)
    elif mode == "exit":
        sys.exit(2)
"""


class WindowSourceTests(unittest.TestCase):
    def source(self, mode, timeout=5.0):
        d = tempfile.mkdtemp(prefix="gp-test-")
        helper = os.path.join(d, "helper")
        with open(helper, "w") as f:
            f.write("#!/bin/sh\nexec '%s' -c '%s' %s\n" % (sys.executable, FAKE_HELPER.replace("'", "'\\''"), mode))
        os.chmod(helper, 0o700)
        src = WindowSource("NoCouch", 512, d, helper, timeout=timeout)
        self.addCleanup(src.close)
        return src

    def test_grab_reports_the_matched_window(self):
        src = self.source("ok")
        path, _ = src.grab()
        self.assertTrue(os.path.exists(path))
        self.assertEqual(src.matched, "NoCouch | PS5")

    def test_helper_error_exit_and_hang_become_frame_errors(self):
        with self.assertRaises(FrameError) as c:
            self.source("err").grab()
        self.assertEqual(str(c.exception), "no window matches")
        src = self.source("exit")
        with self.assertRaises(FrameError):
            src.grab()
        with self.assertRaises(FrameError):
            src.grab()   # the pipe is closed now: still a FrameError, never BrokenPipeError
        t0 = time.perf_counter()
        with self.assertRaises(FrameError):
            self.source("hang", timeout=0.3).grab()
        self.assertLess(time.perf_counter() - t0, 5)

    def test_switching_to_another_app_mid_run_is_refused(self):
        d = tempfile.mkdtemp(prefix="gp-test-")
        helper = os.path.join(d, "helper")
        with open(helper, "w") as f:
            f.write("#!/bin/sh\nread p; echo 'ok 9 512x288 NoCouch | PS5'\n"
                    "read p; echo 'ok 9 512x288 NoCouch | Settings'\n"
                    "read p; echo 'ok 9 512x288 Google Chrome | NoCouch'\nread p\n")
        os.chmod(helper, 0o700)
        src = WindowSource("NoCouch", 512, d, helper)
        self.addCleanup(src.close)
        src.grab()
        src.grab()   # another window of the same app is fine
        with self.assertRaises(FrameError) as c:
            src.grab()
        self.assertEqual(str(c.exception), "window changed from NoCouch to Google Chrome")

    def test_empty_window_name_is_refused(self):
        with self.assertRaises(FrameError):
            WindowSource("  ", 512, "/tmp", "/usr/bin/true")


if __name__ == "__main__":
    unittest.main()
