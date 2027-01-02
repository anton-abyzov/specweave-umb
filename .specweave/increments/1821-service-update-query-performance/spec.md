# Persi performance and log analysis

## Problem

Two watchdog stalls on December 12, 2026 coincided with update readiness queries taking 13.06 and 14.03 seconds on the service event loop. SQLite 3.53.4 in the packaged server plans a walk through all 290,538 nodes for one live subagent. SQLite 3.50.4 in Node 22 uses the existing partial index. Both read provider history unrelated to the three threads with pending requests.

## Scope

Investigate the available server and desktop traces, lifecycle, crash and recovery evidence. Fix the dominant synchronous query in the update preview. Keep the update policy, stop and recovery paths, schema, desktop switching and rendering, and release operations unchanged.

## Acceptance Criteria

- [ ] AC-01: Update previews use the live subagent partial index and keyed provider lookups on both SQLite runtimes, with no history scan. At 290,538 nodes and 2,859 provider rows the packaged runtime median is below 10 ms and at least 10 times faster than the previous query on the same fixture.
- [ ] AC-02: A preview flags only eligible requests waiting on a person. Live subagents, pending provider tasks and unreadable candidate work still prevent the flag. Unrelated provider payloads are never needed. With no eligible candidate the background query does not run.

## Approach

Measure the slow-statement events separately from overlapping spans. Compare the old and new plans on both runtimes and replay the query on synthetic data in a private home. Exercise the existing preparation API and the large projection fixture before changing the read. Derive candidates with the existing person-wait classifier, pin the migration 074 partial index, and look up only candidate provider rows by thread. Keep all reads in one statement and preserve conservative failure handling.

## Decisions

### Asked
- None.

### Defaulted
- Reuse the existing indexes and fresh blocker rows on every preview. A cached readiness result could hide work that just started.

### Open
- None.

## Tasks

### T-01 Bound the background work lookup and verify update previews
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdateBackgroundWork.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.closedQuestions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.fixture.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/074_ShellReadIndexes.test.ts, .specweave/increments/1821-service-update-query-performance/reports/performance.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/serviceUpdate/ServiceUpdatePreparation.closedQuestions.test.ts apps/server/src/serviceUpdate/ServiceUpdateBlockers.test.ts apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/persistence/Migrations/074_ShellReadIndexes.test.ts

### T-02 Use the branded thread ID in the preview regression
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.closedQuestions.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/serviceUpdate/ServiceUpdatePreparation.closedQuestions.test.ts
