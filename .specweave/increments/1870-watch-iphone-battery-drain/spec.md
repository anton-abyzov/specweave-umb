# Reduce Apple Watch and iPhone battery drain 10x

## Problem

Anton sees Watch drain and suspects iPhone drain too. Home schedules invisible canvas redraws. The phone rebuilds Watch lists on each model change and replaces two deadline tasks per background voice exchange. Attribution requires a device comparison.

## Scope

Watch display and capture, phone observation and relay deadlines. Audit transport, background modes, widgets, server and voice. Preserve audio routing, credentials, budgets and protocol.

## Acceptance Criteria

- [ ] AC-01: Home and inactive Watch marks request zero periodic frames. Active speech levels and countdown still respond. Failed capture releases its session. Stop during iPhone live startup prevents late mic activation.
- [x] AC-02: A burst of 100 model updates within 200 ms triggers at most one automatic Watch projection pass. After 20 opens there is one effective subscription. Latest conversation and approvals arrive.
- [ ] AC-03: 1,000 successive deadline extensions inside the original window start one sleeper. Earlier deadlines, cancellation and actual expiry work. On both platforms, 20 ms PCM conversion preserves exact bytes and takes at most 10% of baseline time in a release benchmark. Locked start, audio, recovery, Stop and server live tests pass.
- [ ] AC-04: For each device, median app-attributable energy per minute is at most 10% of baseline in each matched active and background trial. Preserve delivered turns, no missed sync and no more than 100 ms added p95 voice latency.

- [ ] AC-05: P0. Timestamp-only changes do not resend Watch lists within a minute. Unreachable background lists coalesce for 30 seconds or less, with immediate actionable transitions. No duplicate snapshot on a healthy foreground link. Missed replies still have a ten-minute fallback with a first check at 20 seconds and later gaps longer than 25 seconds.
- [x] AC-06: P1. At least 90% fewer PCM bytes for a 60-second quiet fixture. Preserve the last 300 ms before speech, 1.5 seconds after, immediate interruption, gap reset and the 12-second relay watchdog. No detaching a waiting voice turn.
- [ ] AC-07: P2. Repeated identical network paths do not reset backoff. After prolonged outage target 10x fewer retries, with prompt real route recovery. Active RPC traffic avoids redundant heartbeats while stalled peers still time out. CarPlay releases idle holds and renews them for voice.

## Approach

Pause decorative animation, unwind failed recording, observe once per coalescing window and reuse a cancellable monotonic deadline. Compare three paired 15 minute trials per build on the same hardware and brightness, same route, scripted navigation and speech, plus background idle and wrist-down call separately. Subtract matched system idle, report unresolved if below noise. Compare time profiles, audio duration and radio events separately.

### Hardware gates

B1. 60 min closed Watch with three active threads. Measure context wakes, CPU and energy. Foreground attention within 5 s and background within 60 s.

B2. 5 min raised plus 15 min dimmed. No recurring static frames.

B3. 15 min alternating 5 s speech, playback and pauses. First audio within baseline +50 ms, interruption within 300 ms, zero clipped starts or underruns.

B4. 10 min wrist down, 5 min delegation. Locked response arrives, no orphaned session. Log mic seconds and exchanges.

B5. 10 min dictation with a dropped push and a 3 min delayed reply. Verify speaking and wind-down.

B6. 60 min active phone and CarPlay with one offline Mac. Record radio time, probes, status under 1 s and reconnect under 3 s on route change. Repeat paired traces and record 24 h device trend separately.

## Decisions

Keep the 60 ms active audio exchange and system expiration authority. Never infer joules from scheduled work.

## Review

- Reviewer: google (Gemini 4 Neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Remove redundant display, bridge and timer work
- AC: AC-01, AC-02, AC-03, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/StateMark.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/Recorder.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchDeadline.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchDeadlineTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/PCMFramer.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCLiveAudioTests/WatchPCMTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/LiveTurn.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VoiceTalkTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/HeardView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineConnection.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RpcSocket.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/EngineLiveAudio.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/CarPlay/CarPlaySceneDelegate.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests/CarPlaySceneTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests/MachineConnectionTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests/RpcSocketTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/LiveRelayTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --no-parallel --filter 'Watch|VoiceTalk|LiveTurn|LiveRelay|EngineLiveAudio|MachineConnection|RpcSocket|LockedVoice|VoiceAudioPolicy|LiveEngine|FleetEngine'

### T-02 Measure device power and voice quality
- AC: AC-04 | Files: .specweave/increments/1870-watch-iphone-battery-drain/reports/power.md

### T-03 Bound stalled socket detection and avoid redundant refreshes
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/CarPlay/CarPlaySceneDelegate.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests/CarPlaySceneTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RpcSocket.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests/RpcSocketTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCLiveAudioTests/WatchPCMTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --no-parallel --filter 'WatchPCM|RpcSocket|WatchBridge'

### T-04 Prevent released connections reopening and flush pending Watch state
- AC: AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/CarPlay/CarPlaySceneDelegate.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests/CarPlaySceneTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+LockedVoice.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VoiceTalkTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/LockedVoiceKeyTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RpcSocket.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests/RpcSocketTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --no-parallel --filter 'LockedVoice|VoiceTalk|WatchBridge|WatchLiveChannel|RpcSocket'

### T-05 Stop retries when locked voice releases its connection
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/LiveEngine/RpcLiveRelayChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/RpcLiveRelayChannelTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --no-parallel --filter 'RpcLiveRelayChannel|WatchBridge|VoiceTalk|WatchLiveRelay|LockedVoice'

### T-06 End quiet capture when a locked login disappears
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/LiveEngine/RpcLiveRelayChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/RpcLiveRelayChannelTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --no-parallel --filter 'RpcLiveRelayChannel|WatchBridge|VoiceTalk|WatchLiveRelay|LockedVoice'
