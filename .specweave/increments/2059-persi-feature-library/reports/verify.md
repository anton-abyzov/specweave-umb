# Verify — 2059-persi-feature-library

PASS · 2026-12-29T04:39:23.804Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (2s)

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
Ran 13 tests in 2.310s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.172s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.037s

OK
recorded
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm test` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi-site@b4826650cdac (1 passing check): https://github.com/anton-abyzov/persi-site/actions/runs/52404416438/job/162100705531
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run lint` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi-site@b4826650cdac (1 passing check): https://github.com/anton-abyzov/persi-site/actions/runs/52404416438/job/162100705531
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run build` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi-site@b4826650cdac (1 passing check): https://github.com/anton-abyzov/persi-site/actions/runs/52404416438/job/162100705531
```

- Working directory: repositories/anton-abyzov/specweave (config testing.ownerCommands)
### `npm run test:unit:fast` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specweave@b02b47c83889 (37 passing checks): https://github.com/anton-abyzov/specweave/actions/runs/52447221911/job/162244306833
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@96341de146c5 (46 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52398682790/job/162091787517
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@96341de146c5 (46 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52398682790/job/162091787517
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | `reports/inventory/features.json` lists every user-facing feature with a plain name, one-line benefit, area, code evidence (path:line at a named commit), platforms, its current page, and status correct, outdated, missing or internal. Every Settings page, app route, CLI command and `CHANGELOG.md` heading is covered by a feature or listed as skipped with a reason. |
| AC-02 | x | met | `reports/inventory/pages.json` holds one row for each of the 170 app docs, 14 public pages and 22 published guides: audience, accuracy verdict, evidence for each wrong claim, and disposition keep, update, merge, move or retire. A script checks that no file is missing or listed twice. |
| AC-03 | x | met | Each claim found wrong in a user page is corrected in a merged pull request or listed as open with its reason. `docs/README.md` leads to every user page. |
| AC-04 | x | met | `reports/recommendation.md` names one public home and one channel mix, each with reasons, sources and what would change the choice. |
| AC-05 | x | met | The Shared Desktop sample page has at least 3 real screenshots from the current app on an isolated demo profile with no private data, leads with the benefit, then steps, then limits, and says plainly that the first approval on a Linux computer needs its administrator password and cannot be granted from a distance. It claims no Linux result that increment 2018 has not recorded. |
| AC-06 | x | met | A 16:9 tutorial draft and a 9:16 Short draft for Shared Desktop exist with script, captions and a frame check. Every app screen in them is a real capture; diagrams are clearly drawn as diagrams. Nothing is published. |
| AC-07 | x | met | The sample page renders on the proposed home at 1440 px and 390 px, light and dark, with working links and alt text, on a build that is not public until Anton accepts it. |
| AC-08 | x | met | GPT-6.3 Astra has reviewed the inventory, the page corrections and the sample; every finding is checked against the code and fixed or answered. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | python3 -I .specweave/increments/2059-persi-feature-library… |  |
| T-02 | done | claude@anton-m5max-proled | python3 -I .specweave/increments/2059-persi-feature-library… |  |
| T-03 | done | claude@anton-m5max-proled | python3 -I .specweave/increments/2059-persi-feature-library… |  |
| T-04 | done | claude@anton-m5max-proled | test -s .specweave/increments/2059-persi-feature-library/re… |  |
| T-05 | done | claude@anton-m5max-proled | cd /Users/anton/.specwithcode/m5/scratch/2026-12-26-persi-l… |  |
| T-06 | done | claude@anton-m5max-proled | npm --prefix /Users/anton/.specwithcode/worktrees/specweave… |  |
| T-07 | done | claude@anton-m5max-proled | ffprobe -v error .specweave/increments/2059-persi-feature-l… |  |
| T-08 | done | claude@anton-m5max-proled | ls .specweave/increments/2059-persi-feature-library/reports… |  |

8/8 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
