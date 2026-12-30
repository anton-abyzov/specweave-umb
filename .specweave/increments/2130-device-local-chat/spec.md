# 2130 Chat on iPhone and iPad without a computer

## Problem
Without a reachable computer people can read cached work but cannot ask a new question.

## Scope
An explicit local text conversation on supported iOS devices, including before pairing. No account, paid API, network dependency, credentials, host tasks, Android changes or release.

## Acceptance Criteria
- [ ] AC-01: Welcome, offline recovery and Machines offer an independent local chat. Model unavailability explains the reason and offers retry without a cloud fallback.
- [ ] AC-02: Success, cancel, failure, retry and reset preserve isolation and reject stale replies. Verify native compilation and separate real inference from simulated evidence.

## Approach
Use the built-in Apple on-device model. Keep ephemeral conversation state outside machine routing. Test with injected replies and probe the real model separately.

## Decisions
### Asked
- none
### Defaulted
- Separate text sheet for iOS, no persistence or automatic failover. Subscription tokens cannot authorize general third-party API use.
### Open
- none

## Tasks

### T-01 Add independent on-device chat and verify isolation
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/DeviceChat.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/RootView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Machines/MachineViews.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Pairing/SetupGuideView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/DeviceChatTests.swift | Test: swift test --filter DeviceChatTests in SWCKit and simulator build
