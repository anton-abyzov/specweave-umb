# Verify — 1845-persi-ambient-appearance

PASS · 2026-12-13T08:01:40.170Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (24s)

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
Ran 13 tests in 23.389s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.656s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.170s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@95ecbc604578 (17 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/49082982939/job/150986599116
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@95ecbc604578 (17 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/49082982939/job/150986599116
```

## Acceptance criteria

3/3 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | Appearance offers Off, Subtle and Rich. Older profiles decode to Off and the setting survives reload and reset. |
| AC-02 | x | met | Both default appearances use the same inset spacing, readable chat typography, selected row marker and visible keyboard focus. Custom themes and opaque or high contrast preferences retain solid panes. |
| AC-03 | x | met | Headless evidence covers light and dark with measured text contrast, keyboard, scaling and layout checks on real renderer content. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && pnpm exec vp t… |  |

1/1 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
