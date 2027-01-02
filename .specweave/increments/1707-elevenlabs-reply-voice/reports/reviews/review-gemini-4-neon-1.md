<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=a9f9df7e2d1f9cf5d0dbb144cf7cf0ab7a915e55 at=2026-12-29T05:14:17.210Z -->
# Review: 1707 ElevenLabs reply voice fixes (PR #2209)
Verdict: ship · risk: low · 7 files · 3 findings (0 critical, 0 high, 2 medium, 1 low)
Reviewer context: new session (gemini-4-neon reviewing claude-opus-5-6 on commit a9f9df7e2d1f9cf5d0dbb144cf7cf0ab7a915e55)

## Summary

Both production fixes in `a9f9df7e2d1f9cf5d0dbb144cf7cf0ab7a915e55` are complete and correct for AC-01, AC-03 and AC-04:

- `apps/server/src/voice/elevenLabsVoice.ts:16` resolves an empty `elevenLabsVoiceId` to `DEFAULT_ELEVENLABS_VOICE_ID` (`OZ0L6eISlOejga3XjDFt`, shared with `VoiceSettings.tsx` via `packages/contracts/src/settings.ts:1502`). Missing API keys still throw the exact error string mapped in `apps/web/src/components/studio/VoiceCall.tsx:113`, invalid IDs still throw, and `apps/server/src/voice/VoiceSpeech.ts:51` (the sole production caller of `elevenLabsConfigFromSettings`) is unbroken. No key or audio is stored or logged.
- `apps/ios/SWCKit/Sources/SWCVoice/ComputerVoiceSpeaker.swift:58` adds `!Task.isCancelled` after `Task.sleep`. Because `lookup` and `timer` both run on `@MainActor` with no suspension between their guard and peer cancellation, every ordering of lookup, timer, playback start or delegate failure, `stop()` and a new `speak()` speaks once or stops cleanly.

## Defects caused by this change

### [medium] apps/ios/SWCKit/Tests/SWCVoiceTests/ComputerVoiceSpeakerTests.swift:175-184 MainActor Thread.sleep and wall-clock sleeps risk flaky sibling and self runs (plausible)

`answerThatBeatsAnAlreadyWokenTimerSpeaksOnce` calls `Thread.sleep(forTimeInterval: 0.4)` on `@MainActor` (line 184) and waits with real-time `Task.sleep` windows of 20 ms and 700 ms (lines 175, 180). `ComputerVoiceSpeakerTests` runs concurrently in the same `SWCVoiceTests` process with 22 other `@MainActor` suites (217 tests), including `WatchLiveRelayTests` with 40 to 200 ms limits (`WatchLiveRelayTests.swift:441,471,593,748,788`) and `PercyVoiceControllerTests` with a 20 ms `replyTimeout` (`PercyVoiceControllerTests.swift:149`). Blocking the shared main thread for 400 ms stalled all concurrent `@MainActor` tests in our full `SWCVoiceTests` runs to ~1.34 s; if it overlaps an active 80 ms start window (such as `second` in `WatchLiveRelayTests.swift:479-486`), that sibling test times out with `.unreachable` instead of `.needsUnlock`. Under CI load, delaying line 175 past 200 ms also lets the timer win first so the test passes without exercising the race.

Fix: add an internal testable sleep closure on `ComputerVoiceSpeaker` (next to `var startPlayback` at `ComputerVoiceSpeaker.swift:17`) so the test completes the timer sleep without throwing and settles `lookup` first deterministically with no `Thread.sleep` or wall-clock wait.

### [medium] apps/web/src/components/studio/VoiceCall.tsx:349 and apps/web/src/components/settings/HandsWelcome.tsx:647 Desktop guards still reject empty voice ID after server contract shift

Now that picking "Default" on iPhone or Android (`elevenLabsVoiceId: ""`) is valid on the server and speaks with `DEFAULT_ELEVENLABS_VOICE_ID`, two desktop checks that previously matched the old server rejection now disagree with it. `VoiceCall.tsx:349` checks `!/^[a-zA-Z0-9_-]+$/.test(voice.elevenLabsVoiceId)` and blocks non-project desktop voice calls with `"Add your ElevenLabs API key and voice ID in Voice settings..."`. `HandsWelcome.tsx:647` requires `!!voice.elevenLabsVoiceId`, so `paid` is `false`, showing "Connect ElevenLabs" and blocking `elevenLabsCheck` at `HandsWelcome.tsx:1364` until the user saves again in Desktop Voice Settings.

Fix: match `/^[a-zA-Z0-9_-]*$/` at `VoiceCall.tsx:349` (matching `packages/contracts/src/settings.ts:1499`) and drop `&& !!voice.elevenLabsVoiceId` at `HandsWelcome.tsx:647`.

## Older defects (not caused by this change)

### [low] apps/ios/SWCKit/Sources/SWCVoice/ComputerVoiceSpeaker.swift:98-99,112 cancelCurrent leaves player delegate attached and didEnd matches only ObjectIdentifier

Unlike `speakLocally` (line 65), `cancelCurrent()` stops `player` without setting `player?.delegate = nil`, and `didEnd` (line 112) matches `ObjectIdentifier(player)` rather than the request `UUID`. If a cancelled `AVAudioPlayer` fires a delegate callback while a new `speak()` allocates a new `AVAudioPlayer` at the same recycled address, `didEnd` can mistake the stale callback for the active request.

Fix: clear `player?.delegate = nil` in `cancelCurrent()` and check the request `UUID` in `didEnd`.

## Checks run

- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi/apps/ios/SWCKit --filter ComputerVoiceSpeakerTests` (8 tests passed)
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi/apps/ios/SWCKit --filter SWCVoiceTests` (3 consecutive runs, 217 tests in 23 suites passed each time)
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi/apps/ios/SWCKit --filter "ComputerVoiceSpeakerTests|WatchLiveRelayTests"` (5 consecutive runs, 58 tests passed each time)
- `pnpm --dir /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi/apps/server exec vp test run src/voice/VoiceSpeech.test.ts src/voice/elevenLabsVoice.test.ts` (2 files, 11 tests passed; ElevenLabs stubbed)
- `pnpm --dir /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi/apps/web exec vp test run src/components/studio/VoiceSettings.test.tsx src/components/studio/VoiceCall.test.tsx src/components/settings/HandsWelcome.test.tsx` (3 files, 150 tests passed)
- `pnpm --dir /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi exec vp lint apps/server/src/voice/elevenLabsVoice.ts apps/server/src/voice/elevenLabsVoice.test.ts apps/server/src/voice/VoiceSpeech.test.ts apps/web/src/components/studio/VoiceSettings.tsx packages/contracts/src/settings.ts` (0 new issues; 2 pre-existing warnings and 2 pre-existing `shadcn(no-restyle)` errors in untouched lines of `VoiceSettings.tsx`)

Not run: full monorepo typecheck, full `SWCKit` suite outside `SWCVoiceTests` and `ConnectingGraceTests`, Android Gradle tests, iOS Simulator or Watch app UI verification, and live ElevenLabs API calls (stubbed per instructions).

Nits: none.
