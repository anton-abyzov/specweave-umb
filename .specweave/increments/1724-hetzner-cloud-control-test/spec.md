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
- [ ] AC-05 A cloud VM joins the fleet on any offered size (2 GB floor), joins after a wake if it never joined, and retries its invitation.
- [ ] AC-06 A VM that joins allows the creating machine's workers with no code or click; failures keep it running and retry every minute.
- [ ] AC-07 On a machine with no desktop app, the managing machine's fleet key may approve a device code (approve only), so M5 can open the VM, sign in to Claude there and share it (Anton approved this rule on December 10, 2026).

## Approach
Check the running broker’s prerequisites before spending. Disable idle sleep for the test. Use a harmless distinct action from each controller. Record only non-secret identifiers. Investigate any failed step before changing source.

## Tasks
### T-01 Trace the design and compare providers
- AC: AC-01, AC-03 | Files: .specweave/increments/1724-hetzner-cloud-control-test/reports/findings.md | Test: test -s .specweave/increments/1724-hetzner-cloud-control-test/reports/findings.md

### T-03 Fix fleet join and auto-allow on the creating machine
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/cloudEnvironmentCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/cloudInit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/CloudEnvironments.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/cloudEnvironmentPorts.ts | Test: npx vp test run src/cloudEnvironments src/cloud

### T-04 Approve a device on a headless machine from its managing machine
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/auth/deviceApprover.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/connectDevicesHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetHttp.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environmentHttp.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/CloudEnvironmentsSection.tsx | Test: npx vp test run src/auth

### T-02 Exercise both controllers and record owner disposition
- AC: AC-02, AC-04 | Files: .specweave/increments/1724-hetzner-cloud-control-test/reports/live.md | Test: test -s .specweave/increments/1724-hetzner-cloud-control-test/reports/live.md
