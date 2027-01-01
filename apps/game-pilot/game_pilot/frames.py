"""Frame sources: one live window (through the wincap helper) or a video file replayed in real time."""
import os
import select
import shutil
import subprocess
import sys
import tempfile
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
WINCAP_SRC = os.path.join(HERE, "..", "wincap", "wincap.swift")


class FrameError(RuntimeError):
    pass


def cache_dir():
    """A folder only this user can write, so nobody else can plant the helper that gets run."""
    d = os.path.join(os.path.expanduser("~"), "Library", "Caches", "game-pilot")
    os.makedirs(d, mode=0o700, exist_ok=True)
    os.chmod(d, 0o700)
    return d


def build_wincap(out_dir=None):
    """Compile the helper once. Returns its path, or None when swiftc is missing or fails."""
    out_dir = out_dir or cache_dir()
    out = os.path.join(out_dir, "wincap")
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(WINCAP_SRC):
        return out
    if not shutil.which("swiftc"):
        return None
    os.makedirs(out_dir, exist_ok=True)
    tmp = "%s.%d.tmp" % (out, os.getpid())
    # /usr/bin/python3 exports SDKROOT for the Command Line Tools, which can mismatch the active swiftc.
    env = {k: v for k, v in os.environ.items() if k != "SDKROOT"}
    p = subprocess.run(["swiftc", "-O", "-o", tmp, WINCAP_SRC], capture_output=True, text=True, env=env)
    if p.returncode != 0:
        if os.path.exists(tmp):
            os.remove(tmp)
        return None
    os.replace(tmp, out)   # two runs compiling at once never see a half-written helper
    return out


def _end(proc):
    try:
        proc.stdin.close()
    except OSError:
        pass
    if proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=3)
    try:
        proc.stdout.close()
    except (OSError, ValueError):
        pass


class WindowSource:
    """Stills of one window through the long-running helper."""

    def __init__(self, match, width, work_dir, helper, timeout=5.0):
        if not match.strip():
            raise FrameError("the window name is empty")
        self.dir, self.n, self.timeout, self.matched, self.app = work_dir, 0, timeout, "", None
        self.p = subprocess.Popen([helper, match, str(width)], stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1)
        self._lock = threading.Lock()

    def grab(self):
        with self._lock:
            self.n += 1
            path = os.path.join(self.dir, "f%06d.jpg" % self.n)
            t0 = time.perf_counter()
            try:
                self.p.stdin.write(path + "\n")
                self.p.stdin.flush()
                ready, _, _ = select.select([self.p.stdout], [], [], self.timeout)
                if not ready:   # a hung helper must not freeze every worker
                    _end(self.p)
                    raise FrameError("capture helper did not answer in %g s" % self.timeout)
                line = self.p.stdout.readline().strip()
            except (OSError, ValueError):
                raise FrameError("capture helper exited")
            if not line.startswith("ok"):
                raise FrameError(line[4:] or "capture helper exited")
            matched = " ".join(line.split(" ")[3:])
            app = matched.partition(" | ")[0]
            if self.app is None:
                self.app = app   # the run is tied to the app of the first window it saw
            elif app != self.app:
                raise FrameError("window changed from %s to %s" % (self.app, app))
            self.matched = matched
            return path, time.perf_counter() - t0

    def close(self):
        _end(self.p)


class VideoSource:
    """A recording played at real speed: grab() returns the frame 'now' in the video."""

    def __init__(self, video, width, work_dir):
        if not shutil.which("ffmpeg"):
            raise FrameError("ffmpeg is needed for video replay")
        if not os.path.isfile(video):
            raise FrameError("no such video: " + video)
        self.video, self.width, self.dir, self.n = os.path.abspath(video), width, work_dir, 0
        self.matched = os.path.basename(video)
        self._lock = threading.Lock()
        self.t0 = time.perf_counter()
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", self.video],
                           capture_output=True, text=True)
        try:
            self.duration = float(d.stdout.strip())
        except ValueError:
            raise FrameError("cannot read " + video)

    def grab(self):
        with self._lock:   # each caller gets its own file name
            self.n += 1
            n = self.n
        path = os.path.join(self.dir, "f%06d.jpg" % n)
        t0 = time.perf_counter()
        pos = (t0 - self.t0) % max(0.1, self.duration - 0.5)
        p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "%.3f" % pos, "-i", self.video, "-frames:v", "1",
                            "-vf", "scale=%d:-2" % self.width, "-q:v", "6", path], capture_output=True, text=True)
        if p.returncode != 0 or not os.path.exists(path):
            raise FrameError("ffmpeg: " + p.stderr.strip()[:200])
        return path, time.perf_counter() - t0

    def close(self):
        pass


def open_source(spec, width, work_dir):
    """spec is 'window:<app or title>' or 'video:<file>'."""
    kind, _, value = spec.partition(":")
    if kind == "video" and value:
        return VideoSource(value, width, work_dir)
    if kind == "window" and value:
        helper = build_wincap()
        if not helper:
            raise FrameError("could not build the window helper (needs swiftc, from Xcode Command Line Tools)")
        return WindowSource(value, width, work_dir, helper)
    raise FrameError("source must be window:<app or title> or video:<file>")


def self_test():
    """Build the helper and capture this Mac's frontmost ordinary window once, if allowed."""
    helper = build_wincap()
    if not helper:
        print("FAIL: helper did not build")
        return 1
    print("helper built:", helper)
    d = tempfile.mkdtemp(prefix="game-pilot-frames-")
    for name in sys.argv[2:] or ["Finder"]:
        src = None
        try:
            src = WindowSource(name, 768, d, helper)
            times = []
            for _ in range(5):
                path, s = src.grab()
                times.append(round(s * 1000))
            print("window %r: ok (%s), ms per still %s, %d bytes" % (name, src.matched, times, os.path.getsize(path)))
        except FrameError as e:
            print("window %r: %s" % (name, e))
        finally:
            if src:
                src.close()
    shutil.rmtree(d, ignore_errors=True)
    return 0


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        sys.exit(self_test())
