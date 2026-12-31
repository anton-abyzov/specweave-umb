# Verify — 2095-web-test-lint

PASS · 2026-12-31T22:21:23.497Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (3s)

```
test_absent_and_idempotent (__main__.SafetyTests.test_absent_and_idempotent) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests.test_dirty_and_untracked_preserved) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests.test_existing_empty_and_atomic_race_preserved) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests.test_final_readback_detects_descendant_and_staging) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests.test_incomplete_runtime_and_release_never_pass) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests.test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests.test_missing_or_diverged_upstream_is_preserved) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests.test_new_and_legacy_clones_fetch_and_track_future_feature) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests.test_offline_bundle_and_bad_digest) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests.test_remote_drift_preserves_old_checkout) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests.test_scoped_transport_preserves_identity_and_rejects_redirects) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests.test_unpushed_commit_preserved) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests.test_unsafe_paths_urls_and_symlinks) ... ok

----------------------------------------------------------------------
Ran 13 tests in 2.716s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.297s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
............recorded
.....
----------------------------------------------------------------------
Ran 17 tests in 0.042s

OK
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@174d62f64287 (60 passing checks): https://github.com/anton-abyzov/persi/actions/runs/53046830361/job/164259454658
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@174d62f64287 (60 passing checks): https://github.com/anton-abyzov/persi/actions/runs/53046830361/job/164261970671
```

## Acceptance criteria

4/4 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | The 26 project workspace scripts parse and use the required Node namespaces without changing asserted values, selectors, paths or browser options. |
| AC-02 | x (tasks) | met | The four capacity and fleet test files use the test runtime and still exercise success and failure paths. |
| AC-03 | x (tasks) | met | The remaining four test files follow both rules and preserve their assertions and cleanup. |
| AC-04 | x (tasks) | met | Full web lint on the patch shows neither target rule failing in the 34 files. Record remaining errors separately. The affected unit tests, web typecheck, independent review and required PR checks pass. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | web-fixture-2095 | App 875db9b7f255c4ed0d80f0143b868a45f1206dbd. Node 22.20.0 … |  |
| T-02 | done | web-fleet-2095 | App b2358a42c at combined f6e2e83ac. All 19 fleet and capac… |  |
| T-03 | done | web-bootstrap-2095 | App f6e2e83ac. All 139 bootstrap, branch and credit tests p… |  |
| T-04 | done | web-lint-integration-1709 | App 69db506304e7c34be14fc92c83fcd366cd08cc4f. 19 successful… |  |
| T-05 | done | web-lint-integration-1709 | 69db506304e7c34be14fc92c83fcd366cd08cc4f. 37 focused tests … |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
