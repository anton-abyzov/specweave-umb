# Voice for Percy on iPhone and CarPlay

## Problem

The owner wants to talk to Percy hands-free while driving: ask what needs him, hear answers, and send work to threads, without looking at the phone. Today the iPhone app is foreground-only. It has composer dictation and a Watch voice path, but no Siri or App Shortcuts, no Talk button, no Live Activity, no background audio and no CarPlay scene. The engine closes every machine socket when the app goes to the background (`apps/ios/App/SpecWithCodeApp.swift:33`). The machine tokens are readable only while the phone is unlocked (`apps/ios/SWCKit/Sources/SWCTransport/CredentialStore.swift:153`).

Evidence:

- Research report: `.specweave/reports/threads/2026-12-06-voice-percy-live-conversation-car-634107-48fb9a.md`.
- Mac engine test of December 6, 2026: `reports/mac-engine-test-summary.json` and `reports/mac-webrtc-sideband-result.json`.
- Map of 292 code places on app `main` `c57c23d49`: `reports/code-map.md`.

The owner's car has no CarPlay. No real-car CarPlay test can be counted on, so every CarPlay code path must be proven by agents.

## Scope

**In:**

- The iPhone Talk button and Siri App Shortcuts ("Ask SpecWithCode ...").
- An `AudioRecordingIntent` with a Live Activity.
- A narrow voice credential that works on a locked phone.
- The free built-in engine (Apple speech on the phone).
- GPT-Live as the first live engine, on the owner's own OpenAI key: the Mac holds the GPT-Live connection and relays audio to the phone over its machine connection (D-08).
- A spend limit.
- The CarPlay voice-based conversation scene, behind the entitlement.
- Phone-side voice settings.
- Tests that prove CarPlay without a car.

**Out:**

- Gemini Live (kept as a second engine for later).
- A phone call to Percy (Twilio SIP).
- Android Auto.
- Watch changes beyond sharing the voice core.
- A Settings page layout on desktop and web: the Settings regroup thread owns the Percy page and has the settings list.
- Voice approvals.

## Acceptance Criteria

- [ ] AC-01: On an unlocked iPhone, the Talk button on Percy's drawer row and the App Shortcut "Ask SpecWithCode" both start a voice turn on the built-in engine. Percy's answer is spoken through `speakableText` rules, and a Live Activity shows while the microphone is open.
- [ ] AC-02: On a locked iPhone, "Ask SpecWithCode" runs a voice turn with a narrow voice credential. The credential uses AfterFirstUnlock storage and its own `voice:converse` scope. It can send utterances to Percy and receive spoken replies. It cannot answer cards, read threads or change settings: the server and relay refuse those calls, and tests show each refusal.
- [ ] AC-03: With GPT-Live chosen and an OpenAI key saved on the Mac, a voice turn runs live. The phone holds no key: the Mac owns the GPT-Live WebSocket and relays 24 kHz PCM16 audio to and from the phone over the paired machine connection. The Mac bridge sends requests to Percy and speaks results. Results for a request the driver corrected are dropped. Playback stops within 300 ms of the driver speaking over it.
- [ ] AC-04: The Mac enforces a monthly spend limit (default $10) and a per-session time limit. When either is reached, the turn ends with a spoken notice, voice falls back to the built-in engine, and nothing more is billed.
- [ ] AC-05: The CarPlay scene uses the voice-based conversation entitlement and is gated by `if #available(iOS 26.4, *)`. Its main template is a Talk action. While listening it shows `CPVoiceControlTemplate`. Templates are at most 3 deep. Answers are spoken, never shown as text. The audio session is active only during a voice turn, and the scene has no Approve action.
- [ ] AC-06: The CarPlay scene works on a cold launch with no phone window. With the phone window in the background, a voice hold keeps the machine connection up, and voice setup no longer runs from the WindowGroup `.task`.
- [ ] AC-07: Every CarPlay code place has a named test:
  - Swift unit tests cover each template builder, each state transition and the audio-session policy.
  - A fixture route renders the CarPlay template tree as JSON.
  - A CarPlay Simulator run on a connected iPhone saves screenshots to `reports/carplay/`.
  - `reports/carplay-checklist.md` lists each code place with its test.
- [ ] AC-08: The phone's voice settings show the engine (Built-in or GPT-Live), the consent line saying GPT-Live audio goes to OpenAI on the owner's key, spend so far this month, and the locked-phone switch (off by default). Microphone and speech usage strings cover live voice.

## Approach

### Shared voice core

Extract the shared voice core from the Watch path into a new SWCKit module, `SWCVoice`. It holds:

- the session state machine from `SessionPhase`/`SessionState`;
- `SpokenText` and `HeardText`;
- the speaker, with `.playAndRecord`/`.voiceChat` in place of the dictation `.record`/`.measurement` session;
- a phone-side `PercyVoiceController` built from `WatchBridge`: open, say with an idempotent utterance id, receive the reply.

`SpeechDictation`'s `AppleSpeechEngine` becomes public or moves into the module. The Watch, the Talk button, the intents and CarPlay all use this one controller.

### iPhone entry points

- A Talk button goes on `DrawerView.aideRow`.
- `AppShortcutsProvider` covers "Ask SpecWithCode", "What needs me in SpecWithCode" and "Talk to SpecWithCode".
- An `AudioRecordingIntent` starts the Live Activity in a new widget extension.
- A `specwithcode://talk` route is added in `AppBootstrap.handle` and `LaunchRoute`.

### App lifetime

Voice, push and WatchLink setup move out of the WindowGroup `.task`, into the AppDelegate or AppModel. A voice hold in `EngineActivity` keeps `setActive(true)` while a turn or the CarPlay scene is live.

### Locked phone

The narrow voice credential is a separate DPoP key and token, stored AfterFirstUnlock under an App Group keychain access group. The new `voice:converse` scope is added in these places:

- `packages/contracts/src/relay.ts` (`RelayDpopAccessTokenScope`);
- `infra/relay/src/http/Api.ts`;
- `apps/ios/SWCKit/Sources/SWCTransport/RelayClient.swift`;
- `apps/server/src/auth/RpcAuthorization.ts`;
- `packages/contracts/src/clientRpcPermissions.ts`.

The server allows that scope only the voice RPCs: send an utterance to Percy, receive the spoken reply, and get a GPT-Live session.

### GPT-Live

The Mac opens the GPT-Live WebSocket itself (D-08) and relays audio frames to and from the phone through a new voice RPC stream over the paired connection; the phone sends mic frames, receives answer frames, and drops queued playback on local voice activity. The bridge on the server owns the primary connection, so it sees every event without a sideband, rebuilds requests from transcript deltas, sends them to Percy and speaks results with `session.commentary.append`.

The bridge tracks which request is the active one and drops results for superseded requests. The Mac test showed both engines speaking a stale result. Barge-in flush runs on the phone: when local voice activity detection fires during playback, the phone drops its queued audio. The Mac test measured about 1 s of overhang without this.

Sessions use `wake_policy` speech with a 6 s idle timeout, and close on idle and reopen with text history (the test showed recall works). The key lives in the Mac's Keychain, next to the server's existing provider credential store. The bridge never reuses the Codex or ChatGPT credential.

### CarPlay

- A `CPTemplateApplicationSceneDelegate` with its scene manifest entry, routed from `AppDelegate` in `apps/ios/App/PushRegistration.swift:30`.
- A pure `CarPlayTemplatePlanner` turns voice state into a template description (testable on macOS with `swift test`). A thin adapter builds the `CPTemplate` objects from it.
- No `CPAlertTemplate` or `CPActionSheetTemplate` answers cards. A card that needs the driver is spoken as "needs you on the phone".

### Settings

The phone settings go next to the dictation language in `GlobalSettingsSheet`. The values move into App Group defaults so the extension can read them.

### Risks

- **CarPlay entitlement.** Apple shows an app in CarPlay, including CarPlay Simulator, only after it grants the entitlement and the App ID and profile carry it. The CarPlay Simulator run (T-10) waits on that grant. Everything else is built and unit-tested before it.
- **CI cannot cover the CarPlay screen.** CI builds unsigned, so it never carries the entitlement. The CarPlay screen check runs on m4 with a connected iPhone and manual signing.
- **Simulator gaps.** The Simulator does not enforce Keychain protection classes or the Secure Enclave. The locked-phone credential is therefore proven on a device: the T-12 drive on the owner's iPhone, with the phone locked.

**Rejected:**

- Gemini as the first engine: it kept 8 of 15 facts against 14 of 15 for GPT-Live, and gave no "checking" line.
- Keeping the OpenAI key on the phone.
- Voice approvals.
- A CarPlay Approve button.

## Decisions

### Asked

- D-01: Which live engine first → test both, then pick. The Mac test picked GPT-Live, provisional until the iPhone trial and the drive (owner, December 6, 2026).
- D-02: A voice credential that works on a locked phone → approved, narrow scope (owner, December 6, 2026).
- D-03: CarPlay testing → the owner's car has no CarPlay. Agents test every CarPlay code path themselves. A friend's CarPlay car is an optional extra, never a gate (owner, December 6, 2026).

- D-10: T-01 adds the shared `SWCVoice` module beside the Watch path and `SpeechDictation`; moving those two onto it is later work, not part of 1690 (December 6, 2026).
- D-09: The locked-phone voice login (scope `voice:converse` only) lasts 7 days before the phone must be unlocked to renew it; removing the phone ends it at once; normal phone sessions stay at 1 hour (owner, December 6, 2026).

### Defaulted (change any before sw-do)

- D-04: CarPlay has no Approve action. Cards are spoken as "needs you on the phone" and approved by a tap on the phone. CarPlay taps would count as a person's answer (`apps/server/src/auth/personDevice.ts:2`), so allowing them is a separate owner decision.
- D-05: The deployment target stays iOS 26.0. CarPlay code is gated by `#available(iOS 26.4, *)`.
- D-06: The voice bridge never reuses the Codex/ChatGPT OpenAI credential. It uses a separate voice key with its own spend limit.
- D-07: Spend limit defaults: $10 a month and 20 minutes a session.
- D-08: Phone transport for GPT-Live is a relay through the Mac (option C in `reports/device-spike.md`): no key and no third-party package on the phone. GPT-Live documents no short-lived client secret, and WebRTC on the phone needs Google's framework. If the drive shows the extra hop is too slow, WebRTC with that framework is the fallback and needs the owner's approval of the dependency (December 6, 2026).

### Open

- none

## Tasks

### T-01 Shared voice core module
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Package.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/SpeechDictation.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/ | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-core

### T-02 App lifetime and voice hold
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/SpecWithCodeApp.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/EngineActivity.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/PushRegistration.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests/ | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-app SIM_UDID=booted

### T-03 Talk button, App Shortcuts, AudioRecordingIntent and Live Activity
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/project.yml, repositories/anton-abyzov/specwithcode/apps/ios/App/Intents/, repositories/anton-abyzov/specwithcode/apps/ios/VoiceActivity/, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/AppBootstrap.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/Logic.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/ | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make sim-test ONLY=TalkFlowTests

### T-04 Narrow voice credential and scope
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/relay.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RelayClient.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/CredentialStore.swift, repositories/anton-abyzov/specwithcode/apps/server/src/auth/voiceScope.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vitest run apps/server/src/auth/voiceScope.test.ts infra/relay && cd apps/ios && make test-core

### T-05 GPT-Live session and Mac voice bridge
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/, repositories/anton-abyzov/specwithcode/packages/contracts/src/voice.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceBridge.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vitest run apps/server/src/voice/live

### T-06 Spend limit and fallback
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceSpend.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceSpend.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vitest run apps/server/src/voice/live/VoiceSpend.test.ts

### T-07 Phone live-audio client over the machine connection, barge-in flush and engine switch
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/LiveEngine/, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/ | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-core

### T-08 CarPlay scene and template planner
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/CarPlay/, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/CarPlayTemplatePlanner.swift, repositories/anton-abyzov/specwithcode/apps/ios/project.yml, repositories/anton-abyzov/specwithcode/apps/ios/Config/Connect.entitlements | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-core && make sim-build

### T-09 CarPlay tests without a car
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/CarPlayTemplatePlannerTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests/CarPlaySceneTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/Tools/carplay-tree.sh, .specweave/increments/1690-voice-percy-iphone-carplay/reports/carplay-checklist.md | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-core && bash Tools/carplay-tree.sh

### T-10 CarPlay Simulator run on m4 with a connected iPhone (after Apple grants the entitlement)
- AC: AC-07 | Files: .specweave/increments/1690-voice-percy-iphone-carplay/reports/carplay/ | Test: manual on m4: CarPlay Simulator from Xcode Device Hub, signed build with the CarPlay profile; screenshots of the main template, the voice control template while listening, a spoken answer, and a cold launch with the phone app killed

### T-11 Phone voice settings and usage strings
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/GlobalSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/project.yml | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make sim-test ONLY=VoiceSettingsTests

### T-12 iPhone trial and one drive on plain Bluetooth
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1690-voice-percy-iphone-carplay/reports/drive/ | Test: manual: a TestFlight build on the owner's iPhone, one 20-minute drive with the phone locked; record turns, latency, spend and failures
