# Verify — 1300-clear-voice-controls-dictate-and-call-say-what-they-do-dictation-needs-no-setup-reply-voice-settings-reframed

PASS · 2026-12-01T07:31:37.381Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (10s)

```
test_absent_and_idempotent (__main__.SafetyTests.test_absent_and_idempotent) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests.test_dirty_and_untracked_preserved) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests.test_existing_empty_and_atomic_race_preserved) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests.test_final_readback_detects_descendant_and_staging) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests.test_incomplete_runtime_and_release_never_pass) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests.test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests.test_missing_or_diverged_upstream_is_preserved) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests.test_new_and_legacy_clones_fetch_and_track_future_feature) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests.test_offline_bundle_and_bad_digest) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests.test_remote_drift_preserves_old_checkout) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests.test_scoped_transport_preserves_identity_and_rejects_redirects) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests.test_unpushed_commit_preserved) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests.test_unsafe_paths_urls_and_symlinks) ... ok

----------------------------------------------------------------------
Ran 13 tests in 10.037s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.357s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.110s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (856s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD cf15d0901ad against origin/main (merge base 8b381ad512c); logs in /tmp/swd/studio-pr-gate.o18bJO
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          6
typecheck                                    pass         52
fleet                                        pass        226
apps/chrome-extension                        pass          2
apps/desktop                                 pass         22
apps/marketing                               pass          0
apps/mobile                                  pass         17
apps/web                                     pass        389
infra/relay                                  pass         19
oxlint-plugin-studio                         pass          9
packages/client-runtime                      pass         15
packages/contracts                           pass          5
packages/effect-acp                          pass          3
packages/effect-codex-app-server             pass          1
packages/shared                              pass         13
packages/ssh                                 pass          8
packages/tailscale                           pass          0
scripts                                      pass         67
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 855s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (1011s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.uOnW0cCb6S

Running the server suite as 6 shards; logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.uOnW0cCb6S
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       594.4    247    3374        0
2      0       989.8    260    3985        0
3      0       980.1    262    3174        0
4      0       703.8    262    3555        0
5      0        1011    262    3887        0
6      0       946.9    263    3767        0
Server shards: passed in 1011s
```

## Acceptance criteria

18/18 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | The coordinator composer shows two voice controls after Attach: Dictate (microphone) and Call (phone). Each shows its icon and name when the foot row has room and the icon alone otherwise; the names fold before any other chip in the row folds. The waveform "Voice settings" button is gone from the composer. |
| AC-02 | x (tasks) | met | Hover or keyboard focus on either control shows a tip with its name, one sentence on what happens, and for Dictate the shortcut and "On this Mac · free · no setup" ("on this computer" on Linux). The thread composer's microphone shows the same Dictate tip. Accessible names are "Dictate", "Stop dictating", "Call the coordinator" and "End call". |
| AC-03 | x (tasks) | met | On macOS a first press of Dictate, or its shortcut, shows no in-app dialog: macOS asks for its own permissions once, then the strip says "Listening" and words land in the message box unsent. This holds whatever `voiceCallsAllowed` is, with no ElevenLabs key, and with ElevenLabs selected but incomplete. A refused permission shows the existing strip with "Open microphone settings". |
| AC-04 | x (tasks) | met | On Linux, Dictate shows one dialog only while speech files still need downloading. It names the size, the sources and that dictation works offline afterwards, and says nothing about calls, ElevenLabs or billing. Once the files are present no dialog appears. |
| AC-05 | x (tasks) | met | Pressing Call opens a card anchored to the button, with the title "Call the coordinator", one sentence ("Talk hands-free. What you say is sent as a message."), the answer choice, the reply voice in use, and "Start call" focused. Enter starts the call, Escape closes the card, and the microphone opens only after Start call. The card states that speech becomes text on the device; it mentions ElevenLabs and its cost only when ElevenLabs is the reply voice and the answer mode uses voice. |
| AC-06 | x (tasks) | met | The answer choice has three modes, saved as `settings.voice.replyMode` with "Voice and text" as the default. Text only: the answer appears in the chat, nothing is synthesized and ElevenLabs is never contacted. Voice and text: today's behavior, a spoken version of up to 700 characters with the full answer in the chat. Voice: the whole answer is read aloud in sentence-bounded parts, up to 6,000 characters, and stopping or speaking over it cancels the remaining parts. In every mode the answer is in the chat. |
| AC-07 | x (tasks) | met | Call is never a disabled button with the reason hidden in a tip. When a call cannot start, the card says why and offers the fix: for ElevenLabs without a key or voice ID, "Finish setup" and "Use this Mac's voice"; with Text only selected that state does not block the call. |
| AC-08 | x (tasks) | met | Settings has a Voice page with three sections named by what they do: Dictation (language, shortcut mode, words to recognize), Calls with the coordinator (the answer choice) and Reply voice. The three General rows and the Voice dialog are gone, and Settings search for "dictation", "voice", "call", "microphone" and "ElevenLabs" opens the Voice page at the right row. |
| AC-09 | x (tasks) | met | The Reply voice section says it reads answers aloud in a call and is not used for dictation or for understanding speech. It offers the device's free voice (voice, pace, Preview) and ElevenLabs (own key, voice ID). "Save and test" saves the ElevenLabs settings and plays one sentence in that voice, or shows the server's exact reason when it fails. A saved key is never displayed. The "Managed premium voice" card is removed. |
| AC-10 | x (tasks) | met | A "Say it like this" list of `written => spoken` lines changes how those words are read aloud by either voice, matching whole words without regard to case. It never changes the text in the chat or what dictation writes. |
| AC-11 | x (tasks) | met | A headless fixture renders the composer controls (wide and narrow), both tips, the dictation strip, the Call card (ready and ElevenLabs incomplete) and the Voice page in light and dark, with no clipped or overflowing element, every control reachable by keyboard, and no contrast or accessible-name violation in an axe run. Captures are saved to this increment's `reports/`. |
| AC-12 | x (tasks) | met | On Linux a recording with no speech in it (typing, a breath, a hum, a click, silence) writes nothing into the message box and sends nothing in a call. A speech detector hears each recording before Whisper; it is one more pinned, hash-checked speech file, and voice still works when it is missing. |
| AC-13 | x (tasks) | met | Dictation and calls on Linux listen in the language chosen in Settings, or the computer's language when none is chosen, instead of detecting it on every phrase. "Detect from speech" is an explicit choice in the Dictation language list, on Linux only, and says it is slower. |
| AC-14 | x (tasks) | met | On Linux the encoder window is sized to the recording, so a phrase of a few seconds returns in about a second on the Minisforum instead of two to three and a half, with the same text. |
| AC-15 | x (tasks) | met | The product's own words (SpecWithCode, SpecWeave, worktree, increment, coordinator, Claude Code, Codex and the like) are recognized on a new install with an empty list, on macOS and Linux: they lead the recognizer's hint and run in the correction pass, so "spec with code" is written "SpecWithCode" and "work tree" "worktree". |
| AC-16 | x (tasks) | met | The person's own list stays editable in Voice settings and wins over a built-in word when it says something (a replacement, or its own capitals). An all-lowercase copy of a product word does not undo the product's spelling, and a lowercase term never lowercases an ordinary capital ("Kubernetes" stays). The editor shows the built-in words, read-only. |
| AC-17 | x (tasks) | met | Stock text Whisper invents (a lone "you", sound tags, video sign-offs), text in another alphabet than the chosen language, and anything from a recording with no speech level are dropped; a recording with no speech level never reaches the engine. |
| AC-18 | x (tasks) | met | Each phrase and each spoken reply records engine, language, audio length, level, engine time, outcome and, on failure, a cause that never quotes the command line, on its span in the desktop trace. The words and the audio are never written. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | skipped | claude@antons-macbook-m4max |  | Skipped (accepted): superseded by 1321 (completed) and PR 2… |
| T-02 | skipped | claude@antons-macbook-m4max |  | Skipped (accepted): superseded by 1321 (completed) and PR 2… |
| T-03 | skipped | claude@antons-macbook-m4max |  | Skipped (accepted): superseded by 1321 (completed) and PR 2… |
| T-04 | skipped | claude@antons-macbook-m4max |  | Skipped (accepted): superseded by 1321 (completed) and PR 2… |
| T-05 | skipped | claude@antons-macbook-m4max |  | Skipped (accepted): superseded by 1321 (completed) and PR 2… |
| T-06 | done | claude@antons-macbook-m4max | PR #1127 merged as b2c446c68 (specwithcode); 30 CI checks g… |  |
| T-07 | done | claude@antons-macbook-m4max | PR 192 merged as 0269119104 (reviewed head a9c340e0ee, SHIP… |  |
| T-08 | done | claude@antons-macbook-m4max | PR 192 merged as 0269119104. vocabulary.test.ts 81 passed o… |  |

3/8 done · 5 skipped · 0 claimed · 0 blocked · 0 stale · 0 open

### Skipped

- T-01 — Skipped (accepted): superseded by 1321 (completed) and PR 234 (9daa3fccc, v1.0.260), which replaced the planned Dictate/Call controls and Voice settings page with one Voice menu; AC-01 to AC-11 not built as written. Owner, November 24, 2026: "do recommended, yes! fixed" (claude@antons-macbook-m4max)
- T-02 — Skipped (accepted): superseded by 1321 (completed) and PR 234 (9daa3fccc, v1.0.260), which replaced the planned Dictate/Call controls and Voice settings page with one Voice menu; AC-01 to AC-11 not built as written. Owner, November 24, 2026: "do recommended, yes! fixed" (claude@antons-macbook-m4max)
- T-03 — Skipped (accepted): superseded by 1321 (completed) and PR 234 (9daa3fccc, v1.0.260), which replaced the planned Dictate/Call controls and Voice settings page with one Voice menu; AC-01 to AC-11 not built as written. Owner, November 24, 2026: "do recommended, yes! fixed" (claude@antons-macbook-m4max)
- T-04 — Skipped (accepted): superseded by 1321 (completed) and PR 234 (9daa3fccc, v1.0.260), which replaced the planned Dictate/Call controls and Voice settings page with one Voice menu; AC-01 to AC-11 not built as written. Owner, November 24, 2026: "do recommended, yes! fixed" (claude@antons-macbook-m4max)
- T-05 — Skipped (accepted): superseded by 1321 (completed) and PR 234 (9daa3fccc, v1.0.260), which replaced the planned Dictate/Call controls and Voice settings page with one Voice menu; AC-01 to AC-11 not built as written. Owner, November 24, 2026: "do recommended, yes! fixed" (claude@antons-macbook-m4max)
