# Apple Watch app for SpecWithCode: talk to your coordinator and answer approvals from the wrist

## Problem

Anton (December 3, 2026): "build it like the Apple Watch application ... Claude Code released the application ... do similar stuff with a similar design and concept."

What exists: Anthropic released Claude for Apple Watch on December 1, 2026. It is the consumer Claude app, not Claude Code. Sources, real screenshots and a clean-room behaviour spec are in `reports/claude-for-apple-watch-research.md`. Its binary was not inspected (App Store only, FairPlay-encrypted).

SpecWithCode has an iPhone app (`apps/ios`) and nothing on the watch. A thread that waits for an approval, or a quick instruction for Percy or a project coordinator, needs the phone out of the pocket.

## Scope

In:

- A watchOS app embedded in the iPhone app, in SpecWithCode's brand: Home, Session, Approval card, Thread, Settings.
- A watch-face complication that opens a new session.
- A bridge in the iPhone app that serves the watch over WatchConnectivity from the model the phone already keeps.
- Fixture mode on the watch so every screen can be captured in a simulator.

Out:

- A credential on the watch and standalone use without the iPhone (needs a sign-in decision; see D-03).
- Live audio streaming. watchOS has no Speech framework; input is system dictation, output is the reply spoken by the system voice.
- Answering access requests and typed questions on the watch (the card says to open the iPhone).
- Model switching, attachments, handoff, machine pairing on the watch.
- Shipping: the default iPhone build and release stay without the watch app until the owner says yes (D-02).

## Acceptance Criteria

Grouped on December 21, 2026 from 16 criteria into 8 outcomes (the closure cap); the wording of each original criterion is kept, with its old number in brackets.

- [ ] AC-01: Home and offline. [AC-01] Home shows the product name, a settings button and one primary button "Talk to {coordinator}". Under it "Needs you" lists threads that wait on the person, then "Recent" lists recent threads with title and relative time. With no machine online or no data the screen says why in one line. [AC-02] While the iPhone app cannot be reached, the watch shows "Looking for iPhone…" and keeps the last lists; commands are refused with a plain message, never dropped silently.
- [ ] AC-02: Session and follow-up. [AC-03] Session: the person dictates a message; it is sent to the chosen coordinator through the iPhone; the screen shows "Thinking" while the run works, then the reply text, spoken aloud as "Talking" when spoken replies are on, then returns to ready. End leaves the session and stops speech; it never stops the run on the machine. [AC-05] Opening a recent thread shows its latest reply and lets the person dictate a follow-up into that thread.
- [ ] AC-03: Approvals. [AC-04] A thread that waits on a command or file approval shows a card with the request in one line, "Show details" for the full request, and the choices the machine offers (default Approve and Deny). The answer reaches the machine through the phone's `respond`, and the card shows it as answered. An access request or a question shows "Answer on iPhone".
- [ ] AC-04: Settings and routing. [AC-06] Settings: who "Talk to" reaches (Percy or a pinned project), spoken replies on or off, speaking speed, and a connection row (iPhone reachable, machines online). [AC-11] "Talk to" reaches Percy first when the iPhone shows Percy; Percy routes work to the owning project with its existing routing. The watch adds no permission: it can only reach chats the iPhone app already lists, and person-only cards (access requests, questions) are answered on the iPhone.
- [ ] AC-05: Safety and build. [AC-08] The watch stores no token or key. Every command runs in the iPhone app with the phone's own session; texts sent to the watch are capped so a message never exceeds WatchConnectivity limits. [AC-09] `make project` and `make testflight` build the iPhone app exactly as before; the watch app and complication are added only with `WATCH=1`. The complication target builds with `WATCH=1`.
- [ ] AC-06: Heard, voice and motion. [AC-12] What dictation returns is shown as "Heard" before it is sent, with the product's words and the person's project names spelled as the app spells them (same terms as the desktop vocabulary). The person can send now, say it again, or leave. It waits for a tap on Send; "Send after 3 seconds" is a setting, off by default. [AC-13] A spoken reply is the opening sentences up to 320 characters, without code blocks and link addresses, ending "The rest is on your iPhone." when cut; the voice follows the reply's language (Russian reply, Russian voice). With "Short answers" on, a voice message carries a note asking the assistant for two or three short sentences. [AC-14] Motion: the state mark has a halo that breathes by state, phases change with a spring, the Heard and approval cards slide in. With Reduce Motion on nothing animates. Each event (heard, sent, replied, needs you, failed) has one haptic.
- [ ] AC-07: Tests. [AC-10] Tests: `swift test` covers wire coding, the session phase rules and the phone bridge on `FixtureEngine`; the watch app builds for the simulator; each screen is captured in a watchOS simulator; one round trip (watch command to phone and back) runs in a paired iPhone and Watch simulator.
- [ ] AC-08: Real watch. [AC-07] A complication (circular, corner, inline, rectangular) opens the app in a new session, seen on a watch face. [AC-16] Real watch: microphone and dictation in English and Russian with product words, spoken reply, haptics, the complication on a face, a locked watch, the iPhone app in the background. Needs the owner's yes to install.

Moved out of the criteria (a process requirement, not a product outcome), former AC-15: tests designed and reviewed by Gemini 4 Neon. See Review: the M5 Neon tester ran 62 cases at `213aa96ae`; its own test design was not added to the repository.

## Approach

Layout, all under `repositories/anton-abyzov/specwithcode/apps/ios`:

- `SWCKit/Sources/SWCWatchCore` (new target, iOS, watchOS, macOS, no dependencies): `WatchSnapshot`, `WatchThread`, `WatchConversation`, `WatchApproval`, `WatchCommand`, `WatchReply`, JSON coding with text caps, and `SessionPhase`, the pure rules for the session screen. `Package.swift` gains `.watchOS(.v26)`.
- `SWCKit/Sources/SWCSync/WatchBridge.swift`: builds snapshots and conversations from `AppModel`, runs commands through `AppEngine` (`send`, `respond`), follows one open `ChatSession` at a time.
- `App/WatchLink.swift`: the `WCSession` delegate. Replies to watch messages, publishes snapshots as application context and conversation updates as messages.
- `Watch/` (new target `SpecWithCodeWatch`): SwiftUI app, `WatchStore`, `PhoneLink` (live and fixture), views, own small palette taken from the Weave tokens.
- `WatchWidgets/` (new target `SpecWithCodeWatchWidgets`): the complication.
- `project-watch.yml`: includes `project.yml` and adds both targets and the embed. `make project WATCH=1` uses it.

Key decisions:

- Phone as proxy. The phone already holds sessions to every machine; the watch needs no key, so there is no auth change. Cost: the iPhone must be reachable, and a backgrounded iPhone app gets only the short runtime iOS grants per watch message. The bridge turns the engine active for that window.
- Our own state mark (the SpecWithCode chevron tile with animated lines), not their blob and line.
- Words come from the iPhone app where it already has them (Approve, Deny, Needs you).

Rejected: a standalone watch client on `SWCTransport`. It needs a DPoP key and a Connect token on the watch (a new device in sign-in), and watchOS restricts WebSockets outside audio sessions.

Risks: WatchConnectivity background delivery, dictation and spoken audio cannot be proven in a simulator; they need a real watch, which needs the owner's yes.

## Decisions

### Asked
- Send (owner, December 3, 2026): "Wait for a tap". D-06 stands.
- Designer (owner, December 3, 2026): "Yes, Claude Fable 5.2". D-08 is confirmed.
- Voice (owner, December 3, 2026): "Watch records, iPhone recognizes". Replaces D-07 for voice in; built in `7be46f9eb`.
- Install on the owner's Apple Watch and connect it to m1 (owner, December 3, 2026): yes, after the review findings are fixed and the checks pass.
### Defaulted (change any before sw-do)
- D-01: The reference is Claude for Apple Watch (consumer app, December 1, 2026), since no Claude Code watch app exists. Reversible.
- D-02: The watch app is not in the default build or release. Shipping it (TestFlight, App Store, a physical watch) waits for the owner's yes. Reversible: one flag.
- D-03: No credential on the watch in this increment; standalone use is a separate proposal. Reversible.
- D-04: End on the watch never stops the machine's run. Reversible.
- D-05: Debug bundle ids `com.specwithcode.ios.dev.watchkitapp` and `.watchkitapp.widgets`; release `com.specwithcode.ios.watchkitapp` and `.watchkitapp.widgets`. Reversible until first upload.
- D-06: Heard words wait for a tap on Send. "Send after 3 seconds" is a setting, off by default: the December 3 measurement on m1 got only 4 of 12 clean English and 3 of 12 clean Russian commands word-perfect from Apple's dictation engine (synthetic speech, see `reports/voice-options.md`). Reversible; the owner may turn the default on.
- D-09: The watch records one phrase (AAC, 12 seconds at most, ends at a pause) and the iPhone recognizes it with Apple's recognizer, on the device only, with the product's words and the person's project names as hints. A language the iPhone cannot recognize on the device, a denied microphone or denied speech access falls back to watchOS dictation. No audio leaves the iPhone.
- D-10: The watch answers only command and file requests whose choices the machine listed and whose text fits whole (2,000 characters). Forms, links, access requests, questions, requests with no listed choice and longer ones say "Answer on iPhone", and the phone bridge refuses a watch answer for them. The iPhone's own card is unchanged.
- D-11: Each utterance has one id from the watch to the machine's command and message ids, kept on the watch for 5 minutes, so the same words said again after a lost answer run once.
- D-07 (superseded for voice in by D-09): Voice in is watchOS system dictation; voice out is the system voice on the watch. No paid or outside speech service. See `reports/voice-options.md`. Reversible.
- D-08: "Lovable 5.2" was read as Claude Fable 5.2 (the coordinator's reading, not confirmed by the owner); the UI and motion were designed on it. No Lovable account was made.
### Open
- Hosted speech (better mixed Russian and English with code words; paid, audio leaves the device) (owner).
- Ship the watch app in an iPhone release (owner).
- Standalone watch with its own sign-in (owner).

## Review

Adversarial reviewer: Gemini 4 Neon (Copilot Enterprise), else GPT-6.2 Sol. Never Grok.

- Round 1, GPT-6.2 Sol: fix first, 11 findings. `reports/reviews/review-gpt-6.2-sol-1.md`. Fixed in `b8ebe8830` to `7be46f9eb`.
- Round 2, GPT-6.2 Sol at `7be46f9eb`: fix first, 4 still open and 4 new. `reports/reviews/review-gpt-6.2-sol-2.md`. Fixed in `fdf860cf1`.
- Round 3, GPT-6.2 Sol at `fdf860cf1`: fix first, 1 high and 3 medium; 6 of the 8 round 2 items closed. `reports/reviews/review-gpt-6.2-sol-3.md`. Fixed in `06c9f90ad`, not reviewed again. A fourth round is the owner's call.
- Round 4 (owner's call, December 4, 2026), GPT-6.2 Sol at `06c9f90ad`: ship, with 2 medium and 2 low follow-ups. `reports/reviews/review-gpt-6.2-sol-4.md`. Three fixed in `f25a05d9e`. Open: after an iPhone relaunch a repeated utterance can show a second "Sending" row in the iPhone chat although it runs once.
- Round 5 (owner's call), Gemini 4 Neon on M5: fix first at `f25a05d9e` (the default iPhone build's speech usage text), ship at `5ece10434` after the fix. The report file records only the first verdict; merged `6c1fc5514` carries the corrected text (checked December 21, 2026). `reports/reviews/review-gemini-4-neon-5.md`.
- Merged December 4, 2026 as `6c1fc5514` (PR 1224), all CI checks green; release requested (run 47301113055). The watch app stays out of the default build.
- Real server, December 4, 2026: watch simulator to iPhone app to a private test server; the server answered "Choose a model for the coordinator first." and the watch showed it. No model ran there. On-device speech recognition fails in the simulator with `kAFAssistantErrorDomain Code=1101`. `reports/real-server/`.
- Real devices, December 4, 2026: "SpecWithCode Dev" 0.1.9 (53) with the watch app inside is installed on the owner's iPhone, signed with the team's App Store Connect key. Direct install to the Apple Watch from the Mac was rejected: "The device rejected the Bluetooth connection attempt. (com.apple.dt.RemotePairingError error 1035 (0x40B))".
- M5 tester (Gemini 4 Neon) at `213aa96ae`: 48 of 62 cases passed. The microphone stuck behind Heard, the approval and closed-chat recorder leaks, the double send, Russian detection and the recognizer fallback are fixed in `fdf860cf1` to `06c9f90ad`. Left as designed: a clean update does not clear a problem the watch's own command raised (`T-STATE-01`); inflected Russian product names (`T-NEW-RU-05`). Not retested by the tester yet.
- Checks at `06c9f90ad`: 1,102 Swift tests pass, both iPhone builds pass, the default build carries no watch code, the paired-simulator round trip passes twice (`reports/final-checks/`).

## Tasks

### T-01 Research and clean-room spec
- AC: AC-07 | Files: [.specweave/increments/1990-apple-watch-app/reports/claude-for-apple-watch-research.md] | Test: `test -s .specweave/increments/1990-apple-watch-app/reports/claude-for-apple-watch-research.md`

### T-02 Shared watch types and session phase rules
- AC: AC-02, AC-05, AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Package.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchWire.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/SessionPhase.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchWireTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/SessionPhaseTests.swift] | Test: `cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter SWCWatchCoreTests`

### T-03 Phone bridge
- AC: AC-01, AC-02, AC-03, AC-05, AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/SpecWithCodeApp.swift] | Test: `cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter WatchBridgeTests`

### T-04 Watch app
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/Watch, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml, repositories/anton-abyzov/specwithcode/apps/ios/Makefile, repositories/anton-abyzov/specwithcode/apps/ios/Tools/watch.sh, repositories/anton-abyzov/specwithcode/apps/ios/README.md] | Test: `cd repositories/anton-abyzov/specwithcode/apps/ios && bash Tools/watch.sh build`

### T-05 Complication
- AC: AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/WatchWidgets] | Test: `cd repositories/anton-abyzov/specwithcode/apps/ios && bash Tools/watch.sh build`

### T-07 Heard review, voice shaping, haptics and motion
- AC: AC-04, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/VoiceText.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/VoiceTextTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/HeardView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/Haptics.swift] | Test: `cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter SWCWatchCoreTests`

### T-08 Tests by Gemini 4 Neon
- AC: AC-07 | Files: [.specweave/increments/1990-apple-watch-app/reports] | Test: a Neon tester's report on the pushed branch

### T-06 Simulator evidence
- AC: AC-07 | Files: [.specweave/increments/1990-apple-watch-app/reports] | Test: `cd repositories/anton-abyzov/specwithcode/apps/ios && bash Tools/watch.sh shots && bash Tools/watch.sh roundtrip`
