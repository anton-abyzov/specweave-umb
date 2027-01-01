"""Frame sources: one live window (wincap helper, or screencapture) or a video file replayed in real time."""
import os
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


def build_wincap(out_dir):
    """Compile the helper once. Returns its path, or None when swiftc is missing or fails."""
    out = os.path.join(out_dir, "wincap")
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(WINCAP_SRC):
        return out
    if not shutil.which("swiftc"):
        return None
    os.makedirs(out_dir, exist_ok=True)
    # /usr/bin/python3 exports SDKROOT for the Command Line Tools, which can mismatch the active swiftc.
    env = {k: v for k, v in os.environ.items() if k != "SDKROOT"}
    p = subprocess.run(["swiftc", "-O", "-o", out, WINCAP_SRC], capture_output=True, text=True, env=env)
    return out if p.returncode == 0 else None


class WindowSource:
    """Stills of one window through the long-running helper."""

    def __init__(self, match, width, work_dir, helper):
        self.dir, self.n = work_dir, 0
        self.p = subprocess.Popen([helper, match, str(width)], stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1)
        self._lock = threading.Lock()

    def grab(self):
        with self._lock:
            self.n += 1
            path = os.path.join(self.dir, "f%06d.jpg" % self.n)
            t0 = time.perf_counter()
            self.p.stdin.write(path + "\n")
            self.p.stdin.flush()
            line = self.p.stdout.readline().strip()
            if not line.startswith("ok"):
                raise FrameError(line[4:] or "capture helper exited")
            return path, time.perf_counter() - t0

    def close(self):
        if self.p.poll() is None:
            self.p.terminate()


class VideoSource:
    """A recording played at real speed: grab() returns the frame 'now' in the video."""

    def __init__(self, video, width, work_dir):
        if not shutil.which("ffmpeg"):
            raise FrameError("ffmpeg is needed for video replay")
        self.video, self.width, self.dir, self.n = video, width, work_dir, 0
        self.t0 = time.perf_counter()
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video],
                           capture_output=True, text=True)
        try:
            self.duration = float(d.stdout.strip())
        except ValueError:
            raise FrameError("cannot read " + video)

    def grab(self):
        self.n += 1
        path = os.path.join(self.dir, "f%06d.jpg" % self.n)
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
        helper = build_wincap(os.path.join(tempfile.gettempdir(), "game-pilot-wincap"))
        if not helper:
            raise FrameError("could not build the window helper (needs swiftc, from Xcode Command Line Tools)")
        return WindowSource(value, width, work_dir, helper)
    raise FrameError("source must be window:<app or title> or video:<file>")


def self_test():
    """Build the helper and capture this Mac's frontmost ordinary window once, if allowed."""
    helper = build_wincap(os.path.join(tempfile.gettempdir(), "game-pilot-wincap"))
    if not helper:
        print("FAIL: helper did not build")
        return 1
    print("helper built:", helper)
    d = tempfile.mkdtemp(prefix="game-pilot-frames-")
    for name in sys.argv[2:] or ["Finder"]:
        src = WindowSource(name, 768, d, helper)
        try:
            times = []
            for _ in range(5):
                path, s = src.grab()
                times.append(round(s * 1000))
            print("window %r: ok, ms per still %s, %d bytes" % (name, times, os.path.getsize(path)))
        except FrameError as e:
            print("window %r: %s" % (name, e))
        finally:
            src.close()
    return 0


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        sys.exit(self_test())
