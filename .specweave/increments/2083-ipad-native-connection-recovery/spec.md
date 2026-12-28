# Persi runs natively on iPad, and a phone or iPad recovers by itself from a false Sign in again or offline machine

## Problem

Three reports from people using the iOS app, all on the native Swift app in `repositories/anton-abyzov/specwithcode/apps/ios`.

1. **iPad shows a small iPhone window.** `apps/ios/project.yml` sets `TARGETED_DEVICE_FAMILY: "1"` for the app and its voice extension, and there is no iPad orientation key. iPadOS runs the build in iPhone compatibility mode with the 1x/2x toggle. Reproduced on an iPad Pro 11-inch simulator on December 27, 2026.
2. **"Sign in again" card that does not go away.** A chat showed "Sign in again" with "Machine unavailable. Your draft is kept." The card appears whenever a machine's last error is `connect(.signedOut)`, and that error does not prove the account is signed out (mechanisms read in code, the trigger on the reporting device is not known):
   - A second relay 401 becomes `signedOut` for every reason except `device_removed` and `invalid_dpop` (`SWCTransport/RelayClient.swift:448,466`), including `not_authorized` and a 401 with no readable body.
   - A missing Clerk session token becomes `signedOut` without asking any server (`RelayClient.swift:487-493`). At cold launch machines dial before the saved sign-in is restored (`SWCSync/LiveEngine.swift:197-225`); if Clerk needs over 10 s the app shows signed out until relaunch (`App/ClerkConnectAccount.swift:22-27`).
   - `signedOut` is permanent: the connection halts, network changes are ignored, and a later sign-in restarts the machine only when the relay also reports it online (`LiveEngine+Connect.swift:154-171`).
   - `needsSignIn` ignores whether the app still holds a signed-in user (`LiveEngine.swift:706`), so the card's button opens Settings, which shows the account and no way forward.
3. **"<machine> is offline. Try again when it reconnects." on a send with photos.** The send started while the machine was connected. The text can only come from the 10 s wait in `awaitSocket` (`LiveEngine+Sessions.swift:916-936`). One legitimate reconnect can take longer than 10 s, the wait counts time while iOS has the app suspended, a photo upload is not retried, the keepalive can close a socket that is still receiving data (`SWCTransport/RpcSocket.swift:303-313`), and the red banner stays after the machine is connected again.

Different networks: reaching a computer from cellular or another Wi-Fi already works through Persi Connect (same account on both sides, each computer's own tunnel; LAN and Tailscale are only a fallback). What is missing is reliable recovery: a network change during a connection attempt is lost and the old backoff continues for up to 300 s (`SWCTransport/MachineConnection.swift:228-232`), a live socket is not probed when the path changes, a temporary relay answer (`managed_endpoint_allocation_not_ready`) halts the phone like a permanent refusal, and the unreachable error tells the user to be "on the same network or tailnet".

## Scope

In:
- One Universal app (same bundle id) that runs natively on iPad in every orientation and in resizable windows, with layouts that fit iPad sizes.
- The app tells a computer it is a tablet, names iPad models, and says iPad or "this device" where it said iPhone.
- Sign-in state that follows the account: only a refused or missing session asks for sign-in, and a restored or new sign-in reconnects by itself.
- Sends that wait through a reconnect, retry a failed photo upload, and an offline banner that clears when the machine is back.
- Reconnect after a network change (Wi-Fi to cellular and back), for iPhone and iPad.
- Unit tests, iPad layout tests, an iPad step in CI, before and after iPad Simulator screenshots, updated docs.

Out:
- TestFlight or App Store upload, iPad store screenshots and listing submission (owner decision; listed as follow-ups).
- A queue that sends a message later by itself (needs a stored send record so a retry cannot duplicate a message; follow-up).
- Desktop and web wording ("Your phones", approval steps for a tablet) and its 8 translation files.
- Computer to computer connection changes; the desktop already has wake probes and tiered retry caps (1517).
- Multiple windows on iPad, pointer popovers for the model picker, drag and drop into the composer.
- Relay or server changes, credentials, access or network settings.

## Acceptance Criteria

- [ ] AC-01: The built app and its voice extension list device families 1 and 2, the app's Info.plist has all four iPad orientations and no `UIRequiresFullScreen`, and on an iPad simulator the app fills the screen.
- [ ] AC-02: On iPad sizes 744x1133, 820x1180, 834x1210, 1032x1376 and their landscape forms the project list sits beside the chat; at window widths 320, 507 and 678 navigation is the modal drawer; the draft survives every resize; the composer stays within the 720 point readable column. On a wide window the pairing form, add-device screen, welcome buttons, machines list, machine detail and the recovery card stay within a readable width and are centred; with no machine paired the empty list column is hidden; sheets open at form size.
- [ ] AC-03: On an iPad the pairing exchange and the socket send device type `tablet`, the device label names the iPad model (identifier for an unknown one), and the fallback label is "iPad". On an iPhone the values are unchanged. Copy and symbols that name this device say iPad on an iPad and iPhone on an iPhone; watch and CarPlay copy keeps saying iPhone; permission prompts say "this device". Exception: the wording of the pairing, connect and add-computer screens is owned by the onboarding work on another branch and is adapted after it merges.
- [ ] AC-04: A relay 401 becomes `signedOut` only for an `invalid_bearer` or `missing_bearer` reason; any other 401 is a retried relay error. A token provider that is not loaded yet, or has a session without a token, gives a retried error, never `signedOut`. A machine shows "Sign in again" only when the app holds no signed-in user. While a user is signed in, a relay refusal shows a retrying state with Reconnect. After a sign-in, and after a refresh that finds a live session, the user is shown as signed in and every machine halted on `signedOut` reconnects, whatever the relay status check answers. A network change also restarts such a machine.
- [ ] AC-05: A send waits up to 45 s for a reconnect, does not count time while the app is inactive, has a total cap, and ends at once with the real reason when the machine refuses (approval, team rules, repair, unsupported). Other calls keep the 10 s wait. A send is never reported as sent unless the machine accepted it. A photo's upload ticket and upload are retried together on a transient failure, finished photos keep their ids, and the message is sent once. An offline error on a chat clears when that machine is connected again; refusals and server errors stay. The draft and photos stay in the composer after a failed send. The keepalive counts a frame received after a probe began as proof of life, and still closes a silent socket on the same schedule.
- [ ] AC-06: A network path change during a connection attempt is remembered and applied when that attempt fails (no leftover backoff); with a live socket it probes at once and reconnects only when the probe gets no answer; a relay status refresh no longer cancels an attempt that is under way. `managed_endpoint_allocation_not_ready` is retried, not halted, and the unreachable message no longer requires the same network.
- [ ] AC-07: CI runs the iPad layout tests on an iPad simulator, and the increment's `reports/` holds before and after iPad Simulator screenshots (portrait, landscape, pairing, machines, thread, recovery) from fixture data only. Exception: there is no screenshot of a send; the recovery screenshot shows the composer with the recovery card, and the coverage report lists a send capture as a gap for the device run.
- [ ] AC-08: `apps/ios/docs` and `apps/ios/README.md` describe the Universal app, and a coverage report states what the Simulator proved and what needs a physical device.

Acceptance criteria were merged from 16 to 8 on December 28, 2026, with no text removed. Reports and reviews written before that use the old numbers: old AC-02 and AC-03 are AC-02; AC-04 and AC-05 are AC-03; AC-06 to AC-08 are AC-04; AC-09 to AC-12 are AC-05; AC-13 and AC-14 are AC-06; AC-15 is AC-07; AC-16 is AC-08.

## Approach

One Universal target, layout chosen by window width as today, no idiom checks in layout code. A device kind (`phone` or `tablet`) is resolved once from the hardware identifier and passed into copy, metadata and symbol helpers so tests cover both kinds on any simulator.

Order: packaging (`project.yml`), then three lanes with separate files:
1. Recovery: `SWCTransport` (`RelayClient`, `MachineConnection`, `RpcSocket`, `TransportError`), `SWCSync` engine files (`LiveEngine*.swift`), `App/ClerkConnectAccount.swift`, with tests in `SWCKit/Tests`.
2. Device kind and copy: `LiveEngine+Push.swift` model table, `App/DeviceLabel.swift`, `MachineHTTP.swift` client metadata, strings in `SWCSync`, `SWCFeatures` and `SWCVoice`.
3. Layout: `Weave` tokens and components, `SWCFeatures` screens, `App/Tests`, `UITests` helpers, `Tools`, CI, docs.

Rejected: a separate iPad target or app (new store record, pairings and purchases do not carry over, two builds to release); `UIRequiresFullScreen` (blocks Split View and is being retired by iPadOS); a pre-send online check (the reported send failed after it started); queueing sends in this increment (a replay with new attachment ids can duplicate a message).

Risks: adding iPad support cannot be removed once a store version has it, so the App Store submission stays a separate decision; TestFlight builds do not commit to it. Sign-in changes are fail-closed: a refused session still asks for sign-in, and every retry still has to pass authentication. Two other workers edit `apps/ios` (2082 picture saving, 2084 video attachments), so chat attachment and recorded memo files get the smallest possible edits.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Universal app with the existing bundle id, not a separate iPad app (reversible until the first App Store version with iPad support).
- D-02 Sidebar breakpoint 760 to 744 points so iPad mini portrait gets the list beside the chat.
- D-03 Send wait 45 s; automatic resend after a failure is out of scope. The wait has a 180 s cap and a message older than 600 s is never sent later. Watch and spoken sends keep the 10 s wait.
- D-06 A send whose answer was lost says the message may have been sent, and a repeat within 10 minutes reuses its ids so the machine runs it once.
- D-07 Pairing, connect and add-computer wording stays as it is here; that work owns it.
- D-04 The list of this account's devices keeps its "Your phones" title on the desktop.
- D-05 No upload to TestFlight or the App Store from this increment.

### Open
- none

## Tasks

### T-01 Universal packaging
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/project.yml | Test: build for the iPad simulator, then `plutil -p SpecWithCode.app/Info.plist` shows UIDeviceFamily 1 and 2 and `UISupportedInterfaceOrientations~ipad` with 4 entries

### T-02 Sign-in follows the account
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RelayClient.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineConnection.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Connect.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/ClerkConnectAccount.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests | Test: `swift test --filter 'SWCTransportTests|SWCSyncTests'` in apps/ios/SWCKit

### T-03 Sends survive a reconnect
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RpcSocket.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests | Test: `swift test --filter 'SWCTransportTests|SWCSyncTests'` in apps/ios/SWCKit

### T-04 Reconnect after a network change
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineConnection.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RelayClient.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/TransportError.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Connect.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests | Test: `swift test --filter SWCTransportTests` in apps/ios/SWCKit

### T-05 The app knows it is on an iPad
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/DeviceLabel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineHTTP.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests | Test: `swift test` in apps/ios/SWCKit and the SpecWithCodeTests target on a simulator

### T-06 iPad layouts
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests, repositories/anton-abyzov/specwithcode/apps/ios/UITests | Test: SpecWithCodeTests/AdaptiveSplitTests, RotationSettleTests, DuoWideLayoutTests and LayoutClassTests on the iPad simulator

### T-07 CI, screenshots, docs and the coverage report
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/ios-device-layout.yml, repositories/anton-abyzov/specwithcode/apps/ios/Tools, repositories/anton-abyzov/specwithcode/apps/ios/docs, repositories/anton-abyzov/specwithcode/apps/ios/README.md, .specweave/increments/2083-ipad-native-connection-recovery/reports | Test: the iOS Device Layout workflow is green on the pull request and the reports folder holds the screenshots and the coverage report
