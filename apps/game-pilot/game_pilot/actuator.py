"""Send actions to the console through NoCouch's local control command, or print them."""
import os
import subprocess
import threading

DEFAULT_CTL = "/Applications/NoCouch.app/Contents/Helpers/nocouchctl"


def command(ctl, action):
    """The nocouchctl argv for one action (Y is up-positive there, as in the plan)."""
    if action["control"] in ("left_stick", "right_stick"):
        side = "left" if action["control"] == "left_stick" else "right"
        return [ctl, "stick", side, str(action["x"]), str(action["y"]), "--hold", str(action["hold_ms"])]
    return [ctl, "press", action["control"], "--hold", str(action["hold_ms"])]


class Actuator:
    """Runs a plan's actions together; a newer plan releases the older one first."""

    def __init__(self, ctl=DEFAULT_CTL, dry_run=False, run=None, log=print):
        self.ctl, self.dry_run, self.log = ctl, dry_run, log
        self._run = run or self._exec
        self._lock = threading.Lock()
        self.sent, self.errors, self.active = [], [], 0

    def _exec(self, argv):
        p = subprocess.run(argv, capture_output=True, text=True, timeout=10)
        if p.returncode != 0:
            raise RuntimeError((p.stderr or p.stdout).strip()[:300] or "exit %d" % p.returncode)

    def available(self):
        return self.dry_run or os.access(self.ctl, os.X_OK)

    def _one(self, argv):
        try:
            self._run(argv)
        except Exception as e:  # keep the loop alive; the caller reads errors
            with self._lock:
                self.errors.append(str(e)[:300])
        finally:
            with self._lock:
                self.active -= 1

    def send(self, actions):
        """Start every action of the plan at once (NoCouch merges overlapping holds)."""
        for a in actions:
            argv = command(self.ctl, a)
            with self._lock:
                self.sent.append(argv)
            if self.dry_run:
                continue
            with self._lock:
                self.active += 1
            threading.Thread(target=self._one, args=(argv,), daemon=True).start()

    def release(self):
        """Let go of everything. Always called on stop."""
        argv = [self.ctl, "release"]
        with self._lock:
            self.sent.append(argv)
        if self.dry_run:
            return
        try:
            self._run(argv)
        except Exception as e:
            with self._lock:
                self.errors.append("release: " + str(e)[:300])
