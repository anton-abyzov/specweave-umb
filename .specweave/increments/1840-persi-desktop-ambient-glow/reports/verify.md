# Verify — 1840-persi-desktop-ambient-glow

PASS · 2026-12-12T21:47:29.748Z · commands from config testing.commands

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
Ran 13 tests in 10.858s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.303s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.093s

OK
recorded
```

- Working directory: . (explicit)
### `node .specweave/increments/1840-persi-desktop-ambient-glow/reports/check.mjs` → exit 0 (0s)

```
dark0 13.38 8.89 7.47 9.69 4.51 6.62
dark1 9.38 6.23 5.23 6.79 4.51 6.62
dark2 7.73 5.13 4.31 5.60 4.26 6.62
light0 13.44 7.19 6.55 5.29 4.00 6.11
light1 10.31 5.52 5.03 4.05 3.43 6.11
light2 8.86 4.74 4.32 3.48 3.18 6.11
```

## Acceptance criteria

3/3 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A reader can compare current and proposed layouts in light and dark, adjust the light and see an opaque version. |
| AC-02 | x (tasks) | met | The study exposes keyboard focus, selection, thread content, composer and settings with named controls. |
| AC-03 | x (tasks) | met | The review includes measured text and control contrast, component decisions and a reversible rollout. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antonm5axproled | node .specweave/increments/1840-persi-desktop-ambient-glow/… |  |

1/1 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
