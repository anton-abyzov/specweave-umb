# Verify — 1870-watch-iphone-battery-drain

PASS · 2026-12-29T21:33:17.078Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (25s)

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
Ran 13 tests in 24.677s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.825s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.168s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@247b5f636545 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52552789748/job/162606191686
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@247b5f636545 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52552789748/job/162606191686
```

## Acceptance criteria

6/7 met · 1 skipped (accepted), not verified

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Home and inactive Watch marks request zero periodic frames. Active speech levels and countdown still respond. Failed capture releases its session. Stop during iPhone live startup prevents late mic activation. |
| AC-02 | x | met | A burst of 100 model updates within 200 ms triggers at most one automatic Watch projection pass. After 20 opens there is one effective subscription. Latest conversation and approvals arrive. |
| AC-03 | x (tasks) | mixed | 1,000 successive deadline extensions inside the original window start one sleeper. Earlier deadlines, cancellation and actual expiry work. On both platforms, 20 ms PCM conversion preserves exact bytes and takes at most 10% of baseline time in a release benchmark. Locked start, audio, recovery, Stop and server live tests pass. |
| AC-04 |   | skipped-accepted | For each device, median app-attributable energy per minute is at most 10% of baseline in each matched active and background trial. Preserve delivered turns, no missed sync and no more than 100 ms added p95 voice latency. |
| AC-05 | x (tasks) | mixed | P0. Timestamp-only changes do not resend Watch lists within a minute. Unreachable background lists coalesce for 30 seconds or less, with immediate actionable transitions. No duplicate snapshot on a healthy foreground link. Missed replies still have a ten-minute fallback with a first check at 20 seconds and later gaps longer than 25 seconds. |
| AC-06 | x | met | P1. At least 90% fewer PCM bytes for a 60-second quiet fixture. Preserve the last 300 ms before speech, 1.5 seconds after, immediate interruption, gap reset and the 12-second relay watchdog. No detaching a waiting voice turn. |
| AC-07 | x (tasks) | met | P2. Repeated identical network paths do not reset backoff. After prolonged outage target 10x fewer retries, with prompt real route recovery. Active RPC traffic avoids redundant heartbeats while stalled peers still time out. CarPlay releases idle holds and renews them for voice. |

### Accepted skips (not verified)

- AC-04 check `matched energy, voice delay and sync trials on a real iPhone and Watch` — No before and after energy reading exists. On December 14, 2026 the paired Watch could not open the Bluetooth connection the measurement needs. The saving stays unproven.. Accepted by Anton Abyzov (general direction, relayed) at 2026-12-29; authorization: Relayed by the board thread on December 29, 2026: "Anton asks you to speed this up: work in parallel and don't be overly picky about acceptance criteria or wait for him unnecessarily when a practical, honest scope or documented limitation will do... record what remains unbuilt or unproven rather than claiming it passed." The agent chose this entry under that direction; Anton did not name it. (recorded by claude@anton-m5max-proled at 2026-12-29T14:38:01.000Z)
- AC-03 check `locked start, audio and recovery on a real locked iPhone and Watch` — Tests use stand-in devices. Increment 1795 keeps this device check.. Accepted by Anton Abyzov (general direction, relayed) at 2026-12-29; authorization: Relayed by the board thread on December 29, 2026: "Anton asks you to speed this up: work in parallel and don't be overly picky about acceptance criteria or wait for him unnecessarily when a practical, honest scope or documented limitation will do... record what remains unbuilt or unproven rather than claiming it passed." The agent chose this entry under that direction; Anton did not name it. (recorded by claude@anton-m5max-proled at 2026-12-29T14:38:06.430Z)
- AC-05 check `no duplicate snapshot on a healthy foreground link` — Reading the code found rare cases where the Watch gets the same list twice, at link start and after a live call. How often is not known.. Accepted by Anton Abyzov (general direction, relayed) at 2026-12-29; authorization: Relayed by the board thread on December 29, 2026: "Anton asks you to speed this up: work in parallel and don't be overly picky about acceptance criteria or wait for him unnecessarily when a practical, honest scope or documented limitation will do... record what remains unbuilt or unproven rather than claiming it passed." The agent chose this entry under that direction; Anton did not name it. (recorded by claude@anton-m5max-proled at 2026-12-29T14:38:08.848Z)

_AC-04 has no task citing it, so its accepted skips alone closed it. Check that no task cites AC-04 in a form the parser does not read._

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antons-macbook-m4max | grep -F "Test run with 375 tests in 36 suites passed" /User… |  |
| T-03 | done | codex@antons-macbook-m4max | grep -F "377 tests in 36 suites passed" /Users/antonabyzov/… |  |
| T-04 | done | codex@antons-macbook-m4max | grep -F 'Test run with 32 tests in 3 suites passed' /Users/… |  |
| T-05 | done | codex@antons-macbook-m4max | grep -F 'with 2 test cases passed' /Users/antonabyzov/.spec… |  |
| T-06 | done | codex@antons-macbook-m4max | grep -F 'losingALockedLoginEndsAQuietTurnWithoutWaitingForA… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
