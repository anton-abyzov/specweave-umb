# Thread status follow-ups: counts, leaked running nodes, PR watcher false green, composer spinner

## Problem

Increment 1778 (PR #1530, `f43f4a867`, v1.1.74) made the thread list row truthful. Its final result left five items open. The original code maps named below were not tracked. The [reassessment](reports/closure-reassessment.md) cites the shipped files directly.

1. **Counts.** The Threads pane header still says "N working" for a parent that only waits on children (`apps/web/src/studio/shellModel.ts:609-656`), and `aggregateProjectAttention` still sets `root.working` from any descendant (`packages/client-runtime/src/state/projectAttention.ts:487-495`). The sidebar project rows and the Overview already count each thread's own run (`reports/maps/counts.md`), so they need no change.
2. **Leaked nodes.** On M5, 53 nodes and 62 turn items are still open on runs that ended (45 are Codex to-do lists, which Codex never closes). Run finalization closes only the root node and the run's subagent nodes, and no sweep looks at a run after it ends (`reports/maps/leaked-nodes.md`).
3. **PR watcher false green.** At 00:46:50 UTC on December 11, 2026 the watcher said "All 5 checks passed on 1bf6ec5" for PR #1530. The five were skipped report-only jobs, and the `Checks` workflow was queued with no jobs yet, so it was not in the check list at all (`apps/server/src/orchestration-v2/pullRequestWatch.ts:65-67`, `reports/maps/pr-watcher.md`).
4. **Composer ring.** The grey ring left of Send in the owner's screenshot was not identified.
5. **M5 was not verified on v1.1.74.**

## Scope

This increment covers the shipped header counts, `root.working`, reconciliation of stranded nodes and items, handling of pending and skipped checks, identification of the composer ring from source, and release and test evidence. The December 29 amendment below transfers the remaining M5 checks to [2120](../2120-m5-thread-status-evidence/spec.md).

Out: Overview row words and nested-thread counting (predates #1530, changes which rows the Overview lists); mobile and iOS "Waiting on"; required checks from other apps that have not reported (needs the base branch's required list); redrawing the context meter (it is not a busy state); a generic close of every node at run end in `RunExecutionService.ts` (hot path; the sweep covers it).

## Acceptance Criteria

The [task ledger](ledger.jsonl) supplies the status of these criteria. The [evidence](reports/closure-reassessment.md) identifies the released behavior and the limits of the checks.

- AC-01: The header distinguishes a thread's own work from waiting for children. Under the shipped #1843 grouping, its figures count Working and Waiting separately. Background waits such as CI are in Waiting. The header says “waiting on threads” for child-only waits and “waiting” for mixed waits.
- AC-02: `aggregateProjectAttention` sets `root.working` from the root's own run only and reports descendants in `descendantWorking`. A waiting-only parent groups under Waiting even with no delegation map.
- AC-03: A server sweep settles nodes and turn items that are still open on a run that ended at least 10 minutes ago (and runless nodes under an ended root turn). It appends `node.updated` and `turn-item.updated` events through the event sink. It leaves alone: open app-owned and native subagent rows, background-capable items, pending runtime requests, deleted threads, threads another machine owns.
- AC-04: The sweep runs at server start and every 5 minutes, does nothing while an update hold is on, commits nothing on a second pass over the same data, and does not move a thread's updated time.
- AC-05: A GitHub Actions workflow run that is queued or in progress on the pull request's head appears as a pending check, so the watcher does not report "checks passed" and keeps polling. A host without check suite data still reads the pull request.
- AC-06: A gate with no successful check (all skipped or neutral) is not reported as passed by the watcher, and the thread's PR chip does not read "passing" for it.
- AC-07: Identify the control beside Send from the shipped composer and meter code and determine whether run state drives it. Record the result in [the composer report](reports/composer-ring.md). The original screenshot comparison remains unverified in 2120.
- AC-08: Establish that a published release includes the reviewed #1532 fixes and that each code fix has unit tests. The historical M5 outcome and all screenshot claims are excluded from this result and tracked in 2120.

## December 29, 2026 scope amendment

The board owner's instruction is to close only shipped, reviewed behavior and carry unverified work forward by name. This amendment preserves the original targets below. It changes no product behavior and makes no assertion that a missing check passed.

**AC-01, AC-02 and D-01.** Version 1.1.75 shipped [#1532](https://github.com/anton-abyzov/persi/pull/1532). The original header counted a row's own run or background wait as working. Child-only waits counted as “waiting on threads”. The two figures summed to the Working group. A waiting-only parent stayed in Working without a delegation map. [#1843](https://github.com/anton-abyzov/persi/pull/1843) then deliberately split the groups in [1732](../1732-cross-surface-thread-status-dependencies/spec.md). The newer classification above supersedes the old grouping, while the distinction between parent and descendant activity remains.

**AC-07 and AC-08.** [2120, Verify the shipped Threads pane and recover M5 evidence](../2120-m5-thread-status-evidence/spec.md), owns the outstanding original screenshot comparison, the brand and retention threads' state on M5, the original audit and isolated pane artifacts, and a headless packaged-app check of the list. The original target was a released M5 build containing #1532, with neither thread stranded and a screenshot showing “Waiting on N”, “Stalled” or “Result not read”. The audit and isolated render are historical reports only, **not independently verified here**. The packaged-app check was **not run**. Neither the task status nor a green verification receipt supplies this evidence.

## Shipping floor and evidence limits

On December 23, 2026, the Board reconciliation corrected the version requirement in AC-08. The original target was v1.1.74. That amendment retained all thread, screenshot and unit test requirements. [v1.1.74](https://github.com/anton-abyzov/persi/releases/tag/v1.1.74) shipped the earlier list changes. Its commit `686f5b63a` predates [PR 1532](https://github.com/anton-abyzov/persi/pull/1532) and lacks the leaked-node reconciler. [v1.1.75](https://github.com/anton-abyzov/persi/releases/tag/v1.1.75), published December 11, 2026 at 04:42 UTC, was the first release containing merge `13d45472d`. The release commits `d2af5e1d2` and `53a86c6cb` for v1.1.75 and [v1.1.81](https://github.com/anton-abyzov/persi/releases/tag/v1.1.81) share reconciler blob `424674b2f7e0857bb7226a6c575610be65b5d447`.

The December 12, 2026 account says an isolated headless Threads pane displayed “Result not read” on the original brand row and seven modules matched v1.1.81. It reports a read-only audit covering 115 M5 threads with zero open nodes and turn items on both original threads. The cited reports and images are absent from this checkout.

The isolated render bypassed the packaged desktop, server shell assembly, RPC and workspace wiring. It cannot establish packaged behavior. No historical v1.1.74 run was verified.

## Approach

1. **Counts** (`shellModel.ts`, `projectAttention.ts`): one classifier `workingShare(root, delegation)` returning `"own" | "children" | null`, used by both header branches. `AttentionRoot` gains `descendantWorking`.
2. **Reconciler** (new `apps/server/src/orchestration-v2/LeakedNodeSettlement.ts`, wired in `server.ts` beside `StrandedSubagents`): a bounded SQL read on the active-node partial index, a pure planner, and one `commitCommand` per thread with a fixed command id and an in-transaction precondition. Status follows the item when it is already terminal, else the run (`failed` run gives `interrupted` node). Also the Codex adapter closes its to-do list when the turn completes, which stops most new leaks.
3. **PR watcher** (new `apps/server/src/pullRequest/gitHubWorkflowSuites.ts`): read `checkSuites` on github.com, keep `github-actions` suites with a workflow run, append one pending check per suite that is not completed. `pullRequestWatch.ts` requires at least one success. `classifyPullRequestChecks` returns `"none"` without a success.
4. **Composer ring**: evidence only.

**Is the reconciler a data migration? No.** No schema change, no `effect_sql_migrations` entry, no row rewritten outside the event path. It appends events the same way `StrandedSubagents` and `OrphanedRuns` do, and a replay gives the same rows. It does catch up once per machine on first start (about 53 nodes and 62 items on M5).

Rejected: rewriting projection rows directly (diverges on replay); a "passed" wake for all-skipped gates (the incident); a new `ProjectionRecoveryKind` (two more branches in an 8,000-line file).

Risk: settle events must not move 51 old threads to the top of the list or postpone their auto-archive. The sweep keeps the thread's updated time.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 As shipped in #1532 the header showed "N working · M waiting on threads", following 1778 D-01 (waiting parents stayed in the Working group). Superseded by #1843 as recorded above.
- D-02 A pull request where every check is skipped gets no "checks passed" wake. Merge readiness is then the agent's own check.
- D-03 The context meter keeps its ring. Redrawing it as a pie is a recommendation in the report, not part of this PR.
### Open
- none

## Tasks

### T-01 Header counts and root.working
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/threadSubagents.test.ts apps/web/src/studio/shellModel.test.ts packages/client-runtime/src/state/projectAttention.test.ts

### T-02 Leaked node reconciler and Codex to-do close
- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LeakedNodeSettlement.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LeakedNodeSettlement.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/LeakedNodeSettlement.test.ts

### T-03 PR watcher: pending workflows, skipped is not passed
- AC: AC-05, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/pullRequest/gitHubWorkflowSuites.ts, repositories/anton-abyzov/specwithcode/apps/server/src/pullRequest/gitHubWorkflowSuites.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/pullRequest/gitHubPullRequestJson.ts, repositories/anton-abyzov/specwithcode/apps/server/src/pullRequest/GitHubPullRequestProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestWatch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestWatch.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/pullRequest/pullRequestDetail.logic.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/pullRequestWatch.test.ts apps/server/src/pullRequest/gitHubWorkflowSuites.test.ts

### T-04 Composer ring evidence
- AC: AC-07 | Files: [.specweave/increments/1779-thread-status-followups/reports/composer-ring.md] | Test: test -f .specweave/increments/1779-thread-status-followups/reports/composer-ring.md

### T-05 Review, merge and confirm release and test coverage (M5 verification continues in 2120)
- AC: AC-08 | Files: [.specweave/increments/1779-thread-status-followups/reports/] | Test: gh pr checks
