# Android machines and projects parity with iPhone

## Problem

The native Android app (`apps/android`) lags the iPhone app (`apps/ios`) on machines and projects ahead of a joint 1.0.0. Android has one flat Machines list with no detail screen, no offline thread cache (an unreachable machine's threads vanish after a restart), no machine nicknames, no fleet linking, and no machine switcher for a project on several machines. The engine supports machine settings, but nothing calls `server.getSettings` and no screen edits them. Team rules are decoded but never shown. Project settings throw "for now" in `LiveEngine.kt`, and `projects.mutate` and `projects.createNew` are defined but never called. Linked projects (a project on several machines) have no Machines card, unreachable banner or switched-off prompt.

## Scope

In: lane F of the Android parity work, following the iPhone code as the specification.

- Machine fleet: nicknames merged from every machine's settings, an on-disk fleet cache (dismissed machines, last seen, roster labels, home machines, last thread list per machine), fleet linking through the phone roster, home-machine listing in `ShellSummaries`.
- Machine detail screen (hero, notices, details, connection actions, team rules, remove) and an "Add a device or machine" screen.
- Machine defaults in Settings (approval mode for new threads per machine, loaded with `server.getSettings`, clamped by team rules) and team rules cards.
- Project settings screen backed by `projects.workspaceRead` and `projects.mutate` with revision-conflict handling; Percy setup through `projects.createNew`.
- Linked projects: `LinkedProjectResolver` port, Machines card in project settings, unreachable-coordinator banner in project chats, one-time prompt to turn on switched-off machines, and the coordinator switcher in project chats.
- Sample-data coverage (fleet, linked states, team rules) and tests, including the fake-machine flow in `LiveEngineTest.kt`.

Out: the Allow-device card, Your phones, push and account deletion (lane push/approval); model picker, handoff and increment progress (lane thread controls); transcript and composer. `projects.ensureScratch` and `orchestration.getArchivedShellSnapshot` have no iPhone caller, so they stay uncalled for parity. Coordinator takeover UI stays hidden, as on iPhone, where every row's takeover is `hidden`; the engine calls are ported. Google Play publishing.

## Acceptance Criteria

- [ ] AC-01: Machine names on Android resolve through nicknames merged from every machine's `machineNicknames` (newest stamp wins, ties keep the greater name, 16 UTF-16 units), on machine rows, thread placements and the switcher, matching `MachineNickname.swift`.
- [ ] AC-02: The live engine keeps a fleet cache on disk: a removed machine is never re-linked from a roster, pairing by hand undoes that, last-seen times and the last thread list per machine survive a restart, so an unreachable machine's threads stay listed as unknown.
- [ ] AC-03: A connected direct-paired machine's phone roster links the fleet's other machines with minted codes, never a dismissed one, and home machines decide which machines' projects are listed, as `ShellSummaries.listedMachines` on iPhone.
- [ ] AC-04: Machines lists each machine and opens a detail screen with status, address, platform, server version, pairing expiry, the iPhone notices, Reconnect, Disconnect, Pair again, team rules and Remove; "Add a device or machine" shows the Connect steps when signed in.
- [ ] AC-05: Settings shows a Defaults card that loads a machine's settings with `server.getSettings`, saves the approval mode for new threads with `server.updateSettings`, offers only modes the machine's team rules allow, and shows a Team rules card per machine with rules.
- [ ] AC-06: A project's settings load through `projects.workspaceRead` and save through `projects.mutate` (name, goal, instructions, coordinator model, paused, archive); a stale revision reports a conflict with the latest settings instead of overwriting; a read-only pairing is refused with a reason.
- [ ] AC-07: A project on several machines shows the coordinator switcher in its chat, a Machines card in its settings, an "unreachable · last synced" banner while its coordinator's machine is unreachable, and a once-per-project prompt to turn on machines switched off on this phone, with decisions ported from `LinkedProjects.swift`.
- [ ] AC-08: Sample data covers the fleet (a linked project on M4 and Minis), the linked states and team rules, and `./gradlew test :app:assembleDebug` passes with new unit tests for nicknames, fleet cache, roster linking, team rules, linked-project decisions, project and machine settings over the fake machine.

## Approach

`:sync` first, then `:app`.

1. `MachineNickname.kt`: move the object out of `ThreadIdentity.kt`, add `merge`, `resolve`, `known`, `normalize`. `ShellSummaries.Machine` gains `nickname`; `build` gains `names`, `nicknames`, `home` and `listedMachines`.
2. `FleetCache.kt`: JSON files under a directory the app passes in (`fleet.json`, `shells/<id>.json`), written atomically. `LiveFleet.kt`: load at start, mark seen, save the shell at most once a minute, dismiss on remove, undismiss on pair, link the fleet through `MachineHttp.phoneRoster`.
3. `TeamRules.kt`: `TeamRulesInfo` and `RuntimeModeChoice.rank`; `MachineSummary.teamRules`; the engine reads `config.teamRules` and `providerStatuses`.
4. `LiveSettings.kt`: project settings over `projects.workspaceRead`/`projects.mutate`, machine settings over `server.getSettings`/`server.updateSettings`, Percy over `projects.createNew`.
5. `LinkedProjects.kt`: `LinkedProjectResolver` and `LinkedProjectEngine`, implemented by `LiveEngine` and `FixtureEngine`.
6. `:app`: `ui/machines/MachineDetailScreen.kt`, `AddDeviceScreen.kt`, `ui/settings/MachineDefaultsCard.kt`, `TeamRulesCard.kt`, `ui/project/ProjectSettingsScreen.kt` with its view model, `ui/linked/*` (Machines card, banner, prompt, switcher). Shared files get small additive edits: routes in `AppNavHost.kt`, two slots in `ChatScreen.kt`, one card in `SettingsScreen.kt`, the fleet cache directory in `MainActivity.kt`.

Risk: `ShellSummaries` home listing changes which projects show for people with several machines; with no home known every machine stays listed, so existing installs keep today's list until a roster or a hand pairing names a home.

## Decisions

### Asked
- none (delegated lane; the iPhone code is the specification)
### Defaulted (change any before sw-do)
- D-01 Nicknames are read-only on the phone, as on iPhone → default (reversible).
- D-02 Machine defaults on the phone edit only the approval mode, as on iPhone; Android's existing model field stays in the engine but has no control → default.
- D-03 `projects.ensureScratch` and `orchestration.getArchivedShellSnapshot` stay uncalled because the iPhone never calls them → default.
- D-04 The fleet cache lives in the app's no-backup files folder, excluded from backups like the credential store → default.
### Open
- none

## Tasks

### T-01 Nicknames, fleet cache and roster linking in sync
- AC: AC-01, AC-02, AC-03 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/MachineNickname.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FleetCache.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveFleet.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/MachineNicknameTest.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/FleetCacheTest.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt | Test: cd apps/android && ./gradlew :sync:test

### T-02 Team rules, machine settings, project settings and Percy setup in sync
- AC: AC-05, AC-06 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/TeamRules.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSettings.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/Model.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/SyncError.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/TeamRulesTest.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt | Test: cd apps/android && ./gradlew :sync:test

### T-03 Linked projects resolver and engine
- AC: AC-07 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/LinkedProjects.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureSample.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LinkedProjectResolverTest.kt | Test: cd apps/android && ./gradlew :sync:test

### T-04 Machine screens, settings cards, project settings and linked UI
- AC: AC-04, AC-05, AC-06, AC-07 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/ui/machines/*, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/settings/*, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/project/*, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/linked/*, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt | Test: cd apps/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug

### T-05 Sample data, full check and emulator smoke
- AC: AC-08 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureSample.kt, apps/android/app/src/androidTest/** | Test: cd apps/android && ./gradlew test :app:assembleDebug
