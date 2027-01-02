"""One long-lived `codex app-server` process (ChatGPT plan sign-in); each decision is a turn."""
import itertools
import json
import os
import queue
import shutil
import subprocess
import tempfile
import threading
import time


class TurnError(RuntimeError):
    pass


class CodexSession:
    def __init__(self, binary="codex", argv=None):
        env = {k: v for k, v in os.environ.items() if k not in ("OPENAI_API_KEY", "CODEX_API_KEY")}
        self.cwd = tempfile.mkdtemp(prefix="game-pilot-")
        try:
            self.p = subprocess.Popen(argv or [binary, "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                      stderr=subprocess.DEVNULL, text=True, bufsize=1, cwd=self.cwd, env=env)
        except OSError as e:
            shutil.rmtree(self.cwd, ignore_errors=True)
            raise TurnError("cannot start codex: %s" % e)
        self._ids = itertools.count(1)
        self._wlock = threading.Lock()
        self._lock = threading.Lock()
        self._replies = {}   # request id -> queue
        self._turns = {}     # thread id -> queue of (time, message)
        self.closed = False
        threading.Thread(target=self._read, daemon=True).start()
        try:
            self.call("initialize", {"clientInfo": {"name": "game-pilot", "version": "0.1"}})
            self._write({"method": "initialized"})
        except Exception:
            self.close()
            raise

    def _write(self, msg):
        try:
            with self._wlock:
                self.p.stdin.write(json.dumps(msg) + "\n")
                self.p.stdin.flush()
        except (OSError, ValueError):
            raise TurnError("codex app-server exited")

    def _read(self):
        try:
            for line in self.p.stdout:
                try:
                    m = json.loads(line)
                except ValueError:
                    continue
                if not isinstance(m, dict):
                    continue
                now = time.perf_counter()
                if "id" in m and "method" in m:  # the server asks for an approval: always refuse
                    self._write({"id": m["id"], "error": {"code": -32601, "message": "not supported"}})
                elif "id" in m:
                    with self._lock:
                        q = self._replies.pop(m["id"], None)
                    if q:
                        q.put(m)
                else:
                    params = m.get("params")
                    tid = params.get("threadId") if isinstance(params, dict) else None
                    with self._lock:
                        q = self._turns.get(tid)
                    if q:
                        q.put((now, m))
        except Exception:
            pass
        finally:  # whatever ended the reader, nobody may keep waiting on it
            with self._lock:
                self.closed = True
                waiting = list(self._replies.values()) + list(self._turns.values())
                self._replies.clear()
            for q in waiting:
                q.put(None)

    def call(self, method, params, timeout=30):
        i = next(self._ids)
        q = queue.Queue()
        with self._lock:
            if self.closed:
                raise TurnError("codex app-server exited")
            self._replies[i] = q
        try:
            self._write({"id": i, "method": method, "params": params})
            try:
                m = q.get(timeout=timeout)
            except queue.Empty:
                raise TurnError("%s: no reply in %ss" % (method, timeout))
        finally:
            with self._lock:
                self._replies.pop(i, None)
        if m is None:
            raise TurnError("codex app-server exited")
        if "error" in m:
            raise TurnError("%s: %s" % (method, json.dumps(m["error"])[:400]))
        return m.get("result") or {}

    def start_thread(self, model, instructions):
        r = self.call("thread/start", {"model": model, "ephemeral": True, "cwd": self.cwd,
                                       "sandbox": "read-only", "approvalPolicy": "never",
                                       "baseInstructions": instructions})
        try:
            tid = r["thread"]["id"]
        except (KeyError, TypeError):
            raise TurnError("thread/start: unexpected reply")
        with self._lock:
            self._turns[tid] = queue.Queue()
        return tid

    def drop_thread(self, tid):
        with self._lock:
            self._turns.pop(tid, None)

    def turn(self, tid, text, image, schema, effort="low", tier=None, timeout=20):
        """Run one turn on a thread used for this turn only. Returns (reply, s to first token, s total)."""
        with self._lock:
            q = self._turns[tid]
        params = {"threadId": tid, "effort": effort, "outputSchema": schema,
                  "input": [{"type": "text", "text": text, "text_elements": []},
                            {"type": "localImage", "path": image}]}
        if tier:
            params["serviceTier"] = tier
        t0 = time.perf_counter()
        self.call("turn/start", params, timeout=timeout)
        reply, first, err = "", None, None
        while True:
            left = timeout - (time.perf_counter() - t0)
            if left <= 0:
                raise TurnError("turn: no result in %ss" % timeout)
            try:
                item = q.get(timeout=left)
            except queue.Empty:
                raise TurnError("turn: no result in %ss" % timeout)
            if item is None:
                raise TurnError("codex app-server exited")
            t, m = item
            me, params = m.get("method"), m.get("params") or {}
            if me == "item/agentMessage/delta":
                if first is None:
                    first = t - t0
                reply += str(params.get("delta", ""))
            elif me == "error":
                err = json.dumps(params)[:400]
            elif me == "turn/completed":
                turn = params.get("turn") or {}
                status = turn.get("status")
                if err or status not in (None, "completed"):
                    raise TurnError(err or "turn %s: %s" % (status, json.dumps(turn.get("error") or turn)[:400]))
                return reply, first, t - t0

    def close(self):
        try:
            self.p.stdin.close()
        except (OSError, ValueError):
            pass
        if self.p.poll() is None:
            self.p.terminate()
            try:
                self.p.wait(timeout=3)
            except subprocess.TimeoutExpired:
                self.p.kill()
                self.p.wait(timeout=3)
        try:
            self.p.stdout.close()
        except (OSError, ValueError):
            pass
        shutil.rmtree(self.cwd, ignore_errors=True)
