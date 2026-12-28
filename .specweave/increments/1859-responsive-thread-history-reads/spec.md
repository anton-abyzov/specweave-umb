# Keep local thread history responsive during background reads

## Problem

On M5 the same history request took 44 ms alone, 308 ms while locating one thread's rules and 1,793 ms during the first progress read for a hundred threads. [Desktop traces](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1855-responsive-local-navigation/reports/first-input.md) link these calls to the time when a new conversation opens. [Isolated server runs](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1855-responsive-local-navigation/reports/navigation-reads.md) show 2,154 detailed summaries per rules lookup and a 1.77 s timer stall during file change detection.

## Scope

Remove competing history scans from the two read paths used while opening a thread. Preserve rule selection and progress, including the classification of documentation and the existing rollbacks and pagination. No data migration, routing, auth changes, client changes, change to a real folder move or user session. The separate project health check and signed release comparisons remain tracked in parent 1855.

## Acceptance Criteria

- [x] AC-01: Selecting the folder for one thread reads no global shell snapshot. Use the worktree only for a live active thread in that project. Preserve the project folder fallback for absent, deleted, archived, mismatched and unbound threads, the project-only behavior, and safe error handling.
- [x] AC-02: Classifying changes avoids scanning unrelated items in long threads, preserves the newest-first cursor and returns the same answers for documentation, code, subagents and rolled-back changes. Guard the plan on the real schema, including after statistics are present. Check how large pages affect other requests.
- [x] AC-03: On the sanitized profile, verify matching history and RPC responses, zero whole-list summaries for a thread rule check, at least 3× faster median competing history reads in both affected scenarios and a lower peak timer delay during first progress. Measure application clicks separately and preserve a negative control.

## Approach

Use the existing point read for a thread and check project and archive state before using its worktree. Test file change index selection and scheduling on fresh private processes. Use the existing type and status index only if the actual plan and full workload improve. Compare headless builds in alternating order. Stop only the fixture processes.

## Decisions

### Asked
- none
### Defaulted
- Reuse the measured baseline and isolate server changes from the separate project health and client work.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Restrict folder rule lookup to the selected thread
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/ws.test.ts

Cover the selected worktree, project fallback and ineligible threads. Preserve lookup failure behavior. Keep code for the other environment and session handlers unchanged.

### T-02 Limit the file change read during first progress
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgressService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgressService.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ThreadIncrementProgressService.test.ts

Check real query plans and the cursor on more than one page. Preserve ordering on ties, ignored rollbacks and status. Inspect the worst synchronous group as well as individual statements. Use a regression test for index choice or unrelated item reads.

### T-03 Repeat the competing reads and compare content and responsiveness
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1859-responsive-thread-history-reads/reports/competition.md, .specweave/increments/1859-responsive-thread-history-reads/reports/competition.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1859-responsive-thread-history-reads/reports/competition.json'))"

Run focused checks and build the server. Compare the same profile and calls with content assertions, record load and timer delays and keep the full folder check as a control. Keep proof distinct from the next signed desktop run.

### T-04 Close review gaps in folder rules and longer edit histories
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgressService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgressService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ThreadIncrementProgressService.test.ts apps/server/src/ws.test.ts

Check ineligible, foreign and failed thread reads and avoid a lookup for an absent project. Record a diagnostic on failed classification. Keep pagination and rollback behavior for sparse and dense edits, including more than fifty changes buried under tool outputs. Check real plans before and after SQLite statistics, the count plan and tied ordinal boundaries.
### T-05 Recheck response equivalence and latency on the reviewed revision
- AC: AC-02, AC-03 | Files: .specweave/increments/1859-responsive-thread-history-reads/reports/review-competition.md, .specweave/increments/1859-responsive-thread-history-reads/reports/review-competition.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1859-responsive-thread-history-reads/reports/review-competition.json'))"

Rerun targeted competing requests and trusted clicks with the final build. Exercise the 51-edit case, verify that membership checks precede payload access with and without statistics and record the dense case cost. Keep any losses visible.

### T-06 Bound repeated work on long documentation histories
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgressService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgressService.test.ts, .specweave/increments/1859-responsive-thread-history-reads/reports/long-edits.json, .specweave/increments/1859-responsive-thread-history-reads/reports/long-edits.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ThreadIncrementProgressService.test.ts apps/server/src/ws.test.ts

Avoid rebuilding the entire edit membership set per ordered page. Guard both real indexes with statistics, rollback filtering and a long history. Check the 51-edit case with a long unrelated tail, dense documentation histories, actual RPC handling and a loaded profile after the revision. The observed SQLite bytecode belongs in evidence because instruction layout changes with the SQLite version.
