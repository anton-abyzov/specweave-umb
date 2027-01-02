# Verify — 1933-single-dock-icon-mac-update

PASS · 2026-12-18T09:13:59.133Z · commands from config testing.commands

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
Ran 13 tests in 10.891s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.370s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.075s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by checks-run receipt checks-receipt.json on clean HEAD 3f1bc97c2e05
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by checks-run receipt checks-receipt.json on clean HEAD 3f1bc97c2e05
```

## Acceptance criteria

4/4 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | An installed packaged Mac app requests the single-instance lock after its profile folder is set; a second launch with the same profile quits before startup and the first Persi comes forward through its `second-instance` handler. |
| AC-02 | x | met | A disk-image or translocated copy shows its install dialogs first and takes the lock afterwards; if another Persi with this profile holds it, the copy quits. |
| AC-03 | x | met | Windows, Linux and development builds keep today's behaviour; a second profile still runs side by side. |
| AC-04 | x | met | `docs/studio/mac-self-install.md` explains the lock and gives steps for existing duplicate icons that never risk the user's pinned apps. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | PR #1795 merged as aa7786bcb1; CI 26/26 green on 3f1bc97c2e… |  |
| T-02 | done | claude@antonm5axproled | PR #1795 merged as aa7786bcb1; CI 26/26 green on 3f1bc97c2e… |  |

2/2 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
