# 1885 Fix mobile Persi icon and machine switcher

## Problem

Anton reported two faults with Persi on the phone.

1. The icon is wrong. iOS maps Persi's stored icon (Lucide `concierge-bell`) to the SF Symbol `person.crop.circle.badge.checkmark` in `ProjectAvatar.swift`. Web and desktop draw the Persi mark from `scripts/brand/persi-glyph.mjs` (increment 1770).
2. Persi changes machines and cannot be set. `AideLink.talkSeat` picks the online, writable seat with the lowest environment id. After launch only one machine has answered, so it leads. Seconds later a machine with a lower id answers and takes the seat. Increment 1871 hid the machine switcher and the phone default for Persi (`CoordinatorSheet.swift`, `row.kind != .personal`), so there is no way to choose.

Removing that gate alone would not work. The switcher navigates to `.project(ref)`, Persi's seats are not in `model.projects`, and the router rejects the target.

## Scope

In: iPhone and Duo. The Persi mark wherever iOS shows Persi. A machine switcher and a saved machine choice for a linked Persi. A stable automatic choice. Out: Android, web, the Watch app's own drawing, server contracts, App Store upload, desktop release.

## Acceptance Criteria

- [ ] AC-01: A personal assistant whose icon is the bell or the sparkles shows the Persi mark (lavender or gold body, as `assistantMarkBody` on the web) in the drawer, sidebar, search, title, row actions, settings and the set-up screens, in light and dark. Another chosen icon keeps its own glyph. A code project never shows the mark. No iOS source keeps `person.crop.circle.badge.checkmark`.
- [ ] AC-02: The mark's Swift geometry is written by `scripts/brand/persi-glyph.mjs` and its `--check` fails when the Swift file is out of step.
- [ ] AC-03: With no saved choice, the seat the phone talks to does not change because another machine answers later, in either arrival order, including a machine that answers after the connecting grace. It moves only when its machine is no longer reachable or cannot take sends. The last automatic seat is kept across launches.
- [ ] AC-04: The coordinator sheet of a linked Persi lists its machines with their state, lets the person view another seat and has a "New chats start on" menu with Automatic and each machine. An assistant that is not linked shows no switcher.
- [ ] AC-05: A saved machine is where Persi opens from its row, on a cold start and for a new chat, while that machine is reachable. When it is offline Persi opens on the automatic seat and returns to the saved one for the next open once it is back. Automatic clears the choice. The choice survives a relaunch.
- [ ] AC-06: An open Persi chat stays on its machine while that machine is reachable, whatever the choice or the automatic seat becomes. Viewing a seat does not change the saved choice.
- [ ] AC-07: Project switching and its phone default behave as before.

## Approach

One resolver. The saved choice and the last automatic seat are inputs to `AideLink.talkSeat`, so the linked row's `ref` already is the answer. The row tap, restore, new chat, voice and the Watch read that `ref` and need no rule of their own.

Order: the saved seat while reached (online or still connecting); else the last automatic seat while reached and writable; else a fresh pick among seats that are online and writable or still on their first connection attempt, routine owner first, then environment id; else the old order. Counting a connecting seat makes the first pick independent of which machine answers first. The engine saves the talk seat once it is online.

`AideSeatStore` (UserDefaults, SWCSync) keeps both maps by link id. `ShellSummaries.build` takes them as `aideChoice` and returns each link's talk seat. `AppModel.aideSeatPicks` shows the saved choices to the switcher. `SyncEngine.chooseAideSeat` saves or clears and republishes.

The router sends Persi's switcher actions to `.aide` targets and keeps a viewed seat beside a thread. The sheet shows the switcher for a linked Persi with Persi wording.

The mark is a SwiftUI `Canvas`. The generator samples the ring's sweep into points because SwiftUI has no rotated elliptical arc, and writes the brand colours beside them. `ProjectAvatar.Icon` gains `.mark`; `ProjectSummary.avatarIcon` applies the rule.

Rejected: reading the saved choice only in `Router.remembered` (misses restore, new chat, voice and the Watch); in-memory stickiness (first pick depends on arrival order on every launch).

Risk: the first pick may briefly show a machine as connecting while another is ready. It lasts at most the 3 second grace and only until the first seat is saved.

## Decisions

### Asked

- D-01 Fix the icon and enable the Persi machine switcher → yes (Anton).

### Defaulted

- D-02 The automatic seat is sticky. A routine owner that comes back no longer takes Persi from a reachable seat, which changes 1448. The owner still leads a fresh pick.
- D-03 The saved choice moves everything that reads the seat the phone talks to (the row, restore, a new chat, the Watch's Persi entry). Voice keeps its own pick of a machine with live voice ready (1719) and falls back to this seat. The menu is labelled "New chats start on" and promises no more.
- D-04 The choice is per linked Persi on this phone. It moves no chat and changes no machine's routines.
- D-05 A bell on a code project draws as a plain bell.

### Open

- None.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Draw the Persi mark on iOS

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/brand/persi-glyph.mjs, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/PersiMark.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/PersiMarkGeometry.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/ProjectAvatar.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/DrawerContainer.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/EmptyState.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/Mapping.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/SidebarView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerSearchView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/RowActions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/RootView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/ProjectSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/WeaveBehaviorTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/PersiMarkTests.swift | Test: node "${SWC_APP:-repositories/anton-abyzov/specwithcode}/scripts/brand/persi-glyph.mjs" --check && swift test --package-path "${SWC_APP:-repositories/anton-abyzov/specwithcode}/apps/ios/SWCKit" --filter 'PersiMarkTests|WeaveBehaviorTests'

### T-02 Keep the seat the phone talks to stable and let a choice lead it

- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AideLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AideSeatStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ShellSummaries.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Settings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureOnePercy.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/AideSeatChoiceTests.swift | Test: swift test --package-path "${SWC_APP:-repositories/anton-abyzov/specwithcode}/apps/ios/SWCKit" --filter 'AideSeatChoiceTests|AideLinkTests|ShellSummariesTests|LiveEngineTests'

### T-03 Offer the machine switcher for a linked Persi

- AC: AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/CoordinatorSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/OrchestratorSwitcher.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/PersiSwitcherTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/OnePercyTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/PersiSwitcherUITests.swift | Test: swift test --package-path "${SWC_APP:-repositories/anton-abyzov/specwithcode}/apps/ios/SWCKit" --filter 'PersiSwitcherTests|OnePercy|CoordinatorPickTests|OrchestratorSwitcherChoiceTests'

### T-04 Explain Persi's machine choice

- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md

### T-05 Simulator evidence

- AC: AC-01, AC-04 | Files: .specweave/increments/1885-mobile-persi-icon-machine-switcher/reports/evidence/
