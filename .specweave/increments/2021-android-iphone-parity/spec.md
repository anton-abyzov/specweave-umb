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

- [ ] AC-01: `reports/gap-inventory.md` lists every gap with priority, kind and effort, and each is implemented, mapped to an Android counterpart or recorded as Apple-only with the reason.
- [ ] AC-02: Wire and sync parity: a shell snapshot keeps the threads it can read; machine colours, `ActiveWork` phrases, `routineOwner`, `toolCalls`, workspace error texts, `orchestration.searchThreads`, voice types, reply-voice settings and spoken origin decode and encode; the engine has the 3 s connecting grace, stream catch-up and retention, the 1870 heartbeat, a Persi User-Agent and the Results-only rules of 1963, 1977 and 1992. Each is pinned by a JVM test ported from the iPhone's.
- [ ] AC-03: Chat and composer parity: drafts survive Back, a coordinator switch and app death (50 chats, 20,000 characters); the composer is never focused on open; the keyboard goes away on transcript drag and tap; Ctrl+Enter sends; typing and dictation stay on while sending is blocked, with the reason above the field; the suggested prompt chip, scroll-to-latest, typing dots, Stop in place of Send on an empty field, usage-limit wording with Change model, and the access card above the composer all behave as on iPhone.
- [ ] AC-04: Markdown parity: bare links, code block header and Copy, frontmatter property card, full Markdown and collapse in user messages, strikethrough, zoom in the photo viewer, host pictures in the file viewer.
- [ ] AC-05: Notifications: a thread's alerts leave the shade when it is opened, answered or resolved; a newer alert replaces the older one for the same thread; the shade is reconciled with Needs you on return to the foreground.
- [ ] AC-06: Settings, machines and Connect: sign-in from Settings when signed out, the allow-this-phone block with Hide, the removed-phone notice, no-computers guidance, the Device requests strip, machine colours, the project icon picker, and the iPhone's machine status wording.
- [ ] AC-07: Persi and coordinator: one Persi row for linked assistants, the machine choice kept across launches, stand-in and return (1989), Default on this phone, the machine and model sheet (1871), continuing a personal conversation on another machine (1872), landing on Persi and reopening the last chat, meaning and content search.
- [ ] AC-08: Voice: Talk to Persi (listen on the phone, send with a spoken origin, read the reply aloud once, barge-in by tap or speech), the Voice card in Settings, the computer's reply voice with a system-voice fallback, voice and video memos, ElevenLabs transcription off by default, and GPT-Live turns relayed through the computer.
- [ ] AC-09: `./gradlew test :app:lintDebug :app:assembleDebug :app:bundleRelease` passes, and `:app:connectedDebugAndroidTest` passes on a headless API 35 emulator on linux-mini and on API 34 and 35 in CI.
- [ ] AC-10: Each pull request has an adversarial review by another model family with its real findings fixed, green required CI, and is merged to `main`.
- [ ] AC-11: A signed 1.1.0 bundle with a version code above the highest one Play holds, `play/listing/en-US/release_notes/1.1.0.txt`, and the release submitted in Play Console; or, where this machine lacks the upload key or console access, the exact artifact, notes, code and remaining owner step in `reports/play-submission.md`.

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
- none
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
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/files | Test: cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*Markdown*'

### T-05 Notifications (PR2)
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/push | Test: cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*Alert*'

### T-06 Settings, machines and Connect (PR2)
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/settings, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/machines, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/connect, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home | Test: cd apps/android && ./gradlew :app:testDebugUnitTest

### T-07 Persi seats, coordinator and search (PR3)
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/app | Test: cd apps/android && ./gradlew :sync:test :app:testDebugUnitTest

### T-08 Voice: Talk, reply voice, memos (PR4) and GPT-Live (PR5)
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/app | Test: cd apps/android && ./gradlew :sync:test :app:testDebugUnitTest --tests '*Voice*'

### T-09 Full check, emulator smoke, reviews and merges
- AC: AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/android/README.md, .specweave/increments/2021-android-iphone-parity/reports | Test: cd apps/android && ./gradlew test :app:lintDebug :app:assembleDebug :app:bundleRelease

### T-10 Release 1.1.0 to Google Play
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/android/play/listing/en-US/release_notes/1.1.0.txt, repositories/anton-abyzov/specwithcode/apps/android/docs/RELEASE.md, .specweave/increments/2021-android-iphone-parity/reports/play-submission.md | Test: test -s .specweave/increments/2021-android-iphone-parity/reports/play-submission.md
