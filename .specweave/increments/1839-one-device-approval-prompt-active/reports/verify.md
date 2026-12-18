# Verify — 1839-one-device-approval-prompt-active

PASS · 2026-12-12T20:51:18.888Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (20s)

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
Ran 13 tests in 19.888s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.658s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.171s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@e57999208fb9 (12 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/49015194920/job/150768245051
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (3291s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/jx/h60xy9hx45744vg4cqhx842r0000gn/T/tmp.r4EWN5C167

Running the server suite as 6 shards; logs in /var/folders/jx/h60xy9hx45744vg4cqhx842r0000gn/T/tmp.r4EWN5C167
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0      1016.7    274    2970        0
2      0       979.7    286    4027        0
3      0      1077.1    287    3809        0
4      0       789.5    288    3766        0
5      0      1138.6    288    3946        0
6      0      1234.3    289    3846        0
Server shards: passed in 3291.1s
```

## Acceptance criteria

2/2 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Only the selected visible client interrupts for a current, approvable list. Failed, expired and superseded lists cannot present. |
| AC-02 | x (tasks) | met | Concurrent hosts never stack dialogs or share typed input. Other requests remain available in Settings. Later addresses only the displayed host. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && HOME=/Users/an… |  |
| T-02 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && HOME=/Users/an… |  |
| T-03 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && HOME=/Users/an… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
