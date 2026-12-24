# Thread status follow-ups: counts, leaked running nodes, PR watcher false green, composer spinner

## Problem

Increment 1778 (PR #1530, `f43f4a867`, v1.1.74) made the thread list row truthful. Its final result left five items open. Code maps for each are in `reports/maps/`.

1. **Counts.** The Threads pane header still says "N working" for a parent that only waits on children (`apps/web/src/studio/shellModel.ts:609-656`), and `aggregateProjectAttention` still sets `root.working` from any descendant (`packages/client-runtime/src/state/projectAttention.ts:487-495`). The sidebar project rows and the Overview already count each thread's own run (`reports/maps/counts.md`), so they need no change.
2. **Leaked nodes.** On M5, 53 nodes and 62 turn items are still open on runs that ended (45 are Codex to-do lists, which Codex never closes). Run finalization closes only the root node and the run's subagent nodes, and no sweep looks at a run after it ends (`reports/maps/leaked-nodes.md`).
3. **PR watcher false green.** At 00:46:50 UTC on December 11, 2026 the watcher said "All 5 checks passed on 1bf6ec5" for PR #1530. The five were skipped report-only jobs, and the `Checks` workflow was queued with no jobs yet, so it was not in the check list at all (`apps/server/src/orchestration-v2/pullRequestWatch.ts:65-67`, `reports/maps/pr-watcher.md`).
4. **Composer ring.** The grey ring left of Send in the owner's screenshot was not identified.
5. **M5 was not verified on v1.1.74.**

## Scope

In: the header counts and `root.working`; a server reconciliation for open nodes and items on ended runs; in-flight workflows as pending checks and "skipped is not passed" in the watcher and the PR chip; identifying the composer ring; verifying the released fixes on M5.

Out: Overview row words and nested-thread counting (predates #1530, changes which rows the Overview lists); mobile and iOS "Waiting on"; required checks from other apps that have not reported (needs the base branch's required list); redrawing the context meter (it is not a busy state); a generic close of every node at run end in `RunExecutionService.ts` (hot path; the sweep covers it).

## Acceptance Criteria

- [ ] AC-01: The Threads pane header counts a row as "working" only for its own run or its own background wait. A row kept in Working only by its children is counted as "N waiting on threads". The two figures add up to the Working group's rows.
- [ ] AC-02: `aggregateProjectAttention` sets `root.working` from the root's own run only and reports descendants in `descendantWorking`. A waiting-only parent still groups under Working when no delegation map is passed.
- [ ] AC-03: A server sweep settles nodes and turn items that are still open on a run that ended at least 10 minutes ago (and runless nodes under an ended root turn). It appends `node.updated` and `turn-item.updated` events through the event sink. It leaves alone: open app-owned and native subagent rows, background-capable items, pending runtime requests, deleted threads, threads another machine owns.
- [ ] AC-04: The sweep runs at server start and every 5 minutes, does nothing while an update hold is on, commits nothing on a second pass over the same data, and does not move a thread's updated time.
- [ ] AC-05: A GitHub Actions workflow run that is queued or in progress on the pull request's head appears as a pending check, so the watcher does not report "checks passed" and keeps polling. A host without check suite data still reads the pull request.
- [ ] AC-06: A gate with no successful check (all skipped or neutral) is not reported as passed by the watcher, and the thread's PR chip does not read "passing" for it.
- [ ] AC-07: The composer ring is identified with evidence in `reports/composer-ring.md`, and a false busy state is either fixed or ruled out.
- [ ] AC-08: On M5 with a released build containing PR #1532 (v1.1.75 or later), the brand thread and the retention child are not stranded, and headless screenshots in `reports/` show the list reading Waiting on N, Stalled or Result not read. Each code fix has unit tests.

## Shipping floor and evidence limits

On December 23, 2026, the Board reconciliation corrected the version requirement in AC-08. The original target was v1.1.74. All thread, screenshot and unit test requirements remain. [v1.1.74](https://github.com/anton-abyzov/specwithcode/releases/tag/v1.1.74) shipped the earlier list changes. Its commit `686f5b63a` predates [PR 1532](https://github.com/anton-abyzov/specwithcode/pull/1532) and lacks the leaked-node reconciler. [v1.1.75](https://github.com/anton-abyzov/specwithcode/releases/tag/v1.1.75), published December 11, 2026 at 04:42 UTC, was the first release containing merge `13d45472d`. The release commits `d2af5e1d2` and `53a86c6cb` for v1.1.75 and [v1.1.81](https://github.com/anton-abyzov/specwithcode/releases/tag/v1.1.81) share reconciler blob `424674b2f7e0857bb7226a6c575610be65b5d447`.

On December 12, 2026 the isolated headless Threads pane displayed “Result not read” on the original brand row. Seven modules matched v1.1.81. The corrected read-only follow-up covered 115 M5 threads and found no competing or held runs, lost work, active plans, pending provider tasks or runtime requests. Both original threads had zero open nodes and turn items. See the [M5 capture and audit](reports/m5-ac08-list.md).

The render bypassed the packaged desktop, server shell assembly, RPC and workspace wiring. It establishes current pane behavior only. No historical v1.1.74 run was verified. The live thread audit establishes the runtime outcome. The separate headless pane capture establishes the visible label on the same thread. Neither is proof of historical v1.1.74 behavior.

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
- D-01 The header shows two figures, "N working · M waiting on threads", following 1778 D-01 (waiting parents stay in the Working group).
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

### T-05 Review, merge, confirm release and verify M5 on a build containing the fix
- AC: AC-08 | Files: [.specweave/increments/1779-thread-status-followups/reports/] | Test: gh pr checks
