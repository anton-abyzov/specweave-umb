# Review: 1630 Apple Watch app, PR #1224, round 4
Verdict: ship

GPT-6.2 Sol on Codex reviewed Claude Fable 5.2's changes at `06c9f90ad8e03c65b15f9a2a20635f0eaacddbc7`. Round 3's `fdf860cf145c2e5e4ae6e6d4293a4d1d549ba7e1` is an ancestor. The review covered the nine changed files and the call sites needed to check the prior findings. Code paths below are relative to the reviewed SpecWithCode repository.

## Merge decision

Ready to merge with the Watch target off by default. No critical or high findings remain in the reviewed delta. The four findings below can follow the merge. The complication on a watch face, real speech, and delivery to a real machine remain unverified.

## Follow-up findings

### [medium] apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:556 An iPhone relaunch reintroduces the duplicate coordinator Sending row

The server accepts the command but the watch loses the acknowledgment. The iPhone app is relaunched, the coordinator transcript loads the original turn, and the wearer repeats the command within five minutes. The watch still has the persisted ID at `apps/ios/Watch/WatchSettings.swift:34` and `:48`. The iPhone creates a new engine at `apps/ios/App/SpecWithCodeApp.swift:17`, whose in-memory set starts empty at `apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift:99`. The retry inserts a row without a message ID at `apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:598`. The server returns the durable receipt without making a new turn at `apps/server/src/project/ProjectCoordinatorAttachments.ts:73`–`:90`. Since `LiveEngine+Sessions.swift:408` and `:709` exclude the original turn from reconciliation, the retry can leave a duplicate Sending row even though the run itself happened once. Verified by tracing the phone lifetime, projection and durable receipt. Use a stable message identity to check the loaded transcript before creating an optimistic row.

### [medium] apps/ios/SWCKit/Sources/SWCWatchCore/SessionPhase.swift:79 Polling exhaustion can lose its warning and resume Thinking without run progress

After 30 looks at a stale running snapshot, the watch reaches Ready and says it stopped looking. An identical running update with a higher revision clears that message at `apps/ios/SWCKit/Sources/SWCWatchCore/SessionPhase.swift:94`–`:96`. The view can then show the previous answer as the latest reply at `apps/ios/Watch/SessionView.swift:86`–`:95`. If only the machine's connectivity changes while the snapshot still says running, line 79 also clears the stop flag. The watch goes back to Thinking although the loop has already exited at `apps/ios/Watch/WatchStore.swift:326`–`:328`. A machine already offline at exhaustion can also have its offline explanation masked by the generic timeout because the caption gives problems priority. A Swift 6 probe reproduced the state transitions. Keep the stop flag and warning until a run or reply actually changes, and preserve the offline explanation.

### [low] apps/ios/Watch/WatchStore.swift:100 A cached coordinator can consume the simulator test command before the iPhone is reachable

WatchConnectivity can deliver cached application context before announcing reachability at `apps/ios/Watch/PhoneLink.swift:68`–`:74`. With a cached coordinator and the phone still unreachable, line 100 schedules the test hook. It consumes the test audio or words at `apps/ios/Watch/WatchStore.swift:127` or `:136` before the link refuses the command at `apps/ios/Watch/PhoneLink.swift:42`. When the phone becomes reachable, the test command is gone and the round trip can fail without testing delivery. A scratch probe reproduced this for the audio hook. Wait for both a listed coordinator and a reachable phone before consuming the launch input.

### [low] apps/ios/SWCKit/Sources/SWCWatchCore/VoiceText.swift:66 The script threshold gives some English replies a Russian closing sentence

For an English response such as “Done. The label says Привет мир.” followed by an omitted code block, the Cyrillic label meets the quarter-letter threshold. The resulting English speech text ends in “Остальное на iPhone.” The Swift 6 probe reproduced the mixed-language text. The watch's selected voice on physical hardware was outside this check.

## Round 3 disposition

| Finding | Status and evidence |
| --- | --- |
| High, a blocked retry drops the earlier uncertain ID | **Closed.** `apps/ios/Watch/WatchStore.swift:282`–`:295` keeps the record after a later refusal. The scratch probe exercised a lost acknowledgment after acceptance, an out-of-reach retry, and a successful retry. All three attempts used one ID. |
| Medium, a retry adds a duplicate Sending row | **Still open across iPhone relaunch.** `apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:556`, `:576` and `:598` suppress the duplicate within one engine lifetime. See the finding above for the persisted watch retry. |
| Medium, stale running state leaves Thinking after polling stops | **Still open on later updates.** `apps/ios/Watch/WatchStore.swift:327` and `apps/ios/SWCKit/Sources/SWCWatchCore/SessionPhase.swift:175`–`:179` now leave Thinking at exhaustion. A later connectivity-only update restores Thinking with no polling task, as described above. |
| Medium, two microphone starts can replace each other | **Closed.** `apps/ios/Watch/WatchStore.swift:386`–`:394` holds the opening claim across the recorder await. The scratch probe held the first opening and tapped twice from Heard. There was one recorder start, the draft cleared, and the session entered Listening when the recorder finished opening. |

The unavailable-recognizer path now uses the fallback message at `apps/ios/App/WatchTranscriber.swift:31`–`:37`, which selects watch dictation at `apps/ios/Watch/WatchStore.swift:440`. The new guard at `apps/ios/Watch/WatchStore.swift:323` preserves the offline caption during the first look. The exhaustion interaction is covered above.

## Verification

All 55 focused Swift tests passed. The run used the requested filter and a scratch build directory under `/tmp`. The author's two paired fixture simulator passes were available in the increment reports. This review used scratch Swift 6 probes for the store, session phase and speech text. The live coordinator row finding was checked in source. The review made no code edits, commits or pushes and ran no full suite.

- [Focused Swift test output](/tmp/swc-watch-review4-tests.log)
- [Session state and speech text probe output](/tmp/swc-watch-review4-probe.gpjXzE/results.txt)
- [WatchStore probe output](/tmp/swc-watch-review4-probe.gpjXzE/store-results.txt)
- [Author's paired simulator output](/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1990-apple-watch-app/reports/final-checks/roundtrip.txt)

<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=../../../.specwithcode/m1/worktrees/specweave-umb/specweave-studio-3bc3e3e1/repositories/anton-abyzov/specwithcode base=af17018ee1b8cdd4619ecc567ace038fca037b82 head=06c9f90ad8e03c65b15f9a2a20635f0eaacddbc7 at=2026-12-04T05:05:06.555Z -->
