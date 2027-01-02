# Verify — 1940-mac-service-resource-monitor

PASS · 2026-12-29T21:36:58.930Z · commands from config testing.commands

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
Ran 13 tests in 11.194s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.464s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.113s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@ae5ad315cd32 (52 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52508349345/job/162476782931
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@ae5ad315cd32 (52 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52508349345/job/162476782931
```

## Acceptance criteria

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A direct child of the service, owned by the service's user, whose executable is exactly `<install root>/releases/<20 hex>/resource-monitor/darwin-(arm64\|x64)/studio-resource-monitor` of the running release, with nothing beneath it, is set apart in `_owned_tree`: never work, never in `passing`, never stopped or waited for. At most one. |
| AC-02 | x (tasks) | met | The same process is refused, as today, when any part differs: another path or release folder, another user, not a direct child, a child beneath it, a second copy, or the same basename elsewhere. Tests cover each case. |
| AC-03 | x (tasks) | met | `idle_provider_trees`, the page-mode proof after a restart (`update_apply.py`), the reap inventory and `update_service.py` `descendant_names` treat the set-apart helper consistently; the existing quiescence, page-mode and update tests pass unchanged apart from added cases. |
| AC-04 | x (tasks) | met | The agent release with AC-01 to AC-03 is confirmed installed (agent record version) on every Mac that runs the service from the archive, by a supported read, before phase 2 merges. The confirmation names each machine and version. |
| AC-05 | x (tasks) | met | `release.sh` builds the macOS helper and `bundle.mjs` carries it in the macOS archive; `bundle.mjs` no longer accepts `--no-resource-monitor`; `verify-bundle.mjs` requires the helper on every platform and takes a reading from the macOS one. |
| AC-07 | x (tasks) | met | Each phase has an independent review by Gemini 4 Neon with no open high finding and green required CI before merge. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | reports/t01-update-path.md; test-update-agent-refresh.py 30… |  |
| T-02 | done | claude@antonm5axproled | PR anton-abyzov/persi#1813 merged c63ace1013; test-quiescen… |  |
| T-03 | done | claude@antonm5axproled | Gemini 4 Neon reviews reports/reviews/review-pr1813-gemini-… |  |
| T-04 | done | claude@antonm5axproled | All four services installFinalized on 1.3.13, floor 1.3.6, … |  |
| T-05 | done | claude@antonm5axproled | PR #1839 squash-merged as 0bcd0c9a51 on December 19, 2026 a… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
