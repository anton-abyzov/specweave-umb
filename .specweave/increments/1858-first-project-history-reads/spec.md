# Reduce history reads before the first project

## Problem

On M5, before returning the first project list the production server built 12,405 detailed thread summaries for 3,417 threads. Cleanup loaded whole conversations' summaries to seed a small set of merged pull requests. Telemetry loaded them again to count threads. A diagnostic replacement in [1855](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1855-responsive-local-navigation/reports/first-project.md) eliminated 8,097 summaries but increased the longest timer delay from 645 to 863 ms when two recovery reads ran together.

## Scope

Reduce the history read by these two startup jobs and investigate the synchronous recovery reads they expose. Preserve all existing cleanup decisions, startup order, recovery ownership and notification delivery. No schema changes, data deletion, service restarts or changes to operator settings. The continuing desktop 3× goal and signed release retest belong to parent 1855.

## Acceptance Criteria

- [ ] AC-01: Startup cleanup remembers the same merged links from live and archived chats, without building full summaries. Exclude deleted chats. Keep the existing bounded set, failure behavior and actual sweeps intact.
- [ ] AC-02: Startup telemetry reports the same project and non-deleted thread counts, including archived threads, without loading conversation summaries for that count. Test SQLite and memory behavior.
- [ ] AC-03: On the same loaded, sanitized profile the first compact project list returns earlier, builds at least half fewer detailed summaries, and the median longest timer delay during recovery does not increase. Match project and thread content apart from generated roots. Preserve all candidate IDs, order, ownership and eligibility for recovery.

## Approach

Trace the recovery plans in an isolated copy and test smaller reads before choosing an implementation. Avoid deferring a long blocking read into the first click. Use narrow projection reads for startup while leaving UI reads, active-only pull request synchronization, core cleanup and title repair alone. Test the edge cases against the old answers and profile the compiled server in both orders.

## Decisions

### Asked
- none
### Defaulted
- Use existing indexes and preserve service boundaries. Prefer reducing synchronous work to inserting delays.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Identify the work within the slow recovery statements
- AC: AC-03 | Files: .specweave/increments/1858-first-project-history-reads/reports/plans.md, .specweave/increments/1858-first-project-history-reads/reports/plans.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1858-first-project-history-reads/reports/plans.json'))"

Check candidate selection and actual query plans on sanitized history. Use fresh connections, verify exact ordered answers, report what changes with statistics and separate SQL timings from whole process or window results.

### T-02 Limit the initial cleanup and heartbeat reads
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionSettlement.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnControlService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverRuntimeStartup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverRuntimeStartup.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverRuntimeStartup.autoPull.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionSettlement.test.ts apps/server/src/orchestration-v2/ProviderTurnControlService.test.ts apps/server/src/storageCleanup.test.ts apps/server/src/serverRuntimeStartup.test.ts apps/server/src/serverRuntimeStartup.autoPull.test.ts

Exercise archived, deleted and active threads, legacy and multiple links, missing or failed reads, counts and repeated merge updates. Avoid loading other conversation data. Keep detection separate from worktree safety and eligibility checks.

### T-03 Reduce the peak delay in recovery
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionRecovery.test.ts apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts

Use the T-01 evidence. Keep the existing result suppression, runtime candidate and queue rules. Verify the approach on cold connections and analyzed data. Do not add a migration or drop pending work.

### T-04 Check full startup and remaining stalls
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1858-first-project-history-reads/reports/measurements.md, .specweave/increments/1858-first-project-history-reads/reports/measurements.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1858-first-project-history-reads/reports/measurements.json'))"

Compare production builds on fresh private processes against the same seed, alternating order. Check response hashes, merged links, counts, timer gaps, recovery results and host load. Run focused tests and the server build. Separate from the signed release and native interaction timings in 1855.

### T-05 Check the reported database contention and review findings

- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1858-first-project-history-reads/reports/review-checks.md, .specweave/increments/1858-first-project-history-reads/reports/review-checks.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1858-first-project-history-reads/reports/review-checks.json'))"

Check the review claims against the exact implementation. Probe a second local database connection during recovery on an isolated disposable copy, measure lock duration separately from timer responsiveness and record which findings call for follow-up. No changes to the installation or user data.
