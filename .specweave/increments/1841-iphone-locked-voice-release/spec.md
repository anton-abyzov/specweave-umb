# Release an iPhone update for Talk while locked

## Problem

Anton saw an inert switch after changing permission on the Mac. The settings screen reads once on entry. A stale answer or an offline Mac leaves no retry, and a disconnected phone cannot turn the setting off.

## Scope

Make the existing iPhone control actionable, with fresh Mac approval and clear guidance. Ship the change through the existing iPhone release process with the embedded Watch. Preserve authentication, existing voice limits and the Mac permission.

## Acceptance Criteria

- [ ] AC-01: Tapping the switch checks the current voice host. A grant enables the phone, an explicit refusal explains the Mac step, an offline host offers retry, and turning off always works. Late responses cannot re-enable it.
- [ ] AC-02: Verify the change in Swift and an iPhone build, review and merge on green CI. Use the existing TestFlight channel and physical launch gate before Store submission.

## Approach

Keep local intent separate from Mac status. Test state changes without voice sessions. Use App Store Connect to derive the next build from the released iPhone train.

## Decisions

Publish through internal TestFlight before public review. Do not change the desktop release or bypass the owner permission.

## Tasks

### T-01 Refresh permission on tap and cover stale and offline states
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/GlobalSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/VoiceSettings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/VoiceSettingsStoreTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/VoiceSettingsTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter 'VoiceSettingsStoreTests|RpcLiveRelayChannelTests'

### T-02 Verify iPhone and Watch build and record release gates
- AC: AC-02 | Files: .specweave/increments/1841-iphone-locked-voice-release/reports/release.md | Test: test -s .specweave/increments/1841-iphone-locked-voice-release/reports/release.md
