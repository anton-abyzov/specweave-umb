# Reduce archive and folder checks during project navigation

## Problem

On the sanitized 1774 profile the first compact archive constructs 1,263 detailed summaries and returns 216. The 1855 T-47 prototype reduced the isolated median from 1,069 to 381 ms. The current-folder check prepares a move across 3,417 summaries when the project view needs existence and layout. Both compete with the first visible conversation.

## Scope

Optimize these two reads during navigation. Preserve the compact output, the full archive, snapshot semantics, mixed-version peers and all move safety checks. Keep the memory and signed release targets with 1774 and 1855. No database migrations, live data, remote reconfiguration or release requests.

## Acceptance Criteria

- [ ] AC-01: Compact archive requests select retained threads before expensive summaries. Ordered wire results, pins, alternating active and archived ancestry, forks, coordinator overrides, deleted rows and full snapshot reads remain correct. A compact request cannot populate the full sweep cache.
- [ ] AC-02: The routine opt-in health check on the current project folder still reports missing paths, files, protection and layout without loading all threads. Full checks, different destinations, Stop and moves still examine the required threads.
- [ ] AC-03: Measure equivalent old and new builds headlessly on isolated copies of 1774. Report first and repeat request costs, overlap with history, page pauses, trusted project and thread clicks and outstanding 3× gaps.

## Approach

Use the same TypeScript lineage policy as wire compaction and select small pages in the existing transaction. Keep full reads independent. An optional health hint on the existing folder request lets older peers continue returning their full answer. Limit the hint to the routine current-root read, leaving user-initiated changes intact. Check regressions before implementing and compare identical sanitized inputs.

## Decisions

### Asked
- none

### Defaulted
- Preserve the existing compact inventory. The separate Settings restoration and machine routing issues from the 1774 handoff remain tracked in 1855.

### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Preselect archived thread IDs for compact reads
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellCompaction.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellSnapshotCache.store.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellCompaction.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ShellSnapshotCache.store.test.ts apps/server/src/orchestration-v2/ShellCompaction.test.ts apps/server/src/orchestration-v2/ProjectionStore.test.ts apps/server/src/ws.test.ts

### T-02 Keep project health separate from a folder move
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectFolderHealth.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectFolderHealth.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectFolderChange.test.ts apps/web/src/studio/useProjectFolderHealth.test.tsx apps/web/src/components/studio/ProjectFolderChange.test.tsx

### T-03 Compare the two builds and record the remaining delays
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1861-project-archive-folder-reads/reports/navigation.md, .specweave/increments/1861-project-archive-folder-reads/reports/navigation.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1861-project-archive-folder-reads/reports/navigation.json'))"

### T-04 Prove an omitted archive page does no detailed reads
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts

Extend the existing SQL trace test. An archive with only unpinned nested rows must issue zero detailed page statements on the compact path. A retained entry should need one page, and the ordinary caller must still see the entire archive.

### T-05 Run the archive regression for both stores with the test runner's table API
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellSnapshotCache.store.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ShellSnapshotCache.store.test.ts

Compare the changed-file lint output against the base and retain the SQLite and memory coverage.

### T-06 Verify the project workspace requests folder health on its own machine
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.threads.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectWorkspace.threads.test.tsx apps/web/src/studio/useProjectFolderHealth.test.tsx apps/web/src/components/studio/ProjectFolderChange.test.tsx

Reproduce the failed web shard for the workspace and make the component test require the full health request. Preserve the machine, project, root and missing-folder assertions. Keep the explicit change dialog on full checks.

### T-07 Cover folder health when the current path cannot be used
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectFolderChange.test.ts apps/web/src/components/studio/ProjectWorkspace.threads.test.tsx apps/web/src/studio/useProjectFolderHealth.test.tsx apps/web/src/components/studio/ProjectFolderChange.test.tsx apps/web/src/studio/workspaceGuidanceToast.test.ts

Check the current path when missing, replaced by a file or inside managed workspaces. Verify the health response and that none of the three reads thread summaries. Run the health, workspace, guidance and explicit move tests together.
