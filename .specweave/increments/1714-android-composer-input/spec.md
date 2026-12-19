# Android composer photo attachments and voice dictation

## Problem

The Android app (`apps/android`) cannot send a picture or dictate a message, while the iPhone app does both. `SessionHub.send` in `sync/.../LiveSessions.kt` refuses any image ("Pictures can't be sent from this phone yet."), the RPCs `attachments.createUploadUrl` and `assets.createUrl` exist in `:wire` but nothing calls them, the composer has no Attach or mic button, and a user message with attachments shows only an "N attachments" chip. This blocks Android parity for the joint 1.0.0. The iPhone code is the specification: `ChatAttachments.swift`, `PhotoAttachment.swift`, `SpeechDictation.swift`, `DictationText.swift`, and `LiveEngine+Sessions.swift` (`send`, `upload`, `attachmentURL`).

## Scope

In: photo attachments in the composer (system photo picker, camera, preview strip, remove, JPEG re-encode on the phone, upload and send to a thread or coordinator chat, local preview on the sent message, opening a machine's copy of an attachment); voice dictation into the composer with Android's `SpeechRecognizer`, RECORD_AUDIO asked at first use, a clear denied state, on-device recognition where offered; sample-data (fixture) coverage and JVM tests, including the fake-machine flow in `LiveEngineTest.kt`.

Out: a dictation language setting (follows the phone's language; iOS has a picker in Settings), pinch zoom in the full-screen viewer, images inside assistant replies (the transcript-rendering lane owns those), sending non-image files, Google Play publishing.

## Acceptance Criteria

- [ ] AC-01: The composer's Attach button offers "Choose photos" (the system photo picker, up to 6 at once, no storage permission) and "Take photo" (camera, CAMERA asked at first use) when the phone has a camera; picked photos are re-encoded on the phone to JPEG (orientation applied, metadata dropped, at most 10 MB each, size ladder 2048/0.82, 2048/0.6, 1600/0.6, 1024/0.5) and shown as removable 64 dp thumbnails above the input, with a spinner while preparing.
- [ ] AC-02: Send is on with photos and no text; sending clears the strip, the message shows its local thumbnails while sending, and a failed send puts the photos and text back. Photos totalling over 22 MB are refused with "These photos are too large to send together. Send fewer at once." A photo that cannot be read says "This photo could not be read. Try another one."
- [ ] AC-03: The live engine stages each photo with `attachments.createUploadUrl` (`{type:"image", name, mimeType:"image/jpeg", sizeBytes}`), POSTs the bytes to the returned signed relative URL on the route in use, then sends `message.dispatch` (thread) or `coordinator.send` (project chats) with the returned attachment ids; a failed upload removes the pending row and shows the error. Proven against the fake machine in `LiveEngineTest`.
- [ ] AC-04: A sent message's picture with no local preview shows the machine's copy: the engine asks `assets.createUrl` for an inline attachment resource and returns an absolute URL on the route in use (the socket's route, not a lagging status), and the phone loads it into a 220x165 dp thumbnail that opens full screen; a picture that fails or a machine that is offline shows a placeholder and loads after a reconnect. A non-image attachment opens in the system viewer, or says "This file is on a machine that isn't connected."
- [ ] AC-05: The composer's mic button dictates into the draft with the same rules as the iPhone (`DictationText` and `SpeechDictation` ported): words land at the cursor one space apart, partial results revise only the phrase being heard, a pause never erases earlier words, typing while listening wins, a stopped session's late result is dropped, and the mic stops itself after 60 s without new words. Sending stops dictation.
- [ ] AC-06: RECORD_AUDIO is asked the first time the mic is tapped. When refused, the composer shows "The microphone is off for SpecWithCode. Turn it on in Settings > Apps > SpecWithCode > Permissions." with an Open settings action; a phone without a recognizer says "Dictation is not available on this phone." Recognition runs on the phone (`createOnDeviceSpeechRecognizer`, Android 12+) when it offers it, otherwise the system recognizer with offline preferred.
- [ ] AC-07: Sample data covers both: a sample thread holds a user message with a photo, sending photos on sample data shows them on the new message, and the fixture's `attachmentURL` returns nothing. View-model tests cover attach, remove, send with photos, failed-send restore and dictation with a fake recognizer; `./gradlew test :app:assembleDebug` passes and the emulator smoke test still passes where an emulator is available.

## Approach

1. `:sync`: `AppEngine.attachmentURL(attachment, environmentId)` (default null); `PhotoLimits` constants; `SessionHub.send` uploads (`upload` helper via `withRetry` + `MachineConnection.uploadSigned`) and carries previews on the pending row; `attachmentURL` via `assets.createUrl` + `MachineConnection.routeOf(socket)`. `LiveEngine` delegates. `FixtureEngine` gets the size check and a sample photo message in `FixtureSample.kt`.
2. `:app`: `app/attachments/PhotoEncoder.kt` (BitmapFactory with inSampleSize, `android.media.ExifInterface` orientation, draw on white, JPEG compress; pure size math unit-tested); `ui/chat/ComposerAttachments.kt` (strip, pickers with `PickMultipleVisualMedia` and `TakePicture` through a `FileProvider` cache path); `ui/chat/Dictation.kt` (pure `DictationText` and `SpeechDictation` with a `SpeechEngine` seam) and `app/AndroidSpeechEngine.kt` (`SpeechRecognizer`, restart after each utterance, error mapping); `ChatViewModel` holds pending photos and the dictation controller; `ChatScreen` composer gets Attach and mic buttons and a `TextFieldValue` for the cursor; `ui/chat/MessageAttachments.kt` draws a user message's pictures (local preview, else the machine's copy) and files, hooked into `TranscriptRows.UserBubble` with one call. Engine and encoder are injected into `ChatViewModel` with defaults so JVM tests use fakes.
3. Manifest: RECORD_AUDIO, the `RecognitionService` package-visibility query, the `FileProvider`. Shared files get small additive edits only.

Rejected: Coil or another image library (adds a dependency the transcript lane may also add; local previews are bytes already). CameraX capture screen (the system camera intent is smaller and needs no new UI). Broad READ_MEDIA_IMAGES (the photo picker needs none).

Risks: SpeechRecognizer behaviour differs per phone (Google app version, on-device model download); the emulator has no microphone input, so recognition itself is unproven without a real phone. Image decode memory on very large photos is bounded by inSampleSize.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Dictation language follows the phone's language; the iPhone's language picker is not ported in this increment (reversible, follow-up).
- D-02 Pictures on user messages belong to this lane (iOS `ChatAttachments.swift` `MessageImage`); the machine's copy is fetched in-app from the signed URL with `HttpURLConnection` and decoded with `BitmapFactory`, no image library. Images inside assistant replies stay with the transcript-rendering lane.
- D-03 Camera uses the system camera app (`TakePicture`), asking CAMERA first because the manifest already declares it for the QR scanner.
### Open
- none

## Tasks

### T-01 Engine: upload, send with photos, attachment URLs
- AC: AC-02, AC-03, AC-04 | Files: [apps/android/sync/src/main/kotlin/com/specwithcode/sync/AppEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSessions.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/Model.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt] | Test: `./gradlew :sync:test --tests '*LiveEngineTest*'`

### T-02 Sample data for photos
- AC: AC-07 | Files: [apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureSample.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/app/PendingLiveEngine.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/FixtureEngineTest.kt] | Test: `./gradlew :sync:test --tests '*FixtureEngineTest*'`

### T-03 Composer photos: encoder, pickers, strip, sent previews
- AC: AC-01, AC-02, AC-04 | Files: [apps/android/app/src/main/kotlin/com/specwithcode/android/app/attachments/PhotoEncoder.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ComposerAttachments.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatViewModel.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/TranscriptRows.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/MessageAttachments.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/app/src/main/AndroidManifest.xml, apps/android/app/src/main/res/xml/attachment_paths.xml, apps/android/app/src/androidTest/kotlin/com/specwithcode/android/PhotoEncoderTest.kt] | Test: `./gradlew :app:testDebugUnitTest`

### T-04 Voice dictation
- AC: AC-05, AC-06 | Files: [apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/Dictation.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/app/AndroidSpeechEngine.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatViewModel.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ComposerAttachments.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/app/src/main/AndroidManifest.xml, apps/android/app/src/test/kotlin/com/specwithcode/android/DictationTest.kt] | Test: `./gradlew :app:testDebugUnitTest --tests '*DictationTest*'`

### T-05 Tests, README and full check
- AC: AC-07 | Files: [apps/android/app/src/test/kotlin/com/specwithcode/android/ComposerInputTest.kt, apps/android/app/src/androidTest/kotlin/com/specwithcode/android/ComposerInputSmokeTest.kt, apps/android/README.md] | Test: `./gradlew test :app:lintDebug :app:assembleDebug :app:bundleRelease` and `:app:connectedDebugAndroidTest` on a headless emulator
