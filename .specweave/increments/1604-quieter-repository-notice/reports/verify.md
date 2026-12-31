# Verify — 1604-quieter-repository-notice

PASS · 2026-12-29T04:42:35.344Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (15s)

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
Ran 13 tests in 14.467s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.436s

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
Verified by green GitHub CI on anton-abyzov/persi@4d1c746ea044 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52411416248/job/162127269568
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@4d1c746ea044 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52411416248/job/162127269568
```

## Acceptance criteria

7/7 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A thread with its own worktree gets no notice about folders that are behind. Real problems still show there as a warning. |
| AC-02 | x (tasks) | met | A thread in the project folder gets one line, such as "14 folders are behind origin. Nothing was changed.". On the web it is grey, not a warning, and a click shows each folder with its branch and how many commits it is behind. The mobile app shows the same one line. |
| AC-03 | x (tasks) | met | No text says "another thread is working in it" or "Didn't update". A clean folder says how many commits it is behind, whether or not a thread runs in it. |
| AC-04 | x (tasks) | met | Each folder and reason is mentioned at most once in 24 hours per project. Changed counts or branch names do not repeat it, and neither does an app restart. A new folder or reason is mentioned alone. |
| AC-05 | x (tasks) | met | An origin that cannot be reached, a folder Git could not check and a check that ran past 30 seconds stay visible as warnings, in their own row, with the same 24-hour rule. |
| AC-06 | x (tasks) | met | The first turn still only fetches: branch, index and files stay as they were. |
| AC-07 | x (tasks) | met | The change is merged and in a released app version. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode/apps/server && PA… |  |
| T-02 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode/apps/web && PATH=… |  |
| T-03 | done | claude@antonm5axproled | test -s .specweave/increments/1604-quieter-repository-notic… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
