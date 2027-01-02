# One clear voice check on the Persi Jarvis welcome screen

## Problem

Anton installed 1.3.0 on another Mac on December 17, 2026 and tried the microphone on the Persi Jarvis welcome screen. The card said "Heard you" and kept showing the suggested prompt “Can you hear me?” in bold under the mascot, so it read as if that were what he had said. He could not tell whether his words were recognized, why the microphone is tested before **Turn on Persi Jarvis**, or what turning it on adds.

What the check does today (origin/main `183a114df1`): the welcome page calls the helper's inline `voiceCheck` (`AgentVoiceCheck.listenInline` in `native/live-control/LiveAgent.swift`). It runs the same on-device Apple recognizer the live session uses (`LiveAgentSpeech`, `SFSpeechRecognizer` with `requiresOnDeviceRecognition`), before the feature is on. It does transcribe, but the words are dropped inside the helper on purpose: only `listening`, a 0 to 100 level, `recognizing`, `heard` (or a scene word), `missed` and `unavailable` leave it. Silence and sound without words both end as `missed` after 18 seconds, and every failure is the same `unavailable`. The microphone is released on the final, on cancel, on timeout and when the helper exits.

## Scope

In: the inline voice check on the welcome page (and the sample-reply page that shares it): recognized words shown in their own labelled place, distinct outcomes for words, sound without words, silence and each way recognition can be unavailable, the card copy that says what turning the feature on adds, the helper signals behind them, a generated-audio fixture for the real recognition path, the headless fixture and user docs.

Out: the Settings voice practice with the floating bar, the live session, the text output window, plan and model pages, any new permission, any network recognizer.

## Acceptance Criteria

- [ ] AC-01: The welcome page has one voice check that runs before the feature is on and uses the live session's recognizer class (`LiveAgentSpeech`, on-device). What differs from a session is written in the report.
- [ ] AC-02: The words recognized are shown under a "You said" label in their own box, apart from the suggested prompt, which is labelled "Try saying". They update while the person speaks and are cleared on retry, cancel, page change and close.
- [ ] AC-03: Three outcomes have their own title and text: words recognized; sound heard but no words; no sound. Silence ends after 8 seconds instead of 18.
- [ ] AC-04: Recognition unavailable has a plain reason and a retry for each cause that can occur: Microphone or Speech Recognition not allowed, no on-device recognizer, no microphone input. Recognition is on-device, so there is no network or plan cause; the card says nothing leaves the Mac.
- [ ] AC-05: Words spoken in the check never reach a planner, the screen agent, the server, a log or disk: the check has no channel to them, and the words go only as a bounded display signal to the window that started the check. "Open Safari" is shown as words and nothing runs.
- [ ] AC-06: The microphone is released before any result is reported, on cancel, on close and on error; the card says it is off only in those states.
- [ ] AC-07: Before the check, the card says in one or two lines what **Turn on Persi Jarvis** adds: the shortcut, that it listens only after that shortcut is pressed, and what it can do.
- [ ] AC-08: Voice choice and sample reply, shortcut text, the permission rows and the scene words keep working.

## Approach

- Wire shape, frozen first: the practice event keeps `{event, signal}`. New string signals: `silence`, `noPermission`, `noRecognizer`, `noMicrophone`, and `said:<words>` (words at most 600 characters, one line). `missed` now means sound without words. `packages/contracts/src/ipc.ts` already types the renderer callback as `number | string`, so it does not change (pull request 1753 edits it).
- `native/live-control/LiveAgent.swift`: `VoiceCheckHearing` (pure: whether sound started, which signal a final, a timeout or a failure gives), used by `listenInline`; `said:` on partials and on the final, before the outcome and after the microphone is released. `LiveAgentSpeech.swift`: failure reasons as constants, and a `LIVE_SPEECH_FIXTURE`-only `startFixture` that feeds file buffers into `process` with their own clock.
- `native/live-control/tests/VoiceCheckAudio.swift` + `check.sh voicecheck`: `say`-made and synthesized clips through the real path.
- `packages/shared/src/liveAgent/protocol.ts`, `apps/desktop/src/preload.ts`: validate the new signals at each hop.
- `apps/web/src/components/settings/AskPersiHearingCheck.tsx` (new): pure `hearingCheckCopy` and the "You said" box. `HandsWelcome.tsx` keeps only state and one call. `AskPersiHero.tsx`: the prompt gets its "Try saying" label and is no longer emphasized as a result.
- Rejected: a new IPC channel or contract field (touches the other thread's file for no gain); a cloud recognizer (spend, privacy); showing the words only at the end (the person cannot see that it is working).
- Risk: the old boundary said no transcript leaves the helper. It moves on purpose to "only to the window that asked, never further"; the tests that pinned the old rule are rewritten to pin the new one.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Words are shown for both inline modes (welcome check and sample reply); the Settings practice bar is unchanged.
- D-02 "Sound" means the endpoint saw speech start above the room's background, the same rule a session uses.
- D-03 Scene words ("make it night") still change the hero picture; nothing else reacts to words.
### Open
- none

## Tasks

### T-01 Wire signals and validation
- AC: AC-04, AC-05 | Files: packages/shared/src/liveAgent/protocol.ts, packages/shared/src/liveAgent/liveAgent.test.ts, apps/desktop/src/preload.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/liveAgent.test.ts

### T-02 Helper outcomes and generated-audio fixture
- AC: AC-01, AC-03, AC-04, AC-05, AC-06 | Files: native/live-control/LiveAgent.swift, native/live-control/LiveAgentSpeech.swift, native/live-control/tests/AgentTests.swift, native/live-control/tests/VoiceCheckAudio.swift, native/live-control/tests/check.sh | Test: bash native/live-control/tests/check.sh agent && bash native/live-control/tests/check.sh voicecheck

### T-03 Welcome card
- AC: AC-02, AC-03, AC-04, AC-06, AC-07, AC-08 | Files: apps/web/src/components/settings/AskPersiHearingCheck.tsx, apps/web/src/components/settings/AskPersiHearingCheck.test.tsx, apps/web/src/components/settings/HandsWelcome.tsx, apps/web/src/components/settings/HandsWelcome.test.tsx, apps/web/src/components/settings/AskPersiHero.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/AskPersiHearingCheck.test.tsx apps/web/src/components/settings/HandsWelcome.test.tsx

### T-04 Headless fixture, docs and evidence
- AC: AC-02, AC-03, AC-04, AC-07, AC-08 | Files: apps/web/tests/hands-welcome/main.tsx, apps/web/tests/hands-welcome/verify.mjs, docs/user/computer-use.md | Test: node apps/web/tests/hands-welcome/verify.mjs <site> <evidence>
