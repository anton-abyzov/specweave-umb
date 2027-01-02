# Android parity with iPhone and the Google Play release

## Problem

The native Android app (`apps/android`) last caught up with the iPhone app (`apps/ios`) on December 19 and 20, 2026. Since December 1 the iPhone gained about 100 commits. An audit on December 24, 2026 at `origin/main` `23eb57aca` (ten area readers, each gap re-checked against the Android code) found about 110 distinct features, rules and wordings the iPhone has and Android lacks. The list is in `reports/gap-inventory.md`. The largest:

- Chat: unsent text is lost on Back and on app death, the keyboard never goes away on scroll, no suggested prompt, no scroll-to-latest, Stop and Send side by side, typing is disabled while sending is blocked.
- Results only: progress lines and plain "reported back" receipts still show.
- Persi: no single Persi row across linked machines, no machine choice kept on the phone, no stand-in and return when the chosen machine is offline.
- Voice: Android has composer dictation only. No Talk, no reply read aloud, no voice or video memos, no GPT-Live.
- Protocol: a shell snapshot with one unreadable thread drops every thread; no machine colours, `orchestration.searchThreads`, voice types or spoken origin.
- Notifications: alerts stay in the shade after the thread is opened, answered or resolved.

Google Play shows "Persi: AI Agents & Assistant" 1.0.1, updated December 10, 2026. The owner asked on December 24, 2026: "bring all those features that we have in iPhone, test and verify, and then submit the latest version to Google Play."

## Scope

In: every phone-side gap in `reports/gap-inventory.md` ported to `apps/android` with JVM and instrumented tests; the Apple-only surfaces mapped or recorded as having no Android counterpart; a 1.1.0 release bundle, release notes and the Play submission or its handoff.

Out: `apps/ios` (another worker owns it), the Apple Watch app, CarPlay, Siri shortcuts and locked-phone voice sign-in (no Android counterpart in this release; recorded in the README), a Wear OS or Android Auto app, new Play listing screenshots (1720 owns them), server changes other than what a ported feature needs.

## Acceptance Criteria

- [ ] AC-01: `reports/gap-inventory.md` lists every gap with priority, kind and effort, and each is implemented, mapped to an Android counterpart or recorded as Apple-only with the reason. Exception approved December 29, 2026: 6 items, named in 8 of the 233 raw entries, are not done (grouped multi-thread alerts, machine colours, the badge while the app is closed, "machine" and "computer" wording, the "Spoken on iPhone" label, outdated facts in `docs/PROTOCOL.md`); they moved to `android-parity-leftovers` AC-02 to AC-05.
- [ ] AC-02: Wire and sync parity: a shell snapshot keeps the threads it can read; machine colours, `ActiveWork` phrases, `routineOwner`, `toolCalls`, workspace error texts, `orchestration.searchThreads`, voice types, reply-voice settings and spoken origin decode and encode; the engine has the 3 s connecting grace, stream catch-up and retention, the 1870 heartbeat, a Persi User-Agent and the Results-only rules of 1963, 1977 and 1992. Each is pinned by a JVM test ported from the iPhone's.
- [ ] AC-03: Chat and composer parity: drafts survive Back, a coordinator switch and app death (50 chats, 20,000 characters); the composer is never focused on open; the keyboard goes away on transcript drag and tap; Ctrl+Enter sends; typing and dictation stay on while sending is blocked, with the reason above the field; the suggested prompt chip, scroll-to-latest, typing dots, Stop in place of Send on an empty field, usage-limit wording with Change model, and the access card above the composer all behave as on iPhone. From the former AC-04: Markdown parity: bare links, code block header and Copy, frontmatter property card, full Markdown and collapse in user messages, strikethrough, zoom in the photo viewer, host pictures in the file viewer. Exception approved December 29, 2026: a sign-out that finishes during app start can stop later drafts from being saved for that run; not fixed, moved to `android-parity-leftovers` AC-01. Limit: nothing in chat or the sheets was tried on a real phone, which moved to `android-parity-leftovers` AC-06.
- [ ] AC-05: Notifications: a thread's alerts leave the shade when it is opened, answered or resolved; a newer alert replaces the older one for the same thread; the shade is reconciled with Needs you on return to the foreground. From the former AC-06: Settings, machines and Connect: sign-in from Settings when signed out, the allow-this-phone block with Hide, the removed-phone notice, no-computers guidance, the Device requests strip, machine colours, the project icon picker, and the iPhone's machine status wording. Exceptions approved December 29, 2026, not fixed, moved to `android-parity-leftovers`: an alert that covers several threads is not cleared, replaced or reconciled by thread (its AC-02); machine colours are missing in thread search, unlabelled in Recents and incomplete for a second machine (its AC-03); a few labels still differ from the iPhone (its AC-05); signing out, or removing this phone from the account, can leave Settings or an empty home instead of Welcome (its AC-01). Alert delivery to a real phone was never run, because push is off in this build (its AC-07). Limit: nothing in Settings, machines or Connect was tried on a real phone, which moved to `android-parity-leftovers` AC-06.
- [ ] AC-07: Persi and coordinator: one Persi row for linked assistants, the machine choice kept across launches, stand-in and return (1989), Default on this phone, the machine and model sheet (1871), continuing a personal conversation on another machine (1872), landing on Persi and reopening the last chat, meaning and content search. Limit: checked by automated tests only; not tried with real linked machines or an unfolded device, which moved to `android-parity-leftovers` AC-06.
- [ ] AC-08: Voice: Talk to Persi (listen on the phone, send with a spoken origin, read the reply aloud once, barge-in by tap or speech), the Voice card in Settings, the computer's reply voice with a system-voice fallback, voice and video memos, ElevenLabs transcription off by default, and GPT-Live turns relayed through the computer. Limit: checked by automated unit and emulator tests only; no voice feature was tried on a real phone, which moved to `android-parity-leftovers` AC-06.
- [ ] AC-09: `./gradlew test :app:lintDebug :app:assembleDebug :app:bundleRelease` passes, and `:app:connectedDebugAndroidTest` passes on a headless API 35 emulator on linux-mini and on API 34 and 35 in CI. From the former AC-10: Each pull request has an adversarial review by another model family with its real findings fixed, green required CI, and is merged to `main`. Exceptions approved December 29, 2026, moved to `android-parity-leftovers`: no full emulator run on linux-mini is recorded for the close revision (its AC-08); the closing review did not read the test files and the other parts listed under "Scope narrowed on December 29, 2026" (its AC-08); that review's two medium findings, the sign-out screen and the drafts at launch, are not fixed (its AC-01).
- [ ] AC-11: A signed 1.1.0 bundle with a version code above the highest one Play holds, `play/listing/en-US/release_notes/1.1.0.txt`, and the release submitted in Play Console; or, where this machine lacks the upload key or console access, the exact artifact, notes, code and remaining owner step in `reports/play-submission.md`. Limit: reported on internal testing only, not read back in Play Console for the close; 1.1.0 is not in production.

## Approach

Five pull requests under this increment, split by file ownership so lanes do not collide:

1. PR1 `:wire`, `:transport`, `:sync`: protocol types, engine rules, Results-only rules, fixtures. No UI.
2. PR2 `:app` screens that exist: chat and composer, transcript rows, Markdown, notifications, settings, machines, Connect.
3. PR3 Persi seats, coordinator sheet, drawer sections, landing, search (sync and app).
4. PR4 voice: text rules, Talk with `SpeechRecognizer` and `TextToSpeech`, reply voice through `voice.synthesize`, the Voice card, memos with `MediaRecorder` and CameraX.
5. PR5 GPT-Live relay: `AudioRecord` uplink, `AudioTrack` downlink, a microphone foreground service, audio focus, barge-in.

Each lane agent works in its own git worktree with the area's audit JSON (iPhone file and line, rule, constants, test names, Android porting notes) and ports the iPhone tests first. Gradle runs one build at a time through a lock, since each JVM takes 4 GiB of heap. After each PR: full Gradle check, emulator smoke, review, CI, merge.

Apple-only surfaces: the Watch app, CarPlay, Siri shortcuts and locked-phone voice have no counterpart here. The voice Live Activity maps to the ongoing notification of the microphone foreground service.

Rejected: one pull request for everything (unreviewable, and one late XL item would hold the rest); shipping to Play after PR2 only (the owner asked for all features first).

Risks: speech, audio and push cannot be proven on an emulator, so they carry JVM state-machine tests and a recorded proof limit until tried on a phone. Play refuses a version code it has seen, and the code of 1.0.1 is not in the repository; it is read from Play Console before the bundle is built. The upload key is not on linux-mini and the `android-release` GitHub environment does not exist.

## Decisions

### Asked
- D-06 May 2021-android-iphone-parity narrow its scope, with the exceptions written into its criteria and every moved item made a criterion of a new `android-parity-leftovers` increment? Yes (owner, December 29, 2026). This narrows D-03 for the items named under "Scope narrowed on December 29, 2026".
### Defaulted (change any before sw-do)
- D-01 Version name 1.1.0 (new features over 1.0.1).
- D-02 The version code is the highest code in Play Console plus 1, read there, never guessed.
- D-03 All gaps stay in scope, GPT-Live included, as the owner asked for every iPhone feature; a lane that cannot pass its tests ships behind its entry point being hidden, and is named in the report.
- D-04 Gate G-1 and G-2 of 1720 do not hold this release: the owner's December 24 request to submit comes after them. New screenshots stay with 1720.
- D-05 Foreground banners for other threads stay on Android, as today.
### Open
- none

## Tasks

### T-01 Gap inventory
- AC: AC-01 | Files: .specweave/increments/2021-android-iphone-parity/reports/gap-inventory.md | Test: test -s .specweave/increments/2021-android-iphone-parity/reports/gap-inventory.md

### T-02 Wire, transport and sync parity (PR1)
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/android/wire, repositories/anton-abyzov/specwithcode/apps/android/transport, repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/docs/PROTOCOL.md | Test: cd apps/android && ./gradlew :wire:test :transport:test :sync:test

### T-03 Chat, composer and transcript rows (PR2)
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/app, repositories/anton-abyzov/specwithcode/apps/android/app/src/test | Test: cd apps/android && ./gradlew :app:testDebugUnitTest

### T-04 Markdown and file viewer (PR2)
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/files | Test: cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*Markdown*'

### T-05 Notifications (PR2)
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/push | Test: cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*Alert*'

### T-06 Settings, machines and Connect (PR2)
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/settings, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/machines, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/connect, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home | Test: cd apps/android && ./gradlew :app:testDebugUnitTest

### T-07 Persi seats, coordinator and search (PR3)
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/app | Test: cd apps/android && ./gradlew :sync:test :app:testDebugUnitTest

### T-08 Voice: Talk, reply voice, memos (PR4) and GPT-Live (PR5)
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/app | Test: cd apps/android && ./gradlew :sync:test :app:testDebugUnitTest --tests '*Voice*'

### T-09 Full check, emulator smoke, reviews and merges
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/android/README.md, .specweave/increments/2021-android-iphone-parity/reports | Test: cd apps/android && ./gradlew test :app:lintDebug :app:assembleDebug :app:bundleRelease

### T-10 Release 1.1.0 to Google Play
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/android/play/listing/en-US/release_notes/1.1.0.txt, repositories/anton-abyzov/specwithcode/apps/android/docs/RELEASE.md, .specweave/increments/2021-android-iphone-parity/reports/play-submission.md | Test: test -s .specweave/increments/2021-android-iphone-parity/reports/play-submission.md

## Scope narrowed on December 29, 2026

The owner approved this narrowing on December 29, 2026 (D-06). SpecWeave marks the 8 criteria met because their tasks are done under the narrowed scope. That mark does not cover the items below: each is unfinished, not fixed or never run, and stays open in `android-parity-leftovers`. Evidence: `reports/closure-december-29.md`, kept locally.

The original 11 criteria are now 8, because SpecWeave allows at most 8. No original wording was removed: the former AC-04 is in AC-03, the former AC-06 in AC-05 and the former AC-10 in AC-09. The other IDs did not change. The rows below use the original 11 IDs. `android-parity-leftovers` is increment 2127-android-parity-leftovers.

| Original criterion | Decision | What is open or was not run | Where it lives now, in `android-parity-leftovers` |
|---|---|---|---|
| AC-01 | By reading the code, 225 of 233 raw entries, with overlaps, classified as done, mapped to an Android counterpart or Apple-only; the other 8 entries are the 6 unfinished items, which moved | Alerts that cover several threads are still sent as one and open home (relay). Machine colours are missing in thread search and unlabelled in Recents, and a thread that runs on a second machine shows only the first colour. The launcher badge, and the alerts of threads that stopped waiting, do not change while the app is closed. A few screens say "machine" where the iPhone says "computer". Persi is told an Android message was "Spoken on iPhone". `docs/PROTOCOL.md` has outdated facts. | AC-02 (grouped alerts), AC-03 (colours), AC-04 (badge), AC-05 (wording, "Spoken on iPhone", `docs/PROTOCOL.md`) |
| AC-02 | met by automated tests | nothing | nothing moved |
| AC-03 | met by automated tests only, with one known defect | A sign-out that finishes during app start can stop drafts from being saved for that run. Found by reading, not reproduced, not fixed. Nothing in chat or the sheets was tried on a real phone. | AC-01 (drafts), AC-06 (real-phone pass) |
| AC-04 | met by automated tests | nothing | nothing moved |
| AC-05 | met by automated tests for alerts about one thread; delivery not run | An alert that covers several threads is not cleared, replaced or reconciled by thread. Push is off in this build, so no alert was ever delivered to a phone. It needs the owner's Firebase project. | AC-02 (grouped alerts), AC-07 (delivery) |
| AC-06 | partly met, by automated tests only, with one known defect | Machine colours are missing in thread search, unlabelled in Recents and incomplete for a second machine. A few labels still differ from the iPhone. Signing out, or removing this phone from the account, can leave Settings or an empty home on screen instead of Welcome. The data is removed. Found by reading, not reproduced, not fixed. Nothing was tried on a real phone. | AC-03 (colours), AC-05 (labels), AC-01 (sign-out), AC-06 (real-phone pass) |
| AC-07 | met by automated tests only | Seat return, the restart restore, continuing a personal chat and the wide layout were not tried with real linked machines or an unfolded device. | AC-06 |
| AC-08 | met by automated unit and emulator tests only | No voice feature was tried on a real phone: a live conversation, echo, Bluetooth, a call in the middle, speech recognition, memos. | AC-06 |
| AC-09 | met in CI; the linux-mini part not run | API 34 and 35 passed in CI. No full emulator run on linux-mini is recorded for the close revision. | AC-08 |
| AC-10 | met except for two findings and some unread parts | The closing review's two medium findings are not fixed. It read the Android production code changed since the last full review and ran nothing. It did not read the test files, the text changes of #2151 in `AddDeviceScreen.kt` and `MachineDetailScreen.kt`, the `docs/` guides of #2102, or the server and iOS changes of #2218. | AC-01 (findings), AC-08 (unread parts) |
| AC-11 | reported on internal testing only | 1.1.0 is reported on internal testing only, with no receipt for the current build on file and no Play Console check for the close. It is not in production, which is still 1.0.1. The tested build lacks #2183, #2214 and #2218. A production release needs the owner's decision and the remaining store-account steps. | AC-06 (a newer internal build for the phone pass); production stays with the owner, under "Release limits" |
