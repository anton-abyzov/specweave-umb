# Board card kinds, filters and recurring work

## Problem

A Marketing filter exists, but Anton cannot isolate social posts awaiting approval, distinguish his own tasks, or share that view.

## Scope

Extend the project Board and its metadata contract. Preserve existing increment workflow and approval controls.

## Acceptance Criteria

- [ ] AC-01: Six work kinds have distinct labeled chips. Agents can supply an explicit kind in increment metadata. Old increments remain readable.
- [ ] AC-02: Kind and status filters intersect, survive reload, and accept a shareable URL.
- [ ] AC-03: One lightweight card represents an enabled marketing routine across runs. A visible increment representing the same work takes precedence.
- [ ] AC-04: A human approval is distinguished from other review work.
- [ ] AC-05: Inspect light and dark desktop and phone mockups before implementation. Verify the implemented behavior and obtain project-track review and green CI.

## Approach

Extend the existing card projection and Board filters. Derive the current routine state from the scheduler and thread; never create an increment per occurrence. Owner task requires explicit attribution.

## Decisions

One routine card keeps the backlog bounded by the number of schedules.

## Tasks

### T-01 Design and inspect four mockups
- AC: AC-05 | Files: mockup and evidence in thread folder | Test: headless Chrome, desktop and phone in both themes

### T-02 Implement kinds, filters and routine cards
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/keychainToken.pipe.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/keychainToken.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/launchIncrement.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardNeedsYou.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardWorkKind.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/useBoardFilter.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/projects.$projectKey.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardFilterSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneThreads.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneThreads.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useBoardIncrementRoute.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useBoardIncrementRoute.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectBoard.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.ts | Test: focused Board tests

### T-03 Verify, review and merge
- AC: AC-05 | Files: spec and ledger | Test: project review and PR gate
