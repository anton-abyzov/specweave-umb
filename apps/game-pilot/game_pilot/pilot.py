"""game-pilot: watch one game window and play it through NoCouch, with decisions overlapped.

  python3 -m game_pilot.pilot --source window:NoCouch --goal "walk along the sidewalk" --seconds 60
  python3 -m game_pilot.pilot --source video:take.mp4 --dry-run --seconds 40 --report
"""
import argparse
import json
import math
import os
import shutil
import signal
import statistics
import sys
import tempfile
import threading
import time

from . import plan as planlib
from .actuator import Actuator, DEFAULT_CTL
from .codex_session import CodexSession, TurnError
from .frames import FrameError, open_source

INSTRUCTIONS = (
    "You play a PlayStation game from single video frames. Reply with JSON only.\n"
    "Goal: {goal}\n"
    "Give up to 3 actions that start together and are held for hold_ms (at most 1500). "
    "Your answer arrives about 2 seconds after the frame, so prefer steady holds over precise taps.\n"
    "Sticks: x is -1 left to 1 right, y is 1 up/forward to -1 down/back. left_stick moves, right_stick turns the camera. "
    "Buttons ignore x and y (use 0). In a car r2 is gas and l2 is brake. "
    "Use only the controls offered. Each answer replaces the one before it, and answers come about once a second, "
    "so hold movement for 1000 to 1500. "
    "If the frame is a menu, a map or a loading screen, reply with one wait action. "
    "A cinematic or close-up view of your character standing still, with no menu, is the game idling, not a cutscene: "
    "push left_stick forward to take control again. scene: at most 8 words."
)


def uptime():
    """Seconds on the clock macOS stamps screen recordings with, so a log lines up with a recording."""
    try:
        return time.clock_gettime(time.CLOCK_UPTIME_RAW)
    except (AttributeError, OSError):
        return time.perf_counter()


LIMIT_WORDS = ("rate limit", "rate_limit", "usage limit", "quota", "too many requests", "429")


def is_limit(message):
    m = message.lower()
    return any(w in m for w in LIMIT_WORDS)


class Pilot:
    def __init__(self, source, session, actuator, models, goal, allowed, workers=2, stale_s=4.0,
                 effort="low", tier="fast", log_path=None, clock=uptime):
        self.source, self.session, self.actuator = source, session, actuator
        self.models, self.model_i = list(models), 0
        self.instructions = INSTRUCTIONS.format(goal=goal)
        self.allowed, self.schema = allowed, planlib.schema(allowed)
        self.workers, self.stale_s, self.effort, self.tier = workers, stale_s, effort, tier
        self.clock = clock
        self.stop = threading.Event()
        self.stop_reason = None
        self._lock = threading.Lock()
        self.newest_applied = None   # capture time of the newest frame whose plan was used
        self.holding = False         # the plan in use pressed something
        self.last_plan = "none yet"
        self.rows = []
        self._log = open(log_path, "a") if log_path else None

    def model(self):
        return self.models[self.model_i]

    def halt(self, reason):
        if not self.stop.is_set():
            self.stop_reason = reason
            self.stop.set()

    def decide(self, row):
        """Apply the stop, stale and ordering rules, then send. Returns the row with its outcome."""
        now = self.clock()
        row["age_s"] = round(now - row["t_frame"], 3)
        with self._lock:   # run() takes this lock after stopping, so nothing is sent past that point
            if self.stop.is_set():
                row["outcome"] = "dropped: stopped"
            elif row["age_s"] > self.stale_s:
                row["outcome"] = "dropped: stale"
            elif self.newest_applied is not None and row["t_frame"] <= self.newest_applied:
                row["outcome"] = "dropped: older than the plan in use"
            elif not row["actions"] and row.get("dropped"):
                row["outcome"] = "dropped: invalid plan"   # not a real "wait": keep the plan in use
            else:
                self.newest_applied = row["t_frame"]
                row["t_applied"] = now
                if row["actions"]:
                    self.last_plan = json.dumps(row["actions"])
                    row["outcome"] = "sent"
                    self.holding = True
                    self.actuator.send(row["actions"])
                else:
                    self.last_plan = "wait"
                    row["outcome"] = "wait"
                    if self.holding:   # a menu, a map or a loading screen: stop pressing into it
                        self.holding = False
                        self.actuator.release()
        return row

    def step(self):
        row = {"model": self.model()}
        try:
            path, cap_s = self.source.grab()
        except FrameError as e:
            row["outcome"] = "capture failed: %s" % e
            return self.record(row)
        row.update(t_frame=self.clock(), capture_ms=round(cap_s * 1000))
        tid = None
        try:
            tid = self.session.start_thread(row["model"], self.instructions)
            reply, first, total = self.session.turn(
                tid, "Previous plan: %s. Frame:" % self.last_plan, path, self.schema, self.effort, self.tier)
        except TurnError as e:
            row["outcome"] = "model failed: %s" % str(e)[:600]
            if is_limit(str(e)):
                with self._lock:
                    if row["model"] != self.models[self.model_i]:
                        pass   # another worker already moved off this model
                    elif self.model_i + 1 < len(self.models):
                        self.model_i += 1
                    else:
                        self.halt("every model refused on a usage limit")
            return self.record(row)
        finally:
            if tid:
                self.session.drop_thread(tid)
            try:
                os.remove(path)
            except OSError:
                pass
        row.update(first_ms=round((first or total) * 1000), decide_ms=round(total * 1000))
        row["scene"], row["actions"], row["dropped"] = planlib.parse(reply, self.allowed)
        return self.record(self.decide(row))

    def record(self, row):
        with self._lock:
            self.rows.append(row)
            if self._log:
                try:
                    self._log.write(json.dumps(row) + "\n")
                    self._log.flush()
                except (OSError, ValueError):
                    self._log = None
        return row

    def _worker(self, delay):
        try:
            self.stop.wait(delay)
            fails = 0
            while not self.stop.is_set():
                row = self.step()
                bad = "failed" in row["outcome"] or row["outcome"] == "dropped: invalid plan"
                fails = fails + 1 if bad else 0
                if fails >= 5:
                    self.halt("5 failures in a row: " + row["outcome"])
                elif fails and "failed" in row["outcome"]:
                    self.stop.wait(1.0)
        except Exception as e:   # a dead worker must stop the run, not leave it pressing
            self.halt("worker failed: %s" % str(e)[:200])

    def run(self, seconds, stop_file=None, expected_turn_s=2.6):
        threads = [threading.Thread(target=self._worker, args=(i * expected_turn_s / self.workers,), daemon=True)
                   for i in range(self.workers)]
        t0 = self.clock()
        try:
            for t in threads:
                t.start()
            while not self.stop.is_set():
                if self.clock() - t0 >= seconds:
                    self.halt("time limit")
                elif stop_file and os.path.exists(stop_file):
                    self.halt("stop file")
                elif self.session.closed:
                    self.halt("model session ended")
                elif not any(t.is_alive() for t in threads):
                    self.halt("every worker ended")
                self.stop.wait(0.05)
        finally:
            self.halt("interrupted")
            with self._lock:   # wait out a decision that was mid-send; later ones see the stop
                pass
            self.actuator.stop_and_release()   # always let go, whatever stopped the run
            with self._lock:
                if self._log:
                    try:   # one row per command, so holds can be checked against a recording
                        for e in list(self.actuator.events):
                            self._log.write(json.dumps(e) + "\n")
                        self._log.flush()
                    except (OSError, ValueError):
                        pass
                    try:   # a full disk must not cost the summary
                        self._log.close()
                    except (OSError, ValueError):
                        pass
                    self._log = None
        return self.summary(self.clock() - t0)

    def summary(self, elapsed):
        with self._lock:
            rows = list(self.rows)
        applied = sorted(r["t_applied"] for r in rows if "t_applied" in r)
        gaps = [b - a for a, b in zip(applied, applied[1:])]
        moved = sorted(r["t_applied"] for r in rows if r.get("outcome") == "sent")
        move_gaps = [b - a for a, b in zip(moved, moved[1:])]
        events = list(self.actuator.events)
        med = lambda xs: round(statistics.median(xs), 3) if xs else None  # noqa: E731
        outcomes = {}
        for r in rows:
            k = r["outcome"].split(":")[0]
            outcomes[k] = outcomes.get(k, 0) + 1
        return {
            "stop_reason": self.stop_reason, "seconds": round(elapsed, 1), "workers": self.workers,
            "window": getattr(self.source, "matched", ""),
            "models_used": sorted({r["model"] for r in rows}), "steps": len(rows), "outcomes": outcomes,
            "median_gap_between_decisions_s": med(gaps), "max_gap_s": round(max(gaps), 3) if gaps else None,
            "median_gap_between_sent_plans_s": med(move_gaps),
            "max_gap_between_sent_plans_s": round(max(move_gaps), 3) if move_gaps else None,
            "median_capture_ms": med([r["capture_ms"] for r in rows if "capture_ms" in r]),
            "median_first_token_ms": med([r["first_ms"] for r in rows if "first_ms" in r]),
            "median_decide_ms": med([r["decide_ms"] for r in rows if "decide_ms" in r]),
            "median_frame_age_when_sent_s": med([r["age_s"] for r in rows if "t_applied" in r]),
            "commands_sent": len(self.actuator.sent),
            "holds_ended_by_newer_plan": sum(1 for e in events if e.get("ended_by") == "newer plan"),
            "commands_refused": sum(1 for e in events if "error" in e),
            "command_errors": self.actuator.errors[:5],
        }


def main(argv=None):
    ap = argparse.ArgumentParser(prog="game-pilot", description=__doc__.split("\n")[0])
    ap.add_argument("--source", required=True, help="window:<app or title> or video:<file>")
    ap.add_argument("--goal", default="Walk forward along the street and avoid people and cars.")
    ap.add_argument("--seconds", type=float, default=60, help="run time limit (default 60, at most 900)")
    ap.add_argument("--models", default="gpt-6.1-terra,gpt-6.2-sol,gpt-6-luna", help="tried in order when one hits a limit")
    ap.add_argument("--tier", default="fast", help="Codex speed tier, or 'default'")
    ap.add_argument("--effort", default="low")
    ap.add_argument("--workers", type=int, default=3, help="decisions in flight (1-4)")
    ap.add_argument("--width", type=int, default=512, help="frame width sent to the model")
    ap.add_argument("--stale", type=float, default=4.0, help="drop a decision older than this many seconds")
    ap.add_argument("--allow", default="", help="guarded controls to allow, comma-separated: options,create,ps,touchpad")
    ap.add_argument("--ctl", default=DEFAULT_CTL)
    ap.add_argument("--overlap", action="store_true",
                    help="let a new plan overlap the holds of the one before it instead of ending them")
    ap.add_argument("--dry-run", action="store_true", help="print commands, send nothing")
    ap.add_argument("--stop-file", default=os.path.join(tempfile.gettempdir(), "game-pilot.stop"))
    ap.add_argument("--log", default=None, help="JSON Lines file: one row per decision, then one row per command sent")
    ap.add_argument("--report", action="store_true", help="print the summary as JSON")
    a = ap.parse_args(argv)
    models = [m.strip() for m in a.models.split(",") if m.strip()]
    if not 1 <= a.workers <= 4 or not 0 < a.seconds <= 900:
        ap.error("--workers is 1-4 and --seconds is at most 900")
    if not (math.isfinite(a.stale) and 0 < a.stale <= 30):
        ap.error("--stale is a number of seconds, at most 30")
    if not 64 <= a.width <= 4096:
        ap.error("--width is 64-4096")
    if not models:
        ap.error("--models needs at least one model")
    try:
        allowed = planlib.allowed_controls([c for c in a.allow.split(",") if c])
    except ValueError as e:
        ap.error(str(e))
    actuator = Actuator(a.ctl, a.dry_run, replace=not a.overlap, clock=uptime)
    if not actuator.available():
        sys.exit("nocouchctl not found at %s. Install NoCouch, or use --dry-run." % a.ctl)
    if os.path.exists(a.stop_file):
        os.remove(a.stop_file)
    work = tempfile.mkdtemp(prefix="game-pilot-frames-")
    source = session = None
    try:
        try:
            source = open_source(a.source, a.width, work)
            path, _ = source.grab()   # fail before the model starts if the window cannot be seen
            os.remove(path)
        except FrameError as e:
            sys.exit(str(e))
        print("game-pilot: watching %s" % (source.matched or a.source), flush=True)
        session = CodexSession()
        pilot = Pilot(source, session, actuator, models, a.goal, allowed, a.workers, a.stale, a.effort,
                      None if a.tier == "default" else a.tier, a.log)
        signal.signal(signal.SIGINT, lambda *_: pilot.halt("Ctrl-C"))
        signal.signal(signal.SIGTERM, lambda *_: pilot.halt("terminated"))
        print("game-pilot: %s, %d in flight, stop with Ctrl-C or: touch %s" % (pilot.model(), a.workers, a.stop_file),
              flush=True)
        s = pilot.run(a.seconds, a.stop_file)
    finally:
        if source:
            source.close()
        if session:
            session.close()
        shutil.rmtree(work, ignore_errors=True)
    if a.report:
        print(json.dumps(s, indent=1))
    else:
        print("stopped (%s): %d decisions, median gap %s s, median decision %s ms" % (
            s["stop_reason"], s["steps"], s["median_gap_between_decisions_s"], s["median_decide_ms"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
