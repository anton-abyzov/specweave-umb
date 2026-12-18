# Verify — 1447-machine-filter-includes-remote-workers

PASS · 2026-12-01T04:00:01.420Z · commands from config testing.commands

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
Ran 13 tests in 10.724s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.419s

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
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (898s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD 5acc0695d45 against origin/main (merge base 8b381ad512c); logs in /tmp/swc/studio-pr-gate.VU8eCw
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          4
typecheck                                    pass         63
fleet                                        pass        228
apps/chrome-extension                        pass          2
apps/desktop                                 pass         19
apps/marketing                               pass          1
apps/mobile                                  pass         15
apps/web                                     pass        388
infra/relay                                  pass         25
oxlint-plugin-studio                         pass         12
packages/client-runtime                      pass         22
packages/contracts                           pass          7
packages/effect-acp                          pass          5
packages/effect-codex-app-server             pass          2
packages/shared                              pass         18
packages/ssh                                 pass          6
packages/tailscale                           pass          1
scripts                                      pass         78
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 896s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (1137s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.xT8mxnNtZn

Running the server suite as 6 shards; logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.xT8mxnNtZn
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       987.1    246    3508        0
2      0       798.5    260    3670        0
3      0       985.9    262    3321        0
4      0       790.3    262    3579        0
5      0      1136.4    262    4302        0
6      0      1076.3    263    3332        0
Server shards: passed in 1136.4s
```

## Acceptance criteria

4/4 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | When a project's `allThreads` belong to one machine and it has active unrepresented remote workers on another machine, the Threads pane displays the machine filter bar listing `All` and every machine (both thread machines and remote worker machines) with accurate open counts. |
| AC-02 | x (tasks) | met | Selecting a machine that only has active remote worker cards filters the thread list to that machine (showing only that machine's remote worker cards via `renderNotice`) and does not show the "No thread matches these filters." empty state while at least one remote worker card matches the active machine filter. |
| AC-03 | x (tasks) | met | Selecting a different machine while a remote worker on another machine has `waiting` status displays the waiting indicator dot on that remote worker's machine chip, and remote workers already represented in `allThreads` (linked projects) are not double-counted. |
| AC-04 | x (tasks) | met | Unit tests in `apps/web/src/components/studio/shell/ThreadsPane.test.tsx` and `apps/web/src/studio/threadMachineFilter.test.ts` pass, typecheck passes, and a headless screenshot of the rendered Threads pane with the machine filter bar is saved under this increment's `reports/` folder. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | copilot@antons-macbook-m4max | Commit 55739e6c0 in anton-abyzov/specwithcode#823: mergeMac… |  |
| T-02 | done | copilot@antons-macbook-m4max | 40/40 unit tests passing in apps/web, tsc --noEmit exit 0, … |  |

2/2 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
