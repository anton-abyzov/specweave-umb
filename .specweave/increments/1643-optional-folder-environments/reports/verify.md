# Verify — 1643-optional-folder-environments

PASS · 2026-12-28T14:48:28.785Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (29s)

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
Ran 13 tests in 28.479s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.996s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.209s

OK
recorded
```

## Acceptance criteria

2/2 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | A design report compares three or more environment models (fleet machine running the app, plain SSH host with no app, cloud VM the app provisions) on setup, security, cost and what works offline. It cites the code paths that assume `workspaceRoot` today. |
| AC-02 | x | met | The spec records the owner's choice and the ACs for the build increments that follow. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@anton-m5max-proled | test -s .specweave/increments/1643-optional-folder-environm… |  |
| T-02 | done | codex@anton-m5max-proled | grep -q "D-02" .specweave/increments/1643-optional-folder-e… |  |

2/2 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
