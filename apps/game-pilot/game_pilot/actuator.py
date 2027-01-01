"""Send actions to the console through NoCouch's local control command, or print them."""
import os
import subprocess
import threading
import time

DEFAULT_CTL = "/Applications/NoCouch.app/Contents/Helpers/nocouchctl"


def command(ctl, action):
    """The nocouchctl argv for one action (Y is up-positive there, as in the plan)."""
    if action["control"] in ("left_stick", "right_stick"):
        side = "left" if action["control"] == "left_stick" else "right"
        return [ctl, "stick", side, str(action["x"]), str(action["y"]), "--hold", str(action["hold_ms"])]
    return [ctl, "press", action["control"], "--hold", str(action["hold_ms"])]


class Actuator:
    """Starts a plan's actions together. After stop_and_release() nothing more is ever sent."""

    def __init__(self, ctl=DEFAULT_CTL, dry_run=False, run=None, log=print, replace=True, clock=time.perf_counter):
        # replace: a new plan first ends the holds of the plan before it. NoCouch merges overlapping holds per
        # stick axis by the stronger value (the older one on a tie) and ORs buttons, so an older hold would win
        # over a newer correction until it ran out, and it refuses more than 4 clients at once.
        self.ctl, self.dry_run, self.log, self.replace, self.clock = ctl, dry_run, log, replace, clock
        self.events = []        # one per command: what ran, when, and how it ended
        self._why = "stop"      # what the latest drain was for, for the events
        self._run = run            # test hook: called with argv instead of starting a process
        self._lock = threading.Lock()
        self._procs, self._threads = set(), set()
        self.stopped = False
        self._gen = 0   # bumped by every release: an action from before it never starts after it
        self.sent, self.errors = [], []

    def available(self):
        return self.dry_run or os.access(self.ctl, os.X_OK)

    def _exec(self, argv, gen=None):
        """Run one command. An action (gen given) does not start after a stop or a later release."""
        def cancelled():
            return gen is not None and (self.stopped or gen != self._gen)
        if self._run:
            with self._lock:
                if cancelled():
                    return
            self._run(argv)
            return
        with self._lock:
            if cancelled():
                return
            event = {"command": argv[1:], "t_start": self.clock()}
            p = subprocess.Popen(argv, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            if gen is not None:
                self._procs.add(p)
            self.events.append(event)
        try:
            out, err = p.communicate(timeout=10)
        except subprocess.TimeoutExpired:
            p.kill()
            p.communicate()
            with self._lock:
                event["t_end"], event["error"] = self.clock(), "no answer from nocouchctl in 10 s"
            raise RuntimeError(event["error"])
        finally:
            with self._lock:
                self._procs.discard(p)
        with self._lock:
            ended_by_us = cancelled()
            event["t_end"], event["rc"] = self.clock(), p.returncode
            if ended_by_us and p.returncode != 0:
                event["ended_by"] = "stop" if self.stopped else self._why
        if p.returncode != 0 and not ended_by_us:
            error = (err or out).strip()[:300] or "exit %d" % p.returncode
            with self._lock:
                event["error"] = error
            raise RuntimeError(error)

    def event_rows(self):
        """A copy of the per-command events that is safe to serialize while a command is still ending."""
        with self._lock:
            return [dict(e) for e in self.events]

    def _one(self, argv, gen):
        try:
            self._exec(argv, gen)
        except Exception as e:  # keep the loop alive; the caller reads errors
            with self._lock:
                self.errors.append(str(e)[:300])
        finally:
            with self._lock:
                self._threads.discard(threading.current_thread())

    def send(self, actions):
        """Start every action of the plan at once, after ending the holds of the plan before it."""
        if self.replace and not self.dry_run and actions:
            with self._lock:
                busy = not self.stopped and bool(self._procs or self._threads)
            if busy:   # the old clients are gone before the new ones connect (NoCouch allows 4)
                self._drain("newer plan")
        with self._lock:
            gen = self._gen
        for a in actions:
            argv = command(self.ctl, a)
            with self._lock:
                if self.stopped or gen != self._gen:   # stopped, or another plan replaced this one mid-send
                    return
                self.sent.append(argv)
                if self.dry_run:
                    self.log("dry-run: " + " ".join(argv))
                    continue
                t = threading.Thread(target=self._one, args=(argv, gen), daemon=True)
                t.start()   # inside the lock: a stop never sees a thread it cannot join
                self._threads.add(t)

    def _drain(self, why="stop"):
        """Cancel actions not started yet and end the ones in flight."""
        with self._lock:
            self._gen += 1
            self._why = why
            procs, threads = list(self._procs), list(self._threads)
        for p in procs:   # ending the client makes NoCouch drop that client's holds
            try:
                p.terminate()
            except OSError:
                pass
        me = threading.current_thread()
        for t in threads:
            if t is not me:
                t.join(timeout=3)
        for p in procs:
            if p.poll() is None:   # ignored the polite request
                try:
                    p.kill()
                    p.wait(timeout=2)
                except (OSError, subprocess.TimeoutExpired):
                    pass
        for t in threads:   # a killed client's thread finishes its event before anyone reads it
            if t is not me and t.is_alive():
                t.join(timeout=2)

    def release(self):
        """Let go of everything now (used when the model says wait). Later plans may still be sent."""
        try:
            self._drain("wait")
        finally:
            self._release()

    def _release(self):
        argv = [self.ctl, "release"]
        with self._lock:
            self.sent.append(argv)
        if self.dry_run:
            self.log("dry-run: " + " ".join(argv))
            return
        try:
            self._exec(argv)
        except Exception as e:
            with self._lock:
                self.errors.append("release: " + str(e)[:300])

    def stop_and_release(self):
        """Refuse new actions, end the ones in flight, then release. Always called on stop."""
        with self._lock:
            self.stopped = True
        try:
            self._drain()
        finally:
            self._release()
