# Android parity leftovers

## Problem

Increment 2021-android-iphone-parity leaves six items of its gap inventory unfinished for Android, two known defects, some checks that were never run and nothing tried on a real phone. This increment holds them. The owner approved the move on December 29, 2026.

The defects were found by reading the code and were not reproduced. Nothing listed here is fixed, tested or released yet.

## Scope

In: the six unfinished items, the two defects, one real-phone pass that includes linked machines and an unfolded device, alert delivery to a phone, the linux-mini emulator run, a review of what the closing review did not read, a build that contains the fixes.

Out: a production release and its store-account steps, which are the owner's decisions; creating the Firebase project, which is also the owner's; Wear OS and Android Auto.

## Acceptance Criteria

- [ ] AC-01: Signing out, deleting the account or being removed from it ends on Welcome when no computer is left, from Settings and from home. A sign-out that finishes while the app starts never stops later drafts from being saved. For each of the two, a test fails on the code of December 29, 2026.
- [ ] AC-02: The relay sends Android one alert per thread, also when several threads change together. A newer alert replaces the older one for the same thread, opening, answering or resolving a thread removes its alert, and the shade matches Needs you on return to the foreground.
- [ ] AC-03: Thread search results, and Recents both in the drawer and on Home, name the machine beside its colour. A thread that runs on a second machine shows both machines with both colours.
- [ ] AC-04: While the app is closed, an update from the relay sets the badge number on posted alerts to the Needs you count and removes the alert of a thread that stopped waiting. The README records Android's own limit: no badge number shows when no alert is posted.
- [ ] AC-05: The five labels listed under "Details that must not get lost" match the iPhone; none of the voice texts listed there calls an Android turn an iPhone turn, except where an older machine or a thread accepts only the exact old text, which the README then says; and every outdated fact listed there is corrected in `apps/android/docs/PROTOCOL.md`.
- [ ] AC-06 [live]: On a real Android phone, with a build that contains #2183, #2214, #2218 and the fixes from this increment: Connect sign-in and sign-out, Settings and machines work; chat drafts, sending and keyboard dismiss work; the model picker, voice memo and reply voice sheets open and close with the keyboard open and with Back; Talk, a live conversation, echo, speech recognition, Bluetooth, an incoming call and voice and video memos work; with real linked machines, stand-in and return, the restore after a restart and continuing a personal conversation on another machine work; the wide layout works on an unfolded device. Each result is recorded as passed, failed or not run, and live proof is recorded only when every one passed.
- [ ] AC-07 [live]: Alerts reach a real phone, once the owner has created the Firebase project. Until then this stays not run.
- [ ] AC-08: The full `:app:connectedDebugAndroidTest` passes on a headless API 35 emulator on linux-mini, and another model family has reviewed the parts that the closing review of 2021-android-iphone-parity did not read, with its real findings fixed: the Android test files, the text changes of #2151 in `AddDeviceScreen.kt` and `MachineDetailScreen.kt`, the `docs/` guides of #2102, and the server and iOS changes of #2218.

## Details that must not get lost

Labels on Android that differ from the iPhone (AC-05). The iPhone keeps "Machines", "Remove machine" and "Choose another machine", so those stay.

| Android today | iPhone |
|---|---|
| "No machines yet" (`MachinesScreen.kt`) | "No computers yet" |
| "Machine removed" (`MachineDetailScreen.kt`) | "Computer removed" |
| "forgets the machine" (`MachineDetailScreen.kt`) | "forgets the computer" |
| The title "Add a computer or phone" (`AddDeviceScreen.kt`) | The title from `ComputerWords.addTitle`, for example "Add another computer" |
| "Unconnected machine" (`CoordinatorSwitcher.kt`) | "Unknown computer" |

Voice texts that name the iPhone for an Android turn (AC-05):

- The server's note maps the surface `phone` to "iPhone" (`spokenTurnNote.ts`).
- The live conversation does the same in its instructions (`instructions.ts`) and its transcript (`liveTranscript.ts`).
- The note Android sends to older machines and to threads names the iPhone, in English and in Russian (`SpokenSend.kt`). It is worded that way on purpose, because the server recognises only the exact text (`LEGACY_LISTENING_NOTES` in `spokenTurnNote.ts`). A change must keep that working.

Outdated facts in `apps/android/docs/PROTOCOL.md` (AC-05):

- The minimum Android version is given as SDK 24; the app uses 26.
- The permission list lacks the microphone, audio settings, foreground service and promoted notification permissions.
- The launch mode is given as `singleTask` and the link scheme as `studio` only; the app uses `singleTop` with `studio`, `studio-dev` and `specwithcode`.
- Connect is still called v2, with an unsure Clerk callback and open blockers, although it is built.
- The `user_input_request` field list lacks `required` and `recommended`.

## Moved from 2021-android-iphone-parity

| What moved | Original criterion there | Criterion here |
|---|---|---|
| Inventory note "server-side parity" (grouped alerts, line 324): several threads share one alert that opens home and is not cleared, replaced or reconciled by thread | AC-01, AC-05 | AC-02 |
| Inventory entry `machine-colors`: no colour or machine name in thread search, an unlabelled colour in Recents, only the first colour for a thread on a second machine | AC-01, AC-06 | AC-03 |
| Inventory entry `needs-you-badge-and-server-clear`: the badge and alerts do not change while the app is closed | AC-01 | AC-04 |
| Inventory entry `wording-machine-vs-computer`: five labels differ from the iPhone | AC-01, AC-06 | AC-05 |
| Inventory note "Server wording is iPhone-only for spoken turns" (line 364): Persi is told an Android message was "Spoken on iPhone" | AC-01 | AC-05 |
| Inventory entry `protocol-doc-stale`: outdated facts in `docs/PROTOCOL.md` | AC-01 | AC-05 |
| Closing review, medium: signing out, or removing this phone from the account, can leave Settings or an empty home instead of Welcome | AC-06, AC-10 | AC-01 |
| Closing review, medium: a sign-out during app start can stop later drafts from being saved | AC-03, AC-10 | AC-01 |
| Chat and sheets, not tried on a real phone | AC-03 | AC-06 |
| Settings, machines and Connect sign-in, not tried on a real phone | AC-06 | AC-06 |
| Seat return, the restart restore, continuing a personal chat and the wide layout, not tried with real linked machines or an unfolded device | AC-07 | AC-06 |
| Voice, not tried on a real phone | AC-08 | AC-06 |
| Alert delivery to a phone, never run because push is off | AC-05 | AC-07 |
| Full emulator run on linux-mini, not recorded for the close revision | AC-09 | AC-08 |
| Parts the closing review did not read | AC-10 | AC-08 |

## Release limits

- 1.1.0 is reported on Google Play internal testing only. No receipt for the current build is on file, and it was not read back in Play Console for the close of 2021-android-iphone-parity. It is not in production, which is still 1.0.1.
- The tested build lacks #2183, #2214 and #2218.
- A production release needs the owner's decision and the remaining store-account steps. This increment does not make one.

## Approach

Fix the two defects first; both have a failing test to write. The relay change is server work and needs its own deploy. The real-phone pass uses a newer internal build with #2183, #2214, #2218 and the fixes from this increment, because the tested build lacks them. The emulator run waits until linux-mini has enough free memory, so it does not disturb other work.

AC-06 and AC-07 carry the `[live]` tag. Finished tasks do not make them met: SpecWeave keeps this increment from a normal close until live proof is recorded for both.

## Decisions

### Asked

- D-02 May these items move here from 2021-android-iphone-parity? Yes (owner, December 29, 2026).

### Defaulted (change any before sw-do)

- D-01 A small screen-only gap may be recorded in the README instead of built, with the reason. This does not apply to a gap that has its own criterion above.
- D-03 The real-phone pass and alert delivery are tagged `[live]`, so finished tasks alone do not count as proof.

### Open

- none

## Tasks

### T-01 Sign-out and draft defects

- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/app | Test: cd repositories/anton-abyzov/specwithcode/apps/android && ./gradlew :sync:test :app:testDebugUnitTest

### T-02 One alert per thread, and the badge

- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/push, repositories/anton-abyzov/specwithcode/apps/android/app/src/test, repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/README.md | Test: cd repositories/anton-abyzov/specwithcode/infra/relay && node ../../node_modules/vite-plus/bin/vp test run --config ../../vite.config.ts src/agentActivity/FcmDeliveries.test.ts src/agentActivity/FcmClient.test.ts src/agentActivity/AgentActivityPublisher.test.ts src/agentActivity/AgentActivityPublisher.badge.test.ts && cd ../../apps/android && ./gradlew :sync:test :app:testDebugUnitTest

### T-03 Machine colours, wording and the protocol document

- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/android, repositories/anton-abyzov/specwithcode/packages/contracts/src/voice.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/spokenTurnNote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/spokenTurnNote.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/spokenTurnNote.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts apps/server/src/voice/live && cd apps/android && ./gradlew test

### T-04 Real-phone pass

- AC: AC-06 | Files: .specweave/increments/2127-android-parity-leftovers/reports/real-phone.md | Test: test -s .specweave/increments/2127-android-parity-leftovers/reports/real-phone.md

### T-05 Alert delivery to a real phone

- AC: AC-07 | Files: .specweave/increments/2127-android-parity-leftovers/reports/alert-delivery.md | Test: test -s .specweave/increments/2127-android-parity-leftovers/reports/alert-delivery.md

### T-06 Emulator run on linux-mini

- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/android | Test: cd repositories/anton-abyzov/specwithcode/apps/android && ./gradlew :app:connectedDebugAndroidTest

### T-07 Review of the parts the closing review did not read

- AC: AC-08 | Files: .specweave/increments/2127-android-parity-leftovers/reports/unread-parts-review.md, repositories/anton-abyzov/specwithcode/apps/android, repositories/anton-abyzov/specwithcode/docs, repositories/anton-abyzov/specwithcode/apps/server, repositories/anton-abyzov/specwithcode/apps/ios | Test: grep '^Verdict:' .specweave/increments/2127-android-parity-leftovers/reports/unread-parts-review.md | head -n 1 | grep -Eq -e '^Verdict: ship[[:space:]]*$' -e '^Verdict: ship · (risk:|[0-9])' -e '^Verdict: ship[, ]+[0-9]' -e '^Verdict: ship \([0-9]'
