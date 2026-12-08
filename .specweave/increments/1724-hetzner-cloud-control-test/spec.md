# Test Hetzner cloud machine provisioning and cross-machine control

## Problem
Anton needs to know whether two paired computers can control a real cloud worker and run a thread there using the EasyChamp Claude subscription.

## Scope
One smallest compatible Hetzner server, two distinct controllers, credential custody, and a recommendation for a second provider. Keep the server running until Anton decides its disposition.

## Acceptance Criteria
- [ ] AC-01 Document provisioning, transport, credential locations and controller trust with source evidence.
- [ ] AC-02 Record a real server, successful pairing, the EasyChamp Claude thread result and a separate control receipt from each controller.
- [ ] AC-03 Compare provider reach, API, regions and prices and evaluate generic VPS support.
- [ ] AC-04 Obtain Anton’s keep or delete decision after the live test.

## Approach
Check the running broker’s prerequisites before spending. Disable idle sleep for the test. Use a harmless distinct action from each controller. Record only non-secret identifiers. Investigate any failed step before changing source.

## Tasks
### T-01 Trace the design and compare providers
- AC: AC-01, AC-03 | Files: .specweave/increments/1724-hetzner-cloud-control-test/reports/findings.md | Test: test -s .specweave/increments/1724-hetzner-cloud-control-test/reports/findings.md

### T-02 Exercise both controllers and record owner disposition
- AC: AC-02, AC-04 | Files: .specweave/increments/1724-hetzner-cloud-control-test/reports/live.md | Test: test -s .specweave/increments/1724-hetzner-cloud-control-test/reports/live.md
