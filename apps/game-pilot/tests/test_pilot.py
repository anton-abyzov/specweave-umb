import json
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from game_pilot import plan as planlib  # noqa: E402
from game_pilot.actuator import Actuator, command  # noqa: E402
from game_pilot.codex_session import TurnError  # noqa: E402
from game_pilot.frames import FrameError  # noqa: E402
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

    def test_dry_run_sends_nothing(self):
        calls = []
        a = Actuator("ctl", dry_run=True, run=calls.append)
        a.send([{"control": "cross", "hold_ms": 120}])
        a.release()
        self.assertEqual(calls, [])
        self.assertEqual(a.sent[-1], ["ctl", "release"])

    def test_release_runs_and_errors_are_kept(self):
        def boom(argv):
            raise RuntimeError("refused: local control is off")
        a = Actuator("ctl", run=boom)
        a.release()
        self.assertEqual(a.errors, ["release: refused: local control is off"])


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
    actuator = Actuator("ctl", run=calls.append)
    actuator.send = lambda actions: calls.extend(command("ctl", x) for x in actions)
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
            released = []
            p, _, _ = make([])
            p.actuator.release = lambda: released.append(True)
            p.clock = __import__("time").perf_counter
            p._worker = lambda delay: None
            stop = os.path.join(os.path.dirname(__file__), "stop.tmp")
            if reason == "stop file":
                open(stop, "w").close()
            try:
                s = p.run(0.2 if reason == "time limit" else 30, stop_file=stop)
            finally:
                if os.path.exists(stop):
                    os.remove(stop)
            self.assertEqual(s["stop_reason"], reason)
            self.assertEqual(released, [True])

    def test_run_releases_when_interrupted(self):
        released = []
        p, _, _ = make([])
        p.actuator.release = lambda: released.append(True)

        def boom(_):
            raise KeyboardInterrupt
        p.stop.wait = boom
        p._worker = lambda delay: None
        with self.assertRaises(KeyboardInterrupt):
            p.run(30)
        self.assertEqual(released, [True])

    def tearDown(self):
        d = os.path.dirname(__file__)
        for f in os.listdir(d):
            if f.endswith(".tmp"):
                os.remove(os.path.join(d, f))


if __name__ == "__main__":
    unittest.main()
