# Verify — 2030-persi-desktop-cpu-5x

PASS · 2026-12-25T22:14:02.782Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (33s)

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
Ran 13 tests in 32.850s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (2s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 1.685s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (1s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.712s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@d680c876d7ea (32 passing checks): https://github.com/anton-abyzov/persi/actions/runs/51820003555/job/160232626110
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@d680c876d7ea (32 passing checks): https://github.com/anton-abyzov/persi/actions/runs/51820003555/job/160232626110
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | On the same seeded workload (a project with about 2,500 unarchived threads, its page open, several tasks streaming), the window process uses at least 5 times less CPU per minute than 1.3.29. The measured ratio is reported whatever it is. |
| AC-02 | x (tasks) | met | On that workload background updates cause no main-thread block over 200 ms in the median run, and the time from clicking a thread to its content showing (median and 95th percentile) is reported for both builds and is lower. |
| AC-03 | x (tasks) | met | On that workload each server event reaches the window once, provider-status bytes per minute fall at least 5 times, and server CPU per minute is reported for both builds and is lower. |
| AC-04 | x (tasks) | met | Statuses, groups, counts, attention, mention links and pull request chains are identical to the old calculation for generated thread sets, and a changed thread still shows its change. |
| AC-05 | x (tasks) | met | JavaScript heap and process memory on that workload are not higher than in 1.3.29, a running thread left open does not keep its old renders in memory, and heap sampling stops by itself. |
| AC-06 | x (tasks) | met | After the scheduled release the installed build on M5 is measured with the same tools as the 1.3.29 capture, and the before and after report is saved. |
| AC-07 | x (tasks) | met | A settings change while a write transaction runs never stops the server: a test with the real settings service, file watcher and database passes, and the log names a transaction that keeps the database write lock. |
| AC-08 | x (tasks) | met | On a Mac where agents keep every core busy, the server's main thread gets the CPU time it asks for (share of a core and thread-open time reported before and after), the agents keep their ordinary rank, and a Mac that refuses the new start command still starts its server. An agent that lists, launches, routes, delegates or reviews threads never makes the server read every thread again: a call on 5,000 threads takes at least 20 times less server CPU than before, returns what a full read returns, shows a thread saved just before the call, and lists archived threads when asked. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | test -s .specweave/increments/2030-persi-desktop-cpu-5x/rep… |  |
| T-02 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-03 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode/apps/web && node … |  |
| T-04 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode/apps/web && node … |  |
| T-05 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode/apps/web && node … |  |
| T-06 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-07 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-08 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode/apps/web && node … |  |
| T-09 | done | claude@anton-m5max-proled | test -s .specweave/increments/2030-persi-desktop-cpu-5x/rep… |  |
| T-10 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode/apps/web && node … |  |
| T-11 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-12 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-13 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-14 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-15 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-16 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-17 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-18 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-19 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-20 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |

20/20 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
