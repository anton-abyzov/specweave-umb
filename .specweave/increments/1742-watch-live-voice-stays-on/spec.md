# Apple Watch live voice connects, keeps talking and gets its own Home button

## Problem

On December 9, 2026 the owner tried live voice on his Apple Watch in two apps. One stayed on "Connecting…". In the other the microphone showed for a moment, then the app closed. He expects a live conversation to keep going until he ends it, also with the iPhone locked, and wants two buttons at the top of the Watch Home screen: "Talk to Persi" and "Live with Persi".

Evidence (m1, `/Users/antonabyzov/.specwithcode/m1/evidence/watch-live-voice-2026-12-09/SUMMARY.md`; thread "Watch live voice device and server logs"):

- **Crash.** The Watch app `com.specwithcode.ios.watchkitapp` 0.1.9 (65) crashed twice at 19:04 UTC, 1 to 2 seconds after each live session opened on m1: `EXC_BREAKPOINT` on AVFAudio's `RealtimeMessenger.mServiceQueue`, frames AVFAudio → SpecWithCodeWatch → libswift_Concurrency → libdispatch. That is a main-actor isolation check failing in a closure AVFAudio calls on its own queue. `apps/ios/SWCKit/Sources/SWCLiveAudio/EngineLiveAudio.swift` hands two such closures out of a `@MainActor` class: the microphone tap (`installTap`) and the playback completion (`scheduleBuffer`). These were the only two live sessions m1 served that day; each stream was dropped about 9 seconds later (the iPhone's 8-second expiry).
- **Endless "Connecting…".** No `voice.liveStart` reached m1 between 18:30 and 19:03 UTC. The Watch waits on `WCSession.sendMessageData` with no time limit (`apps/ios/Watch/WatchLiveChannel.swift`), and the iPhone's start (`WatchLiveRelay`, `RpcLiveRelayChannel.startRetrying`) has no overall bound, so a stalled iPhone or Mac never produces a message. Every WatchConnectivity failure is also reported as "phone unreachable", which hides the real cause.
- **A quiet session ends after 30 seconds.** `apps/server/src/voice/live/liveSession.ts` closes a session with nothing heard or said for `IDLE_CLOSE_MS = 30_000`; the Watch then shows "Conversation ended.".
- **The Watch ends the session when the app leaves the screen.** `apps/ios/Watch/WatchLiveView.swift` ends on `scenePhase == .background`, and the Watch target (`apps/ios/project-watch.yml`) declares no background audio mode. It also ends on every audio interruption notification, including the one that says an interruption is over.
- **Locked iPhone.** By design (1702) a locked iPhone serves Watch live only with Talk while locked on (iPhone) and locked-phone voice on (Persi's Mac). On m1 `lockedPhoneVoice` is false. An iPhone woken in the background also ends the session when its background time ends (`WatchLink.keepEngineUpInBackground`, about 30 seconds); not yet measured on a device.
- **Home.** `apps/ios/Watch/HomeView.swift` shows the Talk capsule, then three quick questions, then "Talk live with Persi" as a plain row.

## Scope

In: the Watch live audio crash; bounded start with a specific message; why a session ended shown on the Watch and logged; a longer quiet window; the Watch keeps a running session when the wrist drops; Home's two top buttons; a Debug build on the owner's iPhone (AntonDuo) and Watch; the server change released by the normal schedule.

Out: widening the locked voice-only login or changing who may use it; extending iPhone background time by playing silence or any other workaround (measured and reported instead, D-03); a direct Watch-to-Mac connection; Elena's iPhone.

## Acceptance Criteria

- [ ] AC-01: A live session on the Watch survives its first microphone buffers and first played answer: no closure that AVFAudio calls off the main thread is main-actor isolated. A test that runs `EngineLiveAudio`'s tap and completion paths off the main thread passes, and a watchOS and an iOS build succeed.
- [ ] AC-02: When the iPhone or the Mac does not answer a live start within 20 seconds, the Watch stops showing "Connecting…" and names the step that failed (iPhone did not answer, iPhone answered but the Mac did not, WatchConnectivity error with its code).
- [ ] AC-03: When a session ends, the Watch shows why (quiet pause, time limit, budget, iPhone paused it, iPhone locked, Mac ended it, audio interrupted) and the iPhone logs the same reason with the session's length.
- [ ] AC-04: A session with nobody speaking stays open for 2 minutes instead of 30 seconds; the session and monthly limits are unchanged.
- [ ] AC-05: Lowering the wrist does not end a running session: the Watch target declares background audio, the view no longer ends on `.background` while audio runs, and only an interruption that begins ends it.
- [ ] AC-06: Watch Home starts with two equal buttons, "Talk to Persi" (or the chosen coordinator's name) and "Live with Persi", before the quick questions and lists. The `talk` and `watch-live` identifiers stay.
- [ ] AC-07: The owner's iPhone AntonDuo and Apple Watch run a build with AC-01 to AC-06, and the report names the app, version, build and commit.

## Approach

1. `EngineLiveAudio`: build the tap block and the completion handler in `nonisolated` static functions as `@Sendable` closures that only hop to the main actor inside a `Task`. Find the build-65 dSYM (binary UUID `36dd671c-63a3-3901-b8cb-0ad5678c946b`) and symbolicate the two `.ips` files if it is on the build Mac, to confirm which closure trapped; fix both either way.
2. Watch start: race the `.start` exchange against a 20-second limit; keep the `WCError` code; add `LiveUnavailable`-independent Watch copy for each step. iPhone: bound `WatchLiveRelay`'s start so the reply always comes back inside the Watch's limit.
3. End reasons: carry the server's `endedBy` (`idle`, limits) to the Watch copy where the wire already has it; add an `os.Logger` line on the iPhone and Watch at start and end.
4. Server: `IDLE_CLOSE_MS` 30 s to 120 s. An idle stop has no closing usage report from OpenAI, so `finalCostOf` (`apps/server/src/voice/live/VoiceSpend.ts`) charges the wall clock at the active rate, $0.05 a minute, not standby: a session that ends idle now counts about $0.10 of quiet time against the $10 monthly cap, up from about $0.025.
5. Watch background: add the background audio mode to the Watch target (exact Info.plist key checked against Apple's watchOS documentation), stop ending on `.background`, end only on `.began` interruptions. Verify on the device that exchanges still reach the iPhone with the wrist down; if they do not, keep the session ending with a clear message and report it.
6. Home: two capsules at the top.

Risks: background behaviour on watchOS and on a backgrounded iPhone can only be proven on the devices; the build must report its own end reasons so one owner test settles it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Quiet window → 2 minutes (reversible constant; limits unchanged).
- D-02 Button titles → "Talk to Persi" and "Live with Persi", the owner's words.
- D-03 iPhone background time and the locked-phone switch → unchanged; measured and reported, any change goes to the owner as its own decision (1702 T-08, auth).
### Open
- none

## Tasks

### T-01 Stop the Watch live audio crash
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/EngineLiveAudio.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCLiveAudioTests/EngineLiveAudioIsolationTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Package.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/LiveTurn.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchTranscriber.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter EngineLiveAudio

### T-02 Bounded start and the failing step on the Watch
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/WatchLiveRelayTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/LiveEngine/RpcLiveRelayChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLiveBridge.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter WatchLive

### T-03 Say and log why a session ended
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/LiveVoiceTransport.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCLiveAudioTests/LiveEndCauseTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/WatchLiveRelayTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter WatchLive

### T-04 Two-minute quiet window on the Mac
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveSession.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceBridge.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vitest run apps/server/src/voice/live

### T-05 Keep the session when the wrist drops
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml, repositories/anton-abyzov/specwithcode/apps/ios/.gitignore, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make project WATCH=1 && xcodebuild -scheme SpecWithCodeWatch -destination 'generic/platform=watchOS Simulator' build

### T-06 Two top buttons on Watch Home
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/HomeView.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make project WATCH=1 && xcodebuild -scheme SpecWithCodeWatch -destination 'generic/platform=watchOS Simulator' build

### T-07 Install on the owner's iPhone and Watch
- AC: AC-07 | Files: .specweave/increments/1742-watch-live-voice-stays-on/reports/install.md | Test: test -s .specweave/increments/1742-watch-live-voice-stays-on/reports/install.md
