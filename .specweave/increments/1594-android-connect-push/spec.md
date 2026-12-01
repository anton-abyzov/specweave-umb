# Android Connect account, phone approval and push

## Problem

The native Android app (`apps/android`) signs in to SpecWithCode Connect but cannot delete the account, list or remove the account's phones, approve another device, tell the person a machine is waiting to approve this phone, or receive notifications. Google Play requires in-app account deletion for apps with accounts, so this blocks the joint 1.0.0 listing. `RelayClient.kt` already has `deleteAccount`, `phones`, `removePhone` and `registerDevice` with no caller; the HTTP calls `/api/auth/connect-devices/{list,approve}` and the server's `device_not_approved` refusal are not handled at all; the `secret_request` turn item decodes as `Unknown` and is dropped. The iPhone app is the specification: `ConnectViews.swift`, `ApprovalCodesBlock.swift`, `AllowDeviceCard.swift`, `ConnectPhonesCard.swift`, `MachineHTTP+ConnectDevices.swift`, `LiveEngine+Connect.swift`, `LiveEngine+AllowDevice.swift`, `LiveEngine+Push.swift`, `PushRegistration.swift`, `SecretRequest.swift`. The relay already sends Android pushes (`infra/relay/src/agentActivity/FcmClient.ts`, `FcmDeliveries.ts`) as data-only FCM messages; the old Expo module `apps/mobile/modules/studio-agent-notifications` shows how they were rendered.

## Scope

In: Delete account in Settings; Your phones list with remove (this phone signs out); this phone's approval state (`device_not_approved` refusal kept as a code, short retry, never "pair again") with the "Allow this phone" block on the home screen; the Allow-a-device card on a machine that already trusts this phone; FCM push (registration with the relay through `registerDevice`, unregister on sign-out, Android 13 permission asked only after Connect sign-in on the live engine, a notification channel, data-message rendering of `alert_*`, tap opens the thread); `secret_request` decoding and its transcript notice; JVM tests against MockWebServer and the fake machine.

Out: the ongoing "agent activity" notification (`activity_*` keys; Live Updates), the iPhone's Hide memory for the approval block (30-day fold), the Firebase project and keys themselves (owner-supplied), publishing, any relay change.

## Acceptance Criteria

- [ ] AC-01: Settings shows an Account card when signed in to Connect with Sign out and Delete account; Delete asks "Delete your account?" with the iPhone's wording, calls `DELETE /v1/client/account` (retried on `500 upstream_unavailable`), then signs out and forgets Connect machines. A failure shows the relay's message and keeps the person signed in.
- [ ] AC-02: Settings shows "Your phones" when signed in: each phone from `GET /v1/client/phones`, this phone first and labelled "This phone", subtitle with model, Android or iOS version, app version and last seen; tapping a row asks to remove it, `DELETE /v1/client/phones/{id}` removes it, and removing this phone signs out. A load failure shows the error with Try again.
- [ ] AC-03: A machine answering `refusal: "device_not_approved"` with `approvalCode` puts the connection in a waiting state that is not "pair again", retries every few seconds, and keeps the code across backgrounding and network blips; the machine row says "Waiting for approval". The home screen shows "Allow this phone" listing each waiting machine's code (tap copies), this phone's short ID (`DeviceShortID`, same vectors as iOS and the server), and Stop asking, which pauses this phone on those machines.
- [ ] AC-04: On a connected machine that is not waiting for this phone, the machine screen shows "Allow a device" when `POST /api/auth/connect-devices/list` says this phone may approve: the waiting devices, a 6-character code box (uppercase letters and digits only) and Allow, which posts `/api/auth/connect-devices/approve` and shows the iPhone's outcome messages (allowed, wrong code, expired, own code, paused, unreachable, no longer allowed). The list refreshes every 5 s. Connect DPoP is tried first; a typed code is never replayed on another route after a failure that may have landed.
- [ ] AC-05: When signed in to Connect on the live engine, the phone registers with `POST /v1/mobile/devices` (`platform:"android"`, `androidApiLevel`, `bundleId` = application id, model, app version, no iOS-only fields) even without a push token, and again with the FCM token once one exists and notification permission is granted; registrations run one at a time so a tokenless one never lands after the token one; sign-out unregisters first. Builds without a Firebase config register without a token and never touch Firebase.
- [ ] AC-06: A data message with `studio_kind = agent_activity`, this install's `device_id`, a matching `user_hash` when the account id is known, a fresh `updated_at` and an `alert_title` posts a notification on the "Agent alerts" channel (deduplicated by `alert_id`, skipped when that thread is on screen); a message without `alert_title` posts nothing. Tapping opens `/threads/<env>/<thread>` (percent-decoded) in the app; any other path opens home.
- [ ] AC-07: Android 13+ asks for notification permission only after Connect sign-in on the live engine, never on sample data or the welcome screen; a refusal registers without a token.
- [ ] AC-08: A `secret_request` turn item decodes (label, reason, placeholder, status; a missing status reads as cancelled) and encodes back; the transcript shows the iPhone's notice text: "Waiting for <label>. Enter it on your computer or the desktop app." while pending, else "<label>: Saved securely and kept private" / "Declined" / "Request ended".
- [ ] AC-09: `./gradlew test :app:assembleDebug :app:lintDebug` passes and the emulator smoke test still passes where an emulator is available; `THIRD_PARTY_NOTICES.md`, the licenses screen, the README and PROTOCOL.md name the Firebase dependency and how to supply the config.

## Approach

1. `:wire`: `TurnItem.SecretRequest` and `SecretRequestStatus` (open enum), wired into the decoder and encoder.
2. `:transport`: `TransportException.AwaitingApproval(code, message)` mapped in `MachineHttp.perform` before the Team rules check; `MachineConnection` retries it on `approvalRetryMillis`, keeps it when going inactive, and `sessionRejection` returns it instead of NeedsRepair; `DeviceShortID`; `MachineHttp+ConnectDevices.kt` (`connectDevicesList`, `approveConnectDevice`, `ConnectDevicesCredential`); `MachineConnection.withDeviceApprovalCredential`; `ConnectDeviceRegistration.bundleId`.
3. `:sync`: new files `LiveAllowDevice.kt` (listing, outcome rules, engine calls), `LivePush.kt` (registration serialisation and key, unregister), `LiveConnectAccount.kt` (`connectPhones`, `connectRemovePhone`, `connectDeleteAccount`, removal handling); `ConnectPhone` model; `MachineSummary.deviceApprovalCode/approvalReachable`; `AppEngine` gets defaulted methods (`allowDeviceListing`, `allowDevice`, `connectPhones`, `connectRemovePhone`, `connectDeleteAccount`, `setPushToken`, `thisPhoneShortId`) so other lanes' engines compile. `FixtureEngine` gets sample answers. `TranscriptMapper` maps secret requests to Notice.
4. `:app`: `app/push/` (`PushConfig` from BuildConfig, `FirebasePush` initialising Firebase from options without the google-services plugin, `SwcMessagingService`, `AgentAlerts` renderer and pure `AgentAlertRules`, `NotificationPermission`), `ui/connect/` (`ConnectAccountCard`, `ConnectPhonesCard`, `ApprovalCodesBlock`, `AllowDeviceCard`), one-line call sites in `SettingsScreen`, `HomeScreen`, `MachinesScreen`, `AppNavHost`, `MainActivity`. Gradle reads a `google-services.json` from `-PSWC_ANDROID_FIREBASE_CONFIG`, the `SWC_ANDROID_FIREBASE_CONFIG` environment variable or `~/.config/specwithcode/specwithcode-android-google-services.json` into BuildConfig fields; empty fields mean push is off.

Rejected: the google-services Gradle plugin (fails the build without the JSON, and CI has none); a separate notification deep-link scheme (the existing `specwithcode://thread/<env>/<id>` link is reused after decoding the relay path); a dedicated secret-request card with input (the phone never takes secrets, as on iOS).

Risks: real FCM delivery needs the owner's Firebase app and the relay's `FCM_SERVICE_ACCOUNT`; nothing here proves delivery on a phone. `MachineConnection.kt`, `Model.kt` and `FixtureEngine.kt` are also touched by other lanes; edits stay additive.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Secret requests show as a transcript notice, as on iOS, rather than an input card: the phone never takes secrets.
- D-02 The approval block's Hide (30-day fold memory) is not ported; Stop asking is.
- D-03 Push identity check uses `device_id` always and `user_hash` when the account id is known from the relay JWT `sub`; without it, `device_id` alone decides.
- D-04 The ongoing agent-activity notification is out of scope; only alerts are rendered.
### Open
- none

## Tasks

### T-01 Wire: secret_request
- AC: AC-08 | Files: [apps/android/wire/src/main/kotlin/com/specwithcode/wire/TurnItem.kt, apps/android/wire/src/main/kotlin/com/specwithcode/wire/SecretRequest.kt, apps/android/wire/src/test/kotlin/com/specwithcode/wire/SecretRequestTest.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/TranscriptMapper.kt] | Test: `./gradlew :wire:test :sync:test`

### T-02 Transport: awaiting approval, connect-devices HTTP, short ID
- AC: AC-03, AC-04 | Files: [apps/android/transport/src/main/kotlin/com/specwithcode/transport/Errors.kt, apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineHttp.kt, apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineConnection.kt, apps/android/transport/src/main/kotlin/com/specwithcode/transport/ConnectDevices.kt, apps/android/transport/src/main/kotlin/com/specwithcode/transport/DeviceShortId.kt, apps/android/transport/src/test/kotlin/com/specwithcode/transport/ConnectDevicesTest.kt] | Test: `./gradlew :transport:test`

### T-03 Engine: phones, account deletion, allow device, push registration
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: [apps/android/sync/src/main/kotlin/com/specwithcode/sync/AppEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveConnectAccount.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveAllowDevice.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LivePush.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/Model.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureEngine.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/ConnectEngineTest.kt] | Test: `./gradlew :sync:test`

### T-04 App: account, phones, approval block, allow-device card
- AC: AC-01, AC-02, AC-03, AC-04 | Files: [apps/android/app/src/main/kotlin/com/specwithcode/android/ui/connect/, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/settings/SettingsScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home/HomeScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/machines/MachinesScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt] | Test: `./gradlew :app:testDebugUnitTest`

### T-05 App: FCM push, permission, notifications, tap to thread
- AC: AC-05, AC-06, AC-07 | Files: [apps/android/app/src/main/kotlin/com/specwithcode/android/app/push/, apps/android/app/src/main/AndroidManifest.xml, apps/android/app/build.gradle.kts, apps/android/gradle/libs.versions.toml, apps/android/app/src/main/kotlin/com/specwithcode/android/MainActivity.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/app/PairingInput.kt, apps/android/app/src/test/kotlin/com/specwithcode/android/AgentAlertRulesTest.kt] | Test: `./gradlew :app:testDebugUnitTest`

### T-06 Notices, docs and full check
- AC: AC-09 | Files: [THIRD_PARTY_NOTICES.md, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/settings/LicensesScreen.kt, apps/android/README.md, apps/android/docs/PROTOCOL.md] | Test: `./gradlew test :app:assembleDebug :app:lintDebug` and `node scripts/studio-brand-audit.mjs`
