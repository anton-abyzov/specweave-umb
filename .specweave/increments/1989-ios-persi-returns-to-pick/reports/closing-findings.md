# Review: 1989-ios-persi-returns-to-pick, closing
Verdict: ship

Reviewer context: fresh session, Gemini 4 Neon (google), reading only.

Reviewed commit: `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1` (`anton-abyzov/persi`, `apps/ios`), covering original squash commit `142f90e86f8315b685d449b99897077c5fd4f270` (PR #1953) and all subsequent commits touching the same files (`bc9ce52b72`, `cf1244fb6c`, `91a46ec4be`, `d3747c610a`, `e56d04305e`, `dfd53676c4`, `6670498e35`).

Risk: low · 16 original files plus post-merge follow-ups · 4 findings (0 critical, 0 high, 2 medium, 2 low)

## Findings

### [medium] `apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift:688` `landing(in:)` and `aideChat(of:)` ignore `isAppActive` while the engine stays active in the background or during `.inactive`

`AppRouter.settleAideSeat(in:)` guards on `isAppActive` (`Router.swift:741`), so `router.root` never changes while `scenePhase != .active`. However, `landing(in:)` (`Router.swift:688`, via `onShownSeat` at `Router.swift:701-704`) and `aideChat(of:)` (`Router.swift:463-464`) call `row.aideSeat(showing:)` without checking `isAppActive`, and `RootContent` (`RootView.swift:215-216`) and `NavigationColumn` (`RootView.swift:184-186`) render their return values directly.

Concrete failure: when `EngineHolds` keeps `LiveEngine` active in `.background` (a Watch, CarPlay, or voice hold in `apps/ios/App/EngineActivity.swift:21-23, 49-55`) or when a failure lands during `.inactive` (where `EngineActivity.isActive` returns `nil` at `EngineActivity.swift:14`), `LiveEngine.setActive(false)` does not run, so a machine can publish `showsMachineOffline == true` with `machineAwaiting == false` while `router.isAppActive == false`. `router.root` stays `.aide(alpha)`, but `router.landing(in: model)` returns `.aide(bravo)` and swaps the rendered `ChatView`. In the standard background path (no `EngineHolds` hold), `LiveEngine.setActive(false)` sets `awaitsVerdict = true` with no deadline (`LiveEngine.swift:282-287`), so `machineAwaiting` keeps `landing(in:)` pinned. Note that `PersiSeatReturnTests.nothingSettlesInTheBackground` (`PersiSeatReturnTests.swift:298-300`) only asserts `router.root == .aide(alpha)`; at line 300 `router.landing(in: model)` evaluates to `.aide(bravo)`.

Fix: in `landing(in:)` (`Router.swift:688`) and `aideChat(of:)` (`Router.swift:463-464`), return the existing `root` or `chosenCoordinator` unchanged when `!isAppActive`, and assert `router.landing(in: model) == .aide(alpha)` in `nothingSettlesInTheBackground`.

### [medium] `.github/workflows/ios-device-layout.yml:83` AC-07 SWCKit test evidence predates three December 28 commits on `apps/ios/SWCKit`

`reports/verify.md` does not run Swift tests, and the cited full SWCKit test run in PR #2148 (`d3747c610a`, December 27, 2026) predates three December 28 commits touching `apps/ios/SWCKit`: `e56d04305e` (PR #2149), `dfd53676c4` (PR #2151), and `6670498e35` (PR #2163). Hosted CI in `.github/workflows/ios-device-layout.yml:83` runs a fixed `--filter` list that includes `ShellSummariesTests` and `MachineConnectionTests`, but omits `PersiSeatReturnTests`, `PersiSwitcherTests`, `AideSeatReturnTests`, `AwaitingVerdictTests`, `ConnectingGraceTests`, and `OnePercyTests`.

Static inspection of `git diff d3747c610a..HEAD` across `LiveEngine.swift`, `MachineConnection.swift`, `AppModel.swift`, `FixtureEngine.swift`, `Router.swift`, `RootView.swift`, `ChatView.swift`, `CoordinatorSheet.swift`, and `OrchestratorSwitcher.swift` shows none of the 1989 logic or test signatures were broken. Still, there is no executed `swift test` receipt for the 1989 suites at HEAD `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`.

Fix: add the 1989 suites (`PersiSeatReturnTests`, `PersiSwitcherTests`, `AideSeatReturnTests`, `AwaitingVerdictTests`) to `.github/workflows/ios-device-layout.yml:83`, or run the SWCKit filter on `4d1c746ea044` before closure if strict HEAD Swift test execution is required.

### [low] `apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift:290-294` rapid background/foreground bounce can leave `verdictArmed` false for an in-flight attempt

`LiveEngine.setActive(_:)` dispatches `Task { [weak self] in await connection.setActive(self?.active ?? value) }` (`LiveEngine.swift:293`). If `setActive(false)` is immediately followed by `setActive(true)` before the first task runs, both tasks read `self?.active == true` and `MachineConnection.setActive(false)` never executes.

Concrete failure: if a machine is mid-attempt (`socket == nil`, `loop != nil`, `!backingOff`) during that bounce, `LiveEngine.setActive(true)` resets `entry.awaitsVerdict = true` and `entry.verdictArmed = false` (`LiveEngine.swift:277, 366-367`), while `MachineConnection.setActive(true)` returns early (`MachineConnection.swift:219`) without restarting or emitting a fresh `.connecting`/`.reconnecting` status. When the in-flight attempt fails with `retryAt != nil`, `LiveEngine.statusChanged` ignores the failure because `entry.verdictArmed` is `false` (`LiveEngine.swift:419`) and does not arm it because `status.retryAt != nil` (`LiveEngine.swift:428`). The seat stays held across backoff until the next attempt starts and finishes, or until the 90-second `verdictLimit`.

### [low] `apps/ios/SWCKit/Sources/SWCFeatures/Chat/RecordedMemo.swift:66` recorded memo send bypasses `beginSend` / `endSend`

`ChatView.send()` wraps sends with `router.beginSend(target)` and `defer { router.endSend(target) }` (`ChatView.swift:1492, 1520`) so a stand-in seat stays held while the send is in flight and for 3 seconds afterward (`Router.swift:232, 785-797`). `RecordedMemo` calls `engine.send(words, to: target)` directly (`RecordedMemo.swift:66`) without `beginSend` / `endSend`.

Concrete failure: if the user records a memo on a stand-in seat with an otherwise empty composer and the picked machine reconnects while the memo sheet is sending, `holdsAideSeat` returns `false` and `settleAideSeat` can switch the chat to the pick before the memo's reply begins running on the stand-in.

## Later Commits Check (`142f90e86f..4d1c746ea044`)

- `bc9ce52b72` (PR #1987): changed keyboard focus handling in `Router.swift` and `ChatView.swift`; did not touch `settleAideSeat`, `holdsAideSeat`, or `aideStandInLine`.
- `cf1244fb6c` and `91a46ec4be` (PRs #2092, #2095): changed checklist and fold handling in `ChatView.swift`, `CoordinatorSheet.swift`, and `AppModel.swift`; no conflict with 1989.
- `d3747c610a` (PR #2148): renamed `OutgoingImage` to `OutgoingMedia` and generalized media loading in `ChatView.swift`, `Router.swift`, and `PersiSeatReturnTests.swift:215`; preserved `router.beginPhotoBatch`, `router.finishPhotoBatch`, and `router.attachmentDrafts` holds.
- `e56d04305e` (PR #2149): image save/share in `ChatView.swift`; no conflict.
- `dfd53676c4` (PR #2151): setup guide in `RootView.swift` and `Router.swift`, copy update in `OrchestratorSwitcher.swift:55`; `AideSeatWatcher` and `settleAideSeat` hooks in `RootView.swift:51-67, 100, 108, 111-112` remain intact.
- `6670498e35` (PR #2163): iPad copy (`DeviceKind.current.generic`) in `OrchestratorSwitcher.swift:63, 119`, sign-in recovery in `LiveEngine.swift`, and network path retry in `MachineConnection.swift`. `awaitsVerdict`, `verdictArmed`, `verdictDeadline`, `isAwaiting`, and `setActive` behavior are intact; `pathChangedDuringAttempt` (`MachineConnection.swift:537-541`) retries on the new network without clearing `awaitsVerdict`, bounded by `verdictLimit`.

## Spec `Open` Section Assessment

1. **Cold launch draft on default landing**: does not break AC-04. It only applies while `root == nil`, `pendingRestore == nil`, and `model.isLoading == true` before initial landing settles (and only if the picked machine had no cached snapshot in `FleetCache`, since a cached pick starts with `awaitsVerdict = true` and leads `talkSeat`). The draft itself is kept in `router.drafts`.
2. **Offline notice between second 3 and end of attempt**: does not break AC-02 or AC-05. The Scope section explicitly leaves the 3-second badge grace out of scope, and the chat stays on the pick without showing the stand-in line.
3. **Missing tests (two-machine `LiveEngine`, disabled machine, republish at `verdictLimit`)**: does not break AC-05 behavior in code (`LiveEngine.swift:366, 378-386, 920` and `LiveEngine+Settings.swift:115-120` implement all three), and is a non-blocking test-coverage gap.

## Acceptance Criteria

| AC | Status | Code at `4d1c746ea044` | Proving Tests |
|---|---|---|---|
| AC-01 | Met | `OrchestratorSwitcher.swift:28-30, 113-115` (tappable offline rows, `tapOpens`), `CoordinatorSheet.swift:14-19` (`isLinkedAide` calls `chooseCoordinator`, projects call `viewCoordinator`), `Router.swift:377-407`, `LiveEngine+Settings.swift:137-142` | `PersiSwitcherTests.swift`: `tappingAMachineChoosesIt` (`:79`), `tappingTheMachineShownChoosesItUnlessItIsTheChoice` (`:94`), `aSeatChosenBesideAThreadComesBackWhenItsMachineReturns` (`:149`), `choosingAnOfflineMachineReturnsTheOpenChatWhenItIsBack` (`:183`), `aProjectsSwitcherStillOpensProjects` (`:251`) |
| AC-02 | Met | `AideLink.swift:262-267, 277-279`, `Router.swift:814-817`, `ChatView.swift:1243`, `AideSeatStore.swift:7-26`, `LiveEngine.swift:200, 215, 668` | `AideSeatReturnTests.swift:73-83` (`theChatSaysWhichMachineAnswersForTheChoice`), `PersiSeatReturnTests.swift:107, 114`, `PersiSwitcherTests.swift:192, 199` |
| AC-03 | Met | `AideLink.swift:255-259` (`aideReturnSeat`), `Router.swift:740-768` (moves both `chosenCoordinator` and `root`), `RootView.swift:111-112` | `AideSeatReturnTests.swift:58-71`, `PersiSeatReturnTests.swift:89-122` (`theChosenMachineSleepsAndWakes`, `everyOtherMachineSleepsToo`), `PersiSeatReturnTests.swift:275-289` (`automaticWaitsForItsSeatAndStaysSticky`), `PersiSwitcherTests.swift:114-134, 149-166, 183-218` |
| AC-04 | Met | `Router.swift:763-810` (`holdsAideSeat`, `beginSend`/`endSend` with 3s `sendSettle`, `aideReturnIsHeld`), `RootView.swift:51-67` (`AideSeatWatcher`), `ChatView.swift:1140-1143, 1308-1310, 1492, 1520`. Minor gap: `RecordedMemo.swift:66` (low) | `PersiSeatReturnTests.swift:124-185, 210-243` (draft, in-flight send + settle + running, media batch loading, attachments, running and queued replies), `PersiSwitcherTests.swift:124-133` |
| AC-05 | Met | `LiveEngine.swift:57-61, 268-298, 363-388, 414-431, 662, 844-847, 918-922`, `LiveEngine+Settings.swift:115-120`, `ShellSummaries.swift:16-39, 165, 191`, `AideLink.swift:33, 157-165, 181, 192, 242-249`. Minor race: `LiveEngine.swift:290-294` (low) | `AideSeatReturnTests.swift:32-56` (`theChoiceLeadsUntilItsAttemptHasEnded`, `anOpenChatKeepsItsSeatUntilItsMachinesAttemptHasEnded`), `AwaitingVerdictTests` (`AideSeatReturnTests.swift:89-179`), `PersiSeatReturnTests.swift:189-208, 248-289`. Disabled machine and `scheduleGraceExpiry` republish verified by code inspection only |
| AC-06 | Met (with medium caveat) | `LiveEngine.swift:279-289` (unlimited `awaitsVerdict` in background), `Router.swift:228, 741` (`isAppActive` guard), `RootView.swift:58-62`. Caveat: `Router.swift:463-464, 688` do not guard `landing`/`aideChat` when `EngineHolds` keeps `LiveEngine` active in `.background` or during `.inactive` (medium) | `AwaitingVerdictTests` (`AideSeatReturnTests.swift:103-107`), `PersiSeatReturnTests.swift:291-312` (`nothingSettlesInTheBackground`, checks `router.root` only) |
| AC-07 | Met (with medium caveat) | Old-rule tests updated in `PersiSwitcherTests.swift` and `PersiSwitcherUITests.swift`; repro folded into `PersiSeatReturnTests.swift` with generic names (`Alpha`..`Zulu`). Caveat: no `swift test` run at HEAD `4d1c746ea044` after December 28 commits (medium) | `PersiSwitcherTests.swift`, `PersiSeatReturnTests.swift`, `AideSeatReturnTests.swift`, `PersiSwitcherUITests.swift` |

## What Was Not Checked

- No `swift test`, Xcode build, simulator run, or device test was executed (reading-only review).
- `specweave review --record` was not run because the review instructions forbade modifying `ledger.jsonl` or any repository state.
- Runtime UI behavior of `AideSeatWatcher` SwiftUI observation invalidation was verified by reading `@Observable` / `@ObservationIgnored` declarations in `AppModel.swift` and `Router.swift`, not executed in a live UI host.

Nits: stale comment in `apps/ios/SWCKit/Tests/SWCFeaturesTests/OnePercyTests.swift:135-136` describes Automatic mode as "a choice made on the phone"; returning beside a root `.thread` in `Router.swift:744-748` omits the "Persi is back" toast.
