# Verify — 1606-simpler-machine-allow

PASS · 2026-12-28T15:00:06.693Z · commands from config testing.commands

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
Ran 13 tests in 10.443s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.528s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.118s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@377464c15cdd (47 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52317162111/job/161803141232
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@377464c15cdd (47 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52317162111/job/161803141232
```

## Acceptance criteria

7/7 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | On a machine card whose incoming line offers the first-time "Allow…", pressing it opens Connection details, brings the allow step into view and opens the same confirm dialog that the step's "Allow {machine}" button opens. Confirm grants the access. Two presses in total. |
| AC-02 | x (tasks) | met | When the allow step cannot run (not connected, a code is waiting, Manage access missing, not the desktop app), the row's "Allow…" opens Connection details and focuses the step, which says why. No dialog opens and nothing is granted. |
| AC-03 | x (tasks) | met | The confirm dialog, the access level sent and the calls made are the same as pressing "Allow {machine}" in Connection details. The level is the one selected in the step (Full access by default, as today). |
| AC-04 | x (tasks) | met | After a grant succeeds from this card, a success toast names both machines, the level and the end date or "renews by itself". After it fails, an error toast carries the same message shown under the button. |
| AC-05 | x (tasks) | met | An active incoming line whose worker sign-in does not renew shows "until {date}" with the earlier of the sign-in's end and the owner's time limit, instead of "until you stop it". |
| AC-06 | x (tasks) | met | An allowed outgoing line that renews shows "renews by itself"; one that does not keeps "until {date}". |
| AC-07 | x (tasks) | met | New phrases exist in every phrase file the app ships, and the settings tests, web typecheck and lint pass. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode/apps/web && env -… |  |
| T-02 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode/apps/web && env -… |  |
| T-03 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode/apps/web && env -… |  |
| T-04 | done | claude@anton-m5max-proled | PR 1207 merged as d6d23fcc25765e463a0f286ba5444286e3838169;… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
