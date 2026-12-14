# Fix Codex account-switch restart wedge and stale background work

## Problem

When a user signs into Codex with a different OpenAI account outside Persi, Persi detects the account switch and dispatches automatic continuation prompts for usage-limited Codex threads, yet every Codex turn can immediately fail in a permanent wedge:

1. Live M5 forensics on December 14, 2026 showed a shared `codex app-server` (PID 4927, started December 12) retained a settled command item (`exec-ec0e5178-6bc6-40df-9be2-caa58a230d6c`, from December 12 2:25 PM EST on un-archived thread `tidebreak-solo-realism-dec12-1`) in `runningCommandItemsByTurn` / `settledTurns` 34 hours after its process exited without an `item/completed` notification.
2. `CodexAdapterV2` never handles `thread/closed` notifications and never reconciles settled `runningCommandItemsByTurn` entries against `thread/backgroundTerminals/list`, so `hasPendingBackgroundWork` stayed permanently `true`.
3. `runtimeLayer.ts` omits `layerProviderSessionManagerProvided` when constructing `UsageLimitRecoveryWorker.layer`, leaving `sessionManager` as `Option.none()` in production so `replacementPending` gating never ran.
4. `ProviderSessionManager.replacementPending` only inspects `replaceWhenIdle` and ignores `restartRequired`. Once the first continuation ran on the stale process and tripped `codex_auth_changed` (`restartRequired` non-null), every subsequent turn hit `ProviderSessionOpenError` ("Persi restarts it when the turns and background work still running on it finish. Send this message again then.") indefinitely.

## Scope

In:
- `CodexAdapterV2` handling of `thread/closed` notifications to prune settled turn background-work state for closed native threads.
- Optional `reconcileBackgroundWork` hook on `ProviderAdapterV2SessionRuntime`, implemented in `CodexAdapterV2` via `thread/backgroundTerminals/list` (bounded timeout, fail-safe on transient errors, prunes settled commands whose thread is not found or whose terminal is no longer listed).
- `ProviderSessionManager` invoking `reconcileBackgroundWork` before checking `hasPendingBackgroundWork` in `entryBusy`, `open` (`restartRequired` and `replaceWhenIdle`), and `releaseIfStillIdle`, and updating `replacementPending` to check both `restartRequired` and `replaceWhenIdle`.
- `runtimeLayer.ts` providing `layerProviderSessionManagerProvided` to `UsageLimitRecoveryWorker.layer`.
- `UsageLimitRecoveryWorker` gating `message.dispatch` resumes on `replacementPending` (covering `:acct:`, `:signin:`, `:onsignin:`, and limit-recovery resumes).
- Regression tests covering all four root causes and end-to-end recovery.

Out:
- Manual or automated restarts of the currently running M5 Persi instance (the user can click "Restart M5 to update" to clear the wedged process).
- Release orchestration (handled by the 6-hour scheduled release).

## Acceptance Criteria

- [ ] AC-01: When `CodexAdapterV2` receives a `thread/closed` notification for a native thread, settled turns and their retained `runningCommandItemsByTurn` / `runningDynamicToolsByTurn` entries for that thread are pruned so `hasPendingBackgroundWork` returns `false` without dropping active turns.
- [ ] AC-02: `CodexAdapterV2.reconcileBackgroundWork` verifies settled `runningCommandItemsByTurn` entries via `thread/backgroundTerminals/list` (bounded timeout); entries whose thread returns `"thread not found:"`, whose process exited, or whose `processId` is absent or no longer listed are pruned, while genuinely listed terminals and transient RPC failures remain preserved.
- [ ] AC-03: `ProviderSessionManager` invokes `reconcileBackgroundWork` before checking `hasPendingBackgroundWork` in `open` (`restartRequired` / `replaceWhenIdle`), `replacementPending`, and `releaseIfStillIdle`, and `replacementPending` returns `true` for busy sessions with either `restartRequired` or `replaceWhenIdle`.
- [ ] AC-04: `runtimeLayer.ts` wires `layerProviderSessionManagerProvided` into `UsageLimitRecoveryWorker.layer` so `replacementPending` runs in production, and `UsageLimitRecoveryWorker` holds `message.dispatch` resumes (including `:acct:`, `:signin:`, `:onsignin:`) while `replacementPending` is `true`, then dispatches once the process can be replaced.

## Approach

1. `apps/server/src/orchestration-v2/ProviderAdapter.ts`: add optional `reconcileBackgroundWork?: Effect.Effect<void>` to `ProviderAdapterV2SessionRuntime`.
2. `apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts`:
   - Register `client.handleServerNotification("thread/closed", ...)` to add the native thread to `unloadedThreads` and prune settled turn command/tool tracking under `turnTerminalizationPermit`.
   - Implement `reconcileBackgroundWork` querying `thread/backgroundTerminals/list` once per settled native thread with retained command items (paginated with a page/cycle cap and 5s timeout), pruning only snapshotted settled items confirmed gone (`"thread not found:"`, process exit, missing `processId`, or unlisted `processId`) under `turnTerminalizationPermit`.
3. `apps/server/src/orchestration-v2/ProviderSessionManager.ts`:
   - Run `reconcileBackgroundWork` (catching defects/errors) inside `entryBusy` and `releaseIfStillIdle`, and reuse `entryBusy` in `open`'s `restartRequired` branch.
   - Update `replacementPending` to check both `restartRequired` and `replaceWhenIdle`.
4. `apps/server/src/orchestration-v2/runtimeLayer.ts`: provide `layerProviderSessionManagerProvided` to `UsageLimitRecoveryWorker.layer`.
5. `apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.ts`: gate any `message.dispatch` command (not only `:acct:`) on `replacementPending` while keeping `ACCOUNT_RESUME_SPACING_MS` scoped to `:acct:`.
6. Tests: `CodexAdapterV2.test.ts`, `ProviderSessionManager.test.ts`, `UsageLimitRecoveryWorker.subscriptionChange.test.ts`, and `runtimeLayer.test.ts`.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Reconcile settled background commands via a dedicated optional `reconcileBackgroundWork` hook rather than unconditionally inside `hasPendingBackgroundWork` -> keeps fast in-memory checks and replay tests intact while guaranteeing live verification before session replacement, restart refusal, and idle release (reversible).
- D-02 Fail-safe on transient `thread/backgroundTerminals/list` timeout/error -> preserves live background work during slow Codex replies instead of prematurely recycling the process (reversible).
### Open
- none

## Tasks

### T-01 Handle `thread/closed` and implement settled background-work reconciliation in `CodexAdapterV2`
- AC: AC-01, AC-02 | Files: [apps/server/src/orchestration-v2/ProviderAdapter.ts, apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts] | Test: `pnpm --filter @specweave-studio/server exec vitest run src/orchestration-v2/Adapters/CodexAdapterV2.test.ts`

### T-02 Reconcile background work and check `restartRequired` in `ProviderSessionManager`
- AC: AC-03 | Files: [apps/server/src/orchestration-v2/ProviderSessionManager.ts, apps/server/src/orchestration-v2/ProviderSessionManager.test.ts] | Test: `pnpm --filter @specweave-studio/server exec vitest run src/orchestration-v2/ProviderSessionManager.test.ts`

### T-03 Wire `ProviderSessionManagerV2` into `UsageLimitRecoveryWorker` and gate resumes on `replacementPending`
- AC: AC-04 | Files: [apps/server/src/orchestration-v2/runtimeLayer.ts, apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.ts, apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.subscriptionChange.test.ts, apps/server/src/orchestration-v2/runtimeLayer.test.ts] | Test: `pnpm --filter @specweave-studio/server exec vitest run src/orchestration-v2/UsageLimitRecoveryWorker.subscriptionChange.test.ts src/orchestration-v2/runtimeLayer.test.ts`
