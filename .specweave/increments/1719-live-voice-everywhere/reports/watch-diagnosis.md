# Watch live voice diagnosis (1719)

December 8, 2026.

## Cause

- The iPhone sends Watch live voice to the Mac that holds Persi's talk seat (`VoiceTalk.machineRoute`, `AideLink.talkSeat`). That is m1.
- m1 runs 1.1.53, which has no live voice bridge (no `voice.liveStart`). Its updater has 1.1.63 staged and logs `waiting-for-quiet` every 10 minutes (2,185 lines in `~/.specwithcode/m1/updates/agent.log` on m1). Latest line: `waiting-for-quiet: Waiting for open SpecWithCode terminals and agent processes to close (codex, node x4, node_repl x2, python3)`.
- The processes holding it: two `python3 -m http.server` preview servers (pids 14642 and 25352, about 26 hours old) under a Codex app-server, serving sw-easychamp increment 1078 previews. `scripts/studio-fleet/quiescence.py` (near the `CODEX_HELPERS` comment, about line 637) counts anything under Codex as live work, so m1 never counts as idle.
- No live voice key on m1 (Keychain or file store) and none on M5. m1 has no voice spend file, so its locked-phone switch reads off.

Evidence threads: m1 readiness check `studio://thread/2cd57c57-eecc-4be4-8e94-b783c2ca0d5c/mcp%3A4bb35802-a84f-45b5-ad75-4818b0bc430c`, m1 update check `studio://thread/2cd57c57-eecc-4be4-8e94-b783c2ca0d5c/mcp%3Ae4cc5807-4fdf-41f1-9e48-11e0791fc3b0`.

## Fix in PR #1421

- The iPhone asks Persi's linked machines, its own first, for `voice.status` and routes live voice (Watch and phone, locked login too) to the first with GPT-Live ready (`VoiceTalk.pickVoiceMachine`, run before each Watch live start in `WatchLiveBridge.handle`).
- The key and preferences sync between paired machines, so a key saved on any Mac reaches the one that serves voice.
- The Watch's per-cause lines from #1396 stay.

## Build and device

- m4: `make test-core` 348 passed after fix `be3b72976`; iPhone and Watch simulator builds pass.
- Build 65 (Release, `com.specwithcode.ios` 0.1.9) installed on AntonDuo with the Watch app embedded. Launch refused while locked; m4 cannot reach the Watch over Bluetooth, so the Watch install and a spoken turn are not verified.
- Screenshots on m4: `/Users/antonabyzov/.specwithcode/m4/evidence/1719-live-voice/iphone-composer-talk.png`, `/Users/antonabyzov/.specwithcode/m4/evidence/1719-live-voice/watch-home-live.png`.

## Still needed for a live turn

- A live voice key saved on at least one Mac that runs a release with #1421.
- m1 updated, or another of Persi's Macs online with that release (the fallback picks it).
