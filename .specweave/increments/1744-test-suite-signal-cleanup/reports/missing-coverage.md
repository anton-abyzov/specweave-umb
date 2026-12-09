# Missing end-to-end coverage (task T-04, increment 1744)

Three journeys have no deterministic automated check on every PR or nightly. Each scenario below would run headless against a private test home with the replay provider and finish in under two minutes. None was added in this pass, because the shared scenario host (a two-server fixture) is what the removed `studio-logical-projects` scripts used and it needs its own increment.

1. **Handoff between two servers.** Start two servers with private homes, create a thread with a replay-provider reply on the first, hand it off, and assert the second shows the same history and the first marks it moved. Today only `src/handoff` unit tests cover it.
2. **Review round.** Start a server with the replay provider as author and reviewer, run one review round on a small diff, and assert the findings card appears and a second round is counted. Today nothing covers it.
3. **Update.** Install the previous build into a private home, offer the current build through a local release feed, run the update, and assert the version changed and the data survived. Today `linux-update-proof.yml` runs on dispatch only and failed 6 of 15 runs; `verify-release.mjs` covers release metadata, not the update itself.

Partly covered: pairing a machine has the fleet test job but no run between two real servers.

## Lane web-a

- `apps/web/src/components/chat/AccessRequestCard.tsx` (`PendingAccessRequestPanel`, `acceptBlockedOn`): no test renders the prompt with `acceptBlockedOn`; Allow and Always-allow must be disabled, Deny enabled, person-only note shown. Smallest test: render with a machine name and assert those three.
- Same file: a failed `answerAccessRequest` must reach `accessRequestFailureMessage`; Success or interrupt shows nothing. Smallest test: mock `useAtomCommand` with Failure then Success.

## Lane server-a (`apps/server/src/orchestration-v2`, task T-06)

The audit readers found these high-consequence paths with no test. 14 small ones got a test in PR #1465. Each of those tests failed when its production branch was deliberately broken, and passes with the branch intact.

Added in #1465:

- `EffectWorker.ts` `isNonRetryableProviderTurnControlFailure`: the teardown-in-progress and already-interrupted or already-stopped patterns, which keep Stop on a dead turn from retrying until the run looks stuck.
- `ContextOverflowRecoveryWorker.ts` `recoveryCapReached`: expiry of the 6-hour cap window.
- `DeferredThreadResolution.ts`: the pinned, auto-settle-disabled, moved and access-card blockers, and the events that invalidate a deferred settle.
- `messageSenderNote.ts`: linked-machine and provider messages never count as the person's, and the routine sender note.
- `Adapters/codexFileChangeApprovalGuard.ts` `rejectNotification` (new test file): a rejection with no item id revokes narrower approvals.
- `Adapters/codexFileChanges.ts` `codexPermissionsApprovalPrompt`: every special path kind and glob pattern is labelled, so a whole-disk grant stays visible.
- `ProjectCommands.ts` `onlyIfDefaultModelUnset` refusal.
- `Adapters/ClaudeAdapterV2.ts` `makeClaudeQueryOptions`: team rules that refuse Chrome remove `--chrome`.
- `ProviderFallbackWorker.ts` spend-credits gate: a wrong Codex pool and a workspace limit type both refuse paid credits.
- `Adapters/AcpRegistryAdapterV2.ts`: an ENOENT from a deleted worktree cwd stays retryable instead of reading as not installed.
- `ThreadSettlementService.ts`: an Azure DevOps ssh key matches the project's https key, so an open PR is not taken as foreign.
- `ThreadLiveEventCoalescer.ts`: the forced flush at 512 pending updates.
- `ProviderRuntimeRecoveryService.ts`: a pending access card is cancelled when its run is recovered.
- `RuntimePolicy.ts`: a conversation whose project cannot be read fails closed to no shell (1687 AC-05).

Still open (over 60 lines, or needs a harness change; for T-13):

- `Adapters/AcpAdapterV2.ts:1490` `modelUnavailableTurnFailure`: a Copilot turn that only says the model is unavailable must fail with `model_unavailable`, not complete. About 40 lines with the mock agent.
- `Adapters/AcpAdapterV2.ts:7998` `nativeHistoryInvalidFailure` with `restored: false`: a fresh session must not blame saved history.
- `Adapters/ClaudeAdapterV2.ts` `openQuery` background-work branch: when the CLI stays in plan mode with background work running, the turn must be refused with `ClaudeBackgroundWorkBlocksQueryReplacementError` and the work kept. About 25 lines.
- `Adapters/ClaudeAdapterV2.ts` `reconnectStudioMcp`: no test calls `reconnectMcpServerIfDown`, so a reused process could stay without studio tools after a 401. About 40 lines.
- `Adapters/CodexAdapterV2.ts:645` `permissionsResponseFromDecision`: nothing asserts the reply to `item/permissions/requestApproval` (accept, accept for session, decline). About 25 lines in the fileChanges scenario.
- `Adapters/OpenCode2AdapterV2.ts` `stopLeftoverRequests`: a hanging `permission.list` on resume must not block the resume.
- `Adapters/OpenCodeAdapterV2.ts` `respondToRuntimeRequest`: refusals for an unknown id, an empty answer or a missing decision.
- `Adapters/piStudioMcpExtensionSource.ts` tool_call hook: the deny path and the per-runtime-mode confirm gating. The MCP bridge headers and registration also have no behavioural test.
- `Adapters/PiAdapterV2.ts` `piUiResponse`: a decline or cancel of a Pi confirm. A swapped mapping would turn a decline into an approval.
- `AttachmentClaims.ts` `claimPendingAttachments`: the type-mismatch and `claim.ok === false` branches.
- `ProviderContinuationService.ts:216-222`: the retry-check-failed branch, which could drop a delegated result. The 5 s backoff cap is also untested.
- `ProviderSessionManager.ts` `closeInstance`: another instance's sessions stay open, and an open in flight for the logged-out instance is stopped with its MCP credential revoked. Under 60 lines but needs the eager-open harness.
- `packages/contracts/src/cardAnswerProvenance.ts` `isPersonAnswer`: no direct unit test (outside this lane), yet it gates ask_user answers, secret saves and access grants.
- `Orchestrator.ts:5730`: `restart_active` must drop `startOnly` and `authorityEndsAt` from a steered restart.
- `ThreadWorkspaceRestore.ts`: `BranchMissing` with no checked repositories, worktree-set members that end `BranchMissing` or `Failed`, and the no-folder project branch.
- `UsageLimitRecoveryWorker.ts`: no worker test sets a fenced project (`projectExecutionIsFenced`), so a thread could auto-resume mid-migration. About 20 lines plus a testkit change.
