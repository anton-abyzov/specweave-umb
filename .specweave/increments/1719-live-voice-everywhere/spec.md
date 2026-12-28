# Live voice on every machine and one tap away

## Problem

The owner asked on December 8, 2026: "This live voice with OpenAI, is it synchronized between all machines? I believe so ... on Apple Watch it's still not working. Live talking should be accessible as easily as the way you click and talk to the agent."

Live voice settings are not synchronized. The OpenAI key is saved per machine (`apps/server/src/voice/live/VoiceKeyStore.ts`: macOS login Keychain item "SpecWithCode voice OpenAI key", else the server's secret file). The monthly cap, the session limit and the locked-phone switch live in each machine's own `VoiceSpend` file. The iPhone and the Watch reach live voice only through the Mac that hosts Persi (`VoiceTalk.machineRoute`, chosen by `AideLink`). A key saved in Settings on one Mac therefore does nothing when Persi's seat is another Mac, and the Watch reports "No live voice key on Persi's Mac" or a generic connection error. On December 8, M5 (1.1.63) had no key saved.

Starting live talk also takes more steps than dictation. On iPhone, dictation is the mic in every composer; live talk is only a small mic beside the Persi row in the drawer. On the Watch, live talk takes two taps: "Live with Persi", then "Start live voice".

## Scope

In: sync of the live voice key (sealed per transfer) and the live voice preferences between paired machines; the Watch live failure fixed or named exactly; a one-tap live Talk button beside the dictation mic in the iPhone composer; one-tap start on the Watch.

Out: the Settings layout and icons (another worker owns them); syncing the spend counters (each machine keeps counting its own sessions against the shared cap); a desktop live engine (the desktop composer already lists "Call the coordinator" next to "Dictate" in the same voice menu); Elena's iPhone.

## Acceptance Criteria

- [ ] AC-01: A live voice key saved or removed on one paired machine reaches every other paired machine within about a minute, newest change wins, and the key never travels in clear: each exchange carries only a fresh public key and the key comes back sealed to it, only to a fleet machine's management session with settings write.
- [ ] AC-02: The monthly cap, the session limit and the locked-phone switch saved on one paired machine reach the others the same way; turning the locked-phone switch off on one machine ends locked sessions on the others as it does locally.
- [ ] AC-03: The Watch live failure seen on December 8 is reproduced or traced to its cause with evidence, fixed, and each remaining failure shows its own line on the Watch.
- [ ] AC-04: On iPhone, every chat composer that shows the dictation mic also shows a live Talk button beside it; one tap starts a live conversation with Persi (GPT-Live when ready, built-in otherwise) and a second tap ends it.
- [ ] AC-05: On the Watch, one tap on the home screen starts live voice; nothing else is needed before speaking.

## Approach

**Server (AC-01, AC-02).** New `apps/server/src/voice/live/VoiceLiveSync.ts`, built like `fleet/SharedModelSetupSync.ts`: same peers (`peersFrom(FleetTargets)`), same transport (`fleetRequest` with each peer's management token), a minute's interval plus a round right after a local change. A small stamp file `voice-live-sync.json` in the state folder records, for the key and for the preferences, `updatedAt`, the machine that made the change and, for the key, whether it was removed. A key that exists with no stamp (saved before this change) counts as stamped at the epoch, so it spreads to machines with none but loses to any real edit.

One round with a peer: POST `/api/studio/voice-live-sync` with this machine's stamps, its preferences and a fresh X25519 receiving key (`fleet/fileTransfer/seal.ts`). The peer merges newer preferences and a newer removal, and answers with its own stamps, preferences and, when its key is newer, the key sealed to the receiving key. Each machine runs the same round toward every peer, so a newer key moves within one interval either way. The receiving side refuses with 403 unless the session's subject is `fleet-invitation` and it holds settings write, so a window or phone token cannot pull the key. Ties go to the higher environment id.

Local edits are found by print: every 15 s, and before anything from a peer is applied, the loop compares a 16-hex SHA-256 print of the key and the preference values with the stamp file and stamps a change it finds. The voice RPCs stay unchanged; giving `rpc.ts` a sync dependency, or importing `fleet/MachineNicknameSync.ts` from the voice layer, tipped `server.ts` past the type checker's limit (`ProjectActionRequests | ProjectService` reported missing), so the peer list is built locally and `layer.ts` spells out its type. Incoming changes go through `VoiceBridge.setLiveKey`, `clearLiveKey` and `updatePreferences`, so a locked-phone switch turned off ends sessions here too.

**Watch (AC-03, AC-05).** Diagnosis on December 8: Persi's talk seat is m1, which still runs 1.1.53 (no voice bridge; its update to 1.1.59 has waited since December 7) and has no key; M5 has no key either. The iPhone now asks Persi's linked machines, its own first, for `voice.status` and sends voice to the first with GPT-Live ready (`VoiceTalk.pickVoiceMachine`, before each Watch live start in `WatchLiveBridge`), so one out-of-date Mac no longer blocks the Watch. The home screen's "Talk live with Persi" opens the live view already started.

**iPhone (AC-04).** `ComposerBar` takes an optional `onTalk` and `isTalking`, and shows a `waveform` button beside the mic. `ChatView` passes `VoiceTalk.shared.talk(model:)`. `ChatView.swift` is at 1,501 lines, so the change also moves a block out to stay under 1,500.

Risks: a sealed key proves secrecy against the relay, not the identity of the receiver (`seal.ts` notes the same); the route's fleet-subject check is the identity bar, as for every fleet sync. Spend: with the key on every machine, each machine's cap applies to its own sessions; only Persi's Mac serves the phone and Watch.

## Decisions

### Asked
- D-01 Should live voice settings sync between machines? → Yes, "make them sync" (owner, December 8, 2026, through the coordinator).
### Defaulted (change any before sw-do)
- D-02 Newest change wins per item (key, preferences), ties to the higher environment id → default (reversible).
- D-03 Spend counters stay per machine; only the cap is shared → default (reversible).
- D-04 The iPhone composer Talk button talks to Persi, not to the open thread's agent; Persi routes to threads → default (reversible).
### Open
- none

## Tasks

### T-01 Sync the live voice key and preferences between paired machines
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceLiveSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/voiceLiveSyncCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceLiveSync.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/layer.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vitest run apps/server/src/voice/live

### T-02 Fix Watch live voice and start it in one tap
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/HomeView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLiveBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, .specweave/increments/1719-live-voice-everywhere/reports/watch-diagnosis.md | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-core

### T-03 One-tap live Talk beside the iPhone composer mic
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/ComposerBar.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-core
