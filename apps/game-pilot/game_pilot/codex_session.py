"""One long-lived `codex app-server` process (ChatGPT plan sign-in); each decision is a turn."""
import itertools
import json
import os
import queue
import subprocess
import tempfile
import threading
import time


class TurnError(RuntimeError):
    pass


class CodexSession:
    def __init__(self, binary="codex"):
        env = {k: v for k, v in os.environ.items() if k not in ("OPENAI_API_KEY", "CODEX_API_KEY")}
        self.cwd = tempfile.mkdtemp(prefix="game-pilot-")
        self.p = subprocess.Popen([binary, "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.DEVNULL, text=True, bufsize=1, cwd=self.cwd, env=env)
        self._ids = itertools.count(1)
        self._wlock = threading.Lock()
        self._lock = threading.Lock()
        self._replies = {}   # request id -> queue
        self._turns = {}     # thread id -> queue of (time, message)
        self.closed = False
        threading.Thread(target=self._read, daemon=True).start()
        self.call("initialize", {"clientInfo": {"name": "game-pilot", "version": "0.1"}})
        self._write({"method": "initialized"})

    def _write(self, msg):
        with self._wlock:
            self.p.stdin.write(json.dumps(msg) + "\n")
            self.p.stdin.flush()

    def _read(self):
        for line in self.p.stdout:
            try:
                m = json.loads(line)
            except ValueError:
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
                tid = (m.get("params") or {}).get("threadId")
                with self._lock:
                    q = self._turns.get(tid)
                if q:
                    q.put((now, m))
        self.closed = True
        with self._lock:
            waiting = list(self._replies.values()) + list(self._turns.values())
        for q in waiting:
            q.put(None)

    def call(self, method, params, timeout=30):
        i = next(self._ids)
        q = queue.Queue()
        with self._lock:
            self._replies[i] = q
        self._write({"id": i, "method": method, "params": params})
        try:
            m = q.get(timeout=timeout)
        except queue.Empty:
            raise TurnError("%s: no reply in %ss" % (method, timeout))
        if m is None:
            raise TurnError("codex app-server exited")
        if "error" in m:
            raise TurnError("%s: %s" % (method, json.dumps(m["error"])[:400]))
        return m["result"]

    def start_thread(self, model, instructions):
        r = self.call("thread/start", {"model": model, "ephemeral": True, "cwd": self.cwd,
                                       "sandbox": "read-only", "approvalPolicy": "never",
                                       "baseInstructions": instructions})
        tid = r["thread"]["id"]
        with self._lock:
            self._turns[tid] = queue.Queue()
        return tid

    def drop_thread(self, tid):
        with self._lock:
            self._turns.pop(tid, None)

    def turn(self, tid, text, image, schema, effort="low", tier=None, timeout=20):
        """Run one turn. Returns (reply text, seconds to first token, seconds total)."""
        with self._lock:
            q = self._turns[tid]
        while not q.empty():
            q.get_nowait()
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
            try:
                item = q.get(timeout=max(0.01, left))
            except queue.Empty:
                raise TurnError("turn: no result in %ss" % timeout)
            if item is None:
                raise TurnError("codex app-server exited")
            t, m = item
            me = m.get("method")
            if me == "item/agentMessage/delta":
                if first is None:
                    first = t - t0
                reply += m["params"].get("delta", "")
            elif me == "error":
                err = json.dumps(m["params"])[:400]
            elif me == "turn/completed":
                status = (m["params"].get("turn") or {}).get("status")
                if err or status not in (None, "completed"):
                    raise TurnError(err or "turn %s" % status)
                return reply, first, t - t0

    def close(self):
        if self.p.poll() is None:
            self.p.terminate()
