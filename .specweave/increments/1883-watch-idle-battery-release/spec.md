# Stop Persi on Apple Watch from holding the microphone, audio and radio when idle or wrist-down

## Problem

Anton reports that Persi drains the Apple Watch battery and asks whether it is always on. A watch power log (December 7 to 10, 2026) shows the system suspending Persi when it leaves the screen: 0.77% of CPU energy, 0.6% of the time in the foreground, no background audio. That log predates the background-audio builds, so it does not clear them.

The code has one real exception to suspension. A live conversation uses background audio, so with the wrist down the microphone, the voice processor and 10 to 16 phone exchanges a second keep running. The Mac closes a quiet conversation after 2 minutes, but any sound above -45 dBFS counted as activity, so a conversation left open in a noisy room ran to the session limit (20 minutes by default, 60 at most). Smaller leaks: hands-free reopened the microphone after a reply with the wrist down, streamed reply text was sent to the watch 5 times a second although the watch uses only the finished reply, and a superseded reply could leave its audio session open.

## Scope

In: the watch live conversation, hands-free listening, reply playback, reply delivery from the phone, and the Mac's idle rule. Out: the measured device power trial (1870 T-02), the phone's 30-second list refresh (1870 AC-05), and how builds reach the watch.

## Acceptance Criteria

- [x] AC-01: Sound without words does not keep a live conversation open: the Mac closes it 2 minutes after the last words, answer or interrupt.
- [x] AC-02: With the wrist down and no words either way for 3 minutes, the watch ends the conversation itself, releases the microphone and says why. Raising the wrist restarts the count.
- [x] AC-03: With the wrist down and 10 seconds without traffic, the watch asks the phone at most twice a second. Speech, an interrupt, a raised wrist or hanging up ends that wait at once.
- [x] AC-04: The microphone never opens by itself, and heard words never send by themselves, unless the app is in front with the wrist raised.
- [x] AC-05: While a run streams its reply, the phone does not send each piece to the watch. The finished reply, approvals and problems still arrive.
- [x] AC-06: A reply that is replaced or cancelled closes its audio session, and a start answered after the person left does not open the microphone.

## Approach

Count only words, answers and interrupts as activity in `liveSession.ts`. Give `WatchLiveChannel` the scene state it already receives as a clock for the wrist-down limit and as the pace for idle exchanges. Pass the scene phase to `WatchStore`. Compare streamed pictures in `WatchBridge` without the reply text.

Risk: an answer that starts during a slow wait arrives up to 0.4 seconds later with the wrist down.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Wrist-down limit → 3 minutes, also while Persi works on a delegated request. The answer stays in the chat.
- D-02 Background audio stays, because 1742 asked for a conversation that survives a lowered wrist.
### Open
- none

## Review

- Reviewer: google (Gemini 4 Neon)
- Depth: standard
- Required: yes

## Tasks

### T-01 Count only words as activity on the Mac
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveSession.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveRelay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceBridge.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/voice/live

### T-02 Release the watch when nobody is talking
- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCLiveAudio/LiveVoiceTransport.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/SpecWithCodeWatchApp.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/Speaker.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --no-parallel --filter 'WatchBridge|WatchLive|LiveTurn|LiveEnd|SessionState'
