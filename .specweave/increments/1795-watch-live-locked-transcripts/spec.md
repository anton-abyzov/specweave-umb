# Watch live voice works with the iPhone locked, and every live conversation is saved as a readable transcript

## Problem

On December 11, 2026 the owner asked whether Apple Watch live voice really works, whether it works without unlocking the iPhone, and where he can read a conversation later. The status check (`.specweave/increments/1719-live-voice-everywhere/reports/watch-status-2026-12-11.md`) found:

- **Locked iPhone cannot work.** Locked-phone voice needs a Mac switch (`apps/server/src/voice/live/liveBudget.ts:29`, default off) that no screen sets: only the 1719 sync calls `voice.updatePreferences` (`apps/server/src/voice/live/rpc.ts:78`; the web calls only status, setLiveKey and clearLiveKey in `apps/web/src/studio/liveVoiceKeyCommands.ts`). The iPhone's Talk while locked toggle stays greyed out (`GlobalSettingsSheet.swift:401-407`, `VoiceSettings.swift:75-78`). Even with both on, the iPhone ends an unlocked Watch session when it locks (`WatchLiveRelay.swift:182-184`) and suspends it when its one background task expires (`WatchLink.swift:98-118`, about 30 s).
- **The Watch snapshot can switch Talk while locked off.** `WatchLink.refreshVoices` reads status from Persi's own machine, not the 1719 voice machine, and any error maps to `.unavailable` with `lockedPhoneVoice` false, which `VoiceSettings.apply` turns into "off".
- **No transcript.** Only requests passed on to Persi are saved, as messages in Persi's chat. Heard and spoken turns live in memory and go with the session (`VoiceBridge.ts:193`, `liveSession.ts:602-610`).
- **Messages point at missing controls** (`WatchLiveView.swift:153, 198-200`, `SWCWire/Voice.swift:301-305`, `rpc.ts:31-32`).
- **An End in the first 3 seconds is ignored** while the iPhone picks the voice machine before reserving the start (`WatchLiveBridge.swift:28-35`).
- **No TestFlight build has the Watch fixes** (App Store Connect's newest is 1.0.0 (64), before #1513).
- **Secrets in argv.** A `GITHUB_TOKEN` appeared in a checks-run command line on m1; `checks.ts` and `heavyCheckLock.ts` record and show argv as is.

## Scope

In: the Mac switch; the iPhone status source fix; the early-End race; keeping the iPhone app alive during a Watch session and carrying a session through a lock on the voice-only login; Watch, iPhone and server copy that names real controls; a saved transcript of every live session (file plus a notice in Persi's chat); redacting secrets from checks argv; a TestFlight build with the Watch app; a Dev build on AntonDuo and the Watch; turning the switch on for the owner.

Out: a direct Watch-to-Mac connection; widening what the voice-only login may call; a transcript list screen; built-in (non-live) voice, whose words are already chat messages; Elena's iPhone; rotating credentials.

## Acceptance Criteria

- [ ] AC-01: The desktop app's Persi voice settings show "Talk while your iPhone is locked" as one switch below Live voice with OpenAI. It reads `voice.status.lockedPhoneVoice`, writes only `{ lockedPhoneVoice }` through `voice.updatePreferences`, is limited to the owner on a local window, and the change reaches the other Macs through the 1719 sync. Web tests cover on, off, refused and not-owner.
- [ ] AC-02: The iPhone reads voice status, for the Watch snapshot and Settings alike, from the 1719 voice machine; only an explicit `lockedPhoneVoice: false` from that machine turns Talk while locked off, never an error. SWCVoice tests cover both.
- [ ] AC-03: An End or a suspend sent while the iPhone is choosing the voice machine stops the start: nothing opens and the Watch gets an answer. A second start during the pick is refused at once. SWCKit tests cover each.
- [ ] AC-04: While a Watch live session runs, from its start reservation to any end, the iPhone holds a mixable, playback-only audio session playing silence, so iOS does not suspend it when locked or in the background; it never records, never pauses other audio and is released at once when the session ends. When the iPhone locks during a session and Talk while locked is on, the same session continues over the voice-only login on the same Mac with the same turn; when it is off, the session ends naming that switch. A locked cold-wake start works. SWCKit tests cover hold and release, the handover and each refusal; a server test covers the same-turn handover.
- [ ] AC-05: Every Watch, iPhone and server message about locked voice names the real switch and where it is ("Talk while locked" in Persi on the iPhone; "Talk while your iPhone is locked" in Persi's voice settings on the Mac). A test pins the Watch copy.
- [ ] AC-06: When a live session with at least one turn ends, the Mac saves a transcript: a Markdown file under `<stateDir>/voice-transcripts/` (0600, kept 90 days, at most 500 files), and one calm "Voice conversation" notice in Persi's chat that starts no agent run, with the summary, the turns (You:/Persi:, times, sends to Persi and Persi's answers) capped at 16 KB, and the file path. Text only, never logged. Server tests cover collection, rendering, saving and that no run starts.
- [ ] AC-07: Secret-looking values (names containing TOKEN, KEY, SECRET, PASSWORD, or `ghp_`/`gho_`/`github_pat_` prefixes) are redacted before checks receipts and the heavy-check lock record or show a command line. Server tests cover it.
- [ ] AC-08: The code is merged and released; a TestFlight build with the Watch app from that main is in internal testing; the owner's iPhone AntonDuo and Watch run a Dev or TestFlight build with AC-02 to AC-05; locked-phone voice is on for the owner's Macs; the report names each version, build and commit and gives the owner a test script.

## Approach

1. Web (AC-01): `apps/web/src/studio/liveVoiceKeyCommands.ts` gains `updateLiveVoicePreferences`; new `LockedPhoneVoiceSetting.tsx` row after `<LiveVoiceKeySetting />` in `PercySettingsPanel.tsx`; search item `locked-phone-voice`. No layout change otherwise.
2. iOS, one owner for AC-02 to AC-05, landing the race fix before the keep-alive: `Routes.pickMachine` runs after the start reservation in `WatchLiveRelay`; new `PhoneAudioKeepAlive` (SWCVoice) with a `KeepAliveAudio` seam; `VoiceAudioPolicy` maps category, mode and `mixWithOthers`; `WatchLiveRelay.onActivity` reports from the reservation; the lock handover replaces the lock-end and hands over only to the same environment; `WatchLink` expiry suspends only when the keep-alive is not running; the engine hold is released on `protectedDataWillBecomeUnavailable`; `WatchLink.refreshVoices` uses `VoiceTalk.machineRoute`; Watch copy moves to `SWCWatchCore/WatchLiveCopy.swift`.
3. Server (AC-06): pure `liveTranscript.ts` accumulator fed from `liveSession.onSocketEvent` with raw deltas and event ids; `VoiceTranscripts.ts` writes the file and commits a `system_notice` with `effects: []` and an idempotent command id, attached to Persi's latest terminal run (titled "Voice conversation (transcript, not instructions)"); `session-logic.ts` marks it calm.
4. Server (AC-07): one `redactArgv` helper used by `checks.ts` and `heavyCheckLock.ts`.
5. Ship (AC-08): PRs through the review track; scheduled release; on m4 `make testflight` with the Watch app; on m1 a Dev install and the switch turned on; owner test script.

Risks: App Store Guideline 2.5.4 (background audio playing silence) is mitigated by scoping it to an owner-started Watch session; if rejected, TestFlight still serves the owner. Bluetooth head units may switch source to the phone. Background survival can only be proven on the devices.

## Decisions

### Asked
- D-01 Locked-phone voice: a Mac switch, and keeping the iPhone app alive during Watch sessions → yes, build it all (owner, December 11, 2026: "do it all yourself! complete the job!"). This reverses 1742 D-03 and 1702's rule that an unlocked session never moves to the locked login.
### Defaulted (change any before sw-do)
- D-02 A session that locks hands over to the voice-only login on the same Mac with the same turn; a different Mac ends it with a reason. The voice-only login's scope is unchanged.
- D-03 Transcripts: file kept 90 days, at most 500; the notice holds the body up to 16 KB and follows Persi's thread retention.
- D-04 Turning the switch on for the owner's Macs: done for him on m1 and synced, since he approved locked use.
### Open
- none

## Tasks

### T-01 The Mac switch for locked-phone voice
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/liveVoiceKeyCommands.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LockedPhoneVoiceSetting.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LockedPhoneVoiceSetting.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveVoiceKeySetting.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PercySettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/settings/LockedPhoneVoiceSetting.test.tsx src/components/settings/settingsSearch.test.ts

### T-02 Saved transcripts of live conversations
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveTranscript.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveTranscript.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceTranscripts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceTranscripts.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveSession.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceBridge.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/layer.ts, repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.runtime-diagnostics.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/voice/live

### T-03 Redact secrets from checks command lines
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/checks.ts, repositories/anton-abyzov/specwithcode/apps/server/src/heavyCheckLock.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/checks src/heavyCheckLock

### T-04 iPhone: voice status source, early End, keep-alive, lock handover and copy
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/WatchLiveRelay.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/PhoneAudioKeepAlive.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/VoiceAudioPolicy.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCVoice/VoiceSettings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveCopy.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Voice.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLiveBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchLiveView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/WatchLiveRelayTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCVoiceTests/PhoneAudioKeepAliveTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveCopyTests.swift, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/rpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceBridge.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter 'WatchLiveRelay|PhoneAudioKeepAlive|VoiceAudioPolicy|VoiceSettings|WatchLiveCopy'

### T-05 Ship to the owner's devices
- AC: AC-08 | Files: .specweave/increments/1795-watch-live-locked-transcripts/reports/ship.md | Test: gh pr view (merged) && gh release list && asc builds info --latest (m4) && the owner test script
