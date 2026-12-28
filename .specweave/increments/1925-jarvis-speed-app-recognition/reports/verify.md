# Verify — 1925-jarvis-speed-app-recognition

PASS · 2026-12-18T03:06:20.064Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (11s)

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
Ran 13 tests in 10.655s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.304s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.097s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@8d402c936d33 (22 passing checks): https://github.com/anton-abyzov/persi/actions/runs/50212442065/job/154866090767
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@8d402c936d33 (22 passing checks): https://github.com/anton-abyzov/persi/actions/runs/50212442065/job/154866090767
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Explicit quick, faster, ultrafast and swarm instructions request the fastest allowed plan tier for this task. Ordinary requests, quoted content and negations preserve the saved selection. |
| AC-02 | x (tasks) | met | Resolve spoken app variants against installed bundles, preserve exact names and ties, and keep urgent simple commands local. |
| AC-03 | x (tasks) | met | A requested fast project launch overlaps independent app and project reads. Disk search stays conditional. UI effects retain their existing gates and order. |
| AC-04 | x (tasks) | met | Explicit parallel requests can queue a reviewed slide or document task while Jarvis works in the foreground. Only a physical Send submits. Cancellation and stale requests cannot start work. |
| AC-05 | x (tasks) | met | Explicit Guide watching samples a visible Photo Booth window serially, skips duplicate frames, stops on target change or budget, and never acts. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antons-macbook-m4max | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-02 | done | codex@antons-macbook-m4max | cd repositories/anton-abyzov/specwithcode && HOME="$S/home"… |  |
| T-03 | done | codex@antons-macbook-m4max | cd repositories/anton-abyzov/specwithcode && HOME=/Users/an… |  |
| T-04 | done | codex@antons-macbook-m4max | cd repositories/anton-abyzov/specwithcode && HOME=/Users/an… |  |
| T-05 | done | codex@antons-macbook-m4max | cd repositories/anton-abyzov/specwithcode && HOME=/Users/an… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
