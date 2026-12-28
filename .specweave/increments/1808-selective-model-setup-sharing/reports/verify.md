# Verify — 1808-selective-model-setup-sharing

PASS · 2026-12-11T23:11:29.867Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (10s)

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
Ran 13 tests in 10.107s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.269s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
............recorded
.....
----------------------------------------------------------------------
Ran 17 tests in 0.083s

OK
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@8aa24828037c (16 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/48892817424/job/150371097837
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@8aa24828037c (16 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/48892817424/job/150371097837
```

## Acceptance criteria

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | From any machine, a user can share its setup (or another connected machine's setup) with one specific machine, any chosen subset of machines, or all paired machines, with diffs shown only for machines that will receive changes. |
| AC-02 | x (tasks) | met | Once sharing is active (whether fleet-wide or selective), a user can switch between `All machines` and `Selected machines` or add and remove individual machines directly from the shared model setup card without losing excluded machines' local settings. |
| AC-03 | x (tasks) | met | Edits on any member machine propagate concurrently to every other member machine (including offline members when they reconnect), while excluded machines neither receive shared writes nor overwrite the shared group with their own local edits. |
| AC-04 | x (tasks) | met | Rejoining a previously excluded machine after it edited its local tracks applies the shared group's current setup onto that machine without publishing its diverged local tracks over the group. |
| AC-05 | x (tasks) | met | Mixed-version fleets stay safe: older servers without `target` support ignore the new exchange field without HTTP 400 errors, excluded peers are never pushed `enabled: true` + `sections` by updated senders, and online older machines excluded from the UI keep their local settings via `localOnly`. |
| AC-06 | x (tasks) | met | On a machine outside an active selective group, the Models settings card clearly states that the machine keeps its own setup and offers one-click `Join shared setup` or `Share this machine's setup instead`. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | antigravity@antonm5axproled | pnpm --dir repositories/anton-abyzov/specwithcode/packages/… |  |
| T-02 | done | antigravity@antonm5axproled | pnpm --dir repositories/anton-abyzov/specwithcode/apps/serv… |  |
| T-03 | done | antigravity@antonm5axproled | pnpm --dir repositories/anton-abyzov/specwithcode/apps/web … |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
