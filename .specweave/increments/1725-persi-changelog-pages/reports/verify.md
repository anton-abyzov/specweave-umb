# Verify — 1725-persi-changelog-pages

PASS · 2026-12-08T23:27:29.389Z · commands from config testing.commands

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
Ran 13 tests in 9.313s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.318s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.082s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specweave (config testing.ownerCommands)
### `npm run test:unit:fast` → exit 0 (27s)

```
     ✓ passes --no-commit through to the task command  725ms
 ✓ tests/unit/cli/commands/save.test.ts (51 tests) 26188ms
       ✓ should use same custom message for all repos in umbrella  1182ms
       ✓ should respect long commit messages  304ms
       ✓ should auto-generate feat message for source files  305ms
       ✓ should auto-generate docs message for markdown files  337ms
       ✓ should auto-generate chore message for config files  303ms
       ✓ should prioritize primary category in multi-file commits  313ms
       ✓ should record that changes were committed only  334ms
       ✓ should handle --force flag for force push (with confirmation)  336ms
       ✓ should preview changes without committing  329ms
       ✓ should show git commands that would be executed  312ms
       ✓ should not modify working directory in dry-run  314ms
       ✓ should not create commits in dry-run with umbrella repos  1260ms
       ✓ should detect new files  303ms
       ✓ should detect modified files  381ms
       ✓ should detect deleted files  342ms
       ✓ should track file counts by type  313ms
       ✓ should skip when no changes exist  302ms
       ✓ should not create commit if nothing to commit  303ms
       ✓ should leave working directory clean after save  461ms
       ✓ should preserve unstaged changes with --no-stash  422ms
       ✓ should handle stashing of uncommitted changes  403ms
       ✓ should detect and process umbrella config from config.json  1412ms
       ✓ should process multiple child repos in sequence  1563ms
       ✓ should skip repos without remotes  1588ms
       ✓ should filter repos with --repos flag  1246ms
       ✓ should handle repos with separate branches  1689ms
       ✓ should handle git errors gracefully  346ms
       ✓ should report failed repos in summary  307ms
       ✓ should not stop on single repo failure in umbrella  1311ms
       ✓ should show pre-flight check results  398ms
       ✓ should show repository mode indicator  377ms
       ✓ should show analysis of changes before commit  376ms
       ✓ should display final summary with counts  326ms
       ✓ should list commit messages in output  413ms
       ✓ should accept sync strategy option (rebase, merge, none)  374ms
       ✓ should handle merge strategy when specified  357ms
       ✓ should skip sync when strategy is none  352ms
       ✓ should handle end-to-end save workflow  375ms
       ✓ should handle rapid successive saves  519ms
       ✓ should produce valid git history  614ms
     ✓ saves only the child repo when run inside an umbrella child whose .specweave/ has no config.json  403ms
     ✓ fans out to nested repos from the umbrella root, which is a SpecWeave project root  396ms
     ✓ does not fan out from a plain git repo with nested repos unless --all is given  546ms

 Test Files  548 passed | 5 skipped (553)
      Tests  10577 passed | 98 skipped (10675)
   Start at  18:27:02
   Duration  26.79s (transform 23.21s, setup 9.67s, import 45.17s, tests 297.79s, environment 39ms)
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | An entry file under `docs-site/changelog/entries/` has front matter with `title` (70 characters max), `date`, `version`, `kind` (new, improved, fix or rollup), `tags`, `platforms`, `summary` (35 words max), `status` (draft, approved or dropped), `source` (PR, commit, bullet hash) and optional `image`, `docs` and `x`, followed by a body. The build fails with the file name and reason on any violation. |
| AC-02 | x | met | `node docs-site/scripts/changelog/draft-entries.mjs --repo <specwithcode checkout>` writes one draft per Unreleased bullet whose commit is contained in a promoted (non-pre-release) GitHub release. It records that release as `version` and its date as `date`, never duplicates a bullet already captured, and with `--check` writes nothing and exits 0 only when new drafts are waiting. |
| AC-03 | x | met | `node docs-site/scripts/changelog/review-entries.mjs approve\|drop <slug…>` changes only the named entries, and `list` prints the drafts awaiting approval. |
| AC-04 | x | met | The build renders `/code/changelog/` (entries grouped by week, with filter chips by tag) and `/code/changelog/<slug>/` (date, version, platforms, body, docs and PR links, a static X card only when `x` is set) from approved entries only, in English only. Each page carries `noindex`, is absent from the sitemap, the local search index and the navigation, and `verify-seo.mjs` asserts this. |
| AC-05 | x | met | The build writes `/code/changelog/rss.xml` (RSS 2.0) from the same approved entries, with title, link, guid, date, description and categories. Its items and dates match the index. |
| AC-06 | x | met | A daily SpecWithCode routine wakes only when `--check` finds new drafts. It polishes them in a pull request and asks Anton on one decision card. Only his answer approves or drops entries, and it never posts to X or makes the pages public. |
| AC-07 | x | met | `docs-site/blog/_playbook-template.md` gives the playbook-post structure (problem, pattern, runnable skill with install line, evidence, related entries) and is excluded from the build. `docs-site/changelog/README.md` documents the workflow, the X embed rule and the launch gate. |
| AC-08 | x | met | Merged to `develop` with CI green, deployed by the Pages workflow, and `https://spec-weave.com/code/changelog/` serves the unlisted page with `noindex` and is not in the live sitemap. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | merged in anton-abyzov/specweave dad4f8c36 (#2363); review-… |  |
| T-02 | done | claude@antonm5axproled | merged in anton-abyzov/specweave dad4f8c36 (#2363); review-… |  |
| T-03 | done | claude@antonm5axproled | merged in anton-abyzov/specweave dad4f8c36 (#2363); review-… |  |
| T-04 | done | claude@antonm5axproled | merged in anton-abyzov/specweave dad4f8c36 (#2363); review-… |  |
| T-05 | done | claude@antonm5axproled | merged in anton-abyzov/specweave dad4f8c36 (#2363); review-… |  |
| T-06 | done | claude@antonm5axproled | merged in anton-abyzov/specweave dad4f8c36 (#2363); review-… |  |

6/6 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
