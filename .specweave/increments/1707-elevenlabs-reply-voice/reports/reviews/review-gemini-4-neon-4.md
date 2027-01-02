<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=24d6a3cf9eedfe8791396fc1b4e2f7cf24e2282b at=2026-12-29T06:56:27.219Z -->
# Review: 1707 Watch reply playback tests (PR #2221, round 2)
Verdict: ship · risk: low · 3 files · 2 findings (0 critical, 0 high, 0 medium, 2 low)
Reviewer context: new session (gemini-4-neon reviewing claude-opus-5-6 on commit `24d6a3cf9eedfe8791396fc1b4e2f7cf24e2282b`, diff `0083aacc68f0c8746cf0922c0977c8fb3ad40342..24d6a3cf9eedfe8791396fc1b4e2f7cf24e2282b`)

## Round 1 findings and workflow check

- Round 1 medium 1 (leaked continuations on failure or `.unreachable` task reordering): closed. `Gate` (`apps/ios/SWCKit/Tests/SWCWatchSpeakerTests/WatchSpeakerTests.swift:10-15`) stays open once opened, no test throws early, and every test unconditionally awaits `bench.answerEnds()` and `bench.timeEnds()` on the speaker's `fetch` and `timeout` tasks (`apps/ios/SWCKit/Sources/SWCWatchCore/WatchSpeaker.swift:52-53`, `WatchSpeakerTests.swift:59,63-65`).
- Round 1 medium 2 (`Task.yield()` polling loops and cross-actor race on late answer): closed. Both yield loops are removed. `fallsBackOnceAfterSixSecondsAndIgnoresALateAnswer` (`WatchSpeakerTests.swift:112`) awaits `bench.answerEnds()` (`fetch?.value`), so the late `receive` hop and `fetch` completion finish before lines 113-114 assert.
- New test target and workflow selection: verified. `apps/ios/SWCKit/Package.swift:42-43` puts `WatchSpeakerTests` in `SWCWatchSpeakerTests`, which SwiftPM builds as `SWCWatchSpeakerTests.xctest` and runs in its own `swiftpm-testing-helper` process separate from `SWCWatchCoreTests.xctest`. Running the exact filter from `.github/workflows/ios-device-layout.yml:83` selected and ran `WatchSpeakerTests` (4 tests, 11 cases passed in 0.410 s).

## Findings

### [low] apps/ios/SWCKit/Tests/SWCWatchSpeakerTests/WatchSpeakerTests.swift:128-133 `.brokeWhilePlaying` can pass without testing mid-playback failure
When `failure == .brokeWhilePlaying`, line 128 guards both `#expect(bench.utterances.isEmpty)` and the delegate callbacks behind `if failure == .brokeWhilePlaying, let player = bench.players.first`. If `SystemSpeaker` fails to start single-chunk playback and falls back locally before creating a player, line 128 skips the entire block and lines 136-137 still pass. This already shows in `.specweave/increments/1707-elevenlabs-reply-voice/reports/watch-playback-broken-copies.txt:2`, where "never plays the computer's audio" failed only `playsTheComputersAudioAtTheChosenSpeed` and let `fallsBackOnceWhenTheAudioCannotBePlayed` pass. Fix: add `#expect(bench.players.count == 1)` inside `if failure == .brokeWhilePlaying` before `if let player = bench.players.first`, matching lines 88-89.

### [low] apps/ios/SWCKit/Tests/SWCWatchSpeakerTests/WatchSpeakerTests.swift:106,147 `await bench.asked.wait()` hangs if `fetch` exits without calling `receive`
`asked` is opened only in `Bench.answer(_:)` (`WatchSpeakerTests.swift:51`). If a regression makes `SystemSpeaker.speakReply` exit `fetch` (`WatchSpeaker.swift:94-103`) without calling `receive` (for example an inverted `isReachable()` check or a broken request encode), or if a host stall exceeds 6 s before `fetch` enters its loop (`ContinuousClock.now < deadline`), `asked` never opens and both `fallsBackOnceAfterSixSecondsAndIgnoresALateAnswer` and `staysSilentWhenMutedMeanwhile` hang until the runner times out instead of failing fast. Fix: open `asked` if `fetch` completes first and assert `bench.offsets == [0]`.

Nits: `Bench.init` (`apps/ios/SWCKit/Tests/SWCWatchSpeakerTests/WatchSpeakerTests.swift:41-46`) captures strong `self` in `speaker` closures, creating a retain cycle that keeps each test's `Bench` and `SystemSpeaker` alive until the test process exits.

## Checks run

- `specweave pickup 1707-elevenlabs-reply-voice`
- `git -C /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi diff -M 0083aacc68f0c8746cf0922c0977c8fb3ad40342..24d6a3cf9eedfe8791396fc1b4e2f7cf24e2282b` and read full `WatchSpeakerTests.swift`, `WatchSpeaker.swift`, `Package.swift`, `WatchLiveAudioTests.swift`, `.github/workflows/ios-device-layout.yml`, and `watch-playback-broken-copies.txt`
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi/apps/ios/SWCKit --filter WatchSpeakerTests` (4 tests / 11 cases in 1 suite passed in 1.274 s)
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi/apps/ios/SWCKit --skip-build --verbose --filter "WatchSpeakerTests|WatchLiveAudioTests"` (confirmed two separate test runs and `swiftpm-testing-helper` bundles: `SWCWatchSpeakerTests.xctest` and `SWCWatchCoreTests.xctest`)
- 15 consecutive runs of `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi/apps/ios/SWCKit --skip-build --filter "WatchSpeakerTests|WatchLiveAudioTests"` (15/15 passed)
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-watch-playback/persi/apps/ios/SWCKit --skip-build --filter "<exact regex from .github/workflows/ios-device-layout.yml:83>"` (passed; selected and ran `WatchSpeakerTests`, 4 tests / 11 cases in 0.410 s)

Not run: broken-copy re-runs (read author's `watch-playback-broken-copies.txt` and verified against code), watchOS/iOS Simulator builds (`xcodebuild`), full `SWCKit` test suite, and paid ElevenLabs calls.
