# Verify — 1888-skill-studio-grader-loop

PASS · 2026-12-16T06:04:12.274Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (13s)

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
Ran 13 tests in 12.630s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.278s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.093s

OK
recorded
```

- Working directory: repositories/anton-abyzov/vskill (config testing.ownerCommands)
### `npm test` → exit 0 (71s)

```
   ✓ addCommand source format routing > GitHub URL with .git suffix strips it before routing  1004ms
   ✓ addCommand source format routing > bare GitHub URL still routes to whole-repo discovery  1004ms
   ✓ addCommand source format routing > 3-part format with --copy flag uses installCopy  1003ms
   ✓ addCommand source format routing > 3-part format with --global flag passes global option  1006ms
   ✓ addCommand source format routing > 2-part with --skill fetches same URL as 3-part format  2006ms
   ✓ addCommand source format routing > 3-part format shows repo-not-found error when repo does not exist  1003ms
   ✓ addCommand source format routing > 2-part with --skill shows repo-not-found error when repo does not exist  1002ms
   ✓ addCommand source format routing > 3-part format uses discovery when skill is in plugins/ path  1002ms
   ✓ addCommand source format routing > 3-part format falls back to skills/<skill>/SKILL.md when discovery finds no match  1003ms
   ✓ addCommand source format routing > 3-part format falls back to hardcoded path when discovery returns empty array  1001ms
   ✓ addCommand registry install (no slash in source) > falls back to GitHub install via repoUrl when content is missing  1002ms
   ✓ addCommand registry install (no slash in source) > falls back to GitHub install via author/skillName when repoUrl is absent  1003ms
   ✓ addCommand smart project root resolution > installs skill relative to process.cwd() regardless of findProjectRoot result  1002ms
   ✓ addCommand --agent filter > installs only to the filtered agent when --agent is provided  1005ms
   ✓ addCommand --agent filter > --dry-run on a single skill writes nothing (0894)  1003ms
   ✓ addCommand --agent filter > exits with error when --agent specifies unknown ID  1003ms
   ✓ addCommand nested directory fix (TC-016) > does not create nested agent dir when projectRoot ends with agent base folder  1003ms
   ✓ addCommand nested directory fix (TC-016) > does not create nested agent dir when --cwd and cwd is agent base dir  1003ms
   ✓ addCommand project root consistency > passes project root to ensureLockfile and writeLockfile in discovery flow  1002ms
   ✓ addCommand project root consistency > passes project root to ensureLockfile and writeLockfile in single-skill legacy flow  1002ms
   ✓ addCommand project root consistency > canonical installer and lockfile both use same project root in discovery flow  1002ms
   ✓ addCommand project root consistency > uses ~/.agents/ for lockfile when global scope is selected  1003ms
   ✓ addCommand project root consistency > sets scope field on lockfile entries for global installs  1003ms
   ✓ addCommand project root consistency > sets scope field to 'project' for project-scoped installs  1002ms
   ✓ addCommand error handling in discovery flow > logs error and marks skill as not installed when canonical installer throws  1002ms
   ✓ addCommand flat name identifier guidance > shows resolution hint when registry falls back to GitHub  1003ms
   ✓ addCommand registry fallback auto-selects matching skill > auto-selects matching skill from multi-skill repo (installs 1, not all)  1003ms
   ✓ addCommand registry fallback auto-selects matching skill > aborts in non-TTY when registry name does not match any discovered skill  1002ms
   ✓ addCommand registry fallback auto-selects matching skill > auto-selects with case-insensitive match (registry slug vs directory name)  1003ms
   ✓ addCommand registry fallback auto-selects matching skill > tip message suggests owner/repo format for direct install  1002ms
   ✓ addCommand registry fallback auto-selects matching skill > does not auto-filter when _targetSkill is not set (direct owner/repo)  1002ms
   ✓ detectMarketplaceRepo > TC-003: returns false on network error (graceful fallback)  1001ms
   ✓ detectMarketplaceRepo > returns false when marketplace.json has no plugins  1003ms
   ✓ addCommand marketplace integration > TC-005: falls through to discovery when repo is NOT a marketplace  1002ms
   ✓ resolveViaSearch (flat name search disambiguation) > auto-installs when search returns exactly one non-blocked result  1002ms
   ✓ resolveViaSearch (flat name search disambiguation) > shows interactive prompt for multiple TTY results and installs selected  1003ms
   ✓ resolveViaSearch (flat name search disambiguation) > excludes blocked results from promptChoice options  1002ms
   ✓ resolveViaSearch (flat name search disambiguation) > 2-part owner/repo path does not call searchSkills  1002ms
   ✓ resolveViaSearch (flat name search disambiguation) > 3-part owner/repo/skill path does not call searchSkills  1003ms
   ✓ resolveViaSearch (flat name search disambiguation) > --yes flag auto-picks the exact slug match without prompting  1003ms
   ✓ resolveViaSearch (flat name search disambiguation) > --yes flag on non-TTY auto-picks the exact slug match  1002ms
   ✓ skill versioning (0584) > lockfile entry sha is 64 characters (not 12) for GitHub flat install  1002ms
   ✓ skill versioning (0584) > lockfile entry contains files array with sorted relative paths  1003ms
   ✓ skill versioning (0584) > version defaults to 1.0.0 for first install when no frontmatter version  1002ms
   ✓ private repos never reach verified-skill.com > GitHub installs whose visibility is unknown > send no safety check, security lookup or telemetry  1002ms

 Test Files  701 passed | 1 skipped (702)
      Tests  7923 passed | 5 skipped (7928)
   Start at  01:03:02
   Duration  69.96s (transform 15.24s, setup 0ms, collect 57.56s, tests 241.57s, environment 115.02s, prepare 43.11s)
```

## Acceptance criteria

4/4 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Studio can draft development examples from the skill with a model and let the user correct them before running. |
| AC-02 | x (tasks) | met | Frozen exact checks reject echoed explanations, malformed or duplicate cases and per-case regressions even when total scores rise. |
| AC-03 | x (tasks) | met | An explicit bounded run compares repeated trials, proposes at most two edits and compares original and finalist once on separate user-supplied holdouts. No holdout feedback enters optimization. |
| AC-04 | x (tasks) | met | Show scores and a reviewable candidate only on a verified gain. Failure, cancellation and rejection leave the original skill and tests intact. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antonm5axproled | cd /Users/anton/.specwithcode/worktrees/specweave-umb/specw… |  |

1/1 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
