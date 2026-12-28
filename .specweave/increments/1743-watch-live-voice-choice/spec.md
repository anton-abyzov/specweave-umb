# Apple Watch live voice with a choice of natural voices, ElevenLabs included

## Problem

Anton (December 7, 2026): "Deploy latest to test apple watch and real speech live and change voice. Make sure we could connect 11 labs voice sounding professional, natural. First class experience."

Live voice with Persi (1690) runs GPT-Live on the Mac and relays audio to the iPhone and the Watch. The voice is fixed: `GPT_LIVE_VOICE = "marin"` in `apps/server/src/voice/live/gptLivePort.ts`. Nobody can pick another voice, and the ElevenLabs voices the desktop already uses for spoken replies (`apps/server/src/voice/elevenLabsVoice.ts`, key in the Mac's secret store) never reach a live conversation. The watch app is not in the default build (1630 D-02), so Anton's watch has no current build to test.

## Scope

In: a voice list on the Mac (GPT-Live voices, plus the account's ElevenLabs voices when a key is saved), a voice in `voice.liveStart`, ElevenLabs speaking GPT-Live's answers on the Mac, a voice picker on the iPhone and on the Watch, and an install of the iPhone app with the Watch app on Anton's iPhone and Apple Watch.

Out: ElevenLabs on the phone or watch (no key leaves the Mac), voice cloning, ElevenLabs as the listening or thinking engine (GPT-Live still hears and answers), the built-in (Apple speech) voice list, a TestFlight or App Store release of the watch app.

## Acceptance Criteria

- [x] AC-01: `voice.status` lists the voices a live session can use: GPT-Live's built-in voices, and the ElevenLabs voices in the owner's account when an ElevenLabs key is saved on the Mac and team rules allow ElevenLabs. Each has an id, a name, a provider and a short description; the ElevenLabs list is cached for 10 minutes and a failed fetch lists GPT-Live voices only. No call returns the key.
- [x] AC-02: `voice.liveStart` takes an optional `voice`. A GPT-Live voice starts the session with that voice; an unknown voice, or an ElevenLabs voice without a usable key, starts with the default (`marin`). The result names the voice in use. Older phones that send no voice get the default.
- [x] AC-03: With an ElevenLabs voice, the Mac sends GPT-Live's answer text to ElevenLabs (streaming, `eleven_flash_v2_5`, 24 kHz PCM) sentence by sentence, in order, and relays that audio instead of GPT-Live's. When the person speaks or interrupts, the ElevenLabs requests in flight stop and their audio is dropped. If ElevenLabs fails before it has spoken an answer, GPT-Live's own audio for that answer plays instead, and the rest of the session uses GPT-Live's voice. The key, the text and provider errors are never logged.
- [x] AC-04: iPhone Settings > Voice shows "Persi's voice" with the Mac's voices grouped by provider and the current choice checked. The choice is saved on the iPhone and used by live sessions from the iPhone and the Watch.
- [x] AC-05: Watch Settings shows the same voices (from the iPhone) and changes the choice; "Live with Persi" uses it. An older iPhone or a Mac without the list shows "Default voice" and nothing breaks.
- [x] AC-06: Tests: server unit tests for the voice list, start voice resolution and the ElevenLabs speaker (order, interrupt, failure fallback) with a fake fetch; Swift tests for the wire coding and the watch bridge's voice command; a watchOS simulator capture of the voice picker.
- [x] AC-07: The iPhone app with the Watch app is installed from the merged change on Anton's iPhone (AntonDuo) and Apple Watch, and the report says what can be tested and on which device.

## Approach

Server (`apps/server/src/voice/`):
- `live/liveVoices.ts` (new): the GPT-Live voice catalogue, the ElevenLabs voice fetch (`GET /v1/voices`, cached), and `resolveLiveVoice(requested, elevenLabsReady)`.
- `live/elevenLabsSpeaker.ts` (new): takes GPT-Live `session.output_transcript.delta` text, cuts sentences, streams each through `POST /v1/text-to-speech/{id}/stream?output_format=pcm_24000` with `previous_text` for prosody, emits PCM in order; `cancel()` aborts everything in flight. Pure sentence splitting is unit-tested apart from I/O.
- `live/gptLivePort.ts`: the voice becomes part of `GptLiveSessionConfig`.
- `live/liveSession.ts`: in ElevenLabs mode, GPT-Live audio is held per answer (bounded) and dropped once ElevenLabs speaks; transcript deltas feed the speaker; heard speech and the phone's interrupt cancel it.
- `packages/contracts/src/voice.ts`: `voice` on `VoiceLiveStartInput` and `VoiceLiveStartResult`, `voices` on `VoiceStatus`, all optional.

iPhone and Watch (`apps/ios`):
- `SWCWire/Voice.swift`: `LiveVoice`, `voices` on `VoiceStatus`, `voice` on `LiveSessionRequest`.
- `SWCVoice/VoiceSettings.swift`: `liveVoiceId`, saved in the shared defaults; `VoiceTalk` and `WatchLiveBridge` send it.
- `SWCFeatures/Settings/GlobalSettingsSheet.swift`: the picker.
- `SWCWatchCore/WatchWire.swift`: `voices` and `voiceId` on `WatchSnapshot`, `chooseVoice` command; `SWCSync/WatchBridge.swift` handles it through closures the app sets (`App/WatchLink.swift`).
- `Watch/SettingsView.swift`: the picker.

Rejected: ElevenLabs Agents as the whole live engine (replaces GPT-Live's listening and delegation to Persi, larger change); the ElevenLabs WebSocket stream-input API (a per-sentence HTTP stream is simpler to test and cancel, at a small latency cost per sentence); a key on the phone (D-08 keeps keys on the Mac).

Risks: one extra hop of latency (ElevenLabs first byte is about 100 to 300 ms per sentence); GPT-Live still bills its own audio, ElevenLabs bills characters on the owner's account.

## Decisions

### Asked
- none (the owner asked for ElevenLabs voices and a voice change; the task brief fixes the rest)
### Defaulted (change any before sw-do)
- D-01: GPT-Live stays the ears and the brain; ElevenLabs only re-voices its answers. Reversible.
- D-02: Model `eleven_flash_v2_5` for live answers (lowest latency). Reversible: one constant.
- D-03: The choice lives on the iPhone and is sent with each live start; the Mac keeps no per-device voice. Reversible.
- D-04: The ElevenLabs key is the one already saved for spoken replies (Settings > Voice on the Mac); no second key. Reversible.
### Open
- none

## Tasks

### T-01 Voice list and start voice on the Mac
- AC: AC-01, AC-02 | Files: packages/contracts/src/voice.ts, apps/server/src/voice/live/liveVoices.ts, apps/server/src/voice/live/liveVoices.test.ts, apps/server/src/voice/live/gptLivePort.ts, apps/server/src/voice/live/VoiceBridge.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/voice/live/liveVoices.test.ts apps/server/src/voice/live/gptLivePort.test.ts

### T-02 ElevenLabs speaks live answers
- AC: AC-03 | Files: apps/server/src/voice/live/elevenLabsSpeaker.ts, apps/server/src/voice/live/elevenLabsSpeaker.test.ts, apps/server/src/voice/live/liveSession.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/voice/live/elevenLabsSpeaker.test.ts apps/server/src/voice/live/VoiceBridge.test.ts

### T-03 Voice picker on the iPhone
- AC: AC-04 | Files: apps/ios/SWCKit/Sources/SWCWire/Voice.swift, apps/ios/SWCKit/Sources/SWCVoice/VoiceSettings.swift, apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, apps/ios/SWCKit/Sources/SWCFeatures/Settings/GlobalSettingsSheet.swift | Test: cd apps/ios/SWCKit && swift test --filter 'SWCWireTests|SWCVoiceTests'

### T-04 Voice picker on the Watch
- AC: AC-05 | Files: apps/ios/SWCKit/Sources/SWCWatchCore/WatchWire.swift, apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, apps/ios/App/WatchLink.swift, apps/ios/App/WatchLiveBridge.swift, apps/ios/Watch/SettingsView.swift | Test: cd apps/ios/SWCKit && swift test --filter 'WatchBridgeTests|SWCWatchCoreTests'

### T-05 Simulator capture, review, merge
- AC: AC-06 | Files: apps/ios/Watch/FixtureLink.swift | Test: watchOS simulator screenshot of Settings > Persi's voice

### T-06 Install on Anton's iPhone and Apple Watch
- AC: AC-07 | Files: none | Test: xcrun devicectl device info apps --device AntonDuo --bundle-id com.specwithcode.ios.dev
