# Tighten Persi Jarvis voice check startup and intro

## Problem

Round 4 review of increment `1913-jarvis-welcome-voice-check` (merged in PR #1765, `90951efc1e`) identified two remaining discrepancies with AC-04 and AC-07:

1. In inline voice-check mode (`reportRecognizerFailure = true`), if macOS on-device speech recognition becomes unavailable between the preflight `LiveAgentSpeech.available` check and `LiveAgentSpeech.listen()`, `listen()` enters `recover(source, "recognizer", recognition: true)`. On the first authorized retry, `recover()` invokes `onMic?(false)` before scheduling a retry, causing `AgentVoiceCheck.listenInline` to stop and report `noMicrophone` instead of `noRecognizer`.
2. The resting welcome introduction in `AskPersiHearingCheck.tsx` wraps to four lines at 960 px instead of the requested one or two lines.

## Scope

In:
- Inline voice-check startup recognizer unavailability in `native/live-control/LiveAgentSpeech.swift` and regression tests in `native/live-control/tests/AgentTests.swift`.
- Shortened resting welcome intro copy in `apps/web/src/components/settings/AskPersiHearingCheck.tsx`, updated unit tests (`AskPersiHearingCheck.test.tsx`, `HandsWelcome.test.tsx`), and headless line-count and mobile-wrapping verification in `apps/web/tests/hands-welcome/verify.mjs`.

Out:
- Live session microphone recovery (`reportRecognizerFailure = false`), permission-specific failures, real mic route/format/start/no-buffer failures, cancellation, and unrelated welcome wizard steps.

## Acceptance Criteria

- [ ] AC-01: In inline check mode only (`reportRecognizerFailure = true`), a missing recognizer after successful preflight emits a single `noRecognizer` failure before generic `onMic(false)` ends the check, while preserving permission-specific outcomes (`noPermission`), real microphone failures (`noMicrophone`), cancellation, and normal live-session recovery retries (`reportRecognizerFailure = false`). Covered by an authorized startup failure regression test.
- [ ] AC-02: The resting welcome intro fits in 1 or 2 lines at 960 px while preserving the shortcut, microphone opt-in ("stays off until..."), and purpose (click and type in any app), verified headlessly for rendered line count at 960 px and clean mobile wrapping at 390 px.

## Approach

- `native/live-control/LiveAgentSpeech.swift`: Add a pure helper `immediateRecoveryFailure(reportRecognizerFailure:recognition:authorized:)` invoked inside `recover(...)` right after `silenceEngine()` and before `recovery.retry` / `onMic?(false)`. When `reportRecognizerFailure && recognition && authorized`, immediately emit `onFailure?(Self.noRecognizer)` and return without calling `onMic?(false)` or scheduling a retry. Expose an internal test seam `recoverForTesting` (or injectable recognizer/authorization seam compiled under `LIVE_SPEECH_FIXTURE` / `TEST` or internal method) so `AgentTests.swift` exercises the real `LiveAgentSpeech` callback ordering for authorized inline startup failure, unauthorized inline failure, real mic failure, cancellation, and normal live recovery.
- `apps/web/src/components/settings/AskPersiHearingCheck.tsx`: Shorten resting welcome copy to 2 lines at 960 px while keeping shortcut, purpose, and mic opt-in.
- `apps/web/tests/hands-welcome/verify.mjs`: Measure rendered line count via `Range.getClientRects()` on the welcome intro text (`<= 2` lines at 960 px, no horizontal overflow at 960 px or 390 px, clean wrapping at 390 px).

## Tasks

### T-01 Inline startup recognizer failure and regression test
- AC: AC-01 | Files: native/live-control/LiveAgentSpeech.swift, native/live-control/tests/AgentTests.swift | Test: bash native/live-control/tests/check.sh agent && bash native/live-control/tests/check.sh voicecheck /Users/anton/.specwithcode/evidence/1919-jarvis-voice-check-followup/voicecheck

### T-02 Shorten welcome intro and verify rendered line count headlessly
- AC: AC-02 | Files: apps/web/src/components/settings/AskPersiHearingCheck.tsx, apps/web/src/components/settings/AskPersiHearingCheck.test.tsx, apps/web/src/components/settings/HandsWelcome.test.tsx, apps/web/tests/hands-welcome/verify.mjs | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/AskPersiHearingCheck.test.tsx apps/web/src/components/settings/HandsWelcome.test.tsx
