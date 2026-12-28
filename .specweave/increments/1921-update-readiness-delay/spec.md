# Prevent prolonged update readiness checks after a service restart

## Problem

The M4 1.3.2 receipt records 4.659 seconds until the new service answered and a further 364.239 seconds until verification failed. A change in scheduled_task_runners forced the full database path. The receipt identifies neither the changed column nor the last failed snapshot.

## Scope

In: routine writes during update verification, unchanged runner reconciliation writes, the overdue install estimate, the failure class in the receipt, and the receipt comparison report. Out: a live update on any machine, and the hold that keeps a failed release's writes for review.

## Acceptance Criteria

- [x] AC-01: Guard incoming routine writes with update admission while allowing status requests. Verify refusal and retry with a synthetic peer and install gate.
- [x] AC-02: Prevent identical routine reconciliation writes from changing runner timestamps or definition rows. Exercise unchanged and changed records against synthetic SQLite through the runner record API.
- [x] AC-03: Once a phase exhausts its estimate, show elapsed progress without the frozen remaining time. Exercise combined and service-only updates in the web view tests.
- [x] AC-04: Distinguish snapshot failure after service readiness from a service startup timeout. Record attempt count and failure class without row contents. Verify on the synthetic helper.
- [x] AC-05: Compare historical receipts, preserve logs and report limits of attribution. Keep every database continuity and rollback check intact.

## Approach

Shipped in https://github.com/anton-abyzov/persi/pull/1775, merged as `8f4f1a0392e413671e1b136ee52d018e32cf595e`. Findings and limits are in `reports/install-delay.md` and `reports/natural-recovery.md`. The installation duration on a real machine after the fix is not measured.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- none
### Open
- none

## Tasks

### T-01 Refuse peer routine writes during update verification
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskTransfer.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts

### T-02 Leave identical runner reconciliation writes unwritten
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunnerRecords.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts

### T-03 Show elapsed time alone once a phase is overdue
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/serviceUpdateRunView.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/serviceUpdateRunView.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/serviceUpdateRunView.test.ts

### T-04 Name the failure class and the snapshot attempt count in the receipt
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-apply.py] | Test: python3 scripts/studio-fleet/test-update-apply.py

### T-05 Compare historical receipts and report what cannot be attributed
- AC: AC-05 | Files: [.specweave/increments/1921-update-readiness-delay/reports/install-delay.md, .specweave/increments/1921-update-readiness-delay/reports/natural-recovery.md] | Test: python3 scripts/studio-fleet/test-update-apply.py
