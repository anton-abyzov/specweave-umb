# Persi Jarvis starts one clear listening turn after setup and always shows the microphone state

## Problem

Anton finished Persi Jarvis setup in 1.3.0 on another Mac on December 17, 2026 (Allow, then "Agree and start"), said "OpenRouter", and nothing happened. The microphone was off.

Checked against main at `183a114df1` and again at `7326dad20b`.

- The microphone is off by design after start. `launch()` calls `bridge.start()` with no arguments (`apps/web/src/components/settings/HandsWelcome.tsx:1056`). The desktop sends one `start {mode, speak, recipients}` (`apps/desktop/src/liveAgent/LiveAgentSession.ts:846`). The helper's `prepareStart` shows the bar and never calls `enableVoice()` (`native/live-control/LiveAgent.swift:3590-3623`); `companion.show` sets `speechAvailable = false` (`native/live-control/LiveCompanion.swift:1611`). `enableVoice()` needs `voiceRequested` (`LiveAgent.swift:3456-3457`), which only a click on the bar's mic sets (`LiveAgent.swift:2877-2882`, `LiveCompanion.swift:1783`). No wire op turns the microphone on (`LiveAgent.swift:61`).
- The `--agent` entry point (`native/live-control/main.swift:8`) bypasses the separate Live Control panel and call HUD (`native/live-control/LivePanel.swift:353-354`, `native/live-control/main.swift:21`). The bar then reads "Ready" / "Mic off. Type a request" (`LiveCompanion.swift:357`), collapsed, with no input field showing (`LiveCompanion.swift:1617`).
- The copy says the opposite: "Press {keys} in any app, then say or type what you want." (`HandsWelcome.tsx:1324`), and the coach after start says "Say: “Open Calendar.”" (`apps/web/src/components/sidebar/SidebarHandsGuide.tsx:130`). The shortcut only starts or focuses a session (`apps/desktop/src/liveAgent/liveAgentIpc.ts:170-171`).
- A session where the person only talks ends itself after 120 s (`LiveAgent.swift:2334`, `3421-3423`), because unheard speech does not reset the idle timer.
- Microphone failures reach nobody with a reason: `speech.onFailure` emits only `mute on:true` (`LiveAgent.swift:2850-2858`).

Two other causes in the device logs are being addressed on branch `1884-jarvis-speech-fix`, not here: a typed "open calendar" ended as an unseen question, and a Bluetooth microphone stopped the audio engine on a format change.

## Scope

In: what the final setup button does and says; one listening turn started by that button or by the shortcut; the bar's microphone states, wording, controls and Reduce Motion equivalents; the no-speech timeout and retry; denied and failed wording; the idle timer while someone is speaking; turn timing trace; the copy that is false today; the flow spec for all onboarding steps (`flow.md`) and its hand-off to the step owners.

Out: the voice check on the welcome page (1913), the model page (provider setup), the shortcut test and `open()` (1912), the final screen’s rows (1914), except the Voice summary handed over for the button integration, the reply text window (1909), audio engine restarts and failure reasons from the recognizer (`1884-jarvis-speech-fix`), `LiveInput.swift`, `LiveTakeover.swift`, any new permission, any always-on listening.

## Acceptance Criteria

- [ ] AC-01: The final setup button reads "Start listening" when Microphone and Speech Recognition are allowed and "Start with typing" when not ("Agree and start listening" / "Agree and start with typing" before consent). One line under it says what will happen.
- [ ] AC-02: On that button, when both are allowed, the helper starts exactly one listening turn: the microphone is on, the bar's input field is open, and the bar says "Listening". Nothing listens before the click. When they are not allowed, no microphone starts and the bar says so.
- [ ] AC-03: A turn started by the button or the shortcut ends on the final transcript or first typed input, on Stop, or after 8 s with no speech; the microphone is then off. An explicit mic-on click stays on until clicked off or the session ends. A retry after a warning lasts one turn.
- [ ] AC-04: The bar shows the real microphone state in words at all times: starting, listening, hearing you, the recognized words, thinking, mic off, didn't hear anything, not allowed (Microphone or Speech Recognition named), no microphone, failed. The state comes from the microphone's own callbacks, never from the planner's state.
- [ ] AC-05: Listening and hearing are animated; with Reduce Motion each has a static equivalent. Every state differs by words and glyph shape, not colour alone. VoiceOver labels carry the state.
- [ ] AC-06: The no-speech timeout says what happened and offers a retry (mic button, shortcut) and typing. Denied and failed states name the cause, the fix and typing.
- [ ] AC-07: The microphone control and Stop have different names and looks. The microphone tooltip says Persi Jarvis keeps running and typing works. Stop says it ends the current action and closes Persi Jarvis, and names Esc twice.
- [ ] AC-08: Heard sound or a partial result resets the 120 s idle timer, so a session does not end while the person speaks.
- [ ] AC-09: The helper records turn start, first sound, last sound, final text and the desktop records request start, as milliseconds, in the request log; no fixed wait is added after the last word.
- [ ] AC-10: Setup, Settings and the coach no longer promise speech where none is heard; each place that says "say" also says "type".
- [ ] AC-11: `flow.md` lists every onboarding step with its heading, button, badge, error style and proof, has design input from a second model applied, and its wording was sent to each step's owner.
- [ ] AC-12: Pure state machine tests cover: start to first command, stop, denied microphone, denied speech recognition, failed recognition, timeout and retry, typed first command, mic left on by a click. Offline renders of every bar state, a short recording of the listening animation and its Reduce Motion still are saved outside the repository.

## Approach

- Wire: a new helper op `listen` behind hello capability `listen`. Request `{op:"listen", on:boolean}`; reply `{listening: boolean}`. Failures stay in the bar. Optional offsets on the existing final carry timings without a second event. No flag on `start`; `start()` and routing are untouched (they belong to 1912 and the lead).
- `native/live-control/LiveListenTurn.swift` (new): `ListenTurn`, a pure machine for origin, readiness, sound, words, deadlines and timing, and `MicStatus`, the title, detail and severity for each state. `LiveCompanion.swift` asks `MicStatus` for its idle and listening lines and its mic button; `LiveAgent.swift` gets the op, one dispatch case and calls from the existing speech callbacks.
- `packages/shared/src/liveAgent/protocol.ts`, `fixtures.json`: the op, the reply, final offsets, the capability, validated on both sides.
- Desktop: `listen()` on the sessions object after `focus()`; the `start` IPC handler accepts the optional payload `{listen: boolean}`; preload and contract pass it. The shortcut calls `listen()` from 1912's `opened()`.
- Web: `HandsWelcome.tsx` uses the existing Hear summary for the label and rechecks the grants inside `launch()`. `SidebarHandsGuide.tsx`, `LiveAgentSettings.tsx`: the false sentences.
- Evidence: `COMPANION_RENDER` looks for each state; a frame sequence of the listening animation made offline and joined with ffmpeg; a headless page for the final button.
- Rejected: turning the microphone on in `prepareStart` for every start (the shortcut worker's test mode and Settings starts would listen unasked); a `listen` flag on `start` (touches a path two other threads change); always-on listening (the brief forbids it); a new words surface (the bar already shows partial words, and 1909 owns the reply window).
- Risks: `LiveAgent.swift`, `LiveCompanion.swift`, `protocol.ts`, `fixtures.json` and `liveAgent.test.ts` are in open pull requests; hooks stay small and the branch is rebased before merge. The lead's branch reports failure reasons from the recognizer; the `MicStatus` failure states take a reason string so they can be fed from it.

## Decisions

### Asked
- D-01 Separate `listen` op, not a flag on `start` → yes (lead thread).
- D-02 Mic off after a turn started by the button or shortcut; a click on the bar's mic stays on → yes (lead thread).
### Defaulted (change any before sw-do)
- D-03 No speech for 8 s ends the turn, the same as the welcome voice check (1913).
- D-04 End one-shot listening on final recognition or first typing, per design review and lead agreement.
- D-05 The bar says "your shortcut", not the keys: the helper does not know them.
### Open
- none

## Tasks

### T-01 Flow spec and design input
- AC: AC-11 | Files: .specweave/increments/1915-jarvis-first-turn-listening/flow.md | Test: test -s .specweave/increments/1915-jarvis-first-turn-listening/flow.md

### T-02 Wire: listen op, timing offsets and capability
- AC: AC-02, AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protocol.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/fixtures.json, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/liveAgent.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/liveAgent.test.ts

### T-03 Turn machine and microphone states in the helper
- AC: AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-12 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveListenTurn.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveAgent.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveCompanion.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/ListenTurnTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AgentTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/CompanionRender.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh, repositories/anton-abyzov/specwithcode/scripts/lib/mac-live-control.ts | Test: bash native/live-control/tests/check.sh agent

### T-04 Desktop: listen() and the start option
- AC: AC-02, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentIpc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentPipe.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.e2e.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentGestures.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.e2e.test.ts

### T-05 Final button and true copy
- AC: AC-01, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarHandsGuide.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/liveAgentBridge.ts, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/HandsWelcome.test.tsx

### T-06 Evidence: renders, recording, headless final screen
- AC: AC-05, AC-12 | Files: repositories/anton-abyzov/specwithcode/native/live-control/tests/CompanionRender.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/verify.mjs | Test: bash native/live-control/tests/check.sh render-companion <evidence-dir>
