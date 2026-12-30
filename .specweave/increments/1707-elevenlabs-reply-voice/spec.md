# Persi speaks iPhone and Watch replies in the owner's ElevenLabs voice

## Problem

The owner says Persi's voice "is still weird" on the Watch (voice-typed as "WhatsApp"; the app has no WhatsApp integration, checked December 7, 2026 with `git grep -i whatsapp origin/main` outside vendored code). Evidence on `origin/main` (`2a02a3c77`, release 1.1.60):

- Turn-based replies on iPhone and Apple Watch are spoken by Apple's on-device synthesizer: `apps/ios/SWCKit/Sources/SWCVoice/VoiceSpeaker.swift` (`SystemVoiceSpeaker`) and `apps/ios/Watch/Speaker.swift` (`SystemSpeaker`), both `AVSpeechSynthesizer` with the default voice for the detected language. Neither ever calls the computer's ElevenLabs path.
- The computer already speaks with ElevenLabs on the desktop: `voice.synthesize` (`apps/server/src/voice/VoiceSpeech.ts`) uses the key and voice saved in Settings > Voice (`voice.provider = "elevenlabs"`, key in the secret store). No iOS code calls `voice.synthesize`.
- 1705 (`49aded380`, in pre-release 1.1.60) only puts ElevenLabs into **live** GPT-Live sessions, and only when the computer has an ElevenLabs key saved.
- The iPhone has no place to add an ElevenLabs key; only the desktop Settings > Voice dialog does.
- The owner's Persi computer (m1) was on 1.1.53 on December 7, 2026, before the voice bridge, with no ElevenLabs key confirmed.

## Scope

In: iPhone turn-based replies and Watch replies spoken through the computer's ElevenLabs voice when the computer has ElevenLabs selected, with the on-device voice as the fallback; iPhone Settings row to add, replace or remove the computer's ElevenLabs key and pick its voice; the owner's key set on m1 through the supported settings path.

Out: widening the locked voice-only login (`voice:converse`) to `voice.synthesize` (an auth change; while locked, replies keep the on-device voice); any managed or paid ElevenLabs plan; Android; changes to the live GPT-Live path from 1705.

## Acceptance Criteria

- [ ] AC-01: With `voice.provider = "elevenlabs"` and a key saved on the computer, an unlocked iPhone Persi turn-based reply is played from `voice.synthesize` audio; with no key, provider `local`, a `VoiceSpeechError`, or a timeout over 6 s, the same reply is spoken by the on-device voice and no reply is lost or spoken twice.
- [ ] AC-02: A Watch reply to a question asked on the Watch is played in the same ElevenLabs voice (audio fetched by the iPhone and sent to the Watch); when the iPhone is unreachable, locked, or the audio does not arrive within 6 s, the Watch speaks it with its on-device voice. Speed and mute settings on the Watch still apply.
- [ ] AC-03: iPhone Settings > Persi > Voice shows "ElevenLabs voice for replies" for the connected computer: add, replace or remove the key (sent once with `server.updateSettings`, never shown again, shown as "Saved"), choose a voice from the account's list, and switch between ElevenLabs and Built-in. Any signed-in user connects their own key this way; nothing is shared between computers.
- [ ] AC-04: The key is never logged, traced, returned by any RPC or stored on the phone or Watch; reply audio is not written to disk beyond a temporary file deleted after playback.
- [ ] AC-05: On m1, the owner's key from the Obsidian note is saved through the supported settings path, ElevenLabs is selected with a chosen voice, and one short `voice.synthesize` call returns audio (receipt without the key).

## Approach

1. iOS wire: `SWCWire` gets `voiceSynthesize` (`voice.synthesize`, `{text, language?}` → `{audio}` base64 MP3) and the `voice` block of `ServerSettings` (`provider`, `elevenLabsVoiceId`, key presence only).
2. iPhone: `ComputerVoiceSpeaker` (`SWCVoice`) conforms to `VoiceSpeaking`, calls `voice.synthesize`, plays with `AVAudioPlayer`, falls back to `SystemVoiceSpeaker` per reply. `VoiceTalk` picks it when the computer's provider is `elevenlabs` and the session is the full (unlocked) login.
3. Watch: on a Watch question the iPhone fetches the audio as above and sends it with `WCSession.transferFile` (or `sendMessageData` when under the size limit) tagged with the reply id; `WatchStore` plays it with `AVAudioPlayer` and keeps `SystemSpeaker` as the fallback after 6 s or on any error.
4. Settings: `GlobalSettingsSheet` voice section gets the ElevenLabs reply-voice row using the existing `server.updateSettings` call and the 1705 voice list from `voice.status`.
5. Ops: set the owner's key on m1 (T-05), after m1 runs a release with the voice bridge.

Rejected: calling ElevenLabs from the phone (key would leave the computer, contradicts D-04 of the voice design); per-phone key storage.

Risk: WatchConnectivity size and latency; MP3 at `mp3_22050_32` keeps a 20 s answer near 80 KB. Other workers touch `apps/ios/Watch/WatchStore.swift`; rebase before merge.

## Decisions

### Asked
- D-01 Owner's account uses ElevenLabs with the owner's own key; other users connect theirs in voice settings → yes (owner, December 7, 2026).
### Defaulted (change any before sw-do)
- D-02 Default voice on m1 → "Sarah" (premade, American female, already the 1705 fixture voice). The owner can pick "Anton Abyzov best voice" or any other from Settings.
- D-03 Locked phone or Watch with a locked phone → on-device voice (no auth change).
### Open
- none

## Closing notes, December 29, 2026

AC-02's listen was not run and is not verified. It is accepted as not run under Anton's general direction; the agent chose this item. The code and its tests are merged (PR 1402, PR 2221).

- Never run: the Watch app choosing the computer's voice, delivery over WatchConnectivity, the watchOS audio session, an MP3 playing on a Watch, the real reachability and lock signals, and the Watch settings screen feeding speed and mute.
- Step for a person: with the iPhone unlocked, ask Persi a short question on the Watch and check that the answer comes in the ElevenLabs voice.
- T-02 and T-04 are marked skipped because of that listen only. Their code, tests, reviews and iPhone Simulator proof are done.

The closing review found one real defect, fixed in PR 2251 (`8756ff7135`): with Persi linked across several computers, the iPhone's ElevenLabs setting named one computer but could read and save the key and voice on the one picked for live talk. It now always uses the computer it names. The new test fails on the old code. The second review said ship.

Known limits:

- A key saved on the wrong computer before that fix stays there; nothing removes or moves it.
- Two low findings on the Watch tests stay open: one case can pass without testing a break during playback, and two tests would hang instead of failing.
- If the audio breaks partway through, the on-device voice starts the reply again, so the first words can be heard twice.
- "Default" (Talia) on a free ElevenLabs account may still use the on-device voice. No real request with Talia was made.
- ElevenLabs ends its older default voices, Sarah included, on December 31, 2026. m1 was set to Sarah on December 7, 2026; its current setting was not read.
- No test checks that the phone and the Watch store no reply audio or key. That part of AC-04 rests on reading the code and on the server's tests.

## Tasks

### T-01 iPhone replies through the computer's ElevenLabs voice
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Voice.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Rpc.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Settings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/ComputerVoiceSpeaker.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/ComputerVoiceSpeakerTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter ComputerVoiceSpeakerTests

### T-02 Watch replies in the same voice
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchWire.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/Speaker.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter WatchBridgeTests

### T-03 iPhone Settings: connect your ElevenLabs key and voice
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/GlobalSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/VoiceSettings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/VoiceSettingsStoreTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter VoiceSettingsStoreTests

### T-04 Simulator proof, review and merge
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1707-elevenlabs-reply-voice/reports/ | Test: test -s .specweave/increments/1707-elevenlabs-reply-voice/reports/simulator.md

### T-05 Owner's key on m1
- AC: AC-05 | Files: .specweave/increments/1707-elevenlabs-reply-voice/reports/m1-key.md | Test: test -s .specweave/increments/1707-elevenlabs-reply-voice/reports/m1-key.md
