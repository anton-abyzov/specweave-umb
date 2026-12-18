# Recover Watch Live Talk after display inactivity

## Problem

A physical build 68 conversation became inactive after 15.610 seconds. WatchConnectivity lost reachability 150 ms later. All 31 probes failed with 7007 and the phone remained running. The physical cause of scene inactivity remains unproven.

## Scope

Recover a user-started conversation when the screen becomes active before the existing deadline. Avoid wasted probes and drop speech from the gap. Leave permissions, locked routing, budgets and credentials unchanged. No new session, background entitlement or paid probe.

## Acceptance Criteria

- [x] AC-01: No polling during an inactive outage. Active recovery uses a bounded number of control polls with the same session and deadline. Expiry, Stop, terminal replies and interruptions cannot restart audio.
- [x] AC-02: Suspend the mic and flush playback on a lost link. Resume fresh samples only on confirmed recovery. Make a provider-free Watch sound check exercise recovery and record the physical proof limit.

## Approach

Use scene and reachability callbacks to wake a bounded wait. Test the production channel against the observed transition order and reverse order. Test cancellation during a probe, late callbacks and repeated notifications. Compile both signed targets.

## Decisions

- Safer recovery uses the existing companion relay. Direct streaming would need separate authorization and proof of background eligibility.
- Keep the ten-second window within the twelve-second phone timeout. If it elapses require a new explicit start.

## Tasks

### T-01 Bound recovery and gate it on Watch scene transitions
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --jobs 4 --no-parallel --filter 'WatchLiveChannelTests|WatchLiveRelayTests'

### T-02 Stop and resume audio safely and exercise the flow without a provider
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/LiveTurn.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveAudio.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchSoundCheck.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveAudioTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --jobs 4 --no-parallel --filter 'WatchLiveAudioTests|LiveTurnTests'
