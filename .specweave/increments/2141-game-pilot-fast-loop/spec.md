# AI plays a console game fast through a warm model session and window capture

## Problem

Anton wants an AI to play GTA 6 on his PS5 on stream. Every earlier attempt was too slow to play:

- November 19 to 23, 2026: one new CLI process per frame (`copilot -p` or `claude -p`) took 2.9 to 8.3 s per decision, and Sony's Remote Play app ignored every key, so nothing reached the console.
- December 15, 2026: OpenAI Skydive pressed keys in chiaki-ng. It worked, but Anton called it "so slow", and Skydive has no command line or other entry another program can call.
- January 1, 2027: NoCouch streamed GTA 6 on M5 and `nocouchctl` can press any control, but nothing connects a model to it.

Measured on m4 on January 1, 2027 with real GTA 6 frames in one open `codex app-server` session on the ChatGPT plan: a warm image turn takes 2.2 to 3.5 s (first token about 2.0 s) for `gpt-6-luna`, `gpt-6.1-terra` and `gpt-6.2-sol`, at low effort, with a 384 px or a 768 px frame. The 2 s floor is the model, so a warm session halves the old time but cannot remove it. "GPT-6.1 Luna" does not exist on any route here; the Luna id is `gpt-6-luna`.

## Scope

In: a small program, `game-pilot`, in the umbrella under `apps/game-pilot/`, that keeps one model session warm, captures only the game window, asks for a short plan of held actions, and sends it through `nocouchctl`; overlapping decisions so the gap between decisions is shorter than one model turn; an offline replay mode that needs no console; timing logs; safety limits; a run sheet for M5.

Out: starting or scheduling a live stream; changes to NoCouch or Persi (a Jarvis integration is a later increment); any metered per-token route; sending frames through a Claude subscription; anything learned from inspecting the Skydive binary.

## Acceptance Criteria

- [ ] AC-01: One model process stays open for the whole run and each decision is one turn in it, on the ChatGPT plan through `codex app-server`, with the model, speed tier and effort chosen by flags. No API key is read.
- [ ] AC-02: Frames come from one window only (chosen by app name or title), scaled to a set width, through a helper that stays running; a video file can stand in for the window so the loop runs with no console.
- [ ] AC-03: With 3 or more decisions in flight, the median gap between decisions in the offline replay on m4 is under 1.5 s, and the log gives the capture time, decision time and frame age for every step. (Changed after review round 1: 2 in flight measured 1.9 s, and actions are holds that run in the background, so they have no single duration to log.)
- [ ] AC-04: Actions go out as `nocouchctl press` and `nocouchctl stick` with bounded holds; a dry-run mode prints them instead. A decision older than the stale limit is dropped, not sent.
- [ ] AC-05: Safety: only allowed controls are sent (PS, Create, Options and touchpad are off unless named), a hold is at most 1500 ms, the run stops at its time limit, on Ctrl-C or when the stop file appears, and every stop sends `nocouchctl release`.
- [ ] AC-06: Unit tests cover plan parsing, the control allowlist, hold clamping, stale-drop and the release on stop, and run with the system Python and no installs.
- [ ] AC-07: A run sheet says how to run it on M5 with NoCouch (settings to turn on, command, how to stop), and the report gives measured numbers and states plainly what was not tested on a real console.

## Approach

1. `apps/game-pilot/game_pilot/` (Python, standard library only): `codex_session.py` (JSON-RPC over stdio to `codex app-server`: `initialize`, `thread/start` with short base instructions, `turn/start` with a `localImage` and an output schema), `plan.py` (parse, allowlist, clamp), `actuator.py` (`nocouchctl` or dry run), `frames.py` (window helper or ffmpeg replay), `pilot.py` (the loop and the log).
2. `apps/game-pilot/wincap/wincap.swift`: a ScreenCaptureKit one-window still helper that stays alive and writes a JPEG per request. When it cannot be built the run stops with a clear message (a `screencapture` fallback was dropped: it was the 0.35 s path this replaces).
3. Overlap: N workers, staggered, each always takes the newest frame. A plan holds its controls for up to 1.5 s, so the character keeps moving while the next decision is computed. A newer plan replaces an older one.
4. Default model `gpt-6.1-terra` on the Fast tier (fastest and steadiest in the measurement); `gpt-6.2-sol` and `gpt-6-luna` by flag. A rate-limit refusal switches to the next model in the list.

Rejected: Skydive as a component (no supported way to call it); one CLI call per frame (the measured 5 s); building this inside NoCouch (its increment 1998 rules out loops in that app, and this keeps the public app simple); Persi Jarvis first (its next release reaches the installed app after today's stream).

Risks: `nocouchctl` during a real stream is untested; the model's 2 s floor limits this to walking, driving slowly and menus; plan limits may refuse turns at a high pace.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Home → `apps/game-pilot/` in the umbrella, beside `apps/anymodel-dev` (reversible)
- D-02 Route → Codex on the ChatGPT plan only (reversible)
- D-03 Live console test → run by a thread on M5 with walk-only limits, existing save, no online, no store; no stream (owner's limit)
### Open
- none

## Tasks

### T-01 Session, plan and actuator with tests
- AC: AC-01, AC-04, AC-05, AC-06 | Files: [apps/game-pilot/game_pilot/, apps/game-pilot/tests/] | Test: [cd apps/game-pilot && /usr/bin/python3 -m unittest discover -s tests]

### T-02 Window capture helper and replay source
- AC: AC-02 | Files: [apps/game-pilot/wincap/, apps/game-pilot/game_pilot/frames.py] | Test: [cd apps/game-pilot && /usr/bin/python3 -m game_pilot.frames --self-test]

### T-03 Overlapped loop, timing log and offline replay measurement
- AC: AC-03 | Files: [apps/game-pilot/game_pilot/pilot.py, .specweave/increments/2141-game-pilot-fast-loop/reports/] | Test: [cd apps/game-pilot && /usr/bin/python3 -m game_pilot.pilot --source video:FILE --dry-run --seconds 40 --report]

### T-04 Run sheet and M5 live check
- AC: AC-07 | Files: [apps/game-pilot/README.md, .specweave/increments/2141-game-pilot-fast-loop/reports/] | Test: [read the M5 thread's report against the run sheet]
