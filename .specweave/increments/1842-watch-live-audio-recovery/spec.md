# Improve Apple Watch Live Talk audio and recovery

## Problem

Anton heard broken replies followed by error 7007. Phone traces show reachability gaps lasting 0.926 to 3.942 seconds and a final sustained loss. Phone handling typically took 1 ms. Wrist state and echo remain unproven.

## Scope

In scope are the Watch and companion voice transport, recovery, playback, bounded diagnostic events and a local link test. Exclude paid calls, device settings changes, artificial background time, and public release.

## Acceptance Criteria

- [x] AC-01: A negotiated exchange shrinks PCM and recovers one missing reply without repeating microphone input. Legacy peers still work. Stop, lock policy, interruption and expiry remain authoritative.
- [x] AC-02: Playback buffers short gaps, cancels queued sound on flush, and diagnostic events contain no speech. A local numbered sound check on Watch exercises the phone link without a provider. Record build and distinguish device evidence from trace tests.

## Approach

Preserve the legacy start. Negotiate binary batches and acknowledgements. Prioritize live exchanges over snapshots, wake retries on reachability, and use measured gaps as inputs. Keep the existing duplex session and audio background mode.

## Decisions

### Asked

- Anton approved the recommended reliability and diagnostic changes.

### Defaulted

- Retain one unacknowledged batch per active session. Bound recovery inside phone expiry. No automatic restart.

### Open

- Physical wrist-down and locked-phone results require both updated endpoints.

## Tasks

### T-01 Recover bounded exchanges across mixed versions
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Voice.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveWire.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLiveBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/WatchLiveRelayTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --jobs 4 --no-parallel --filter 'WatchLiveChannelTests|WatchLiveRelayTests'

### T-02 Buffer output and expose a private local sound check
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveAudio.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/EngineLiveAudio.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/LiveTurn.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveCopy.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/SettingsView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchSoundCheck.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveAudioTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --jobs 4 --no-parallel --filter 'WatchLiveAudioTests|LiveTurnTests'
