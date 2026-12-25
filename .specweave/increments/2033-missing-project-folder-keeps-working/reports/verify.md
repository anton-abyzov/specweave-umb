# Verify — 2033-missing-project-folder-keeps-working

PASS · 2026-12-25T03:25:08.885Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (17s)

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
Ran 13 tests in 16.798s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.412s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.121s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@1472f427ddec (21 passing checks): https://github.com/anton-abyzov/persi/actions/runs/51698800575/job/159822137762
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@1472f427ddec (21 passing checks): https://github.com/anton-abyzov/persi/actions/runs/51698800575/job/159822137762
```

## Acceptance criteria

7/7 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A coordinator turn in a project whose folder is missing (deleted, a dangling symlink, or a path on an absent drive) completes, for a project with and without saved folders or repositories, and for a coordinator thread that already existed |
| AC-02 | x (tasks) | met | A root thread and a routine in that project run in the app-managed folder, and each turn tells the agent the project folder path, why it is unavailable (link target or first absent path), where it runs now, and that repository files are not there and must not be recreated or cloned there |
| AC-03 | x (tasks) | met | Nothing is created or written at the missing path or its link target by a turn, a routine tick, a launch or an editor save; after the folder returns, the next turn of the same thread runs in it with its conversation intact, with no action by the user; a folder the server cannot read (permission denied, I/O error) does not fall back; the failure names that cause |
| AC-04 | x (tasks) | met | A thread in its own worktree keeps running when the project folder is missing and its worktree is present; a worktree thread whose folder and owning repository are both gone still stops with `workspace_missing`; a new worktree launch that needs the missing project folder is refused before a thread is created, naming the path and the way back; a launch in the project folder works; a routine's check command does not run in the app folder and is recorded as deferred, not failed |
| AC-05 | x (tasks) | met | Runs that failed with `workspace_missing` do not count toward the failure breaker, so a routine with an existing streak of them runs on its next tick with no migration; three provider failures still pause a thread, with or without folder failures between them; a queue held by a `workspace_missing` failure is released by itself on the next routine tick once the thread's folder resolves; a person's Stop and a Resolve hold stay |
| AC-06 | x (tasks) | met | The project banner says where work runs now, names the link target or the absent drive, offers Relink and Try again, and offers Clone again only when a saved repository URL identifies the project's repository and the parent folder exists; it rechecks by itself while the folder is missing; the coordinator failure card and the thread error banner for a missing project folder offer Relink and Try again, do not offer Switch model, and recognise failures stored before this release; these UI states are checked headless |
| AC-07 | x (tasks) | met | Existing projects get all of the above with no manual step and no stored row rewritten |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antons-macbook-m4max | PR #2028; focused tests pass in the verification copy (58 f… |  |
| T-02 | done | claude@antons-macbook-m4max | PR #2028; focused tests pass in the verification copy (58 f… |  |
| T-03 | done | claude@antons-macbook-m4max | PR #2028; focused tests pass in the verification copy (58 f… |  |
| T-04 | done | claude@antons-macbook-m4max | PR #2028; focused tests pass in the verification copy (58 f… |  |
| T-05 | done | claude@antons-macbook-m4max | PR #2028; focused tests pass in the verification copy (58 f… |  |
| T-06 | done | claude@antons-macbook-m4max | PR #2028; focused tests pass in the verification copy (58 f… |  |
| T-07 | done | claude@antons-macbook-m4max | PR #2028; focused tests pass in the verification copy (58 f… |  |
| T-08 | done | claude@antons-macbook-m4max | missing-folder-check.mjs passes headless; screenshots in re… |  |
| T-09 | done | claude@antons-macbook-m4max | PR 2028 merged fd0c9f766; released in Persi 1.3.32; coordin… |  |

9/9 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
