# Over-cut review: lane `server-a` (pass A)

- Increment: `1744-test-suite-signal-cleanup` (task T-12, round 2)
- Reviewer: Gemini 4 Neon (independent model family; lane audited by Claude)
- App repository: `/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode`
- Reference commit: `origin/main` (`00614f253`; PR #1465 on branch `1744-server-a` has not merged, so all pre-cut `server-a` tests are intact at `origin/main`)
- Date: December 9, 2026
- Full verdicts TSV: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/server-a/over-cut-verdicts-A.tsv`

## Summary counts

| Scope | Total | `clear` | `restore` | `restore-trim` | Restore + trim rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Held rows (`orchestration-v2/`) | 198 | 186 | 5 | 7 | 6.1% (12/198) |
| Applied sample (`orchestration-v2/`, seed 1744) | 40 | 40 | 0 | 0 | 0.0% (0/40) |
| **Combined** | **238** | **226** | **5** | **7** | **5.0% (12/238)** |

Applied-sample error rate: **0.0%** (0 / 40 sampled applied deletes across `apps/server/src/orchestration-v2/`).

## Patterns caught

- **Unlanded held folds (6 `restore-trim`, 1 `restore`):** held `fold` rows whose unique assertions are not yet present in their target tests on `origin/main` (`AcpAdapterV2.test.ts` unchanged/deleted v1 diff, `CodexAdapterV2.test.ts` pre-interval flush check, `ProviderContinuationService.test.ts` `queue_after_active` on `offer`, `ProviderFallbackWorker.unopenable.test.ts` `isBlockingRuntimeRequest` latest-run and message-capability cases, `ThreadPullRequestService.test.ts` `Option.none()` and positive `true` arms of `projectWorkspaceMatchesSnapshot`, and `ThreadTitleRegenerationService.test.ts` 4-attachment budget whose cross-lane fold target `ThreadTitleContext.test.ts` lacks any attachment test).
- **Explicit switch/allowlist arms merged as one branch (1 `restore`, 1 `restore-trim`):** `providerRequestKind` explicit `case "delete"` and `case "move"` -> `"file-change"` (`AcpAdapterV2.ts:1325-1327`) in `AcpAdapterV2.executeGrant.test.ts`, and the explicit `["completed", "interrupted", "failed", "cancelled"]` turn-end dismissal allowlist (`ProviderEventIngestor.ts:618-626`) in `ProviderEventIngestor.test.ts`.
- **Concurrency race, privacy redaction, and handoff sole guards (3 `restore`):** `diagnosingStdoutClose` broken-pipe stdin race guard (`PiRpc.ts:386,433`) in `PiAdapterV2.test.ts`, `logProviderTurnStartFailure` secret/error redaction on `Effect.logError` (`ProviderTurnStartLogging.ts:6-11`) in `ProviderTurnStartLogging.test.ts`, and `attempt.target.modelLabel` forwarding (`MachineLimitHandoff.ts:800-802`, also flagged for flake history) in `MachineLimitHandoff.test.ts`.

## Held rows: `restore` and `restore-trim` (12)

| Verdict | File | Describe path | Title | Occ | Reason |
| --- | --- | --- | --- | --- | --- |
| `restore-trim` | `apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.executeGrant.test.ts` | AcpAdapterV2 client terminal grants | $label: terminal allowed $terminalAllowed, after the turn $terminalAllowedAfterTurn | `1` | Keep delete and move rows (lines 569-570, at least one decision each): sole guard of providerRequestKind case delete/move -> file-change at AcpAdapterV2.ts:1325-1327; switch_mode/browse hit default command (covered by other/undefined) and AcpClientPolicy.test.ts:383-396 guards allowsExecute |
| `restore-trim` | `apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.test.ts` | acpToolCallDiffPatch | builds a patch per file from ACP v1 oldText/newText, with /dev/null for a new file | `1` | Unlanded fold: AcpAdapterV2.test.ts:299-318 does not yet cover the unchanged same.ts no-hunk branch (AcpAdapterV2.ts:1224-1231) or v1 delete (newText:''); fold those entries into line 299 before removing the acpToolCallDiffPatch wrapper test |
| `restore-trim` | `apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts` | CodexAdapterV2 assistant message streaming | makes accumulated assistant text visible after the bounded flush interval | `1` | Unlanded fold: CodexAdapterV2.test.ts:249-273 never asserts updates.length===0 before TestClock.adjust('50 millis') (ProviderTextDeltaCoalescer bounded buffering); fold that pre-interval assertion into line 260 before removing this case |
| `restore` | `apps/server/src/orchestration-v2/Adapters/PiAdapterV2.test.ts` | PiRpc early process exit | keeps the exit-code diagnosis when stdin breaks while exit is still pending | `1` | Sole guard of the diagnosingStdoutClose race guard at PiRpc.ts:386,433 preventing broken-pipe stdin writes from replacing the exit-code diagnosis; sibling case never fails stdin |
| `restore` | `apps/server/src/orchestration-v2/MachineLimitHandoff.test.ts` | limit handoff in the fallback sweep | asks with the target's model label, for the thread's notice | `1` | Sole guard of forwarding attempt.target.modelLabel onto LimitHandoffRequest at MachineLimitHandoff.ts:800-802 (line 178 only asserts undefined), plus flake-history keep rule |
| `restore-trim` | `apps/server/src/orchestration-v2/ProviderContinuationService.test.ts` | ProviderContinuationService | queues a continuation behind an active user run | `1` | Unlanded fold: target ProviderContinuationService.test.ts ('marks an adapter-buffered wake with the provider creation source') does not yet assert dispatchMode.type==='queue_after_active' on ProviderContinuationRequests.offer; fold that assertion before deleting |
| `restore` | `apps/server/src/orchestration-v2/ProviderEventIngestor.test.ts` | ProviderEventIngestorV2 | dismisses only native questions and Claude forms when a provider turn ends with %s | `1` | ProviderEventIngestor.ts:618 explicitly allowlists ['completed','interrupted','failed','cancelled']; dropping interrupted/failed/cancelled removes the sole guards against zombie waiting questions on non-completed turn ends |
| `restore-trim` | `apps/server/src/orchestration-v2/ProviderFallbackWorker.unopenable.test.ts` | a pending request | holds a thread only when it really waits | `1` | Unlanded fold: blockingRuntimeRequest.test.ts:38-80 only tests orphan/prior runs and lacks the live-on-latestRunId (true) and shell pendingRuntimeRequest message-capability (false) assertions for isBlockingRuntimeRequest; fold both into line 38 before deleting |
| `restore` | `apps/server/src/orchestration-v2/ProviderTurnStartLogging.test.ts` |  | * | `1` | Sole test calling logProviderTurnStartFailure (ProviderTurnStartLogging.ts:6-11, used at RunExecutionService.ts:1829) and asserting privacy redaction (private-auth-token, private-project, failures) on the Effect.logError payload |
| `restore-trim` | `apps/server/src/orchestration-v2/ThreadPullRequestService.test.ts` | ThreadPullRequestServiceV2 project guard | rejects a pull-request result when the project was deleted before dispatch | `1` | Unlanded fold: sole guard of Option.none() returning false in projectWorkspaceMatchesSnapshot (ThreadPullRequestService.ts:85-91); fold this expect into ThreadPullRequestService.test.ts:134 before removing the standalone case |
| `restore-trim` | `apps/server/src/orchestration-v2/ThreadPullRequestService.test.ts` | ThreadPullRequestServiceV2 project guard | accepts a pull-request result while the project root is unchanged | `1` | Unlanded fold: sole guard of projectWorkspaceMatchesSnapshot returning true for an unchanged workspace root (ThreadPullRequestService.ts:85-91); fold this expect into ThreadPullRequestService.test.ts:134 before removing the standalone case |
| `restore` | `apps/server/src/orchestration-v2/ThreadTitleRegenerationService.test.ts` | formatThreadTitleContext | retains at most four attachments from the newest messages | `1` | Sole test in the repository guarding the 4-attachment budget (first plus three newest) at apps/server/src/textGeneration/ThreadTitleContext.ts:93-104; fold target ThreadTitleContext.test.ts is in another lane and lacks it |
