# Verify — 1744-test-suite-signal-cleanup

FAIL · 2026-12-29T15:53:12.694Z · commands from config testing.commands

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
Ran 13 tests in 9.376s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.380s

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
Verified by green GitHub CI on anton-abyzov/persi@247b5f636545 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52552789748/job/162606191686
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@247b5f636545 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52552789748/job/162606191686
```

## Acceptance criteria

11/11 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | `reports/baseline.md` records executed test counts, file counts and wall time per package from a full `Checks` dispatch on `main`, and a flake ledger (test, failures, runs, cause) from at least 600 `Checks` runs. |
| AC-02 | x (tasks) | met | `reports/rubric.md` states the keep bar and the delete categories; every audit lane applies it unchanged. |
| AC-03 | x (tasks) | met | every deleted test case or file has one ledger row (file, describe path, title, category, one-line reason) under `reports/ledger/`, each file under 1,500 lines. |
| AC-04 | x (tasks) | met | deletions are applied by a script that matches the TypeScript AST on (describe path, title, occurrence), not by hand edits; the script and its inventory mode live in `scripts/studio-verify/test-audit/`. |
| AC-05 | x (tasks) | met | before any lane merges, a reviewer from another model family re-reads every cut in auth, permissions and secrets, persistence and migrations, orchestration and event sourcing, git and worktree safety, handoff and fleet sync, and provider protocol; every restored sole guard is listed in `reports/over-cut-review.md`. |
| AC-06 | x (tasks) | met | each flaky test in the baseline ledger is fixed (event wait, private temp folder, no wall clock) or deleted with a reason; none is retried or given a longer timeout. |
| AC-07 | x (tasks) | met | every folder under `apps/web/tests/` and every verifier under `scripts/studio-verify/` is either run by a workflow or documented command that still passes, or deleted with a ledger row. |
| AC-08 | x (tasks) | met | every skipped or todo test is deleted, fixed, or carries a `// quarantine: <issue> <why>` line. |
| AC-09 | x (tasks) | met | `docs/internals/testing.md` in the app repository states the keep bar and the waiting rules; `AGENTS.md` and the PR template point to it; lint rules (written fresh for this repository) reject new sleeps, wall-clock deltas, per-test timeouts, retries and unreasoned skips in tests, with a baseline for what remains. |
| AC-10 | x (tasks) | mixed | a full `Checks` dispatch on each purge branch is green before its merge, and one on `main` after the last merge; typecheck gate and `knip:check` pass. |
| AC-11 | x (tasks) | met | `reports/final-report.md` gives before and after counts, wall time and flake rate per package, the PR list, restored guards and tests added. |

### AC guidance warnings (non-blocking)

- 11 acceptance criteria exceed the recommended cap of 8 verifiable product outcomes; trim or split the increment

### Accepted skips (not verified)

- AC-10 check `green-full-run-before-each-merge` — Twelve cleanup branches merged without a green full test run first. A missed run cannot be made up. Accepted as a limit, not a pass.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T15:29:54.608Z; authorization: Relayed by the project coordinator and the board owner thread on December 29, 2026: "Where non-core scope can reasonably be narrowed, explicitly record the accepted limits and unverified work instead of claiming it passed. Preserve core/security criteria, real-device proof, known failures and explicit holds." (recorded by claude@anton-m5max-proled at 2026-12-29T15:29:54.611Z)

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | test -s .specweave/increments/1744-test-suite-signal-cleanu… |  |
| T-02 | done | claude@antonm5axproled | node scripts/studio-verify/test-audit/inventory.mjs package… |  |
| T-03 | done | claude@antonm5axproled | merged app PRs: T-02 #1448 25a8793f9 and #1454; T-03 #1455 … |  |
| T-04 | done | claude@antonm5axproled | app PR #1457 merged 63546add6; apps/web/tests 196 folders/1… |  |
| T-05 | done | claude@antonm5axproled | PRs #1445 99a32f4a1, #1452 2a41c370f (Test-signal lint step… |  |
| T-06 | done | claude@antonm5axproled | PR #1465 merged as fe852e37e; dispatch run 48428932617 gree… |  |
| T-07 | done | claude@antonm5axproled | #1463 8bf76f35e and #1464 d9aa1bcb6 merged on green PR chec… |  |
| T-08 | done | claude@antonm5axproled | PRs #1477 00614f2534, #1479 74f29f762f, #1480 6808a3e926, #… |  |
| T-09 | done | codex@antonm5axproled | Merged #1467 cf76635e9 and #1497 0c4ba6095. Full Checks 484… |  |
| T-10 | done | claude@antonm5axproled | gh run view 48417534111 -R anton-abyzov/specwithcode --json… |  |
| T-11 | done | claude@antonm5axproled | #1466 #1468 #1469 #1470 #1474 #1475 #1476 merged on green C… |  |
| T-12 | done | codex@antonm5axproled | All 1,976 candidates matched both clear verdicts. reports/o… |  |
| T-13 | done | claude@anton-m5max-proled | Full Checks dispatch on main is green: https://github.com/a… |  |
| T-14 | done | codex@antonm5axproled | Merged dbb1831cc via #1615. All 35 focused tests, lint, for… |  |
| T-15 | done | codex@antonm5axproled | Merged dbb1831cc via #1615. All 35 focused tests, lint, for… |  |

15/15 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
