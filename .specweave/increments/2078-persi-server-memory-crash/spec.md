# Fix the Persi 1.3.44 out-of-memory crash

## Problem

Two backend processes aborted on December 27, 2026. The second exhausted its JavaScript heap within 38 seconds of the automatic restart. This interrupts work and can repeat during recovery.

## Scope

Identify the process and the strongest supported allocation path. Bound that path and test it with synthetic data. Keep diagnostics private. Leave the app running. No manual publication, deployment, installation, credentials or security changes.

## Acceptance Criteria

- [x] AC-01: Correlate both crashes with child GC and restart evidence. Distinguish prior incidents and document limits on attribution.
- [x] AC-02: Show a failure before the change and a pass after on the same headless scratch workload. Preserve normal results.
- [x] AC-03: Record focused checks, independent review, pull request checks and remaining risks. Leave the pull request unmerged.
- [x] AC-04: Correlate the evening recurrence with the backend, recovery and game timing. Separate the observed allocation from the most likely caller and establish the coverage of the original patch.
- [x] AC-05: Reduce the additional startup history reads while preserving failure checks, recoverable receipts and stored data. Compare synthetic startup before and after, check the current main integration, review the exact revision and verify CI. Pause before merge or promotion.

- [x] AC-06: Reproduce a coordinator send through SQLite. Exclude handoff and transcript bodies from routine metadata reads while retaining wake, delivery, reconnect and recovery semantics. Sample the server heap on the existing timer.
- [ ] AC-07: Check the patch independently and in CI. Distinguish builds with the startup change alone from those that also narrow message reads in the installed-build comparison.

## Approach

Match process and GC timestamps locally, compare the last operations of both server lifetimes with the release code and current code, then isolate the suspected workload. Fix its memory use at the source and test the relevant boundary. Report only aggregate numbers and sanitized findings.

## Decisions

### Asked

- The owner lifted the original merge hold for #2134. The coordinator requested a separate reviewed merge for routine message reads. Leave the publication decision and release schedule untouched.

### Defaulted

- Use a synthetic fixture and a single worker. Keep the existing heap limit.

### Open

- No crash-time profile identifies every live object. See the findings for the attribution limit.

## Tasks

### T-01 Identify the failing process and workload

- AC: AC-01 | Files: .specweave/increments/2078-persi-server-memory-crash/reports/findings.md | Test: test -s .specweave/increments/2078-persi-server-memory-crash/reports/findings.md

### T-02 Bound the server workload and verify the regression

- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/turnStartHandoffs.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/TurnStartReads.test.ts | Test: node node_modules/vite-plus/bin/vp test run --maxWorkers=1 apps/server/src/orchestration-v2/TurnStartReads.test.ts (app verification copy)

### T-03 Verify the pull request and record review

- AC: AC-03 | Files: .specweave/increments/2078-persi-server-memory-crash/reports/verification.md | Test: test -s .specweave/increments/2078-persi-server-memory-crash/reports/verification.md

### T-04 Bound transcript reads during full-session recovery

- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/turnStartHandoffs.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/TurnStartReads.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, .specweave/increments/2078-persi-server-memory-crash/reports/recurrence.md | Test: Compare the real turn-start stores on synthetic data under the checks gate, including the failure scan and recovery read.

### T-05 Verify the evening fix and release boundary

- AC: AC-05 | Files: .specweave/increments/2078-persi-server-memory-crash/reports/recurrence-verification.md | Test: Confirm isolated integration with current main, focused tests, server build, independent review and PR checks. Verify the release source without merging or requesting a release.

### T-06 Bound coordinator and recovery reads and measure heap use

- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageOutbox.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageReceiver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageReceiver.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageReceiver.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/coordinatorMessage/liveOutbox.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LimitHandoffAdapter.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/EventLoopMonitor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/EventLoopMonitor.test.ts | Test: Exercise the outbox through the SQLite projection store before and after. Run scoped messaging, recovery and telemetry checks in the isolated verification copy.

### T-07 Verify the follow-up and separate installed-build cohorts

- AC: AC-07 | Files: .specweave/increments/2078-persi-server-memory-crash/reports/coordinator-verification.md | Test: Verify the server build, independent review, CI, merge identity, and synthetic installed-build classification. Keep machine-specific monitor receipts and diagnostics local.
