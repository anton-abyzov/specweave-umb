# Speed up Persi startup and switching between threads and coordinators

## Problem

Anton reports slow navigation and launch on M5 and M4, intermittent delays on M1 and fast behavior on M3. Machine, build, stored history and concurrent work may differ.

## Scope

Measure comparable isolated production bundles and improve the measured hot path. Keep live sessions untouched. Exclude system screenshot latency and release forcing.

## Acceptance Criteria

- [ ] AC-01: Record per-machine coverage, build, load and profile context with at least three comparable trials on accessible hosts or explicit gaps.
- [ ] AC-02: Measure fresh and warm readiness plus correct editable thread and coordinator destinations. Preserve drafts and route state.
- [ ] AC-03: Demonstrate a repeatable improvement on matched trials and an untouched workload, report regressions and pass focused checks.

## Approach

Freeze synthetic cases and guards before tuning. Alternate builds on copies of a synthetic seed. Compare medians and paired deltas, retaining errors. Use six pairs on small and six with concurrent writes. Flag regressions exceeding both 10% and 20 ms. Increment 1855 owns signed launch acceptance. Separate browser readiness from server startup and machine context from causality.

## Decisions

### Asked
- Anton requested Claude API evaluation and hill climbing without paid calls.
### Defaulted (change any before sw-do)
- Use public guide files and deterministic browser graders. Never restart live apps.
### Open
- none

## Tasks

### T-01 Compare available machines
- AC: AC-01 | Files: .specweave/increments/1900-startup-thread-coordinator-switching/reports/machines.md | Test: test -s .specweave/increments/1900-startup-thread-coordinator-switching/reports/machines.md

### T-02 Measure switching and readiness
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/restart-load.mjs, repositories/anton-abyzov/specwithcode/apps/server/integration/fixtures/loadBenchFixture.ts, repositories/anton-abyzov/specwithcode/apps/server/integration/loadBenchSeed.ts | Test: node --check repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/restart-load.mjs

### T-03 Optimize measured navigation work and validate
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/_chat.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/_chat.$environmentId.$threadId.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/_chat.draft.$draftId.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/-threadView.ts, .specweave/increments/1900-startup-thread-coordinator-switching/reports/results.md | Test: test -s .specweave/increments/1900-startup-thread-coordinator-switching/reports/results.md
