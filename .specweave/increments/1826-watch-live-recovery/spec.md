# Recover Watch live voice after a brief disconnect

## Problem

On December 12, 2026 the iPhone observed a 7.484 second loss of Watch reachability. A six-second exchange timeout is one possible failure mechanism. The device trace does not establish that an exchange timed out.

## Scope

Recover only an established conversation during a transient link failure. No new session, authentication, billing, background privilege or automatic microphone restart.

## Acceptance Criteria

- [ ] AC-01: A controlled 7.5 second outage recovers the same live turn without retrying the start or replaying user audio. Ignore late replies and discard speech during recovery.
- [ ] AC-02: Stop, interruption, phone refusal and expiry remain terminal. Verify that a late recovery cannot resume capture. Record the device evidence separately.

## Approach

Bound recovery from the start of the failed exchange. Send empty polls on the original session only. Keep the phone silence limit longer than the Watch deadline. Preserve the existing lock and expiry checks.

## Tasks

### T-01 Reproduce and recover a short link loss
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter WatchLiveChannelTests

### T-02 Check terminal boundaries and device access
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift, .specweave/increments/1826-watch-live-recovery/reports/recovery.md | Test: test -s .specweave/increments/1826-watch-live-recovery/reports/recovery.md
