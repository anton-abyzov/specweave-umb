<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=deep repo=repositories/anton-abyzov/specwithcode base=60a1dc81bf74cff518d7d8c55d4b99037658fb8c head=247b5f636545dfe7a1b5ecef451e535af3736c19 at=2026-12-29T21:41:37.699Z -->
verdict: ship at=2026-12-29T21:41:06.000Z
Verdict: ship · risk: low · 35 files · 4 findings (0 critical, 0 high, 0 medium, 4 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, cross-family closing review of Claude Opus 5.6)

Reviewed commits:
- App repository (`repositories/anton-abyzov/specwithcode`): `247b5f636545dfe7a1b5ecef451e535af3736c19` (covering 1870 commits `9754f6edccbe3f4cd9ea000caea6c67708e1b4b8` and `c4f837ee63a8d2b030017427cf2dfcf1701155a3`, plus intentional follow-on changes from 1883, 1886, 1887 and 1907).
- Umbrella worktree (`/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-watch/umb`): `4f7f5dab200ee2b24d85bb16927f8f24d0f2121b`.

## Answers to Closing Questions

1. **AC-01, AC-02, AC-03, AC-05, AC-06 and AC-07 clause audit:** Every clause is either met in code at `247b5f636545dfe7a1b5ecef451e535af3736c19`, listed honestly in the narrowing table (`spec.md:56-62`) as accepted or replaced, or disclosed in prose (`spec.md:66, 68`) as met without an automated test or measured on Mac only. One clause is disclosed only in prose rather than in the table or ledger: AC-03's release benchmark "on both platforms" (iPhone and Watch) was run on a Mac only (`spec.md:68`, see low finding below). Watch SwiftUI view wiring (`StateMark.swift:25-30`, `HeardView.swift:67-86`) is met in code with its pure logic tested in `WatchPowerTests.swift`, while Watch UI views themselves have no UI test.
2. **Battery-life claims and 2114 follow-up:** No sentence in `1870/spec.md`, `1870/ledger.jsonl`, `1870/reports/verify.md`, `1870/metadata.json` or `2114/spec.md` claims or suggests that battery life now lasts longer. Both `1870/spec.md:54` and `2114/spec.md:5-7` state plainly that no before-and-after reading exists, nobody knows whether battery life improved, and the title's "10x" is a target, not a result. The measurement is clearly still owed in `2114-watch-iphone-energy-measurement/spec.md` (`status: planned`, `parent: 1870-watch-iphone-battery-drain`) with a 9-step human procedure (`2114/spec.md:32-42`).
3. **T-02 move stated plainly:** Yes. `1870/spec.md:64` states "Task T-02 (measure device power and voice quality) moved to 2114 as its T-01. It was blocked on December 14, 2026 and never run." `2114/spec.md:22` repeats the transfer, T-02 is removed from 1870's `## Tasks` (leaving 5/5 done in `verify.md:90-100`), and `1870/ledger.jsonl:4, 9` retains the December 14 claim and block history.
4. **Security, privacy or known failing measurements among accepted entries:** None. All three `accept-skip` entries in `1870/ledger.jsonl:20-22` (AC-04 unmeasured energy trial, AC-03 physical locked-device run whose locked-state security boundaries are enforced in code and tested with stand-in devices, AC-05 rare duplicate foreground snapshots) and the two replaced AC-06 rows (`spec.md:61-62`, superseded by completed increments 1886 and 1887) neither waive a security/privacy rule nor hide a failing measurement.
5. **Blocking bugs in 1870's code:** None found across all code from `9754f6edcc` and `c4f837ee63` as present at `247b5f636545dfe7a1b5ecef451e535af3736c19`.

## Findings

### [low] .specweave/increments/1870-watch-iphone-battery-drain/spec.md:68 AC-03 on-device PCM benchmark gap is in prose only, not the table or ledger
AC-03 (`spec.md:15`) requires "On both platforms, 20 ms PCM conversion preserves exact bytes and takes at most 10% of baseline time in a release benchmark." Exact byte preservation is met and tested (`PCMFramer.swift:36-51`, `WatchPCMTests.swift:32-42`), and `spec.md:68` honestly notes that the speed benchmark ran on a Mac on December 29, 2026 (0.7% in one direction, 7 to 8% in the other) and "was not measured on an iPhone or Watch." That real-device omission is absent from the narrowing table (`spec.md:56-62`) and has no `accept-skip` entry in `ledger.jsonl:20-22`, and the Mac benchmark output is not saved under `reports/`. Non-blocking because both iOS and watchOS run the same single-copy implementation and `spec.md:68` discloses the limitation plainly.

### [low] .specweave/increments/1870-watch-iphone-battery-drain/spec.md:19 AC-06 stays marked [x] (met in verify.md:79) after two clauses were superseded
`spec.md:61-62` accurately records that completed increments 1886 and 1887 replaced loudness-based Watch speaker interruption (`WatchLiveView.swift:139-143, 193-195`) and "no detaching a waiting voice turn" (`WatchLiveChannel.swift:108, 129-138, 180-185`). Because `spec.md:19` keeps `- [x] AC-06` and no `accept-skip` exists on AC-06, `reports/verify.md:79` summarizes AC-06 as `met` rather than noting the later intentional replacements. Non-blocking because 1870 originally met AC-06 and the narrowing table documents both replacements transparently.

### [low] .specweave/increments/2114-watch-iphone-energy-measurement/spec.md:39-42 human runbook does not specify how to record p95 voice delay for AC-02
`2114/spec.md:18` (AC-02) requires recording delivered voice turns, missed updates and the 95th percentile voice delay across trials, while steps 6 to 9 (`2114/spec.md:39-42`) explain how to measure energy and count updates without naming which log or trace fields to capture for voice delay (for example `VoiceTalk` `firstAudioMs` / `readyMs` logs or `WatchLiveTrace`). Non-blocking for closing 1870; easy to clarify before running 2114.

### [low] repositories/anton-abyzov/specwithcode/apps/ios/Watch/Recorder.swift:83 redundant level writes during steady foreground silence
In `MicrophoneRecorder.follow()`, `if let level = WatchMotion.level(power: power, seen: self.showsLevel) { self.level = level }` writes `self.level` every 80 ms while `showsLevel` is `true` even when clamped at `0` or `1`, causing `@Observable` invalidations at 12.5 Hz under foreground `accessibilityReduceMotion`. Does not affect dimmed or inactive states; carried forward as low from the PR #2233 review.

Nits: `spec.md:66` lists failed Watch capture under AC-01 without mentioning that Watch SwiftUI views (`StateMark.swift:25-30`, `HeardView.swift:67-86`) rely on `WatchPowerTests.swift` for logic rather than watchOS UI tests; `WatchPowerTests.swift:43` tests equal-snapshot suppression only at 90 s (outside the 30 s window) rather than also inside it.

## What Was Checked

- Records in `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-watch/umb`:
  - `.specweave/increments/1870-watch-iphone-battery-drain/spec.md`
  - `.specweave/increments/1870-watch-iphone-battery-drain/ledger.jsonl`
  - `.specweave/increments/1870-watch-iphone-battery-drain/metadata.json`
  - `.specweave/increments/1870-watch-iphone-battery-drain/reports/verify.md`
  - `.specweave/increments/1870-watch-iphone-battery-drain/reports/review-gemini-4-neon.md`
  - `.specweave/increments/2114-watch-iphone-energy-measurement/spec.md` and `metadata.json`
  - `.specweave/increments/1795-watch-live-locked-transcripts/spec.md` and `1887-watch-idle-battery-release/spec.md` (cross-references)
  - `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-watch/bench/pcm.swift`
- Code and tests in `repositories/anton-abyzov/specwithcode` at `247b5f636545dfe7a1b5ecef451e535af3736c19` plus diffs of `9754f6edcc` and `c4f837ee63`:
  - AC-01: `Watch/StateMark.swift`, `Watch/HeardView.swift`, `Watch/Recorder.swift`, `Watch/WatchStore.swift`, `Watch/SpecWithCodeWatchApp.swift`, `Watch/HomeView.swift`, `SWCWatchCore/WatchPower.swift`, `SWCWatchCoreTests/WatchPowerTests.swift`, `SWCFeatures/Support/VoiceTalk.swift`, `SWCLiveAudio/LiveTurn.swift`, `SWCFeaturesTests/VoiceTalkTests.swift`
  - AC-02 & AC-05: `App/WatchLink.swift`, `SWCSync/WatchBridge.swift`, `SWCSyncTests/WatchBridgeTests.swift`, `SWCWatchCore/WatchPower.swift`, `SWCWatchCoreTests/WatchPowerTests.swift`
  - AC-03: `SWCWatchCore/WatchDeadline.swift`, `SWCWatchCoreTests/WatchDeadlineTests.swift`, `SWCLiveAudio/PCMFramer.swift`, `SWCLiveAudioTests/WatchPCMTests.swift`, `SWCLiveAudio/EngineLiveAudio.swift`
  - AC-06: `SWCLiveAudio/LiveTurn.swift`, `SWCLiveAudio/EngineLiveAudio.swift`, `SWCVoice/WatchLiveRelay.swift`, `SWCWatchCore/WatchLiveChannel.swift`, `SWCVoice/LiveEngine/RpcLiveRelayChannel.swift`, `Watch/WatchLiveView.swift`, `SWCVoiceTests/LiveRelayTests.swift`, `SWCVoiceTests/RpcLiveRelayChannelTests.swift`, `SWCVoiceTests/WatchLiveRelayTests.swift`, `SWCWatchCoreTests/WatchLiveChannelTests.swift`
  - AC-07: `SWCSync/LiveEngine.swift`, `SWCSync/LiveEngine+LockedVoice.swift`, `SWCTransport/MachineConnection.swift`, `SWCTransport/RpcSocket.swift`, `App/CarPlay/CarPlaySceneDelegate.swift`, `App/Tests/CarPlaySceneTests.swift`, `SWCTransportTests/MachineConnectionTests.swift`, `SWCTransportTests/RpcSocketTests.swift`, `SWCTransportTests/ConnectionRecoveryTests.swift`, `SWCSyncTests/LockedVoiceKeyTests.swift`

## What Was Not Checked

- Did not run Swift, Xcode or server test suites, install builds, open simulators or touch physical iPhone/Watch hardware (per review instructions; relied on green GitHub CI on `247b5f636545` and recorded December 14 and 29 test logs).
- Did not re-run the Mac PCM release benchmark or verify real-device energy, voice delay, or locked hardware behavior.
- Did not modify any code, spec, or ledger file, and did not run `specweave review --record` (read-only closing review).
