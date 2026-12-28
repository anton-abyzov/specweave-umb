# Android live-engine gaps and Google Play readiness

## Problem

The native Android app (`apps/android` in anton-abyzov/specwithcode) must reach parity with the iPhone app before a joint 1.0.0. Its README lists live-engine gaps. Reading the code shows that some were closed in wave one (project settings, the coordinator model in project settings, the fleet roster and linked-machine discovery, the cached shell for offline start) but the README was not updated, and Percy setup has no fake-machine test. Four gaps are real:

- An open chat reads `GET /api/orchestration/threads/{id}` in full and never pages older history from the machine (`/bounded` then `/history?cursor=`), so a long thread loads everything up front and a bounded stream snapshot cannot grow.
- A `studio://thread/` link to an archived thread says it is missing: the resolver never reads `orchestration.getArchivedShellSnapshot`.
- A coordinator or Percy chat shows no model and cannot change it; the iPhone shows the coordinator model and changes it in place.
- The relay's ongoing agent activity card (`activity_*` keys) is dropped; the phone registers with `liveActivitiesEnabled: false`.

The app also cannot be released to Google Play as 1.0.0: the version name is hard-coded, CI never signs a bundle, the listing has no screenshots, feature graphic, data-safety answers or 1.0.0 notes, and nothing lists what only the owner can do.

## Scope

In: the four engine gaps with fake-machine tests, a Percy setup test, README truth; build-property versioning, a CI signed bundle when upload-key secrets exist, the Play listing assets and answer sheets, and an owner release checklist. Out: publishing or uploading to Google Play, creating keys, Firebase or Play projects; the file viewer, home/search/wide-screen and Settings parity (other lanes).

## Acceptance Criteria

- [ ] AC-01: An open chat seeds from `/api/orchestration/threads/{id}/bounded` (falling back to the full snapshot on an older server's 404 route), and when the reader has seen every held row and the machine has more, "Show earlier messages" fetches `/history?cursor=` and prepends the older rows (deduplicated, window turn start kept in place, older messages merged) without losing live events; a fake-machine test proves both pages arrive in order.
- [ ] AC-02: A thread link to an archived thread on an online machine opens that thread; the resolver reads `orchestration.getArchivedShellSnapshot` only after the shell read says missing, and a machine that cannot answer is skipped; fake-machine test.
- [ ] AC-03: A project coordinator or Percy chat shows its coordinator model, and on a machine that is online and may operate it, picking another model saves `coordinatorModelSelection` through `projects.mutate`; a read-only pairing shows the model without a picker; fake-machine and view-model tests.
- [ ] AC-04: Percy setup creates the personal project on the right machine through `projects.createNew`, and refuses while a machine has not answered; fake-machine test.
- [ ] AC-05: The phone registers with `liveActivitiesEnabled` set from a Settings switch (on by default when push is available) and shows the relay's activity card as one ongoing notification with the relay's rows, phase, chip, Open and Dismiss, honouring freshness, device and account checks, reordering, expiry and dismissal; unit tests on the pure rules and a registration test.
- [ ] AC-06: The README's "Not done yet" lists only what is still missing, and names the tests that cover each closed gap.
- [ ] AC-07: `versionName` and `versionCode` come from `-PswcVersionName` / `-PswcVersionCode` with the current values as defaults; the README documents the 1.0.0 command.
- [ ] AC-08: `.github/workflows/android.yml` builds a signed release bundle when the upload-key secrets exist and stays green, building unsigned, without them; no Play upload step.
- [ ] AC-09: `apps/android/play/listing/en-US` holds 1.0.0 release notes, phone, 7-inch and 10-inch tablet screenshots taken headless from sample data on an emulator, a 1024x500 feature graphic made from the app icon and tokens, a data-safety answer sheet derived from the code, and an account-deletion URL note.
- [ ] AC-10: `apps/android/docs/RELEASE.md` lists every step only the owner can do: Play Console sign-in, upload key or Play App Signing enrolment, the Firebase project for push, the data-safety form and the review submission.

## Approach

Engine PR (`sync`, `transport`, `app`):

1. `MachineHttp.threadBoundedSnapshot` and `threadHistoryPage`; `ThreadHistory.kt` in `sync` ports `threadHistoryMerge.ts` (`withWindowTurnStart`, `mergeOlderHistoryIntoProjection`, `mergeOlderMessagesIntoProjection`, `applyHistoryPageMeta`). `ThreadSync` keeps the history meta; a new `AppEngine.loadEarlier(target)` (default no-op) fetches the next page on the engine lane and re-renders; `ChatSession` gets `hasMoreHistory` and `loadingEarlier`. The chat's "Show earlier messages" reveals held rows first, then asks the engine.
2. `AppEngine.archivedThreadLinkMachines()` (default empty) and a second read in the thread-link opener when the first resolution is missing.
3. `ChatSession.coordinatorModel` and `canEditCoordinatorModel`, set in `LiveSessions.render` for coordinator and Percy targets (project `coordinatorModelSelection`, else the coordinator thread's model). The chat shows a model chip that opens the existing model picker on `loadProjectSettings().coordinatorChoices` and saves with `saveProjectSettings`.
4. `push/AgentActivity.kt` ports the Expo module's `AgentActivityPresentation` and `updateActivity` rules as a pure part plus a poster; `AgentAlertRules` splits its identity check so the alert and the activity share it. A Settings switch "Ongoing agent activity" feeds `liveActivitiesEnabled`.

Play PR: build properties in `app/build.gradle.kts`, a CI step that writes the keystore from secrets to the runner's temp folder, listing assets, `docs/RELEASE.md`, README.

Risks: the bounded route's 404 is ambiguous (route missing vs thread deleted); the server's structured `EnvironmentResourceNotFoundError` body tells them apart, as in client-runtime. Activity delivery to a real phone needs the owner's Firebase project and stays unproven.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: the activity card is on by default when push is available, as in the Expo app; a Settings switch turns it off.
- D-02: CI signs only when all four secrets `ANDROID_UPLOAD_KEYSTORE_BASE64`, `ANDROID_UPLOAD_STORE_PASSWORD`, `ANDROID_UPLOAD_KEY_ALIAS`, `ANDROID_UPLOAD_KEY_PASSWORD` exist; otherwise it builds unsigned as today.
- D-03: 1.0.0 ships with versionCode 5 unless the owner picks a higher one.
### Open
- none

## Tasks

### T-01 Server paging of older thread history
- AC: AC-01 | Files: apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineHttp.kt, apps/android/wire/src/main/kotlin/com/specwithcode/wire/DomainEvent.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadHistory.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadReducer.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSessions.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/AppEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/AppModel.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/ThreadHistoryTest.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt | Test: cd apps/android && ./gradlew :sync:test --tests '*ThreadHistory*' --tests '*LiveEngineTest*'

### T-02 Archived threads for thread links
- AC: AC-02 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSessions.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/AppEngine.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt | Test: cd apps/android && ./gradlew :sync:test --tests '*LiveEngineTest*'

### T-03 Coordinator and Percy model from the chat
- AC: AC-03 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/AppModel.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSessions.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureEngine.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatViewModel.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt, apps/android/app/src/test/kotlin/com/specwithcode/android/ThreadControlsTest.kt | Test: cd apps/android && ./gradlew :sync:test --tests '*LiveEngineTest*' :app:testDebugUnitTest --tests '*ThreadControlsTest*'

### T-04 Percy setup on a fake machine
- AC: AC-04 | Files: apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt | Test: cd apps/android && ./gradlew :sync:test --tests '*LiveEngineTest*'

### T-05 Ongoing agent activity card
- AC: AC-05 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/push/AgentActivity.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/push/AgentAlertRules.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/push/SpecWithCodeMessagingService.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LivePush.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/settings/SettingsScreen.kt, apps/android/app/src/test/kotlin/com/specwithcode/android/AgentActivityTest.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/ConnectEngineTest.kt | Test: cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*AgentActivity*' :sync:test --tests '*ConnectEngineTest*'

### T-06 README truth for the engine
- AC: AC-06 | Files: apps/android/README.md | Test: cd apps/android && ./gradlew test :app:assembleDebug

### T-07 Version from build properties
- AC: AC-07 | Files: apps/android/app/build.gradle.kts, apps/android/README.md | Test: cd apps/android && ./gradlew :app:bundleRelease -PswcVersionName=1.0.0 -PswcVersionCode=5 && aapt2 dump badging of the bundle's base APK shows 1.0.0 and 5

### T-08 Signed release bundle in CI
- AC: AC-08 | Files: .github/workflows/android.yml | Test: the Android workflow is green on the Play PR without the secrets

### T-09 Play listing assets
- AC: AC-09 | Files: apps/android/play/listing/en-US/**, apps/android/play/data-safety.md, apps/android/play/screenshots.sh | Test: ls the listing folder; screenshot sizes checked by the script

### T-10 Owner release checklist
- AC: AC-10 | Files: apps/android/docs/RELEASE.md | Test: read the checklist against the five owner steps
