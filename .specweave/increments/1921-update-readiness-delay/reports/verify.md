# Verify — 1921-update-readiness-delay

PASS · 2026-12-29T04:41:17.753Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (14s)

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
Ran 13 tests in 13.787s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.515s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.132s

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

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | Guard incoming routine writes with update admission while allowing status requests. Verify refusal and retry with a synthetic peer and install gate. |
| AC-02 | x | met | Prevent identical routine reconciliation writes from changing runner timestamps or definition rows. Exercise unchanged and changed records against synthetic SQLite through the runner record API. |
| AC-03 | x | met | Once a phase exhausts its estimate, show elapsed progress without the frozen remaining time. Exercise combined and service-only updates in the web view tests. |
| AC-04 | x | met | Distinguish snapshot failure after service readiness from a service startup timeout. Record attempt count and failure class without row contents. Verify on the synthetic helper. |
| AC-05 | x | met | Compare historical receipts, preserve logs and report limits of attribution. Keep every database continuity and rollback check intact. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-02 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-03 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-04 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-05 | done | claude@antons-macbook-m4max-149 | reports/install-delay.md compares helper durations for 1.2.… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
