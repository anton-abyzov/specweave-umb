# Verify — 1591-window-and-page-restore

PASS · 2026-12-01T21:16:45.664Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (8s)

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
Ran 13 tests in 8.132s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.381s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.080s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (859s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD e6c82ace998 against origin/main (merge base 8b381ad512c); logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T//studio-pr-gate.humbN2
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          6
typecheck                                    pass         48
fleet                                        pass        226
apps/chrome-extension                        pass          1
apps/desktop                                 pass         25
apps/marketing                               pass          0
apps/mobile                                  pass         22
apps/web                                     pass        387
infra/relay                                  pass         18
oxlint-plugin-studio                         pass          9
packages/client-runtime                      pass         16
packages/contracts                           pass          5
packages/effect-acp                          pass          3
packages/effect-codex-app-server             pass          1
packages/shared                              pass         14
packages/ssh                                 pass          7
packages/tailscale                           pass          0
scripts                                      pass         69
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 858s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (831s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.sh7TMwcDn2

Running the server suite as 6 shards; logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.sh7TMwcDn2
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       441.9    247    3374        0
2      0       647.6    261    3771        0
3      0       792.5    263    3664        0
4      0       650.3    262    3485        0
5      0       831.1    263    4009        0
6      0       749.2    264    3492        0
Server shards: passed in 831.1s
```

## Acceptance criteria

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A window saved in full screen whose saved monitor is missing at launch opens maximized on the display it lands on. Its saved full screen and monitor are kept. When that monitor appears, through `display-added` or `display-metrics-changed`, the window moves there and goes back into full screen. |
| AC-02 | x (tasks) | met | A window that was maximized when it entered full screen is saved as maximized as well as full screen. After a restart it is maximized under full screen, so leaving full screen, or a full-screen restore that cannot happen, leaves it maximized. |
| AC-03 | x (tasks) | met | Once a quit has begun (Quit, an update install or a relaunch), a window closing does not save its placement again. The placement saved when the quit began is the one the next launch reads. An update install that fails and keeps the app running saves changes again. |
| AC-04 | x (tasks) | met | After any restart, including an update restart, the main window opens what was on screen: the same project with the same open thread, the same thread, or the same page (a Settings section, Usage, Pull requests, Status, Releases, Design). A reload or a launch that already names a route keeps that route. Pairing, Connect, Welcome, screen viewers and installed page windows are never saved or reopened, and project windows keep their own project. |
| AC-05 | x (tasks) | met | When the saved place is gone, the window falls back instead of showing a problem page. A thread that no longer exists opens its project, or Overview. A project that is gone opens Overview. The fallback is decided only after the app has finished loading, and never while it is still loading. |
| AC-06 | x (tasks) | met | Unit tests cover AC-01 to AC-05, the desktop and web suites for the touched files pass, and the app PR is merged with CI green. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | PR #1175 merged d8cea89c3; reports/delivery.md HEAD c02f38f… |  |
| T-02 | done | claude@antonm5axproled | PR #1175 merged d8cea89c3; reports/delivery.md HEAD c02f38f… |  |
| T-03 | done | claude@antonm5axproled | PR #1175 merged d8cea89c3; reports/delivery.md HEAD c02f38f… |  |
| T-04 | done | cli@antons-macbook-m4max | PR #1177 merged 4bc67676311f416d12d25cd45def18763c0094f7; d… |  |
| T-05 | done | cli@antons-macbook-m4max | PR #1177 merged 4bc67676311f416d12d25cd45def18763c0094f7; d… |  |
| T-06 | done | cli@antons-macbook-m4max | PR #1177 merged 4bc67676311f416d12d25cd45def18763c0094f7; d… |  |
| T-07 | done | cli@antons-macbook-m4max | PR #1177 merged 4bc67676311f416d12d25cd45def18763c0094f7; w… |  |
| T-08 | done | cli@antons-macbook-m4max | PR #1177 merged 4bc67676311f416d12d25cd45def18763c0094f7; w… |  |
| T-09 | done | cli@antons-macbook-m4max | PR #1177 merged 4bc67676311f416d12d25cd45def18763c0094f7; w… |  |
| T-10 | done | cli@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-11 | done | cli@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-12 | done | cli@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-13 | done | cli@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-14 | done | cli@antons-macbook-m4max | PR https://github.com/anton-abyzov/specwithcode/pull/1196 m… |  |
| T-15 | done | cli@antons-macbook-m4max | PR https://github.com/anton-abyzov/specwithcode/pull/1196 m… |  |
| T-16 | done | cli@antons-macbook-m4max | PR https://github.com/anton-abyzov/specwithcode/pull/1196 m… |  |
| T-17 | done | cli@antons-macbook-m4max | PR https://github.com/anton-abyzov/specwithcode/pull/1196 m… |  |
| T-18 | done | cli@antons-macbook-m4max | PR https://github.com/anton-abyzov/specwithcode/pull/1196 m… |  |

18/18 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
