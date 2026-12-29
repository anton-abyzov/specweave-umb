# Verify — 2104-requirement-inference-prose-fix

PASS · 2026-12-29T08:09:20.306Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (23s)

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
Ran 13 tests in 23.328s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.556s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
............recorded
.....
----------------------------------------------------------------------
Ran 17 tests in 0.158s

OK
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@52b7879ea513 (63 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52475412535/job/162347687647
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@52b7879ea513 (63 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52475412535/job/162347687647
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Ordinary prose (including noun uses of `run`/`use` and clause-ending adverbs such as `scheduled run alone`, `the run saw`, `its run status`, `the run finished`, `run headless`) produces no inferred or unknown requirements. |
| AC-02 | x (tasks) | met | Standard OS/developer CLI command examples with flags (such as ``Run `curl -s ...` ``, ``run `python3 -I status.py` ``, `On M5 run python3 -B "/path/script.py"`, `run git -C repo status`, `run vitest --run`) and script filenames (`*.py`, `*.sh`, `*.js`, `*.ts`) do not become unknown programs unless given a version constraint or explicit software marker (`Required program:`, `installed`, `.app`, `desktop app`). |
| AC-03 | x (tasks) | met | Names of people in human context (`Spoken requests need Anton at the Mac`, `Needs Alex to confirm`, `Requires Elena's approval`), web services/APIs/dashboards (`open Bing Webmaster Tools`, `use the Postiz API`), advisory human recommendations (`recommend that the owner open ...`), and HTTP verbs/acronyms (`use GET only on the scheduler`, `use POST`) do not become unknown programs, while real desktop applications (`Open Logic Pro`, `Use Chrome`, `Open Slack`, `Open OBS`, `This task requires Photoshop`, `Run widgetmaker --export`, `Use the installed Python`) and version constraints (`Run Python 3.12`, `Use Node 22`, `Run FFmpeg 7.1 or newer`) are still refused. |
| AC-04 | x (tasks) | met | Declared `needs` and inferred requirements combine by union: explicit `needs` (including routine `brief.needs` and bound thread `machineNeeds`) are never weakened by prose, and clearly stated extra catalog programs, unfamiliar programs, or version constraints in `title`/`prompt` are still enforced rather than silently dropped; exempting one operand in a list (`Use Git and Blender`, `Use Postiz API and WidgetMaker`) never skips checking the remaining operands. |
| AC-05 | x (tasks) | met | All 11 original routine prompts from the December 28, 2026 diagnosis pass `resolveNeeds` cleanly with `unknown === undefined` and `uncertain === undefined`, and `2073`'s existing test suite passes (with `"Use widgetmaker"` explicitly documented and adjusted because the bare lowercase `standalone` heuristic encoded the bug). |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | antigravity@anton-m5max-proled | commit db82e1a1f in anton-abyzov/persi (PR #2212); vp fmt/l… |  |
| T-02 | done | antigravity@anton-m5max-proled | commit db82e1a1f (PR #2212); 148 tests in requirementInfere… |  |
| T-03 | done | antigravity@anton-m5max-proled | commit e75c680c74 in anton-abyzov/persi (PR #2224); vp fmt/… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
