# 1599 Automatic Board Completion

## Problem

The Board puts increments with finished tasks into In review until SpecWeave records completion. A watched merge silently ends the watch, so the owner may never get the follow-up needed to close it. Ledger entries and linked threads can also push explicitly parked increments back into Active.

## Scope

Wake the owner of a watched delivery when its linked pull requests have merged and its increment is ready for a closure pass. Keep SpecWeave's verify and independent review gates and make no changes to existing task ledgers or existing increment statuses.

## Acceptance Criteria

- [ ] AC-01: When all linked delivery PRs merge and at least one watch remains, the owning thread with a linked, task-complete, unparked increment receives one closure follow-up. The owner checks current ACs, verification and post-verify independent review before running normal SpecWeave completion.
- [ ] AC-02: Open, closed-without-merge, unknown and stacked sibling PRs without merge evidence, incomplete increments, and ineligible threads do not trigger closure.
- [ ] AC-03: Explicit planned and backlog increments stay Planned and paused increments stay outside Active and In review, even with existing ledger work or linked threads. Status and task history remain intact.
- [ ] AC-04: Document parking with SpecWeave 3.2.6 and the scope of merge follow-up.

## Approach

Use the existing PR watch wake, which atomically ends the delivery watches and queues a turn. Resolve the owner's bound increment through the Plan service. The owner runs the complete command in the owning checkout and publishes the scoped increment state. Use the Board's existing copy selection and completed state to show the result. Preserve ledger and thread promotion only for increments without an explicit parking status.

## Decisions

- Use the existing watched-PR authorization (including when another linked PR merges last) for the closure follow-up. Unwatched merges and unresolved delivery evidence require the owner's existing workflow.
- Keep the Paused indicator and its Blocked group. Use the existing pause and resume commands.

## Review

- Reviewer: cross-family
- Required: yes

## Tasks

### T-01 Return watched delivery to its owner and honor explicit parking
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PullRequestWatchReactor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestClosure.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestClosure.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoardIncrement.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.view.test.tsx, repositories/anton-abyzov/specwithcode/docs/studio/plan-progress.md, repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadSettlementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadSettlementService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/pullRequests/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DeferredThreadResolution.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DeferredThreadResolution.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/runtimeLayer.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardIncrementView.tsx, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardIncrementView.test.tsx | Test: pnpm exec vp test run apps/server/src/orchestration-v2/pullRequestClosure.test.ts apps/server/src/project/ProjectBoard.test.ts apps/server/src/project/IncrementCopies.test.ts apps/server/src/project/ProjectBoardIncrement.test.ts apps/web/src/studio/projectBoardModel.test.ts apps/web/src/components/studio/shell/BoardPane.view.test.tsx apps/server/src/orchestration-v2/ThreadSettlementService.test.ts apps/server/src/orchestration-v2/DeferredThreadResolution.test.ts apps/server/src/orchestration-v2/runtimeLayer.test.ts apps/web/src/components/studio/shell/BoardPane.test.tsx apps/web/src/components/studio/shell/BoardIncrementView.test.tsx
