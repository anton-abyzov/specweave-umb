# Fix the Persi 1.3.44 out-of-memory crash

## Problem

Two backend processes aborted on December 27, 2026. The second exhausted its JavaScript heap within 38 seconds of the automatic restart. This interrupts work and can repeat during recovery.

## Scope

Identify the process and the strongest supported allocation path. Bound that path and test it with synthetic data. Keep diagnostics private. Leave the app running and the reviewed change unmerged. No deployment, installation, credentials or security changes.

## Acceptance Criteria

- [x] AC-01: Correlate both crashes with child GC and restart evidence. Distinguish prior incidents and document limits on attribution.
- [x] AC-02: Show a failure before the change and a pass after on the same headless scratch workload. Preserve normal results.
- [ ] AC-03: Record focused checks, independent review, pull request checks and remaining risks. Leave the pull request unmerged.

## Approach

Match process and GC timestamps locally, compare the last operations of both server lifetimes with the release code and current code, then isolate the suspected workload. Fix its memory use at the source and test the relevant boundary. Report only aggregate numbers and sanitized findings.

## Decisions

### Asked

- The owner asked for no merge or deployment.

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
