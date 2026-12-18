# Remove silent playback from Watch live conversations

## Problem

The iPhone relay on PR #1551 plays silence while the Watch owns both audio endpoints. Apple limits background modes to their intended use.

## Scope

Follow up on the pinned iOS work without touching its owner's checkout. Keep voice-only permissions, turn continuity and Watch audio. No publication, provisioning changes or device installation.

## Acceptance Criteria

- [ ] AC-01: No iPhone audio session or silence for Watch relay. A denied or expired background grant pauses work and a fresh Watch start can recover. Test locking, denial, suspension, interruptions and reconnect.
- [ ] AC-02: Record the Watch-enabled device build, signing and outstanding owner gates. Keep real speech and lock acceptance open.

## Approach

Use WatchConnectivity messages and finite UIKit task time, close on expiry, preserve same-Mac voice-only handover. Generate the existing Watch project and verify the embedded targets.

## Decisions

### Asked
- Remove the silent playback dependency per the December 12 request.

### Defaulted
- Submit as a separate change against the original iOS PR.

### Open
- Device validation and release coordination stay with the release owner.

## Tasks

### T-01 Remove the relay audio hold and test suspension
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLiveBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/PhoneAudioKeepAlive.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/VoiceAudioPolicy.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/PercyVoiceControllerTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/PhoneAudioKeepAliveTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/WatchLiveRelayTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter 'WatchLiveRelay|LiveRelayTests|RpcLiveRelayChannel|LiveTurn|VoiceAudioPolicy'

### T-02 Establish the Watch device build
- AC: AC-02 | Files: .specweave/increments/1825-watch-relay-background-time/reports/build.md | Test: test -s .specweave/increments/1825-watch-relay-background-time/reports/build.md

### T-03 Address settings accuracy and background transitions from review
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/VoiceSettings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/GlobalSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/WatchLiveRelayTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter 'WatchLiveRelay|VoiceSettings'

### T-04 Make the iOS width gate deterministic
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/PhoneRemovalEngineTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter 'LayoutClassTests|ChatKindTests|ConnectTests|ConnectEngineTests|PhoneRemoval|NotificationReconcileTests|DeliveredNotificationsTests'
