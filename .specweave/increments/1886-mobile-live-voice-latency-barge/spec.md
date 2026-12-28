# Fix mobile and Watch live voice latency and barge-in

## Problem

Anton tapped Talk on his iPhone (AntonDuo), waited 30 to 50 seconds for the first words, could not interrupt the reply, and heard a voice that was not ElevenLabs Sarah.

Evidence, December 15, 2026:

- **AntonDuo runs built-in voice, not GPT-Live.** The installed app `com.specwithcode.ios` 1.0.4 (74) keeps voice settings in the App Group defaults. That file, copied from the phone, is empty (`{}`, written 12:06 local). `VoiceSettings` reads a missing engine as `.builtIn` (`apps/ios/SWCKit/Sources/SWCVoice/VoiceSettings.swift:155`) and a missing voice as the Mac's default. His GPT-Live and Sarah (`elevenlabs:EXAVITQu4vr4xnSDxMaL`) choice exists only in the older `com.specwithcode.ios.dev` app's settings.
- **Built-in voice explains all three symptoms.** It sends the words to Persi's coordinator thread and waits for the whole agent turn (`PercyVoiceController`, 120 s limit), reads the reply in the Mac's reply voice (m4: ElevenLabs `0Ki1af67ybTaTu4TNmO8`, or the system voice after a 6 s timeout), and keeps the microphone closed while it speaks.
- **The phone's voice machine is m4** (`voice.liveMachineId`), and m4 has no live session on record: an empty spend ledger and no transcript folder.
- **The live path has its own defects**, proven in code:
  - A second tap during a live reply hangs up (`VoiceTalk.swift:64`); the Watch has only "End conversation".
  - The Mac never stops the model: an interrupt mutes output for a fixed 1 s (`liveRelay.ts:40`), then plays whatever the model still says.
  - The phone plays audio that was in transit after its own flush (`LiveTurn.swift:137`), and the interrupt waits behind queued audio (`RpcLiveRelayChannel.swift:62,141`).
  - Before `liveStart` the phone waits on `voice.status` with no short limit (10 s socket wait plus 30 s call), and falls back to built-in silently when it gets no answer.
  - A new start waits up to 15 s for the previous session's close (`VoiceBridge.ts:319`).
  - Almost every question is delegated to a full Persi turn (`instructions.ts`), queued behind whatever Persi is doing.

## Scope

In: the iPhone and Watch live voice start path, engine and voice defaults, interruption by voice and by tap, the Mac bridge's interrupt and start handling, tests, and installing the merged build on AntonDuo, iPhoneA and the paired Watch.

Out: WebRTC from the phone direct to OpenAI (Skydive's shape). It needs a third-party WebRTC framework, which 1690 D-08 left to the owner. No paid probe, no new key, no change to spend limits, no change on other people's devices.

## Acceptance Criteria

Each outcome includes every check listed beneath it. Original IDs identify checks cited in the implementation and review.

- [ ] AC-01: Talk captures speech from the tap, respects the selected engine and starts promptly even if the computer is slow to report readiness.
  - `AC-01` With no engine ever chosen, a turn runs on GPT-Live when the voice machine reports it ready, and on built-in silently otherwise. An explicit Built-in choice stays built-in.
  - `AC-02` With GPT-Live wanted and the status read unanswered within 2.5 s, the phone sends `liveStart` anyway instead of falling back; a machine that answers "not ready" still falls back with its notice.
  - `AC-11` On the phone the microphone opens at the tap. Words said while the session opens are sent, in order, once it is open; a session that fails to open closes the microphone.

- [ ] AC-03: On the phone and Watch, users can stop a reply without hearing stale audio. Voice interruption works again during the same reply.
  - `AC-03` A tap on Talk while a live reply plays stops the reply and keeps the session listening; a tap while nothing plays ends it. The Watch live screen has an Interrupt button that does the same while Persi speaks. A tap during a built-in reply stops the speaker before any wait.
  - `AC-04` After a local or service flush the phone plays no answer audio until the Mac confirms the interrupt (`interrupted`) or 1.2 s pass; the interrupt leaves ahead of queued audio and does not wait for a send in flight.
  - `AC-05` Speaking over a reply triggers with 120 ms of speech inside a 200 ms window, and the detector fires again for a second interruption in the same reply.

- [ ] AC-06: The Mac discards interrupted speech, accepts the next answer and starts a new session without waiting for the previous one to close.
  - `AC-06` On an interrupt (from the phone, or speech the service heard while answer audio was still playing) the Mac drops queued audio and keeps dropping the model's output until it has been quiet for 400 ms or the person's new words were heard and a new answer starts, at most 8 s, and tells the phone `interrupted`. An older phone ignores the new message.
  - `AC-07` A new live start does not wait for the previous session's close; the old session is dropped at once.

- [ ] AC-08: The live model answers greetings, small talk and general questions itself and delegates only what needs the person's projects, mail, calendar or work. When Persi is busy and the request is queued, the model is told to say so.

- [ ] AC-09: Users can select a voice from Talk and tell which voice answered. Private diagnostics identify the route and timings without storing speech.
  - `AC-09` The phone logs each turn's path (live or built-in and why), the voice id sent, tap to listening, tap to first audio and interrupt to silence, in milliseconds, with no speech content.
  - `AC-13` The chosen voice is one tap from Talk. With an ElevenLabs voice chosen, the phone prefers a ready computer that offers it. When a session spoke in another voice, the phone shows which, logs it and records it in the turn trace.

- [ ] AC-10: AntonDuo runs the merged build with GPT-Live and Sarah selected; iPhoneA and the Watch run the same build. The report names version, build and commit, and what was not measured on a device.

- [ ] AC-12: Speech starts without waiting for the voice list and reads the answer naturally, without formatting or internal instructions.
  - `AC-12` A session start never waits on ElevenLabs for the voice list: an old list answers at once and is refreshed beside the call. The first clause of an answer is sent to ElevenLabs after 45 characters, not 90.
  - `AC-14` Text read aloud carries no markdown marks, and a voice message is shown as the words that were said, without the note for the agent.

- [ ] AC-15: On the Watch a dimmed screen does not pause the live link, and the reply is not cut by the Watch's own speaker: level interrupts need headphones; the Interrupt button and the computer hearing speech remain.

## Approach

Phone and Watch (`apps/ios`), which reach the devices on install:

- `SWCVoice/VoiceSettings.swift`: `engineChosen` and `wantsLive`.
- `SWCFeatures/Support/VoiceTalk.swift`: auto engine, bounded status read, tap to interrupt, built-in tap stops the speaker, turn log.
- `SWCLiveAudio/LiveTurn.swift`, `BargeIn.swift`, `RelayLiveTransport.swift`, `LiveVoiceTransport.swift`: `interrupt()`, the hold after a flush, the windowed detector.
- `SWCVoice/LiveEngine/RpcLiveRelayChannel.swift`: urgent interrupt.
- `SWCWire/Voice.swift`: `LiveDownlink.interrupted`.
- `Watch/WatchLiveView.swift`: the Interrupt button.

Mac (`apps/server/src/voice/live`, `packages/contracts/src/voice.ts`), which reaches machines with the scheduled release:

- `liveRelay.ts`: squelch until quiet.
- `liveSession.ts`: interrupt on service-heard speech, the `interrupted` message.
- `VoiceBridge.ts`: previous session dropped without waiting.
- `instructions.ts`, `liveConversation.ts`: delegation policy, queued notice.

Rejected: sending `session.instructions.append` or a silent audio fixture to stop the model. The first is documented only loosely and the second drops the person's audio while it plays; neither was tested on a paid session. Rejected: hard-coding Sarah as everyone's default voice.

Risks: device behaviour of echo cancellation and the detector is not measured here; the Mac side arrives with the next scheduled release, so until then the phone's own hold after a flush carries the interruption.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: An unset engine means "GPT-Live when ready". Reversible in Settings.
- D-02: AntonDuo's own settings are set to GPT-Live and Sarah on the device; no default changes for anyone else.
- D-03: WebRTC on the phone stays out, per 1690 D-08.

### Open
- none

## Tasks

### T-01 Phone: engine default, start path and turn log
- AC: AC-01, AC-09 | Files: apps/ios/SWCKit/Sources/SWCVoice/VoiceSettings.swift, apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, apps/ios/SWCKit/Tests/SWCFeaturesTests/VoiceTalkTests.swift, apps/ios/SWCKit/Tests/SWCVoiceTests/VoiceSettingsStoreTests.swift | Test: swift test --package-path apps/ios/SWCKit --filter VoiceTalk

### T-02 Phone and Watch: interruption
- AC: AC-03 | Files: apps/ios/SWCKit/Sources/SWCLiveAudio, apps/ios/SWCKit/Sources/SWCVoice/LiveEngine/RpcLiveRelayChannel.swift, apps/ios/SWCKit/Sources/SWCWire/Voice.swift, apps/ios/Watch/WatchLiveView.swift, apps/ios/SWCKit/Tests | Test: swift test --package-path apps/ios/SWCKit --filter Live

### T-03 Mac bridge: interrupt, start and delegation
- AC: AC-06, AC-08 | Files: apps/server/src/voice/live, packages/contracts/src/voice.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/voice/live

### T-05 Speed, voice choice and spoken text
- AC: AC-01, AC-12, AC-09, AC-15 | Files: apps/ios/SWCKit/Sources/SWCLiveAudio/LiveTurn.swift, apps/ios/SWCKit/Sources/SWCLiveAudio/RelayLiveTransport.swift, apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerView.swift, apps/ios/SWCKit/Sources/SWCWatchCore/VoiceText.swift, apps/ios/SWCKit/Sources/SWCSync/RoutedMessageDisplay.swift, apps/ios/Watch/WatchLiveView.swift, apps/server/src/voice/live/liveVoices.ts, apps/server/src/voice/live/elevenLabsSpeaker.ts | Test: swift test --package-path apps/ios/SWCKit --filter "LiveInterruptTests|VoiceTalk|VoiceTextTests"

### T-04 Review, merge and install on the owner's devices
- AC: AC-10 | Files: .specweave/increments/1886-mobile-live-voice-latency-barge/reports | Test: xcrun devicectl device info apps --device 00008160-00166C840A80000A
