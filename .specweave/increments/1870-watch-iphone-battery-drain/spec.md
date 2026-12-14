# Reduce Apple Watch and iPhone battery drain 10x

## Problem

Anton sees Watch drain and suspects iPhone drain too. Home schedules invisible canvas redraws. The phone rebuilds Watch lists on each model change and replaces two deadline tasks per background voice exchange. Attribution requires a device comparison.

## Scope

Watch display and capture, phone observation and relay deadlines. Audit transport, background modes, widgets, server and voice. Preserve audio routing, credentials, budgets and protocol.

## Acceptance Criteria

- [ ] AC-01: Home and inactive Watch marks request zero periodic frames. Active speech levels and countdown still respond. Failed capture releases its session. Stop during iPhone live startup prevents late mic activation.
- [ ] AC-02: A burst of 100 model updates within 200 ms triggers at most one automatic Watch projection pass. After 20 opens there is one effective subscription. Latest conversation and approvals arrive.
- [ ] AC-03: 1,000 successive deadline extensions inside the original window start one sleeper. Earlier deadlines, cancellation and actual expiry work. On both platforms, 20 ms PCM conversion preserves exact bytes and takes at most 10% of baseline time in a release benchmark. Locked start, audio, recovery, Stop and server live tests pass.
- [ ] AC-04: For each device, median app-attributable energy per minute is at most 10% of baseline in each matched active and background trial. Preserve delivered turns, no missed sync and no more than 100 ms added p95 voice latency.

## Approach

Pause decorative animation, unwind failed recording, observe once per coalescing window and reuse a cancellable monotonic deadline. Compare three paired 15 minute trials per build on the same hardware and brightness, same route, scripted navigation and speech, plus background idle and wrist-down call separately. Subtract matched system idle, report unresolved if below noise. Compare time profiles, audio duration and radio events separately.

## Decisions

Keep the 60 ms audio exchange and system expiration authority. Never infer joules from scheduled work.

## Review

- Reviewer: google (Gemini 4 Neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Remove redundant display, bridge and timer work
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/StateMark.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/Recorder.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchDeadline.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchDeadlineTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/PCMFramer.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCLiveAudioTests/WatchPCMTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/LiveTurn.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VoiceTalkTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter Watch

### T-02 Measure device power and voice quality
- AC: AC-04 | Files: .specweave/increments/1870-watch-iphone-battery-drain/reports/power.md
