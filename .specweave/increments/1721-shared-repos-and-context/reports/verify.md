# Verify — 1721-shared-repos-and-context

PASS · 2026-12-08T23:22:10.221Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (9s)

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
Ran 13 tests in 9.101s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.314s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.092s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@5443fea21839 (13 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/48180117404/job/147900132742
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@5443fea21839 (13 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/48180117404/job/147900132742
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A design report names what the app does today with code citations, gives the project, repository and subject model with a diagram, and lists the owner decisions with recommended options. |
| AC-02 | x (tasks) | met | A thread's environment section lists each of its project's repositories that another project on the same machine also uses, matched by `owner/name` not path, naming those projects; linked copies of the same project, the personal assistant, chats, archived and deleted projects are left out, and nothing is added when nothing is shared. |
| AC-03 | x (tasks) | met | A project whose only extra context is a shared repository still gets that paragraph instead of the bare-project snapshot. |
| AC-04 | x (tasks) | met | Project settings shows "Where it runs" (each machine's optional folder, Attach, Change, Detach) and the Use worktrees switch first in the Environment tab, not in General; Environment no longer lists the folder and machine a second time; search and every "attach a folder" link open Environment at that row. |
| AC-05 | x (tasks) | met | The design report compares the model with Claude Code's projects and environments, says where the app-managed workspace lives, and proposes a move to a Persi folder that loses no data or session and keeps old paths working; nothing moves before Anton approves it. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | PR #1418 merged 89a8cf057; CI green on 5443fea21 HEAD f623c… |  |
| T-02 | done | claude@antonm5axproled | PR #1418 merged 89a8cf057; CI green on 5443fea21 HEAD f623c… |  |
| T-03 | done | claude@antonm5axproled | PR #1418 merged 89a8cf057; CI green on 5443fea21 HEAD f623c… |  |
| T-04 | done | claude@antonm5axproled | PR #1418 merged 89a8cf057; CI green on 5443fea21 HEAD f623c… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
