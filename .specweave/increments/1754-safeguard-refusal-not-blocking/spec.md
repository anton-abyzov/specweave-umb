# A safeguard refusal on one session never blocks the rest of SpecWithCode

## Problem

On December 9, 2026 the `cyber-security` project coordinator on M5 (Claude Code, Opus 5.5, native session `3829dabc-e976-4f45-91e8-9625b1e3b598`) sent a message that the model's safeguards declined. The owner dropped that request. The app handled the refusal as a generic API failure:

- The Claude Agent SDK reported it with a `model_refusal_no_fallback` system frame and an assistant frame with `stop_reason: "refusal"`. The adapter read neither. It stored `{"class":"provider_error","code":"api_error","message":"Claude gave up after repeated API errors."}`.
- The card said "The coordinator did not answer. Claude gave up after repeated API errors." with "Retry last message". Retry sends the declined message again.
- The declined turn stayed in the native session. Every later Claude turn on that thread resumed the same session and failed the same way: run 39 (December 10) and run 55 (December 18, a different message) both ended with the same refusal text on session `3829dabc`. The coordinator only answered on other providers (runs 40 to 54 and 56 to 66).
- A `provider_error` counts as a provider error on the status page, lets "Continue where you left off" replay the run in the same session, and lets the Auto routing escalation resend the task on a stronger model.

Live state (read with `db query`) shows no other thread failed because of it: in the hour after the refusal, the only `api_error` failures were this thread's own two runs.

## Scope

In: the Claude adapter recognizes a safeguard refusal; the failure carries its own code and plain words; nothing resends the declined message automatically; the thread's next Claude turn opens a fresh native session with the earlier history and without the declined run; the status page does not count it against the provider; the coordinator card and thread error say the message was declined.

Out: changing, weakening or routing around any provider safeguard; resending a declined message; a new failure class on the wire (older peers decode the class as a closed set); removing a declined message from what other providers receive as history; deleting any session history.

## Acceptance Criteria

- [x] AC-01: A Claude turn whose latest top-level assistant frame has `stop_reason` `refusal` fails with class `provider_error`, code `safeguard_refusal`, `retryable: false` and the declined-message sentence, not "Claude gave up after repeated API errors."
- [x] AC-02: A failure with that code is not continuable (`isContinuableProviderFailure` is false, so no "Continue where you left off" replay), and the Auto routing escalation does not resend the task on another model.
- [x] AC-03: The status page does not count a thread whose latest failure is a safeguard refusal as a provider error.
- [x] AC-04: When any earlier run on the provider thread's current native session ended in a safeguard refusal, the next turn opens a fresh native session, and the history handed to that provider thread leaves out its declined runs. Refusals stored before this change (code `api_error` beside the CLI's refusal sentence) are read the same way. Earlier history stays, and nothing is deleted from the app's records.
- [x] AC-05: The coordinator card for this failure leads with "The model declined this message.", offers no retry of the declined message, and still offers Switch model.
- [x] AC-06: The `cyber-security` coordinator on M5 answers again with its history intact.

## Approach

1. `packages/shared/src/orchestrationV2ThreadError.ts`: `SAFEGUARD_REFUSAL_FAILURE_CODE`, `SAFEGUARD_REFUSAL_MESSAGE`, `isSafeguardRefusalFailure`, `isSafeguardRefusalMessage`; `isContinuableProviderFailure` returns false for it.
2. `apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`: record the refusal from the latest top-level assistant frame's stop reason; the turn then fails with the refusal failure. The `model_refusal_no_fallback` notice is not read, because it does not say whether the main turn or a subagent was declined.
3. `apps/server/src/orchestration-v2/ProviderTurnStartService.ts`: next to `nativeHistoryInvalid` (the existing "this session fails identically, open fresh" path), a `safeguardRefused` condition keyed on the current native session id, and a history filter that drops the declined runs from the handoff.
4. `apps/server/src/orchestration-v2/TaskRoutingEscalationWorker.ts` and `apps/server/src/statusPage/catalog.ts`: skip a thread whose `lastError` is the refusal sentence. The thread shell carries the class and the message, not the code.
5. `apps/web/src/studio/coordinatorFailure.ts` and `apps/web/src/components/studio/CoordinatorFailureCard.tsx`: title, no retry button.

Rejected: a new failure class (breaks older peers); pinning the session head with `resumeSessionAt` (the turn input does not carry the previous turn's cursor, and a first-turn refusal has none); reading the native transcript to find the rewind point (path and format coupling).

Risk: a fresh session receives a summary of the earlier history. If the earlier history is what the safeguard flagged, the next turn is declined again and the card says so; nothing loops, because no path resends by itself.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 class stays `provider_error`, the code carries the cause → default (same pattern as `local_storage` and `native_history_invalid`).
- D-02 a declined run is left out only of history handed to the provider thread that declined it → default (history sent to other providers is unchanged).
- D-03 the three runs stored before this change are read by their text, not rewritten → default (no data migration).
### Open
- none

## Tasks

### T-01 Shared code, message and predicates
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/orchestrationV2ThreadError.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/orchestrationV2ThreadError.test.ts | Test: pnpm --filter @specweave-studio/shared exec vitest run src/orchestrationV2ThreadError.test.ts

### T-02 Claude adapter classifies the refusal
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts | Test: pnpm --filter specweave-studio exec vitest run src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts -t "safeguard"

### T-03 Fresh native session after a refusal, without the declined runs
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/safeguardRefusal.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/safeguardRefusal.test.ts | Test: pnpm --filter specweave-studio exec vitest run src/orchestration-v2/safeguardRefusal.test.ts

### T-04 No escalation, no provider error on the status page
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/TaskRoutingEscalationWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/TaskRoutingEscalationWorker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/statusPage/catalog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/statusPage/StatusMonitor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/statusPage/statusPage.test.ts | Test: pnpm --filter specweave-studio exec vitest run src/orchestration-v2/TaskRoutingEscalationWorker.test.ts src/statusPage/statusPage.test.ts

### T-05 Coordinator card says declined and offers no retry
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorFailureCard.tsx | Test: pnpm --filter @specweave-studio/web exec vitest run src/studio/coordinatorFailure.test.ts

### T-06 Confirm the cyber-security coordinator on M5
- AC: AC-06 | Files: .specweave/increments/1754-safeguard-refusal-not-blocking/reports/coordinator-state.md | Test: specwithcode db query on the coordinator's runs after December 10
