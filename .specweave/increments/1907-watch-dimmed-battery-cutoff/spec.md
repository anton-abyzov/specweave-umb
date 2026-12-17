# 1907: Keep Watch dimmed-screen battery cutoff and permission fallback safe

## Problem

Commit `482db0869` changed `WatchLiveRun.sceneChanged(_:dimmed:)` in `apps/ios/Watch/WatchLiveView.swift` from `active = phase == .active && !dimmed` to `active = phase == .active` so tilting the Apple Watch while speaking does not pause live-voice link recovery. Because `WatchLiveChannel` used a single `sceneActive` boolean for both link-recovery probing (`canProbe`) and battery conservation (`wristDown` 3-minute quiet cutoff and 2 Hz idle radio pacing after 10 s), dropping `dimmed` bypasses the battery cutoff and idle radio pacing whenever watchOS keeps `scenePhase == .active` while the Always-On Display dims (`isLuminanceReduced == true`).

Two follow-up findings from PR #1708 round 3 review also remain open on `main`:
1. In `apps/ios/Watch/WatchStore.swift`, microphone permission denial short-circuits `wanted()` in `Recorder.start(wanted:)`, skipping `comesToFront()` before falling back to Watch dictation (`session.usesDictation = true; session.listenRequests += 1`).
2. In `apps/ios/Watch/WatchLiveView.swift`, an explicit tap on "Start live voice" or an immediate `startsAtOnce` open can be dropped if `scenePhase` has not settled to `.active` yet.

Finally, Anton's Apple Watch must be replaced with a fresh signed Release build containing the complete battery fix (or, if physical Watch/iPhone access requires unlock/re-pair, the exact built artifact and manual step must be verified and reported).

## Scope

In:
- Decouple link-recovery activity (`active`) from battery conservation (`conserving = !sceneActive || screenDimmed`) in `WatchLiveChannel` and `WatchLiveView`.
- Fix the microphone permission-denial fallback in `WatchStore.startListening(_:)` and explicit start / `startsAtOnce` behavior in `WatchLiveView`.
- Add Swift unit tests covering dimmed-screen quiet cutoff, dimmed-to-inactive timer continuity, dimmed idle radio pacing, and link-recovery continuity while dimmed.
- Verify watchOS Simulator build, signed Release build (iOS + embedded Watch), adversarial Gemini 4 Neon review, PR CI, merge, and installation onto Anton's paired device(s).

Out:
- App Store submission (stays guarded behind owner/release process).
- Touching Elena's iPhone or Elena's Apple Watch.

## Acceptance Criteria

- [ ] AC-01: When `sceneChanged(active: true, dimmed: true)` is active on `WatchLiveChannel`, link recovery (`canProbe`) remains enabled (tilting/dimming while speaking does not pause recovery), while `wristDown` quiet cutoff (3 min) and 2 Hz idle pacing (500 ms after 10 s idle) are enforced.
- [ ] AC-02: Transitioning from dimmed (`active: true, dimmed: true`) to inactive (`active: false, dimmed: true`) preserves the existing `wristDown` start timestamp without resetting the 3-minute timer; brightening (`active: true, dimmed: false`) clears `wristDown` and cancels any slow wait immediately.
- [ ] AC-03: In `WatchStore.startListening(_:)`, the `!opened` fallback (microphone permission denied or recorder failure) awaits `comesToFront()` and re-verifies active session, listen turn, non-`needsYou` phase, non-sending state, and no pending approval before requesting Watch dictation; the `wanted` closure also short-circuits before waiting in `comesToFront()` if the session is already invalid.
- [ ] AC-04: In `WatchLiveView`, an explicit tap on "Start live voice" starts without being dropped by transient `!active` state, and `startsAtOnce` only latches `started = true` once `run.start()` accepts.
- [ ] AC-05: Focused Swift unit tests (`WatchLiveChannelTests`) and watchOS Simulator build pass cleanly, adversarial review returns `ship`, PR merges with green required CI, and signed Release build is built and installed on Anton's paired device (or exact hardware blocker recorded).

## Approach

- Extend `WatchLiveChannel.sceneChanged(active: Bool, dimmed: Bool = false)` with a `screenDimmed` state and computed `conserving = !sceneActive || screenDimmed`. Keep `canProbe = sceneActive && reachable != false`, while `wristDown` and `Self.interval(..., active: !conserving)` track `conserving`.
- Pass both `active` and `dimmed` from `WatchLiveRun` on start and on `sceneChanged`, add `start(explicit: Bool = false) -> Bool`, and re-attempt `startsAtOnce` on `phase` activation if not yet started.
- Guard both the `wanted` closure and `!opened` dictation fallback in `WatchStore.startListening(_:)` with a shared helper check plus `comesToFront()`.

## Tasks

### T-01 Decouple dimmed-screen battery conservation from link recovery in WatchLiveChannel and WatchLiveView
- AC: AC-01, AC-02, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift] | Test: `env -u GIT_CONFIG_PARAMETERS -u GIT_CONFIG_COUNT swift test --package-path apps/ios/SWCKit --no-parallel --filter WatchLiveChannelTests`

### T-02 Guard WatchStore microphone denial fallback with comesToFront and session checks
- AC: AC-03, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchStore.swift] | Test: `env -u GIT_CONFIG_PARAMETERS -u GIT_CONFIG_COUNT xcodebuild build -project apps/ios/SpecWithCode.xcodeproj -scheme SpecWithCodeWatch -destination 'generic/platform=watchOS Simulator' CODE_SIGNING_ALLOWED=NO -quiet`

### T-03 Review, PR, merge, and build/install signed Watch release onto Anton's device
- AC: AC-05 | Files: [] | Test: `env -u GIT_CONFIG_PARAMETERS -u GIT_CONFIG_COUNT swift test --package-path apps/ios/SWCKit --no-parallel --filter 'WatchBridge|WatchLive|LiveTurn|LiveEnd|SessionState'`
