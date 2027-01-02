<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=0083aacc68f0c8746cf0922c0977c8fb3ad40342 at=2026-12-29T06:20:21.389Z -->
# Review: 1707 Watch reply playback tests (PR #2221)
Verdict: ship · risk: low · 5 files · 2 findings (0 critical, 0 high, 2 medium, 0 low)
Reviewer context: new session (gemini-4-neon reviewing claude-opus-5-6 on commit 0083aacc68f0c8746cf0922c0977c8fb3ad40342, base origin/main 9c26b5511b070c47d282d9c747d302a1e6c40956)

## Question 1: Move safety and test soundness

The move changes no Watch behaviour. Line-by-line diff of `apps/ios/SWCKit/Sources/SWCWatchCore/WatchSpeaker.swift` against `origin/main:apps/ios/Watch/Speaker.swift` keeps `Speaking`, `SpeechRate`, `SystemSpeaker`, `speakReply`, `settle`, `playerEnded`, `speak`, `cancelRemote`, `stop`, `language(of:)`, and delegate callbacks identical. Explicit `@MainActor` and `public` annotations replace the Watch target's `SWIFT_DEFAULT_ACTOR_ISOLATION: MainActor` (`apps/ios/project.yml:12`). `SystemSpeaker.overPhone()` (`apps/ios/Watch/Speaker.swift:7-16`, called at `apps/ios/Watch/SpecWithCodeWatchApp.swift:19`) wires the same `WCSession.default.isReachable` and `WCSession.default.sendMessageData` calls. `#if !os(macOS)` in `openAudio()` and `closeAudio()` (`WatchSpeaker.swift:212-226`) still compiles the same `AVAudioSession` calls on watchOS.

The tests pass the keep bar in `docs/internals/testing.md`, exercise real `PropertyListEncoder`/`PropertyListDecoder`, `AVAudioPlayer`, and `AVSpeechUtterance`, and catch all 8 mutations recorded in `.specweave/increments/1707-elevenlabs-reply-voice/reports/watch-playback-broken-copies.txt`. `WatchSpeakerTests` passed 15 of 15 consecutive runs here (~0.08-0.14 s each). Two medium test-harness issues remain below.

## Findings (new in PR #2221)

### [medium] apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchSpeakerTests.swift:29,55-59,78,98,113-132 Uncancelled `sleepUntil` continuation and missing `defer` leak continuations on failure or task reordering
`sleepUntil` (`WatchSpeakerTests.swift:29`) suspends in `withCheckedContinuation { wake = $0 }` without checking `Task.isCancelled` or installing a cancellation handler, and tests do not call `close()` in a `defer`.
1. Verified on failure path: if `try #require(bench.players.first)` (line 78) or `try #require(bench.deadline)` (line 98) throws on a regression (including the "never plays the computer's audio" broken copy), `bench.close()` is skipped and `bench.wake` (and `bench.held`) leak live `CheckedContinuation`s (`SWIFT TASK CONTINUATION MISUSE`), leaving detached tasks referencing `[unowned self]`.
2. Plausible on `.unreachable`: `fallsBackOnceWhenTheAudioCannotBePlayed` (lines 113-132) waits only on `!bench.utterances.isEmpty` (line 127), not `bench.wake != nil`. For `.unreachable`, `fetch` settles with zero `await`s; if `fetch` runs before `timeout` enters `sleepUntil`, `close()` sees `wake == nil` and then `settle()` lets the already-cancelled `timeout` suspend forever on `wake`.

Fix: honor `Task.isCancelled` / `withTaskCancellationHandler` in `sleepUntil` (or explicitly wait for `bench.wake != nil` when testing post-settle timer wakeup) and ensure `close()` always runs via `defer` or cancellation.

### [medium] apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchSpeakerTests.swift:47-52,103-107 `Task.yield()` polling loops break `docs/internals/testing.md` and `settle()` races the cross-actor `receive` hop (plausible)
`Bench.wait` (2,000 yields, line 48) and `Bench.settle` (50 yields, line 52) violate `docs/internals/testing.md:71` (no yield-polling loops). In `fallsBackOnceAfterSixSecondsAndIgnoresALateAnswer` (lines 103-107), `bench.held?.resume(...)` returns from `@MainActor answer(_:)` through the nonisolated `@Sendable` closure `receive` (line 28; `SWCWatchCore` in `apps/ios/SWCKit/Package.swift:31` does not enable `NonisolatedNonsendingByDefault`) back to `@MainActor fetch`. Under parallel CI load, 50 MainActor `Task.yield()`s can finish before the cooperative thread pool returns `receive`, so lines 105-107 can assert before `fetch` resumes (false pass on a double-settle bug, or an `[unowned self]` crash if a broken speaker calls `startSpeech` after `bench` deallocates).

Fix: replace `wait`/`settle` with `CheckedContinuation` milestones (as in `ComputerVoiceSpeakerTests.swift`) and await completion of the `receive` and `timeout` tasks.

## Older defects

None verified in `WatchSpeaker.swift`, `Watch/Speaker.swift`, `WatchStore.swift:554-573`, or `WatchBridge.swift:22-48`.

## Question 2: AC-02 clause-by-clause audit

AC-02: "A Watch reply to a question asked on the Watch is played in the same ElevenLabs voice (audio fetched by the iPhone and sent to the Watch); when the iPhone is unreachable, locked, or the audio does not arrive within 6 s, the Watch speaks it with its on-device voice. Speed and mute settings on the Watch still apply."

1. **A Watch reply to a question asked on the Watch**
   - Proven by tests: `WatchBridgeTests.replyAudioRequiresTheCurrentUnlockedReplyAndFitsInMessages` (`WatchBridgeTests.swift:251-297`) proves `WatchBridge` attaches `replyUtteranceId` for the matching Watch utterance, serves audio only for that `replyId` + `utteranceId`, and declines stale or unrelated desktop replies.
   - Rests on reading code: `WatchBridgeTests.swift:263-265` stubs `replyUserMessage`, so the real `LiveEngine` projection lookup (`WatchBridge.swift:112-118`) against `watchQuestion` (`WatchBridge.swift:162-166`), and `WatchStore.swift:332,560-562` matching `session.utteranceId == replyUtteranceId`, rest on code reading only.

2. **is played in the same ElevenLabs voice (audio fetched by the iPhone and sent to the Watch)**
   - Proven by tests: `ComputerVoiceSpeakerTests.selectsComputerOnlyWithKeyAndFullSession` (`ComputerVoiceSpeakerTests.swift:32-43`) proves `ComputerVoiceSpeaker.audio` checks `voice.provider == "elevenlabs"` + `hasKey` and calls `voice.synthesize`. `WatchBridgeTests.swift:267-288` proves single synthesis per reply with `SpokenText.forListening(reply)` and 48 KB chunking with final-byte framing. `WatchSpeakerTests.playsTheComputersAudioAtTheChosenSpeed` (`WatchSpeakerTests.swift:72-89`) proves multi-chunk offset reassembly into a real `AVAudioPlayer(data:)` and single finish without local speech.
   - Rests on reading code or WatchConnectivity/OS: `App/WatchLink.swift:52-56` (`bridge.synthesizeReply` wiring), `App/WatchLink.swift:170-175` (`bplist` dispatch and `keepEngineUpInBackground()`), `Watch/Speaker.swift:7-16` and `SpecWithCodeWatchApp.swift:19` (`WCSession.default.sendMessageData`), `WatchStore.swift:557-569` (`SpokenText.forListening` + `speakReply`), real `WCSession` transport across phone and Watch, watchOS `AVAudioSession` activation (`#if !os(macOS)`), and real `AVAudioPlayer` MP3 decoding/output (tests use PCM WAV and stub `startPlayback`).

3. **when the iPhone is unreachable,**
   - Proven by tests: `WatchSpeakerTests.fallsBackOnceWhenTheAudioCannotBePlayed(failure: .unreachable)` proves immediate single fallback to `AVSpeechUtterance` when `isReachable()` is `false`.
   - Rests on reading code or WatchConnectivity: `WatchStore.swift:561` (`link.isReachable` shortcut to `speaker.speak`), `Watch/Speaker.swift:8` (`WCSession.default.isReachable`), and `WCSession.sendMessageData` error handler returning `Data()` (`Watch/Speaker.swift:14`).

4. **locked,**
   - Proven by tests: `WatchBridgeTests.swift:276,283` proves `WatchBridge.replyAudio` returns empty `Data()` when `unlocked()` is `false` (initial and mid-transfer). `ComputerVoiceSpeakerTests.swift:34-35` proves `ComputerVoiceSpeaker.audio` skips RPC when locked. `WatchSpeakerTests` (`.declined`) proves empty `Data()` triggers a single local fallback.
   - Rests on reading code: `App/WatchLink.swift:53,55,172,174` (`!VoiceTalk.shared.isLocked()`) and `App/WatchLink.swift:193` routing locked `.say` to `LockedWatchPersi` (leaving `replyUtteranceId == nil` so `WatchStore.swift:561` speaks locally).

5. **or the audio does not arrive within 6 s, the Watch speaks it with its on-device voice.**
   - Proven by tests: `WatchSpeakerTests.fallsBackOnceAfterSixSecondsAndIgnoresALateAnswer` (`WatchSpeakerTests.swift:91-108`) proves the 6 s deadline, single `AVSpeechUtterance` fallback, and ignoring late audio. `fallsBackOnceWhenTheAudioCannotBePlayed` proves single fallback on undecodable data, `play() == false`, and mid-playback failure.
   - Rests on reading code or OS: production `Task.sleep` and `AVSpeechSynthesizer.speak` defaults (`WatchSpeaker.swift:46,48`), `WatchBridge.swift:26,29,34-40` (iPhone-side 6 s transfer expiry is untested), and real watchOS `AVSpeechSynthesizer` audio output.

6. **Speed and mute settings on the Watch still apply.**
   - Proven by tests: `WatchSpeakerTests` proves `AVAudioPlayer.enableRate == true` and `rate` of `0.85`/`1.0`/`1.15`, `AVSpeechUtterance.rate` on fallback (`.faster`, `.slower`), and silence + single `onStop` when `rate()` returns `nil` mid-fetch (audio arriving or timing out). `SessionPhaseTests.swift:63` proves `SessionState.apply(..., speaks: false)` emits no `.speak` effect.
   - Rests on reading code: `WatchStore.swift:539,563-568`, `WatchSettings.swift:23,37`, and `SettingsView.swift:53,65-67` wiring `speaksReplies` and `rate`.

7. **Do AC-02's words need a reply heard on a real Watch?**
   - Literal wording: no. AC-02 does not explicitly require a physical Watch, and T-04 in `spec.md:60-61` scopes verification to simulator proof (`reports/simulator.md`).
   - Practical proof gap: macOS `swift test` never executes `WatchStore`, `WatchLink`, `WCSession.sendMessageData`, `#if !os(macOS)` `AVAudioSession` setup, or MP3 decoding/audio output on watchOS. Closing AC-02 needs at least a paired iPhone+Watch Simulator run that delivers a Watch reply over WatchConnectivity and plays the ElevenLabs audio; if the Simulator cannot confirm audible output or WatchConnectivity delivery, one listen check on a real Watch is needed to prove the reply is actually played and heard.

## Checks run

- `specweave pickup 1707-elevenlabs-reply-voice`
- `git -C /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi diff -M origin/main...0083aacc68f0c8746cf0922c0977c8fb3ad40342` and line-by-line `diff -u` of `origin/main:apps/ios/Watch/Speaker.swift` vs `0083aacc68f0c8746cf0922c0977c8fb3ad40342:apps/ios/SWCKit/Sources/SWCWatchCore/WatchSpeaker.swift`
- Inspected `WatchStore.swift`, `WatchBridge.swift`, `WatchBridgeTests.swift`, `App/WatchLink.swift`, `WatchWire.swift`, `WatchSettings.swift`, `SettingsView.swift`, `SessionPhase.swift`, `SessionPhaseTests.swift`, `ComputerVoiceSpeaker.swift`, `ComputerVoiceSpeakerTests.swift`, `SWCKit/Package.swift`, `apps/ios/project.yml`, `apps/ios/project-watch.yml`, `docs/internals/testing.md`, and `.specweave/increments/1707-elevenlabs-reply-voice/reports/watch-playback-broken-copies.txt`
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi/apps/ios/SWCKit --filter WatchSpeakerTests` (4 tests / 11 cases passed in 0.077 s; 15 of 15 consecutive runs passed in 0.075-0.144 s)
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi/apps/ios/SWCKit --filter "WatchSpeakerTests|WatchBridgeTests"` (28 tests in 2 suites passed in 0.800 s)
- Verified `PropertyListEncoder()` default output starts with `bplist00` on macOS Foundation

Not run: watchOS Simulator build (`xcodebuild`), paired iPhone+Watch Simulator run, real Watch playback, broken-copy re-runs (read author's `watch-playback-broken-copies.txt` and verified each assertion against code), full `SWCKit` suite, and paid ElevenLabs calls.
