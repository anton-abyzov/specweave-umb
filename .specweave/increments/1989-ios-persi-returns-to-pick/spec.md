# iPhone Persi returns to the picked machine

## Problem

Anton picks a machine for Persi on the iPhone. About an hour later Persi answers from another machine and never goes back while the app runs.

Confirmed in code at origin/main `ae1ac7451` (report: `.specweave/reports/threads/2026-12-21-iphone-persi-drops-back-m1-60fb1d-4ebb18.md`). Paths are relative to `repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/`.

1. When the picked machine reads offline, `aideSeat(showing:)` returns the seat the phone talks to (`Sources/SWCSync/AideLink.swift:234-237`). `settleAideSeat` writes it into `root` (`Sources/SWCFeatures/Navigation/Router.swift:656-670`).
2. When the pick is back, the fallback is still reachable, so the open chat stays on it. Sends follow `root`. Increment 1885 AC-05 and D-02 made this deliberate.
3. Backgrounding closes every socket, so every seat reads offline and the seat can settle on another machine while the app is in the background.
4. On resume each machine gets a 3-second connecting grace. A reconnect that needs a fresh Connect credential can take longer, so the pick reads offline while its first attempt is still running.
5. A tap on a machine row under "Persi on" only views that seat. Only the "New chats start on" menu saves a pick.

Anton decided the new behavior on December 21, 2026 (project memory `decision_ios_persi_seat_returns_to_pick.md`). It reverses 1885 AC-05 and D-02 for the open chat.

## Scope

In: the iOS app (iPhone and Duo), package `apps/ios/SWCKit`. The seat a linked Persi shows, the machine sheet, one line in the chat, the engine flag that says a machine's first attempt has not ended.

Out: Android, web, desktop, the Watch app, server contracts, project coordinators (their row tap stays a view), the 3-second badge grace, App Store upload.

## Acceptance Criteria

- [x] AC-01: A tap on a machine row of a linked Persi saves that machine as this phone's pick and opens it, in the full chat and beside a thread. A project coordinator's row tap still only views. An offline seat can be picked: the pick is saved and the chat shows the machine that answers.
- [x] AC-02: While the pick is offline and Persi shows another seat, the chat shows one line: "<pick> is offline, Persi is answering from <shown>". The line is gone when the chat is on the pick. The seat the fallback stands in for is the saved pick, which survives a relaunch.
- [x] AC-03: When the pick's machine is connected again, the open chat moves to the pick by itself, within the same running process, at the root and beside a thread. With no saved pick (Automatic) the open chat keeps its seat as before.
- [x] AC-04: The move back waits while the fallback's composer holds text or attachments, or a reply is running or queued there. It happens once they are clear, with no further machine change needed.
- [x] AC-05: After the app returns from the background, no seat of a linked Persi changes until the machine in question has finished its first reconnect attempt, connected or failed. This holds when the attempt outlasts the 3-second grace. A failure moves the chat to the fallback, a connect keeps or restores the pick. A disabled machine or one waiting for approval does not hold the seat.
- [x] AC-06: The seat never changes while the app is in the background.
- [x] AC-07: The tests that encoded the old rule are updated, the repro is folded in with generic fixture names, and the SWCKit tests pass.

## Approach

1. `SWCSync/LiveEngine.swift`: add `awaitingVerdict` to `MachineEntry`. `setActive` sets it both ways. It is cleared only while the engine is active, when the machine connects or an attempt fails. Publish it as `ShellSummaries.Machine.awaiting`, carried to `ProjectSummary.machineAwaiting` and `ProjectMember.machineAwaiting`. The 3-second grace and every badge stay as they are. A failure ends the wait only for an attempt seen to start since the app came to the front (`verdictArmed`), so a failure from before the background that arrives late is ignored. `verdictLimit` (90 seconds, above the 4 x 15 second steps of one attempt) bounds an attempt that never reports.
2. `SWCSync/AideLink.swift`: `talkSeat` keeps the pick while its machine awaits a verdict. `aideSeat(showing:)` keeps the shown seat while its machine awaits one. New pure helpers: `aideReturnSeat(showing:pick:)` (the pick, when it is connected and not the seat shown) and `aideStandInLine(showing:pick:)`.
3. `SWCFeatures/Navigation/Router.swift`: `settleAideSeat` returns early while the app is not active, moves `root` and the beside-thread seat to the pick when `aideReturnSeat` says so and nothing holds the fallback (draft, attachments, pictures being read, a send on its way out, running or queued reply). A toast says "Persi is back on <machine>".
4. `SWCFeatures/RootView.swift`: pass the scene phase to the router and settle again when the hold on the fallback clears.
5. `SWCFeatures/Chat/CoordinatorSheet.swift`, `OrchestratorSwitcher.swift`: a row tap on a linked Persi goes through `chooseCoordinator`. Offline rows are tappable. Footer and labels say a tap chooses.
6. `SWCFeatures/Chat/ChatView.swift`: show the stand-in line through the existing connection notice.

Rejected: lengthening the 3-second grace for every machine (changes every badge), remembering the stand-in in router memory (lost on relaunch, the saved pick already says it), making `aideSeat(showing:)` itself return the pick (the read-time callers would move the screen under a draft).

Risk: each machine's Persi is its own transcript, so a move switches the conversation shown. The hold in AC-04 and the line in AC-02 are the guard.

## Decisions

### Asked

- D-01 Reverse 1885 AC-05 and D-02 for the open chat: a row tap picks, the fallback says so, the chat returns to the pick, resume waits for the first attempt → yes (Anton, December 21, 2026).

### Defaulted (change any before sw-do)

- D-02 The stand-in is derived from the saved pick, not stored separately.
- D-03 The resume hold covers the seat the chat shows as well as the pick, so Automatic does not jump after a slow reconnect either.
- D-04 "Reachable again" for the move back means connected, not still connecting, so the chat does not flap.
- D-05 An offline machine row of a linked Persi can be tapped and saved as the pick. A tap on the row already shown saves it too, when it is a stand-in or automatic's seat.
- D-06 A send holds the chat on its seat until it is through and for 3 more seconds, so the reply can start before the hold is read again.
- D-07 A stand-in whose machine fails while the seat to move to is still being tried keeps the chat, so it moves once.
- D-08 The seat automatic used last is kept while its machine is still being tried, as the pick is.

### Open

- Cold launch: while the machines are still loading, a draft typed on the default landing is not consulted when the pick connects, so the pick's chat can replace it on screen (review round 1, low). The draft itself is kept under its own chat.
- Between second 3 and the end of the attempt, a chat held on the pick shows that machine's offline notice.
- No test drives a two-machine `LiveEngine`; the engine tests check the flag on one machine, the router tests check published rows. No test for a disabled machine or for the republish at the limit.

### Found at the closing check (December 29, 2026)

- At that check AC-06 was not met in one case (fixed since, see below). `settleAideSeat` checks `isAppActive`, but `landing(in:)` (`Router.swift:688`) and `aideChat(of:)` (`Router.swift:463`) do not, and the screen draws their result. When a Watch, CarPlay or voice hold keeps the engine up in the background, or during `.inactive`, a picked machine that goes offline can change the chat on screen. A temporary router test on app commit `4d1c746ea0` reproduced it: with `isAppActive = false` and the pick published offline, `router.root` stays on the pick and `router.landing(in: model)` returns the other machine. It was not reproduced on a phone.
- Next: keep the shown seat in both functions while `isAppActive` is false, add `#expect(router.landing(in: model) == .aide(alpha))` to `nothingSettlesInTheBackground`, then run verify and a new Gemini review.
- For AC-07 at the same commit: the 14 focused suites passed, 164 tests. `PersiSwitcherUITests` was not run.
- The review in `reports/closing-findings.md` says ship and rates this medium. The increment stays open because the criterion says "never". Its other medium finding (no Swift run on current code) is settled by the run above. Its two low findings are open: a fast background bounce (`LiveEngine.swift:290`) and a recorded memo that does not hold the seat (`RecordedMemo.swift:66`).

### AC-06 fixed (December 29, 2026)

- PR 2206 (https://github.com/anton-abyzov/persi/pull/2206), merged as `04af1de559`. `landing(in:)` and `aideChat(of:in:)` keep the shown seat while the app is not in front. `setAppActive(_:in:)` also remembers the seat on screen, for a chat with no stored seat: its thread was deleted, or the launch is still loading.
- Proof: `nothingSettlesInTheBackground` (extended), `theChatBesideAThreadStaysInTheBackground`, `aChatWithNoStoredSeatStaysInTheBackground` and `theColumnBesideALoadingThreadStaysInTheBackground` in `PersiSeatReturnTests`. Each failed without its part of the fix. 253 focused tests pass, and the suite now runs in the hosted iOS workflow.
- Review: Gemini 4 Neon, three rounds, all ship. The last is in `reports/closing-findings-2.md`.

### Known limits at close

- One narrow background case is left (review round 3, low): a second, unlinked Persi is at the root, a thread of the linked Persi is open, the machines are still loading, a Watch, CarPlay or voice session keeps the machines connected, and the linked Persi's machine goes offline. Its column can then move (`Router.swift:485`).
- In Automatic mode the seat used last can be stored anew in the background (`LiveEngine.swift:665`). The open chat stays; a later new chat or a relaunch can open on the other machine.
- Two low findings of the first closing review stay open: a fast background bounce (`LiveEngine.swift:290`) and a recorded memo that does not hold the seat (`RecordedMemo.swift:66`).
- Nothing here was checked on a real iPhone. `PersiSwitcherUITests` was not run.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Engine: a machine's first attempt after resume holds its seat

- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Settings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ShellSummaries.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AideLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ConnectingGraceTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/AideSeatReturnTests.swift | Test: swift test --package-path "${SWC_APP:-repositories/anton-abyzov/specwithcode}/apps/ios/SWCKit" --filter 'ConnectingGraceTests|AideSeatReturnTests|AwaitingVerdictTests|ShellSummariesTests|AideSeatChoiceTests'

### T-02 Router: return to the pick, hold on a draft or a reply, never settle in the background

- AC: AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AideLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/RootView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/PersiSeatReturnTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/OnePercyTests.swift | Test: swift test --package-path "${SWC_APP:-repositories/anton-abyzov/specwithcode}/apps/ios/SWCKit" --filter 'PersiSeatReturnTests|PersiSwitcherTests|OnePercy|CoordinatorPickTests'

### T-03 Sheet: a row tap picks the machine

- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/CoordinatorSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/OrchestratorSwitcher.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/PersiSwitcherTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/PersiSwitcherUITests.swift | Test: swift test --package-path "${SWC_APP:-repositories/anton-abyzov/specwithcode}/apps/ios/SWCKit" --filter 'PersiSwitcherTests|CoordinatorPickTests|OrchestratorSwitcherChoiceTests'

### T-04 Docs, package tests, review and merge

- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: swift test --package-path "${SWC_APP:-repositories/anton-abyzov/specwithcode}/apps/ios/SWCKit" --filter 'PersiSeatReturnTests|PersiSwitcherTests|OnePercy|CoordinatorPickTests|AideSeatReturnTests|AwaitingVerdictTests|ConnectingGraceTests|AideSeatChoiceTests|ShellSummariesTests|OrchestratorSwitcher'
