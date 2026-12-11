# One physical phone shows once in Your phones

## Problem

`Settings > Machines > Machines` on M5 lists the owner's one iPhone twice: "iPhone Duo, iOS 27, App 0.1.9" and "iPhone Duo, iOS 27, App 0.1.9 (dev build)". The owner has one such phone.

Cause, confirmed December 11, 2026:

- The iOS app makes a random device id per install and keeps it in that app's `UserDefaults` (`apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Connect.swift`, key `SWCConnectDeviceId`). Persi (`com.specwithcode.ios`) and Persi Dev (`com.specwithcode.ios.dev`) are two apps, so they hold two ids and two DPoP keys.
- The relay stores phones in `relay_mobile_devices`, keyed by (user, device id), with nothing that names the hardware. It already drops an old row when a registration shows the same DPoP key (`infra/relay/src/agentActivity/Devices.ts`), which covers an iOS reinstall that keeps its Keychain key. Two build flavors never share a key, so both rows stay.
- M5's own records agree: 56 "iPhone Duo" sessions in `auth_sessions` use exactly 2 proof keys. One has 53 sessions since December 4. The other has 3 and first appeared December 9, the day the dev build was installed.
- Android reinstalls duplicate too: its device id lives in preferences and its key in AndroidKeyStore, and both are wiped on uninstall.

## Scope

In: an opaque per-phone hint sent at registration by iOS and Android, stored per account by the relay, returned as `phoneGroup`, and used by the desktop Phones list to show the installs on one phone as one phone.

Out: any automatic delete, merge or revocation by group. Grouping by label, model or OS version. A group-wide remove. Grouping in the admin list and in the phones' own "Your phones" lists. The Expo app in `apps/mobile`. Binding the device id to the hardware so a backup restore cannot reuse it.

## Acceptance Criteria

- [ ] AC-01: A registration may carry `phoneIdentity`; the relay stores only a per-account hash of it, ignores a malformed value without failing the registration, and keeps the stored value when a later registration omits it.
- [ ] AC-02: `GET /v1/client/phones` returns `phoneGroup`, equal for a user's rows that share a hint and null for rows without one; a newer window reads an older relay's answer and an older window reads a newer relay's answer.
- [ ] AC-03: The hint never deletes or revokes anything: two rows with one hint and different keys both survive register and touch, and removing one leaves the other's row, key, session and token exchange working.
- [ ] AC-04: The desktop Phones list shows installs that share a `phoneGroup`, platform and model as one phone with each install listed under it and removable on its own; the removal dialog names the app that stays; the machine summary counts phones, not installs.
- [ ] AC-05: Rows with no group, or with one group but different models or platforms, stay separate phones, so two identical phones on one account are never merged.
- [ ] AC-06: The iOS app sends a hint derived from a seed in the App Group keychain (this device only, not synchronized), shared by Persi and Persi Dev when both are signed with `Config/Connect.entitlements`; when the keychain is unavailable it sends none and never makes a second seed.
- [ ] AC-07: The Android app sends a hint derived from `ANDROID_ID`, so a reinstall groups with its earlier row.
- [ ] AC-08: A headless render of the Phones list with the owner's two rows shows two phones before and one phone with two apps after; both screenshots are in `reports/`.

## Approach

Each install keeps its own `deviceId`, which stays the only key for push, DPoP, sessions, removal and tombstones. The hint is a display aid only.

1. Contracts: move the mobile device and phone schemas from `packages/contracts/src/relay.ts` (1,569 lines, over the cap) to `relayMobile.ts`, re-exported. Add `phoneIdentity` (optional, unchecked) to the registration and `phoneGroup` (optional, nullable) to the phone record.
2. Relay: migration adds nullable `relay_mobile_devices.phone_identity`. `PhoneIdentity.ts` accepts only 64 lowercase hex and stores sha256 of a domain tag, the user id and the hint. `Devices.register` writes it with `coalesce(excluded, existing)`. `listPhones` returns its first 16 hex characters as `phoneGroup`. Removal, tombstones, touch and `dropStaleRegistrations` do not read it.
3. Web: `groupPhones` buckets by platform and `phoneGroup`, and splits a bucket whose models disagree. A group of one renders as today. A larger group renders one phone row with "2 apps" and a line per install with its own Remove.
4. iOS: `PhoneIdentity.swift` keeps a 32-byte seed in the App Group keychain and sends sha256 of a domain tag and the seed.
5. Android: sha256 of a domain tag and `ANDROID_ID`.

Rollout needs no order: any skew shows today's flat list. The relay deploys on merge, the desktop at the next scheduled release, the phone apps on their own trains.

Rejected: deleting the older row with the same hint and bundle id (a forged hint could delete a live sibling); a group-wide remove; `identifierForVendor` (differs between a development build and a store build, resets when the vendor's apps are all removed); label or model heuristics for old rows (two identical phones would merge); sharing one device id or key across flavors (overwrites the per-install push token and bundle id).

Risks: the owner's two rows group only after both builds carry the change and the dev build is signed with `Config/Connect.entitlements` under the same team. Keychain survival across app deletion is observed behavior, not a guarantee.

## Decisions

### Asked
- D-01 Remove one of the two existing iPhone Duo rows now? Asked at delivery; revoking a pairing is the owner's call.
### Defaulted (change any before sw-do)
- D-02 Group in the view, never in storage (reversible).
- D-03 No heuristic grouping for rows that predate the hint (reversible).
- D-04 One pull request for contracts, relay, web, iOS and Android (reversible).
### Open
- none

## Tasks

### T-01 Contracts: split mobile schemas, add the two fields
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/relayMobile.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/relay.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/relay.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/packages/contracts exec vp test run src/relay.test.ts

### T-02 Relay: store the hint, return the group
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/infra/relay/migrations/d1, repositories/anton-abyzov/specwithcode/infra/relay/src/persistence/schema.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/PhoneIdentity.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/PhoneIdentity.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/MobileRegistrations.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/MobileRegistrations.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/Devices.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/Devices.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/PhoneRemovals.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/PhoneRemovals.test.ts | Test: relay tests for Devices, MobileRegistrations, PhoneRemovals and PhoneIdentity pass

### T-03 Web: group installs into one phone
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PhoneDevices.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PhoneDevices.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PhoneDevicesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSummary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineNextStep.logic.test.ts, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: web tests for PhoneDevices.logic and machineNextStep.logic pass

### T-04 iOS: send the keychain-held hint
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/PhoneIdentity.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RelayClient.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Connect.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Push.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests/PhoneIdentityTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ConnectEngineTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/README.md | Test: swift test for PhoneIdentityTests and ConnectEngineTests passes

### T-05 Android: send the ANDROID_ID hint
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/MainActivity.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LivePush.kt, repositories/anton-abyzov/specwithcode/apps/android/transport/src/main/kotlin/com/specwithcode/transport/RelayClient.kt, repositories/anton-abyzov/specwithcode/apps/android/transport/src/test/kotlin/com/specwithcode/transport/RelayClientTest.kt | Test: transport unit test asserts the body carries or omits phoneIdentity

### T-06 Headless before and after of the Phones list
- AC: AC-08 | Files: .specweave/increments/1790-one-phone-shows-once/reports | Test: both screenshots exist and show two rows before, one phone with two apps after

## Review

Gemini 4 Neon on Copilot (High) first, then Gemini 4 Neon on Antigravity. No GPT reviewer.
