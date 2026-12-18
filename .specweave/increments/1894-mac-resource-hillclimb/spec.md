# Reduce Persi CPU and memory use on Mac

## Problem

A Mac region shortcut takes 1 to 2 seconds to respond. Activity Monitor shows busy Persi processes. The timing and the source of the delay are unconfirmed.

## Scope

Measure live pressure and wakeups read-only. Reduce repeated work during transcript updates and capture. Preserve active sessions. Exclude paid traffic, private recordings, restarts and OS changes.

## Acceptance Criteria

- [x] AC-01: Record five live intervals and separate the OS selector, native capture and subsequent processing.
- [x] AC-02: Show lower median CPU in five paired streaming trials including a held-out large history. Preserve entries and ordering. Skip redundant Mac image decoding without changing bounds or validation.
- [x] AC-03: Run the repeated core floors and provider edge fixtures and publish paths, results and gaps.

## Approach

Use the 1889 paired estimator and 1890/1892 controls. Compare identical seeded workload shapes in alternating order. Reject any differing output or held-out CPU regression. Record memory separately. Review independently before merge.

## Decisions

Use offline fixtures and measure local code only. Do not attribute OS latency to an app sample.

## Tasks

### T-01 Record machine evidence and inventory

- AC: AC-01 | Files: reports/resources.md | Test: test -s .specweave/increments/1894-mac-resource-hillclimb/reports/evidence/live.txt

### T-02 Reduce repeated timeline and capture work

- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.ts, reports/evidence/repro/session-logic.perf.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/MacSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/MacSnapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.test.ts | Test: python3 .specweave/increments/1894-mac-resource-hillclimb/reports/evidence/repro/audit.py

### T-03 Verify provider outcomes and publish limitations

- AC: AC-03 | Files: reports/resources.md | Test: node -e "if (!require('./.specweave/increments/1894-mac-resource-hillclimb/reports/evidence/matched.json').passed) process.exit(1)"
