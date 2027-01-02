# Pin projects from the phone, native project row actions, and one row for Tidebreak Run

## Problem

The owner reported three things on the iPhone drawer's project list (screenshot of January 2, 2027, build 1.0.5 (1994)):

1. A project cannot be pinned from the phone. He wants specweave and EasyChamp at the top.
2. "Tidebreak Run" is listed three times, once each for m1, M5 and linux-mini, while other projects (specos, specweave) are one row with several machines.
3. The two marks at the end of a project row (a filled purple dot and a hollow grey ring) are not explained, and a project row has few native actions: a trailing swipe with Threads and Edit, and a three-item long-press menu.

## Root Cause Findings

Evidence: code read at app `main` `45544b850`; live state read on January 2, 2027 with `persi db query` and each machine's `settings.json` on m4, m1, m3, M5 and linux-mini (reports in `reports/live-state.md`).

### Pinning

- **No write path on either phone.** iOS and Android decode `sidebarProjectOrder` from each machine's server settings and sort by it (`apps/ios/SWCKit/Sources/SWCSync/ShellSummaries.swift:88-95,172,220-226`; `apps/android/sync/.../ShellSummaries.kt:213-217,378-384`). Both have the patch field (`ServerSettingsPatch.sidebarProjectOrder`) and neither has a caller, an engine action or any UI for it. No increment ever planned it (1797 pinned threads on web only; 1598 gave Android a thread pin).
- **Desktop pins do not reach the phone either.** All five reachable machines pin specweave, and four of them pin it first or second; m4, m1 and M5 also pin EasyChamp. The screenshot still lists specweave in alphabetical position, unpinned. The phone does not combine the machines' orders: it takes one, "the first home machine in pairing order that holds a non-empty order" (`ShellSummaries.swift:89-95`), and reads pins from that one alone (`:172`). The order is saved per host and never synced between hosts (`apps/web/src/studio/useSidebarProjectOrder.ts:79,100`), so a paired machine whose own order lacks the pin hides every other machine's. The sixth machine in the owner's fleet (win) is not reachable from m4 and was not read; it or a settings decode failure on the shipped build is the shadowing source. Proof limit: which machine shadows is not observed; T-08 checks the fixed build against the live fleet.
- The pin is therefore missing end to end on mobile: no way to set it, and no reliable way to see one set elsewhere.

### Three Tidebreak Run rows

- This is a data state, not a phone bug: the desktop listed the same three rows on December 25, 2026 (increment 2037, Problem section).
- They are three separately registered projects with three logical ids, none linked to another:

| Machine | Project | Logical id | Folder | Content |
|---|---|---|---|---|
| M5 | `mcp:9ebbc387…` | `logical:f7dbb73f…` | untracked folder `tidebreak-run` inside the umbrella checkout, 6.1 GB, own `game/` repository without a remote | the real project: 593 threads, 24 notes, 27 routines |
| m1 | `mcp:f9413e92…` | `logical:7a4cfd3f…` | a full clone of `specweave-umb` placed at `<umbrella>/tidebreak-run` | 2 threads (coordinator, inventory), last message December 29, 2026 |
| linux-mini | `mcp:f803594f…` | `logical:ef11f0fa…` | same kind of clone | 2 threads, last message December 29, 2026 |

- How they appeared: on December 25, 2026 a thread added the M5 project to m1 and linux-mini. The game folder is untracked, so the tool cloned the whole umbrella repository instead, and the link was refused ("The two folders hold different repositories at the root"). Increment 2037 (PR 2051) fixed that generator and 2038 (PR 2067) the remaining screens; both left existing duplicates to be repaired by hand, and the owner's reply that day was read as "leave the rows".
- Every client merges copies the same way: a shared logical id, else (for copies with no identity) the same repository, else the same folder on one machine. Names never decide (`ShellSummaries.swift:452`, tested by `differentRepositoriesWithOneNameStaySeparate`; web `packages/client-runtime/src/state/projectGrouping.ts:347-355`). That rule is right and stays: merging by title would join unrelated projects, and a repository rule would join these two clones with every other umbrella checkout.
- The m1 and linux-mini rows are not copies of the game, so they cannot be linked to it. The fix is a repair of the registrations.

### The two marks

`ProjectStatusGlyphs` (`apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerView.swift:440-456`):

| Mark | Meaning |
|---|---|
| Spinner | a thread in the project is working |
| Filled purple dot | the project has an unread thread |
| Hollow grey ring | the row's machine is offline |

Two defects: on a row with several machines the ring follows only the first copy's machine, so a project that is reachable on another machine still shows "offline"; and nothing on screen says what either mark means.

### Release state

Build 1.0.5 (1994) was cut from `91a46ec4be` on December 26, 2026. Nothing merged since touches project pins or grouping. iOS and Android ship by hand (`apps/ios/docs/app-store.md`, `apps/android/docs/RELEASE.md`), not on the 6-hour train.

## Scope

In:
- iOS and Android: pin and unpin a project from the phone, shown first, kept across launches, written to the owner's machines so desktops agree.
- iOS and Android: pins set on any listed machine show on the phone.
- iOS: native project row actions (leading and trailing swipe, long-press menu with a preview that explains the row's marks). Android: the same actions in its long-press menu and swipe.
- iOS: the offline ring means "no machine of this project is reachable".
- Repair of the two Tidebreak Run clone registrations (archive, reversible), with the live state before and after in `reports/`.
- Tests for pin order, pin writes and multi-machine rows; simulator screenshots.

Out:
- Drag to reorder on the phone.
- Merging projects by name or repository (rejected above).
- Creating or removing project links from the phone.
- Making real linked copies of the 6.1 GB Tidebreak folder on m1 and linux-mini; removing the clone folders (they hold an untracked `marazul-kit/`).
- The iOS and Android store releases.

## Acceptance Criteria

- [ ] AC-01: On iOS, a project row pins and unpins by a full leading swipe and from its long-press menu. The row moves to the top group at once, shows a pin mark, and VoiceOver says "Pinned".
- [ ] AC-02: A pin made on the phone is still there after the app restarts with every machine offline.
- [ ] AC-03: A pin or unpin made on the phone is written to `sidebarProjectOrder` of every listed machine that is online and that the phone may change settings on, with the desktop's own rule (pin appends to the pinned group and records `pinnedMembers`; unpin moves to the top of the rest; unknown keys are kept; the two lists are never both sent empty). A machine that was offline receives it when it next connects.
- [ ] AC-04: A project pinned on any listed machine is pinned on the phone, whatever another machine's order holds. Pinned projects order by the first machine, home machines first, that pins them, then by place in that order. An unpin made on the phone wins until the machines have it.
- [ ] AC-05: A failed write says so in a toast and is retried on reconnect; the row keeps the state the owner chose.
- [ ] AC-06: Android has AC-01 to AC-05 with its own controls: swipe on the project row and "Pin" / "Unpin" in the long-press menu.
- [ ] AC-07: The iOS long-press menu of a project row offers Open coordinator, Threads, Pin or Unpin, Rename or change icon, and Archive or Unarchive, and its preview names the row's marks in words (unread, working, which machines are offline). The trailing swipe keeps Threads and Edit.
- [ ] AC-08: On iOS the offline ring shows only when no machine of the row is reachable; VoiceOver still names each offline machine once.
- [ ] AC-09: Copies of one project on several machines are one row when they share a link, and same-named projects that share no link and no repository stay separate rows; archiving a copy removes its row. Covered by tests on both platforms with invented names.
- [ ] AC-10: After the repair the owner's fleet lists Tidebreak Run once (the M5 project); the m1 and linux-mini registrations are archived, their folders and threads untouched. `reports/live-state.md` holds the state before and after, read with `persi db query`.
- [ ] AC-11: Simulator screenshots of the pinned list, both swipes and the long-press menu are in `reports/`, and the build from this branch lists the pinned projects first against the live fleet.

## Approach

One rule on both phones, ported from `apps/web/src/studio/projectOrder.ts`.

1. **Read (AC-04).** `ShellSummaries.build` keeps the primary order for unpinned projects and takes pins from every listed machine's order, home machines first in pairing order. Rank = (machine priority, place in its pinned list).
2. **Phone record (AC-02, AC-05).** `ProjectPinStore` (UserDefaults on iOS, DataStore/SharedPreferences on Android) keeps each choice made on the phone: project key, copies, pinned or not, when, and which machines have it. `build` applies it over the machines' orders. An entry is dropped once every listed machine has it, or after 30 days.
3. **Write (AC-03).** `ProjectPinPlan` is pure: given one machine's order, the project's keys and members and the choice, it returns the next order with the web's `toggleProjectPin` result, or nil when that machine already agrees. The engine sends it with `server.updateSettings` to each online machine with `settings:write`, and again from `adopt(settings)` for entries a machine has not had.
4. **UI.** iOS `ProjectRowActions`: leading swipe Pin, trailing Threads and Edit, menu and preview. A small pin glyph in `ProjectStatusGlyphs`. Android: `ProjectRowMenu` and a swipe on the project row.
5. **Marks (AC-08).** `ProjectSummary.showsMachineOffline` for a merged row is true only when every member is offline.
6. **Repair (AC-10).** Archive the two clone registrations through the app on each machine (reversible). Nothing is deleted.

Rejected: a phone-only pin list (desktops would disagree); writing to one machine (the order is per host, so the other desktops and the phone's own read would miss it); merging rows by title.

Risks: settings have no revision, so a desktop edit in the same second can be overwritten (last write wins, as between two desktops today). A pin written by the phone to a machine that has never listed the project adds a key that machine's desktop ignores until it lists it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Pins are the union of the listed machines' pins, so a project pinned on one desktop is pinned on the phone (reversible).
- D-02 The phone writes a pin to every machine it can, not only the one it reads first (reversible).
- D-03 The two Tidebreak clone registrations are archived, not deleted and not linked; real copies on m1 and linux-mini are a follow-up the owner can ask for (reversible: Unarchive).
- D-04 Leading swipe is Pin, as on thread rows and in Mail; Archive sits only in the long-press menu (reversible).
### Open
- none

## Tasks

### T-01 Pin rule on iOS: read from every machine, phone record, write plan
- AC: AC-02, AC-03, AC-04, AC-05, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ShellSummaries.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ProjectPins.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ProjectPinsTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ShellSummariesTests.swift | Test: swift test --package-path apps/ios/SWCKit --filter "ProjectPinsTests|ShellSummariesTests"

### T-02 iOS engine: pin action, fan-out and replay on reconnect
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Settings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/LiveEngineTests.swift | Test: swift test --package-path apps/ios/SWCKit --filter "LiveEngineTests|FixtureEngineTests"

### T-03 iOS project row: swipes, menu, preview, pin mark, offline ring
- AC: AC-01, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/RowActions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/SidebarView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/ProjectRowActionsTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/ProjectRowUITests.swift, repositories/anton-abyzov/specwithcode/.github/workflows/ios-device-layout.yml | Test: swift test --package-path apps/ios/SWCKit --filter ProjectRowActionsTests

### T-04 Android: the same pin rule, record, writes and row actions
- AC: AC-06, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ProjectPins.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/ProjectPinsTest.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home/RowActions.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home/HomeRows.kt | Test: cd apps/android && ./gradlew :sync:test :app:testDebugUnitTest

### T-05 Docs: what the row marks mean and how pins sync
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/user/shared-projects.md, repositories/anton-abyzov/specwithcode/apps/ios/README.md | Test: node scripts/studio-brand-audit.mjs

### T-06 Repair the two Tidebreak Run clone registrations
- AC: AC-10 | Files: .specweave/increments/2159-mobile-project-pin-row-actions/reports/live-state.md | Test: persi db query on m1 and linux-mini shows both registrations archived; M5 unchanged

### T-07 Simulator screenshots
- AC: AC-11 | Files: .specweave/increments/2159-mobile-project-pin-row-actions/reports/ | Test: make -C apps/ios sim-test ONLY=SpecWithCodeUITests/ProjectRowUITests

### T-08 Live fleet check of the branch build
- AC: AC-11 | Files: .specweave/increments/2159-mobile-project-pin-row-actions/reports/live-fleet.md | Test: simulator paired to m4 with a named sign-in lists specweave and EasyChamp first; the sign-in is revoked after
