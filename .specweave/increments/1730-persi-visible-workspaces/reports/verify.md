# Verify — 1730-persi-visible-workspaces

PASS · 2026-12-09T08:03:17.270Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (15s)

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
Ran 13 tests in 14.927s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.519s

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
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (1117s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD 38aefbb65 against origin/main (merge base 9f31e20ae); logs in /var/folders/jx/h60xy9hx45744vg4cqhx842r0000gn/T//studio-pr-gate.KNClYJ
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          5
typecheck                                    pass         60
fleet                                        pass        365
apps/chrome-extension                        pass          1
apps/desktop                                 pass         28
apps/marketing                               pass          1
apps/mobile                                  pass         25
apps/web                                     pass        441
infra/relay                                  pass         31
oxlint-plugin-studio                         pass         14
packages/client-runtime                      pass         31
packages/contracts                           pass          8
packages/effect-acp                          pass          6
packages/effect-codex-app-server             pass          1
packages/shared                              pass         23
packages/ssh                                 pass          7
packages/tailscale                           pass          1
scripts                                      pass         68
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 1116s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@38aefbb656ab (11 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/48236517162/job/148080577752
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | With the installed data folder (`~/.specwithcode`), a project with no folder runs in `~/Persi/Projects/<id>`; any other data folder keeps `<data folder>/project-workspaces/<id>`, and `SPECWITHCODE_MANAGED_WORKSPACES_DIR` overrides both for checks. |
| AC-02 | x (tasks) | met | At server start, each real folder in the old root moves to the new root by rename and leaves a link at the old path; running it again changes nothing; an existing target or a link is never overwritten or merged; a rename that cannot happen (another disk, permission) leaves the data in place and links the new path to it, so nothing is lost and both paths open the same files. |
| AC-03 | x (tasks) | met | After the move, a Claude thread of that project continues with its history: its transcript is copied to the new folder's Claude project folder, and cached agent processes still in the old folder are released. |
| AC-04 | x (tasks) | met | The old and new roots are both treated as app-managed: attaching either (or a folder inside it) as a project folder is refused, and a client that echoes either path back for a folderless project is accepted. |
| AC-05 | x (tasks) | met | No agent or script moves M5's live folders by hand; the move happens only when the released app starts. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | PR #1428 merged; CI green on 38aefbb65 HEAD 2e2ceb495c |  |
| T-02 | done | claude@antonm5axproled | PR #1428 merged; CI green on 38aefbb65 HEAD 2e2ceb495c |  |

2/2 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
