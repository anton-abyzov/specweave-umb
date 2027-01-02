# Verify — 2093-process-ledger-followup

PASS · 2026-12-29T04:41:17.770Z · commands from config testing.commands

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
Ran 13 tests in 13.780s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.520s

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

4/4 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | An open for an unrelated thread returns `{ cleared: true }` immediately without waiting on `recoverySemaphore` while another thread holds the lock (when no `reapBeforeRecovery` is running and no shared or ownerless record matches), and concurrent opens waiting behind a failing `host.readProcesses` share that single failed read while later sequential opens perform a fresh read. |
| AC-02 | x | met | On Windows, when an entry recovered from an unreadable ledger file or directory starts a stop attempt and that open is cancelled during the grace wait, `stopAttempted: true` is already recorded so a follow-up open that observes the survivor alive and then hits unreadable post-stop polls returns `{ cleared: false }`. |
| AC-03 | x | met | On Windows, when `forgetIfStopped` records a matching unreadable-table deferral while an open on the same thread is reading a process table that shows the closing process alive, that open stops or blocks on the live survivor instead of returning `{ cleared: true }`. |
| AC-04 | x | met | On Windows, `isInstalledAppCommand` returns `false` for `dotnet.exe`, `java.exe`, and other CLI runtimes under `Program Files` (so `refreshDescendants` records them and `reapBeforeRecovery` stops them), while returning `true` for GUI launchers (`javaw.exe`, `pythonw.exe`) and installed desktop apps (`chrome.exe`, `Persi.exe`). |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | antigravity@anton-m5max-proled | PR #2184 commit 9b8e543153592472ca33dc53f730bd0aa67bbfc5; 4… |  |
| T-02 | done | antigravity@anton-m5max-proled | PR #2184 commit 9b8e543153592472ca33dc53f730bd0aa67bbfc5; F… |  |

2/2 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
