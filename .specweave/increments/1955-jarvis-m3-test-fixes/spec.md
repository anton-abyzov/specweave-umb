# Persi Jarvis: fix the ten problems from the M3 test

## Problem

Anton tested Persi Jarvis on M3 on December 18, 2026 (evening, US Eastern), on what he believes is v1.3.8, and reported ten problems. One photo exists: `reports/m3-welcome-photo.jpg` (the Welcome to Persi Jarvis window with "Try the mic" looking disabled and a single "Speech Recognition, Allow" row).

Each problem is one story with its own task, its own acceptance criterion and its own worker thread. This increment is the shared ticket map. It holds no code of its own.

## Scope

In: the ten stories M3-01 to M3-10 below and the reply and approval story M3-12 (M3-11 is the release check, tracked outside this increment), each verified against the released build and current `main`, fixed in its own branch and pull request, with a regression test.

Out: the GPT-Live voice layer itself (increment 1953), Persi Jarvis on Windows (increment 1954), any change to consent rules other than D-05, spending defaults or permissions resets.

## Acceptance Criteria

- [ ] AC-01 (M3-01), (M3-02): "Try the mic" on the welcome screen can be used again after a try ends, fails or is refused. It never stays disabled or silent with no way back. (M3-02) A voice permission row stays visible after Allow and shows its real state (allowed, turned off in System Settings, blocked, not asked). It does not vanish when macOS grants it.
- [ ] AC-03 (M3-03): Choosing a cloud speech choice does not force Apple Speech Recognition access first, unless Apple speech is really used; when it is the backup, the screen says so before asking.
- [ ] AC-04 (M3-04): Settings and setup state which model does each job (plans and acts, hears, speaks). One job never shows two competing "Recommended" marks. Every recommendation is backed by a recorded measurement or capability check, and the reason is one click away.
- [ ] AC-05 (M3-05), (M3-06): The app states plainly what a ChatGPT plan covers and what needs an OpenAI API key, per job, and never asks for a key for something the plan already covers. (M3-06) After "Agree and Continue" with a saved key, the key is used. The app does not ask for it again and does not fall back to Mac speech silently.
- [ ] AC-07 (M3-07): Once enabled, the microphone stays on for the second and later requests and for answers to Persi Jarvis's questions, until the owner stops it (D-05).
- [ ] AC-08 (M3-08), (M3-09): "GitHub" and "Persi" are recognized in spoken requests such as "Open GitHub releases page for Persi", without changing ordinary words. (M3-09) A request that names its target clearly (for example the Persi releases page) runs without an unnecessary question about which repository.
- [ ] AC-10 (M3-10): Stage timings for a spoken request on the released build are measured against the reference product's documented behaviour, and each gap is either closed or recorded with its cause.
- [ ] AC-12 (M3-12): A simple question gets one short reply in a bubble that fits its text, said once. "Can you hear me?" is answered at once with no screenshot. Persi Jarvis never asks in prose whether to send, pay or delete. The approval card states the step and, when it is known, its effect or why it asked. Approval stays a click on Approve on this Mac: a spoken "yes" never approves. No safety verdict, timer or OS prompt changes.

## Approach

One worker thread per story, assigned by the project coordinator. Each worker:

1. Reproduces on the released build and on current `main`, and records the cause with file and line.
2. Sends the files and lines it will edit to the integration owner before editing, and stays out of other stories' lines.
3. Fixes in its own branch from `origin/main`, with a regression test that fails without the fix, and opens its own pull request.
4. Records evidence on its own task only: `specweave task done T-NN 1955 -e "<commit, tests, proof>"`.

The integration owner (the "Persi Jarvis for Mac" thread) keeps this map, resolves file overlaps, owns M3-04, and runs the shared review, CI and merge order. Increment 1953's branches (`1953-jarvis-gpt-live-voice`, `1953-jarvis-plan-voice`) are not to be edited by story workers; overlaps are listed in Decisions.

Known overlaps with 1953 (unmerged):

- `apps/desktop/src/liveAgent/LiveAgentSession.ts`: 1953 fixes a held final lost when the helper mutes right after it (commit `34f5fddf4a`). M3-07 must check whether that is its bug before fixing.
- `apps/web/src/components/settings/jarvisSpeech.ts`, `SpeechBackendChoice.tsx`, `LiveAgentSettings.tsx`, `HandsWelcome.tsx` and `apps/server/src/liveAgent/LiveAgentConfig.ts`: 1953 adds a third speech choice and a display setting there. Story workers branch from `main` and keep edits small; the integration owner rebases 1953 over them.

## Decisions

### Asked
- D-01 One ticket and one thread per problem → yes (owner, through the coordinator, December 19, 2026 UTC).
- D-05 The microphone stays on once the owner enables it, until he stops it → yes (owner, decision card, December 19, 2026 UTC: "It should not be turned off after each question... you just enable it and talk or whatever, unless you stop it."). This supersedes the one-press-per-request rule of increment 1915 (AC-03, D-02, D-04) and is the one consent rule change this increment makes. The pill shows the listening state the whole time. Stops that remain: his own stop, a missing permission, the cloud speech cap and gate, and 2 minutes of quiet, which ends only the mic and says why (the idle stop is the thread owner's default, not asked).
### Defaulted (change any before sw-do)
- D-07 December 29, 2026: 11 criteria regrouped into 8 to fit the criterion cap of `specweave verify`. AC-02 is now part of AC-01, AC-06 part of AC-05 and AC-09 part of AC-08. Every clause is kept word for word and nothing was dropped.
- D-06 Reply and approval design (M3-12) follows the owner's reference screenshot of December 19, 2026 UTC for the reply only: a short, separate, high-contrast reply under the bar. The bar's own layout and copy stay with M3-07. Approval rules are not loosened: the screenshot shows no approval, so the card only gains wording. The planner is not told to act on its likeliest guess for a person, conversation or account. The hearing reply reuses the setup wording "Yes, I can hear you.".
- D-02 Stories are tasks of this one increment, not ten increments, so the board shows them together.
- D-03 Merge order: story pull requests merge first as they pass review and CI; 1953 is rebased over them.
- D-04 Validation on M3 itself needs the owner at M3 or a worker there; until then each story's proof limit says "not re-tested on M3".
### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: yes

## Tasks

### T-01 M3-01 Try the mic can be used again
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-01' -1)"

### T-02 M3-02 Voice permission rows stay and show their state
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiVoiceRows.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiVoiceRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/verify.mjs | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-02' -1)"

### T-03 M3-03 No forced Apple Speech access for a cloud choice
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiAccess.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiHearingCheck.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiHearingCheck.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiReadiness.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiReadiness.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/speechAccess.ts, repositories/anton-abyzov/specwithcode/native/live-control | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-03' -1)"

### T-04 M3-04 Say which model does which job and back each recommendation
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiPlan.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvisModelRoles.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvisModelRoles.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-04' -1)"

### T-05 M3-05 Say what the plan covers and what needs a key
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/JarvisSpeechSetup.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechKeyWhy.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvisSpeech.ts | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-05' -1)"

### T-06 M3-06 Use the saved key after consent
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvisSpeech.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentConfig.ts | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-06' -1)"

### T-07 M3-07 Microphone works after the first request
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/native/live-control | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-07' -1)"

### T-08 M3-08 Recognize GitHub and Persi
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/native/live-control, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-08' -1)"

### T-09 M3-09 No unnecessary repository question
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-09' -1)"

### T-10 M3-10 Measure latency and parity on the released build
- AC: AC-10 | Files: .specweave/increments/1955-jarvis-m3-test-fixes/reports/latency-parity.md | Test: test -s .specweave/increments/1955-jarvis-m3-test-fixes/reports/latency-parity.md

### T-12 M3-12 Short replies and a clear approval card
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/native/live-control, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='M3-12' -1)"

### T-13 M3-07 and M3-12 Explain continuous listening and keep partial mic checks local
- AC: AC-07, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiVoiceRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/verify.mjs, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/quickAnswers.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/quickAnswers.ts | Test: test -n "$(git -C repositories/anton-abyzov/specwithcode log origin/main --oneline --grep='1955: clarify mic consent and keep mic checks local' -1)"
