# 2151 Keep pairing prompts on the target machine and settle each click once

## Problem

A phone can request access to several hosts. A trusted desktop polling remote lists can win the general notification election for another host and present its approval dialog. A remote Later then silences the intended host without connecting the phone. Changes in election can drop a form. A dismissal can also race an in-flight answer, and independently polled views can offer a settled request again. Reproduce these paths without attributing an unobserved click sequence to the owner.

## Scope

Trace Connect, the relay, server trust, desktop and native retries. Change desktop presentation and action coordination. Keep deliberate remote review in Settings > Machines, completed-approval notices, host-side Later, account isolation, explicit consent and the existing per-host retry and authorization contracts. No live pairing, accounts, access changes, physical devices, live data or credential inspection. Use invented hosts and synthetic requests throughout.

## Acceptance Criteria

- [ ] AC-01: Only the requested machine's own focused, visible desktop owner can open an automatic approval dialog. Remote, disconnected, unknown and non-approvable hosts stay quiet even if selected for ordinary alerts.
- [ ] AC-02: A local prompt stays on its host across remote activity and election changes. Expiry, disconnect, host replacement, loss of focus and failed or superseded reads cannot present a stale request or transfer input.
- [ ] AC-03: A trusted user can still deliberately review the named remote host in Settings. Later affects only displayed requests on the addressed host, survives refresh according to capability, and never grants or denies access.
- [ ] AC-04: Repeated Allow, Deny and dismissal gestures cannot issue conflicting writes. Mounted views reconcile a settled answer on that host. A refusal or failure permits recovery without a false success.
- [ ] AC-05: Only an explicit valid answer on the correct host can admit a waiting key there on retry. Pending, denied, wrong-host and self approvals cannot confer access. A second host requires its own approval.

## Approach

Build on 1327 device trust, 1422 join limits, 1447 Later, 1517 deliberate trusted-device approval, 1641 sign-in, 1652 account ownership, 1839 focus and 2140 reconnect. Compare active-window notification selection with local primary identity. Separate remote notice delivery from the modal, use the existing local-target and window predicates, and serialize answers and dismissals per environment. Invalidate competing lists on settlement without deriving device identity from labels or short IDs. Exercise two isolated trust stores and the Android retry path. Capture the real host and dialog components against identical synthetic state at the baseline and fixed commits in headless Chromium. Include exact commands and allowlisted output in reports. Run required checks in the verification copy. Review with Gemini 4 Neon High via Copilot first, then Antigravity on the subscription. Recheck findings, verify and close 2151.

## Decisions

### Asked
- No automatic remote prompts, even on a trusted device selected for thread alerts. Only synthetic tests and redacted evidence.

### Defaulted
- Keep remote approval available explicitly in Settings. Automatic prompts require a local desktop primary. Browser and forwarded sessions use Settings because a loopback URL alone can be a tunnel.
- Keep a submitted decision visible during a competing dismissal. A new choice can follow its outcome. Do not reinterpret Later or clear any existing deferrals.

### Open
- None.

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Trace requests and exercise isolated host decisions and client retry
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ConnectDeviceTrust.test.ts, repositories/anton-abyzov/specwithcode/apps/android/transport/src/test/kotlin/com/specwithcode/transport/ConnectDevicesTest.kt, .specweave/increments/2151-device-pairing-target-isolation/reports/trace.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ConnectDeviceTrust.test.ts deviceApprover.fleetManager.test.ts connectDevicesHttp.test.ts deviceApproval.test.ts && cd apps/android && ./gradlew --offline :transport:test --tests '*ConnectDevicesTest*'

### T-02 Confine interruption and coordinate answers across views
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/approvalPresentation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.test.tsx, repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/devices/ apps/web/src/connection/desktopLocal.test.ts apps/web/src/components/settings/machineAction.test.ts

### T-03 Prove before and after with the same headless synthetic fixture
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: .specweave/increments/2151-device-pairing-target-isolation/reports/fixture, .specweave/increments/2151-device-pairing-target-isolation/reports/evidence, .specweave/increments/2151-device-pairing-target-isolation/reports/results.md, .specweave/increments/2151-device-pairing-target-isolation/reports/index.html | Test: node .specweave/increments/2151-device-pairing-target-isolation/reports/fixture/verify.mjs both

### T-04 Keep completed security notices on browser primaries and match the provider-free catalog
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/approvalPresentation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ConnectDeviceHosts.test.tsx

### T-05 Recover refusals across focus loss, lost replies and view replacement
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/approvalPresentation.ts, .specweave/increments/2151-device-pairing-target-isolation/reports/review-response.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ConnectDeviceHosts.test.tsx ConnectDeviceViews.test.tsx

### T-06 Reconcile concurrent release notes and verify the updated PR
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/CHANGELOG.md, .specweave/increments/2151-device-pairing-target-isolation/reports | Test: Compare all product and test blobs with the independently reviewed commit, check both changelog entries and rerun the synthetic fixture on the updated head. Preserve the original full suite's commit and report its result separately. Verify fresh review and CI before final action review.
