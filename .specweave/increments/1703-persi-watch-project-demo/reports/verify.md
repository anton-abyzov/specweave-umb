# Verify — 1703-persi-watch-project-demo

PASS · 2026-12-07T19:12:17.013Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (8s)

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
Ran 13 tests in 7.986s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.312s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.073s

OK
recorded
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | The research identifies the reference, describes observed beats and separates inference from footage. |
| AC-02 | x (tasks) | met | The timed shooting script connects one wrist request to two distinct model contributions and a visible result. |
| AC-03 | x (tasks) | met | The recording plan maps real sources and audio tracks to the script. |
| AC-04 | x (tasks) | met | The prototype plays a speech-responsive animation and can be previewed locally. |
| AC-05 | x (tasks) | met | Security claims distinguish documented Anthropic behavior, Persi implementation and remaining verification. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antonm5axproled | test -s .specweave/increments/1703-persi-watch-project-demo… |  |
| T-02 | done | codex@antonm5axproled | test -s .specweave/increments/1703-persi-watch-project-demo… |  |
| T-03 | done | codex@antonm5axproled | test -s .specweave/increments/1703-persi-watch-project-demo… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
