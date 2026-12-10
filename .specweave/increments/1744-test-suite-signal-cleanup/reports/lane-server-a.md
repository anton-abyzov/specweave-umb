# Lane server-a: `apps/server/src/orchestration-v2` (task T-06)

December 9, 2026. Audited at `529580a60` of `anton-abyzov/specwithcode`, then rebased onto `main` after #1455, #1454, #1449 and #1450 merged. PR [#1465](https://github.com/anton-abyzov/specwithcode/pull/1465), branch `1744-server-a`.

## Counts

| | Before | After |
|---|---:|---:|
| Test files | 306 | 303 |
| Static cases (`inventory.mjs`) | 3,382 | 3,341 |
| Executed tests passed (CI server shards) | 4,658 | 4,594 |
| Skipped | 18 | 18 |
| Sum of file seconds in CI | 851.9 | 816.2 |

"Before" executed and seconds are from baseline run 48385620367 at `268b32b73`. "After" are from run 48417772658 at `792017cb3`, whose six server shards all passed. Static "after" includes the 14 new missing-coverage tests.

## Five slowest files (CI seconds)

| File | Before | After | Cases cut |
|---|---:|---:|---|
| `testkit/OrchestratorReplayFixtures.integration.test.ts` | 233.1 | 146.3 | none |
| `Adapters/AcpAdapterV2.test.ts` | 87.8 | 104.5 | none (all cuts held) |
| `testkit/ProviderSwitch.integration.test.ts` | 71.9 | 99.7 | none |
| `Adapters/AcpAdapterV2.executeGrant.test.ts` | 65.7 | 50.7 | none (trim held) |
| `CardAnswerProvenance.integration.test.ts` | 32.9 | 27.6 | none (the one cut was held after the addendum) |

None of the five lost a case in this PR, so their changes are runner noise between two shard layouts. The replay fixtures and the two ACP files are replay or real-process integration tests, which the rubric keeps. The cuts that would shorten `AcpAdapterV2.test.ts` (3 duplicates) and the `executeGrant` table trim (8 generated rows, each one spawning a mock agent) wait for the over-cut review.

## What was applied

47 `delete` rows: 53 cases, 1 table row and 4 whole files (`ClaudeAdapterV2.advisor.test.ts`, `ClaudeResultSubtype.test.ts`, `ClaudeReplayMismatchMessage.test.ts`, `responseStyleDelivery.test.ts`). By category: duplicate 19, copy-style 16, trivial 5, source-grep 2, heuristic 2, tooling 1, stale 1, exotic-edge 1.

There were 8 hand trims of wording-only assertions, in `AdvisorBrief`, `ProjectCommands.names` (2), `PromptSuggestionReactor`, `RunFailureBreaker`, `ClaudeIdleCompactionReactor` and `ThreadManagementService`. `AdvisorBrief` had two trim rows; neither was held.

knip showed 8 exports whose only users were the removed tests. All 8 are still used inside their own file and lost only `export`: `FAILED_RUN_BREAKER_LIMIT`, `LOST_WORK_CLAUDE_ROUTES`, `LOST_WORK_WAKE_PROMPT`, `PROMPT_SUGGESTION_MAX_LENGTH`, `claudeAdvisorItemTitle`, `claudeAdvisorModelFromUsage`, `claudeResultSubtypeMessage` and `codexSignInExpiredMessage`. Production behaviour is unchanged. knip's `--exports` pass on `apps/server`: 1,101 unused exports on `529580a60`, 1,109 before the un-exports. The plain `knip:check` fails the same way on `main` (17 unused files outside this lane), so its export step never ran.

`check-refs.mjs` found no references, and no `shardWeights.json` entry named a deleted file.

## Held for the over-cut review (T-12)

`ledger/server-a/chunk-NN.over-cut-review.tsv` holds 170 deletes, 21 trims and 7 folds. They cover the adapters' protocol translation, sessions, fallback and limit handoff, orchestration and projections, and permissions. It includes:

- 13 trims moved there by hand because they touch protocol, session state or a case with flake history. The `executeGrant` permissions table is among them.
- 1 fold whose target (`textGeneration/ThreadTitleContext.test.ts`) is in another lane.
- 6 applied cuts restored and held after the over-cut addendum (December 9, 22:10 UTC):
  - `MachineLimitHandoff` "asks with the target's model label": has flake history, so the keep rule for flaky cases applies.
  - `CardAnswerProvenance` "names this machine, never the calling one": pattern 4.
  - `ThreadPullRequestService` "discovers a repository from a project shell": pattern 4.
  - `CodexShellEnvironment` "drops the process identity": pattern 3, it decides what leaves the machine.
  - `ClaudeAdapterV2` thinking summaries `resume=true` row: pattern 2.
  - `assistantStreaming` "holds streaming text until the full response completes": pattern 2.

The other 47 applied rows were checked against the four patterns. None is a round-trip twin, an allowlist row or the sole direct test of a gate helper.

28 `fix` rows are listed in the applied ledgers and were not changed.

## Cross-check

There were 11 cross-check readers, one per 5 chunks, each re-reading 10% of the cut rows (at least 3 per group). They sampled 34 rows and agreed with all 34 (100%), reversing none. Files: `ledger/server-a/crosscheck-chunk-*.tsv`.

## Method

There were 55 readers of about 4,500 lines each. The three adapter files over 11,000 lines were split by line range. Every reader read each case and the production code it runs, and named a replay fixture as a twin only after confirming that the fixture drives the branch. No reader confirmed a fixture twin for a cut in the big adapter files: the ACP fixtures (`acp_elicitation`, `grok_*`) do not drive the rollback, fork, usage or cgroup branches those files test.

Files from #1455 (`ProjectionStore.slowQueries.test.ts` and two fixture files) were audited after it merged. The slow-queries test now guards the query plan, not elapsed time, which the rubric keeps as a documented performance guard. The fixture files hold no cases. No cuts.

## Missing coverage

14 tests were added in #1465 (under 60 lines each). Each failed when its production branch was broken and passes on the intact code. 16 more gaps are listed for T-13 in `reports/missing-coverage.md` under "Lane server-a".

## Verification

- All 46 touched test files pass one at a time locally.
- Run 48417772658 (head `792017cb3`): all server, web, packages and security jobs passed. The typecheck gate found 1 new diagnostic: the new `codexFileChangeApprovalGuard.test.ts` imported from `vitest` instead of `vite-plus/test` (TS2307). That was fixed in `675f23bb2`.
- Run 48428932617 (head `675f23bb2`): 16 of 19 jobs passed, including typecheck, all six server shards, web, packages and security. Release, mobile native and fleet were still waiting for macOS runners after 90 minutes. The PR's own run skips those three because the diff touches only server test files, and the PR showed CLEAN.
- Merged as `fe852e37e` (squash), December 9, 2026. Not yet done: the full `Checks` run on `main` after the merge.

## Follow-up: cleared over-cut rows (PR #1496)

Both over-cut review passes found 0 errors in a sample of 40 applied cuts, so nothing was restored. PR [#1496](https://github.com/anton-abyzov/specwithcode/pull/1496), branch `1744-server-a-cleared`, applied the rows cleared in `ledger/server-a/over-cut-cleared-AB.tsv`. It merged as `72fbcd2a1` on December 10, 2026, after the full `Checks` dispatch [48456505170](https://github.com/anton-abyzov/specwithcode/actions/runs/48456505170) passed all 19 jobs.

| | Before | After |
|---|---:|---:|
| Test files | 303 | 299 |
| Static cases | 3,341 | 3,207 |
| Executed tests passed (CI server shards) | 4,594 | 4,431 |
| Sum of file seconds in CI | 816.2 | 728.6 |

The "before" executed count and seconds come from run 48417772658, on the first lane PR.

Applied: 163 of the 182 cleared rows. That is 134 cases, 30 table rows and 4 whole files: `Adapters/AcpAdapterV2.permissionOptions.test.ts`, `GrokOrchestratorV2.live.test.ts`, `ProviderTurnTokenUsage.test.ts` and `V1ImportBoundary.test.ts`.

| Category | Rows |
|---|---:|
| duplicate | 112 |
| each-row | 30 |
| trivial | 4 |
| type-redundant | 3 |
| stale | 3 |
| proof-harness | 3 |
| source-grep | 2 |
| heuristic | 2 |
| dead-export | 2 |
| one-off-fix | 1 |
| exotic-edge | 1 |

A local `resolve` helper in `ClaudeAdapterV2.test.ts` was left unused by the cuts and was removed by hand.

Skipped: the 19 cleared `trim` rows, listed in `ledger/server-a/over-cut-cleared-skipped-trims.tsv`. Each is a hand edit inside a protocol, session or recovery table, and `apply.mjs` does not apply trims, so they wait for a later pass.

The 7 folds were not cleared and stay held, with the remaining held deletes and trims.

knip found 7 more unused exports in `apps/server` (1,159 before, 1,166 after). All 7 are still used inside their own file and lost only `export`, with no behaviour change: `acpPostSettleMonitorPromptShouldSuppress`, `autoResumeByDefault`, `cancelOpenCodePromptAdmission`, `claudeAiConnectorEnvironment`, `cursorModelUnavailableDetail`, `upsertProviderTurn` and `windowsTaskkillResultIsSuccess`. The last one is in `provider/acp/AcpSessionRuntime.ts`, outside this lane.

`check-refs.mjs` found no references. All 71 edited test files pass one at a time.
