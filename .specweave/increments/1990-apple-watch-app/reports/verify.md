# Verify — 1990-apple-watch-app

PASS · 2026-12-24T16:46:06.520Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (11s)

```
test_absent_and_idempotent (__main__.SafetyTests) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests) ... ok

----------------------------------------------------------------------
Ran 13 tests in 10.970s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.445s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.101s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by checks-run receipt 07b820abb0e0b2f470dd669fedf998ec0006cf2b.json on clean HEAD 07b820abb0e0
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by checks-run receipt 07b820abb0e0b2f470dd669fedf998ec0006cf2b.json on clean HEAD 07b820abb0e0
```

## Acceptance criteria

7/8 met · 1 skipped (accepted), not verified

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Home and offline. [AC-01] Home shows the product name, a settings button and one primary button "Talk to {coordinator}". Under it "Needs you" lists threads that wait on the person, then "Recent" lists recent threads with title and relative time. With no machine online or no data the screen says why in one line. [AC-02] While the iPhone app cannot be reached, the watch shows "Looking for iPhone…" and keeps the last lists; commands are refused with a plain message, never dropped silently. |
| AC-02 | x (tasks) | met | Session and follow-up. [AC-03] Session: the person dictates a message; it is sent to the chosen coordinator through the iPhone; the screen shows "Thinking" while the run works, then the reply text, spoken aloud as "Talking" when spoken replies are on, then returns to ready. End leaves the session and stops speech; it never stops the run on the machine. [AC-05] Opening a recent thread shows its latest reply and lets the person dictate a follow-up into that thread. |
| AC-03 | x (tasks) | met | Approvals. [AC-04] A thread that waits on a command or file approval shows a card with the request in one line, "Show details" for the full request, and the choices the machine offers (default Approve and Deny). The answer reaches the machine through the phone's `respond`, and the card shows it as answered. An access request or a question shows "Answer on iPhone". |
| AC-04 | x (tasks) | met | Settings and routing. [AC-06] Settings: who "Talk to" reaches (Percy or a pinned project), spoken replies on or off, speaking speed, and a connection row (iPhone reachable, machines online). [AC-11] "Talk to" reaches Percy first when the iPhone shows Percy; Percy routes work to the owning project with its existing routing. The watch adds no permission: it can only reach chats the iPhone app already lists, and person-only cards (access requests, questions) are answered on the iPhone. |
| AC-05 | x (tasks) | met | Safety and build. [AC-08] The watch stores no token or key. Every command runs in the iPhone app with the phone's own session; texts sent to the watch are capped so a message never exceeds WatchConnectivity limits. [AC-09] `make project` and `make testflight` build the iPhone app exactly as before; the watch app and complication are added only with `WATCH=1`. The complication target builds with `WATCH=1`. |
| AC-06 | x (tasks) | met | Heard, voice and motion. [AC-12] What dictation returns is shown as "Heard" before it is sent, with the product's words and the person's project names spelled as the app spells them (same terms as the desktop vocabulary). The person can send now, say it again, or leave. It waits for a tap on Send; "Send after 3 seconds" is a setting, off by default. [AC-13] A spoken reply is the opening sentences up to 320 characters, without code blocks and link addresses, ending "The rest is on your iPhone." when cut; the voice follows the reply's language (Russian reply, Russian voice). With "Short answers" on, a voice message carries a note asking the assistant for two or three short sentences. [AC-14] Motion: the state mark has a halo that breathes by state, phases change with a spring, the Heard and approval cards slide in. With Reduce Motion on nothing animates. Each event (heard, sent, replied, needs you, failed) has one haptic. |
| AC-07 | x (tasks) | met | Tests. [AC-10] Tests: `swift test` covers wire coding, the session phase rules and the phone bridge on `FixtureEngine`; the watch app builds for the simulator; each screen is captured in a watchOS simulator; one round trip (watch command to phone and back) runs in a paired iPhone and Watch simulator. |
| AC-08 |   | skipped-accepted | Real watch. [AC-07] A complication (circular, corner, inline, rectangular) opens the app in a new session, seen on a watch face. [AC-16] Real watch: microphone and dictation in English and Russian with product words, spoken reply, haptics, the complication on a face, a locked watch, the iPhone app in the background. Needs the owner's yes to install. |

### Accepted skips (not verified)

- AC-08 check `real-watch run: complication on a face, EN and RU dictation, locked watch` — No recorded real-watch run; the Watch app is installed on Anton's Apple Watch since December 9, 2026 (1743 AC-07) and in daily use, but these checks were never captured. Accepted by Anton Abyzov at 2026-12-21T14:39:00-05:00; authorization: "Make sure to consolidate in a smart way merchant Complete both of them clean up if needed" (Persi thread, December 21, 2026) (recorded by grok@macbookpro-6 at 2026-12-21T22:36:53.446Z)

_AC-08 has no task citing it, so its accepted skips alone closed it. Check that no task cites AC-08 in a form the parser does not read._

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | grok@macbookpro-6 | test -s .specweave/increments/1990-apple-watch-app/reports/… |  |
| T-02 | done | grok@macbookpro-6 | PR #1224 merged December 4, 2026 as 6c1fc5514 (16 checks gr… |  |
| T-03 | done | grok@macbookpro-6 | PR #1224 merged December 4, 2026 as 6c1fc5514 (16 checks gr… |  |
| T-04 | done | grok@macbookpro-6 | PR #1224 merged December 4, 2026 as 6c1fc5514 (16 checks gr… |  |
| T-05 | done | grok@macbookpro-6 | PR #1224 merged December 4, 2026 as 6c1fc5514 (16 checks gr… |  |
| T-06 | done | grok@macbookpro-6 | 16 watchOS simulator screens in .specweave/increments/1990-… |  |
| T-07 | done | grok@macbookpro-6 | PR #1224 merged December 4, 2026 as 6c1fc5514 (16 checks gr… |  |
| T-08 | skipped | grok@macbookpro-6 |  | Superseded: Gemini 4 Neon reviewed PR #1224 in round 5 and … |

7/8 done · 1 skipped · 0 claimed · 0 blocked · 0 stale · 0 open

### Skipped

- T-08 — Superseded: Gemini 4 Neon reviewed PR #1224 in round 5 and its one finding was fixed before merge; later watch increments carry their own tests. (grok@macbookpro-6)
