# Verify — 1907-watch-dimmed-battery-cutoff

PASS · 2026-12-24T16:45:53.498Z · commands from config testing.commands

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
Ran 13 tests in 10.564s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.477s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.107s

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

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | When `sceneChanged(active: true, dimmed: true)` is active on `WatchLiveChannel`, link recovery (`canProbe`) remains enabled (tilting/dimming while speaking does not pause recovery), while `wristDown` quiet cutoff (3 min) and 2 Hz idle pacing (500 ms after 10 s idle) are enforced. |
| AC-02 | x (tasks) | met | Transitioning from dimmed (`active: true, dimmed: true`) to inactive (`active: false, dimmed: true`) preserves the existing `wristDown` start timestamp without resetting the 3-minute timer; brightening (`active: true, dimmed: false`) clears `wristDown` and cancels any slow wait immediately. |
| AC-03 | x (tasks) | met | In `WatchStore.startListening(_:)`, the `!opened` fallback (microphone permission denied or recorder failure) awaits `comesToFront()` and re-verifies active session, listen turn, non-`needsYou` phase, non-sending state, and no pending approval before requesting Watch dictation; the `wanted` closure also short-circuits before waiting in `comesToFront()` if the session is already invalid. |
| AC-04 | x (tasks) | met | In `WatchLiveView`, an explicit tap on "Start live voice" starts without being dropped by transient `!active` state, and `startsAtOnce` only latches `started = true` once `run.start()` accepts. |
| AC-05 | x (tasks) | met | Focused Swift unit tests (`WatchLiveChannelTests`) and watchOS Simulator build pass cleanly, adversarial review returns `ship`, PR merges with green required CI, and signed Release build is built and installed on Anton's paired device (or exact hardware blocker recorded). |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | antigravity@macbookpro-16 | Commit 7dd1f3c73 (PR #1744): decoupled active vs conserving… |  |
| T-02 | done | antigravity@macbookpro-16 | Commit 7dd1f3c73 (PR #1744): guarded WatchStore.startListen… |  |
| T-03 | done | antigravity@macbookpro-16 | PR #1744 merged as 086f32342 (all 10 CI checks green; Round… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
