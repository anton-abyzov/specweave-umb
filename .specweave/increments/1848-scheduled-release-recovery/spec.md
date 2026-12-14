# Recover scheduled releases and support a board-approved minor

## Problem

Run 49070838944 refused an unchanged failed candidate after the upgraded post-update check failed twice. The automatic planner only increments patches.

## Scope

Repair scheduled verification and prepare dormant minor support. Preserve attempts, gates and cadence. Board reconciliation stays with its owner.

## Acceptance Criteria

- [ ] AC-01: A regression test covers the upgrade failure and the scheduled candidate passes verification without bypasses.
- [ ] AC-02: An approved minor is selected once with no manual number. Normal windows remain patches and retries respect pending work.
- [ ] AC-03: Board confirmation precedes activation. Report scheduled SHA, stable assets and updater evidence.

## Approach

Trace the M1 verification failure, test the correction, and review the planner independently of activation. Use the existing scheduled train and verify each published asset.

## Decisions

### Asked
- Anton requested stable 1.2.0 after the board is complete.
- The transferred log identified a lost saved journal marker. Preserve it in the server writer and retain the existing upgrade checks.
### Defaulted
- Separate activation from support with a reviewed change after board approval.
### Open
- Board owner supplies the final merged scope.

## Tasks

### T-01 Repair upgraded verification and prove scheduled recovery
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serverSettingsPendingOverrides.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverSettings.applyThenPersist.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/serverSettings.applyThenPersist.test.ts

### T-02 Add dormant one-time minor planning and regression tests
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release_plan.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-plan.py, repositories/anton-abyzov/specwithcode/scripts/release/minor-request.json, repositories/anton-abyzov/specwithcode/.github/workflows/release-macos.yml | Test: python3 -B repositories/anton-abyzov/specwithcode/scripts/release/test-release-plan.py

### T-03 Verify scheduled stable publication after board confirmation
- AC: AC-03 | Files: .specweave/increments/1848-scheduled-release-recovery/reports/release.md | Test: bash scripts/release/release.sh verify studio

### T-04 Stabilize the scheduled fleet priority check

- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-agent.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-agent-launch.py | Test: python3 -B repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-agent.py && python3 -B repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-agent-launch.py

### T-05 Prevent premature readiness during Windows ARM64 first-run verification

- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/scripts/desktop-e2e/installed-e2e.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/first-run-walk.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/first-run-walk.test.mjs | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-verify/first-run-walk.test.mjs
