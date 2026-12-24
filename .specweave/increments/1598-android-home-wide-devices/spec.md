# Android home, wide screens, devices and settings parity

## Problem

The native Android app (`apps/android` in anton-abyzov/specwithcode) trails the iPhone app on navigation and layout ahead of the joint 1.0.0. `apps/android/README.md` "Not done yet" lists the gaps this lane owns: the drawer has no search, no row actions and no shared-project badge, and a project row opens only the coordinator, never a project overview of its threads; tablets and foldables get the phone layout stretched, not the sidebar the iPhone shows from 760 dp; `subscribeDeviceState` is defined on Android but never called, so simulators and emulators that agents open cannot be watched from the phone; Settings has no device name and no dictation language. The iPhone code is the specification (wave two, lane H).

## Scope

In:

- Drawer search over projects and threads (`DrawerSearchView.swift`).
- Thread row actions: long press menu with Open, Pin or Unpin, Mark unread, Resolve or Reopen, Copy ID; swipe right to pin, swipe left to resolve (`RowActions.swift`). Project row long press: Open coordinator, Threads, Rename or change icon (project settings).
- Shared-project badge on project rows, with `linkedMachineIds` and `coordinatorElsewhereId` ported into `ShellSummaries.merge` (`SharedProjectBadge.swift`).
- Project overview screen: threads grouped Needs you, Working, Offline, Idle, Resolved (folded), search, machine filter when the project spans machines, swipe pin and resolve (`ProjectOverviewView.swift`).
- Wide layout: from 760 dp the drawer is a persistent sidebar beside the content, by window width (`WeaveLayoutClass.swift`, `DrawerContainer.swift`); fold, unfold and rotation keep the open screen and drawer state.
- Devices: `subscribeDeviceState` per socket in `LiveEngine`, `MachineDevices` in `AppState`, `deviceHubAccess` on `AppEngine`; a Devices card on the machine screen and a device button in the chat bar open a full-screen viewer that runs the shared stream transport in a WebView (`DeviceViewer.swift`, `DeviceStreamDocument.swift`). Sample data has one device.
- Settings: device name (used as the client label at the next start) and dictation language (the iPhone's 16 languages, applied to the mic).
- Accessibility on touched screens: content descriptions, 48 dp targets. UI tests on sample data at phone and tablet widths.

Out: reply style in Settings (the iPhone keeps it in the chat's Show menu, which Android already has); coordinator beside threads in the wide layout; resizable sidebar divider; file viewer and reports (lane G); live-engine gaps and Play readiness (other lane); Google Play publishing.

## Acceptance Criteria

- [x] AC-01: Drawer search filters projects and threads by name as typed, shows "Type a project or thread name." when empty and "No matches for “q”." when nothing matches, and opens the chosen row.
- [x] AC-02: A thread row in the drawer, home and overview offers Pin or Unpin, Mark unread, Resolve or Reopen and Copy ID by long press, with swipe right to pin and swipe left to resolve, each calling `AppEngine.perform`; failures show a message.
- [x] AC-03: A project linked to another machine shows the shared badge with the iPhone's spoken label ("Shared from M4 with Mini" or "Handed off: coordinator on Mini, M4 runs workers"); a personal or unlinked project shows none. Unit tested on `SharedProjectBadge.of`.
- [x] AC-04: A project's Threads screen groups its threads into Needs you, Working, Offline, Idle and a folded Resolved section with counts, filters by search and by machine when it spans several, and the grouping is unit tested.
- [x] AC-05: At window widths of 760 dp and more (D-04), Home shows the project list as a persistent sidebar with the selected screen beside it and no menu button; under 760 dp it stays the modal drawer. Rotating or folding keeps the open chat and the drawer's expanded projects.
- [x] AC-06: The live engine follows `subscribeDeviceState` on every socket, maps it to `MachineDevices` (loading, available, unavailable with the iPhone's three messages) and resubscribes with backoff; an authorization failure is final for that socket. Tested against the fake machine.
- [x] AC-07: The machine screen lists open devices; the chat bar shows a device button when its thread has a device open; either opens a full-screen viewer that gets `deviceHubAccess`, loads the stream document, hides controls after 4 s of streaming, offers Home, Back, App switcher (and Rotate for iOS), Reconnect, and reports a closed device, a refused ticket (after three retries) and a missing stream script in plain words.
- [x] AC-08: Settings has a device name field and a dictation language picker; the name becomes the client label the next time the app opens, and the picked language reaches the speech recognizer.
- [x] AC-09: Every control added or changed on these screens has a content description or visible label and a target of at least 48 dp; the instrumented smoke test covers search, row actions, overview, the wide sidebar (on a tablet-width layout) and the device viewer entry on sample data.

## Approach

`:sync`: add `linkedMachineIds` and `coordinatorElsewhereId` to `ProjectSummary`, ported from iOS `ShellSummaries.merge`/`coordinatorElsewhere`; new `Devices.kt` (`DeviceSessionSummary`, `DeviceSupport`, `MachineDevices`, `DeviceHubAccess`) and `LiveDevices.kt` (`followDevices`, `deviceHubAccess`) started next to `followSettings` in `MachineEntry`; `AppState.devices`; `FixtureEngine` gets one emulator on the sample's first machine. `ThreadGroups` and `SearchResults` pure logic lives in `:sync` or `ui/home` with JVM tests.

`:app`: `ui/home` gains `DrawerSearch.kt`, `RowActions.kt`, `SharedProjectBadge.kt`, `ProjectOverviewScreen.kt` and `WideLayout.kt` (`WeaveLayoutClass` from `LocalWindowInfo`/`BoxWithConstraints` width; `HomeScreen` renders a `Row(sidebar, detail)` when wide). `ui/devices` gains `DeviceViewerScreen.kt` and `DeviceStreamDocument.kt`. The stream script is the shared transport `apps/mobile/src/features/devices/device-stream.browser.ts`, bundled by a new `apps/android/scripts/generate-device-stream.mjs` (same build as the iPhone's) into a gitignored generated asset; a build without it says so in the viewer, as the iPhone does. Navigation: new `ProjectOverviewRoute` and `DeviceViewerRoute`; the wide layout keeps the nav host as the detail pane, so state survives configuration change through the existing `rememberSaveable` and view models. Settings writes `deviceName` and `dictationLanguage` to the app settings store; `MainActivity` reads the name for `clientLabel`; `AndroidSpeechEngine` passes the language as `EXTRA_LANGUAGE`.

Risks: WebView media autoplay and `file:///` base with universal access are needed by the shared transport, as on the iPhone; the page has no JavaScript interface beyond the message bridge. The stream cannot be proven end to end without a machine with an open emulator: recorded as a proof limit.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Reply style stays in the chat Show menu, not Settings, matching the iPhone → no Settings row (reversible).
- D-02 Stream script is generated, not committed, as on the iPhone → viewer shows "This build is missing the device viewer" without it (reversible).
- D-03 Wide layout keeps one detail pane; no coordinator-beside-threads split or draggable divider in this increment.
- D-04 The sidebar appears from 760 dp of window width, the iPhone's `WeaveSize.sidebarBreakpoint`, read from the window as a size class (`WeaveLayoutClass`: compact under 375, regular to 429, large to 759, wide from 760). That sits inside Material's Medium band (600 to 839 dp), so an unfolded book-style foldable held in portrait (about 670 to 700 dp) keeps the modal drawer and gets the sidebar in landscape; both sides of 760 are tested.
- D-05 A release build without the generated stream script still builds, and Gradle warns; the viewer then says the build is missing it. Generating it is an owner step before a Play upload (`node apps/android/scripts/generate-device-stream.mjs`).
### Open
- none

## Tasks

### T-01 Shared badge fields, devices model and live device subscription
- AC: AC-03, AC-06 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/{Model.kt,ShellSummaries.kt,AppModel.kt,AppEngine.kt,Devices.kt,LiveDevices.kt,LiveEngine.kt,FixtureEngine.kt}, apps/android/sync/src/test/kotlin/com/specwithcode/sync/{LiveDevicesTest.kt,ShellReducerTest.kt} | Test: cd apps/android && ./gradlew :sync:test

### T-02 Drawer search, row actions, shared badge and project overview
- AC: AC-01, AC-02, AC-03, AC-04 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home/*, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/app/src/test/kotlin/com/specwithcode/android/HomeParityTest.kt | Test: cd apps/android && ./gradlew :app:testDebugUnitTest

### T-03 Wide-screen sidebar layout
- AC: AC-05 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home/{WideLayout.kt,HomeScreen.kt}, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/theme/WeaveTheme.kt | Test: cd apps/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug

### T-04 Device viewer and device entry points
- AC: AC-07 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/ui/devices/*, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/machines/MachineDetailScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/scripts/generate-device-stream.mjs, apps/android/app/build.gradle.kts | Test: cd apps/android && ./gradlew :app:testDebugUnitTest

### T-05 Settings: device name and dictation language
- AC: AC-08 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/ui/settings/SettingsScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/app/*, apps/android/app/src/main/kotlin/com/specwithcode/android/MainActivity.kt | Test: cd apps/android && ./gradlew :app:testDebugUnitTest

### T-06 Accessibility pass, smoke UI tests at phone and tablet widths, README
- AC: AC-09 | Files: apps/android/app/src/androidTest/kotlin/com/specwithcode/android/*, apps/android/README.md | Test: cd apps/android && ./gradlew test :app:assembleDebug && ANDROID_SERIAL=emulator-5554 ./gradlew :app:connectedDebugAndroidTest
