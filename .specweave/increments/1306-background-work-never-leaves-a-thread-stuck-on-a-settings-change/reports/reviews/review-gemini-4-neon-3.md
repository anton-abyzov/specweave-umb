<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=3cca56b96d364e8d5bb15e1a1a3116d59a632032 at=2026-12-29T05:54:17.878Z -->
# Review: PR #2214 Ultrathink one-message (Round 3)
Verdict: ship · risk: low · 15 files · 0 findings
Reviewer context: new session

Reviewed commit: `3cca56b96d364e8d5bb15e1a1a3116d59a632032` (PR #2214 in `anton-abyzov/persi`, diff since Round 2 `3fae6d549ed43cfb2f827a5f01a06c749b396103` and full PR diff from `e11015a8f26a3f7580a4380bee3c675e7e42fc42`).
Reviewer model: `gemini-4-neon` (Google).

## Findings
None.

## Verification notes
- Round 2 high finding fixed (`apps/server/src/orchestration-v2/Orchestrator.ts:6669-6679`): `ultrathinkForOneMessage` now runs after `resolveMessageDispatchIntent` (`6645-6649`) and the late-steer rewrite (`6650-6668`). Its condition (`projection.runs.some(isBlockingRun) && dispatchMode.type !== "steer_active" && dispatchMode.type !== "restart_active"`) covers all five `MessageDispatchMode` variants and matches the non-`heldBehindLimit` branch of `shouldQueue` (`7004-7009`). The only later `dispatchMode` mutation (`6782`) is for `delegatedCompletion` (server/agent-created), which `ultrathinkForOneMessage` leaves untouched.
- Downstream reads in `dispatchMessage` verified: `modelSelection` (`6679`) and `commandText` / `dispatchText` (`6822-6826`, sourced from `oneMessage.text`) are used across `manualCreditBindingMatches`, `variantOnly`, `dispatchSteerIntoRun`, the queued path, and the immediate-start path. `dispatchSteerIntoRun` does not read `input.command.text` or `input.command.modelSelection`. Earlier `isNativeMaintenanceCommand(command)` checks agree because `applyClaudePromptEffortPrefix` leaves slash commands untouched.
- Round 2 nit fixed (`apps/server/src/orchestration-v2/QueueFollowsThread.ts:108-116`): `selectionAfterQueue` now uses `queuedRunsInDeliveryOrder(projection).findLast(...)`.
- Focused tests pass: `Orchestrator.ultrathink.test.ts` (4/4, including `late-start` and `held`), `ThreadLaunchService.test.ts` (76/76), `QueuedRunOrder.test.ts` (3/3), `HeldQueueRelease.test.ts` (10/10), `packages/shared/src/model.test.ts` (17/17).
