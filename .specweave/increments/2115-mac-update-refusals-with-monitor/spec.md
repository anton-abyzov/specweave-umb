# Mac updates run without a refusal while the resource monitor is there

## Problem

1940 put the resource monitor into the Mac service and taught the update helpers to leave it alone. Its last criterion, AC-06, was never met: updates on M1, M3 and M4 are still sometimes refused with "Owned service has unexpected descendants". They install on a later try.

What is known on December 29, 2026 (`.specweave/increments/1940-mac-service-resource-monitor/reports/refusals-2026-12-29.md`):

- M1 needed three attempts at 1.3.15, the first release with the monitor. The first two results are lost.
- Seven of the eight refusals since December 24 were raised by a check that runs after the service's own monitor is set aside, so the normal monitor cannot be the cause of those. A second copy, or one started from another path, is not ruled out.
- M4's 1.3.39 refusal, after the restart, cannot be traced.
- No receipt named the process. App PR 2230 (`6c83a59f23`, first in v1.3.53) makes later receipts name it.

## Scope

In: reading the first refusal that names its process, and fixing the cause if it is ours. Out: loosening the process check for anything not identified; forced updates; special releases.

## Acceptance Criteria

- [ ] AC-01: The receipt of the first refused update on M1, M3 or M4 to a release that contains app PR 2230 is read, and the process it names is recorded. If no update is refused during ten releases in a row on all three Macs, that is recorded instead.
- [ ] AC-02: If the named process is the resource monitor or another process the service itself starts, the update helpers handle it, with a test that fails on the old code. If it is a person's or an agent's work, the refusal is correct and is recorded as such.
- [ ] AC-03 (1940 AC-06, moved whole): After the phase 2 release installs by the normal schedule, each fleet Mac's update to it succeeds without a refusal, the next update after it also succeeds, and an authorized read of a Mac service's stream shows status `ok` with CPU and memory close to independent macOS samples. The phase 2 release was 1.3.15 and M1 missed the first part, so this is judged on the first release after AC-02 is settled. The stream part passed on M1 on December 24, 2026 with 1.3.31 (11 of 11 checks).

## Approach

Wait for the event in AC-01. The receipts are in `~/.specwithcode/<machine>/updates/receipts/` on each Mac. Then decide AC-02 from the name, not from a guess.

Risk: this code decides whether a Mac service may restart. A wrong exception cuts off real work.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 AC-06 of 1940 lives here, so 1940 can close on what shipped (reversible).
### Open
- none

## Tasks

### T-01 Read the first refusal that names its process
- AC: AC-01 | Files: [.specweave/increments/2115-mac-update-refusals-with-monitor/reports/] | Test: `test -s .specweave/increments/2115-mac-update-refusals-with-monitor/reports/first-named-refusal.md`

### T-02 Settle the cause
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/scripts/studio-fleet/quiescence.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-quiescence.py] | Test: `bash repositories/anton-abyzov/specwithcode/scripts/studio-fleet/run-tests.sh`

### T-03 Confirm two updates in a row on every Mac
- AC: AC-03 | Files: [.specweave/increments/2115-mac-update-refusals-with-monitor/reports/] | Test: `node repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/grade.mjs --require-disk`
