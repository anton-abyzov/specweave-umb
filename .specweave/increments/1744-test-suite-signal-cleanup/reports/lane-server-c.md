# Lane server-c: the rest of apps/server

Task T-08 of increment 1744, December 9, 2026. Audited `anton-abyzov/specwithcode` at `529580a60`. Each PR re-applied its ledgers on a fresh `origin/main`.

The lane covers `apps/server/` minus `orchestration-v2/`, `project/` and `provider/`: 998 test files and 11,466 static cases.

## Result

| PR | Folders | Static before → after | Executed before → after (local `vp test run`) | Merge |
|---|---|---:|---:|---|
| [#1477](https://github.com/anton-abyzov/specwithcode/pull/1477) | pullRequest | 847 → 766 | 943 → 861 | `00614f2534` |
| [#1479](https://github.com/anton-abyzov/specwithcode/pull/1479) | mcp | 1,193 → 1,121 | 1,335 → 1,264 | `74f29f762f` |
| [#1480](https://github.com/anton-abyzov/specwithcode/pull/1480) | src root files | 760 → 699 | 896 → 833 | `6808a3e926` |
| [#1481](https://github.com/anton-abyzov/specwithcode/pull/1481) | cli, design, preview | 880 → 799 | 957 → 874 | `b7eec9b2ba` |
| [#1482](https://github.com/anton-abyzov/specwithcode/pull/1482) | sourceControl, textGeneration, workspace | 701 → 643 | 806 → 737 | `474ce3d30e` |
| [#1483](https://github.com/anton-abyzov/specwithcode/pull/1483) | 43 small folders (under 120 cases each) | 1,439 → 1,328 | 1,495 → 1,381 | `670317ce9e` |
| [#1484](https://github.com/anton-abyzov/specwithcode/pull/1484) | away, cloud, device, process, scheduledTasks, studio, terminal, usage, voice | 1,975 → 1,941 | 2,384 → 2,346 | `77ada563e9` |
| [#1485](https://github.com/anton-abyzov/specwithcode/pull/1485) | fleet | 1,698 → 1,680 | 1,965 → 1,947 | `c6b1809d22` |
| none | auth, persistence, handoff, git, vcs, serviceUpdate, projectCredentials | unchanged | unchanged | |
| **Lane** | | **11,466 → 10,950** | **10,781 → 10,243** (folders above) | |

In the 806 executed tests before #1482, one failed: `workspace/OpenFileWatch.test.ts` "sees a save by rename within two seconds" timed out under local load. It is a `fix` row and stays in the suite.

The PRs deviate from "one PR per top-level folder" on purpose. The lane has 67 top-level folders and every PR needs its own full `Checks` dispatch, about 120 runner minutes each. So the big folders got their own PR and the small ones were grouped into four.

## Executed tests and wall seconds

**From CI (authoritative).** Baseline run [48385620367](https://github.com/anton-abyzov/specwithcode/actions/runs/48385620367) on `main` at `268b32b73` is compared with dispatched run [48464624927](https://github.com/anton-abyzov/specwithcode/actions/runs/48464624927) on `main` at `046b3d2db`. The second run is after all nine server-c PRs, and it passed. Only the server-c folders are counted.

| | Before | After |
|---|---:|---:|
| Test files | 991 | 970 |
| Executed tests (passed) | 12,892 | 11,795 |
| Sum of file seconds | 1,747.1 | 1,696.1 |

That is 1,097 fewer executed tests (8.5%) but only 51 s less file time (2.9%). The cuts removed cheap unit cases. Most of the wall time sits in fleet (524 s), the src root files (252 s) and handoff (176 s), and their slow cases are `fix` rows or still held.

Shard time also varies between runs: `git`, `auth` and the src root files each took longer than at baseline, with fewer tests. The per-folder table is in `reports/lane-server-c-data/ci-walls-table.md`.

**Local run (superseded).** The local before and after runs below were taken under heavy machine load and are kept only for the record.

The dispatched `Checks` run only runs server files that changed since the merge base (`pr-gate.sh --changed`), so it gives no lane-wide before and after. Instead, all 818 lane test files in the folders above were run locally with the JSON reporter under `checks run`, at the audit commit `529580a60` and on `main` at `6808a3e92` after all eight merges.

| | Before | After |
|---|---:|---:|
| Test files | 818 | 810 |
| Executed tests (passed) | 10,780 | 10,244 |
| Skipped | 19 | 14 |
| Failed | 1 | 1 |
| Sum of file seconds | 3,910 | 5,010 |

- **The before failure:** the wall-clock `mergeMessage` "linear time" case that #1477 rewrote.
- **The after failure:** `terminal/elevatedRun.test.ts`, which no PR touched. A different case failed when the file was rerun alone. All 9 of its ledger rows are `fix` rows for real-process timing.
- **Load:** the M5 load average was 197 during the after-run, against a normal load during the before-run. Local wall seconds measure that load, not the cuts; fleet alone went from 2,414 s to 3,449 s with 18 fewer tests.
- **Where the wall time actually is:** the lane's wall time sits in fleet, terminal and the src root files, which are mostly held or `fix` rows. These cuts removed cheap unit cases, so the measurable saving is small. A clean comparison needs the next full `main` server run against baseline run 48385620367.

Per-folder table: `reports/lane-server-c-data/walls-table.md`. Raw JSON: `reports/lane-server-c-data/timing-before.json` and `timing-after.json`.

## Merging

All eight PRs merged on December 9, 2026, each after its PR checks and its dispatched `Checks` run passed.

- **#1477:** its first full run failed in two files outside its diff, both timeouts: `orchestration-v2/ThreadLaunchService.test.ts` and `provider/loginWatch.test.ts`. A rerun of the failed jobs passed.
- **#1480 and #1483:** they conflicted with `main` after the first merges, so each was rebuilt by re-applying its ledgers on the new `main`. No row was skipped. Each then got one full run after its PR checks went green.

## Rows the over-cut review cleared

[#1494](https://github.com/anton-abyzov/specwithcode/pull/1494) merged as `046b3d2db3` on December 9, 2026. It applied the 506 held rows that both review passes cleared (`ledger/server-c/over-cut-cleared-AB.tsv`). Every other held row stays held.

| | Before | After |
|---|---:|---:|
| Static cases, lane server-c | 10,952 | 10,524 |

- **Deletes applied:** 503 rows by `apply.mjs`, 426 cases and 77 table rows. By category: duplicate 259, each-row 77, trivial 42, copy-style 35, exotic-edge 35, heuristic 15, one-off-fix 13, type-redundant 7, mock-mirror 7, stale 5, source-grep 3, wrong-title 3, dead-export 1, proof-harness 1.
- **Folds:** 2 applied by hand in `mcp/WorktreeMcpService.test.ts`. The message assertion moved into "refuses a thread that works in the project folder", and the not-a-repository case now passes `baseRef`. The third cleared fold, in `githubStackActions.test.ts`, was already done in #1477, so it was skipped.
- **Files emptied and deleted (13):** `assets/NativeAppIconResolver.test.ts`, `away/awaySleepBridge.test.ts`, `fleet/folderTransfer/manifest.missingWorktree.test.ts`, `sourceControl/AzureDevOpsSourceControlProvider.test.ts`, and 9 migration tests (019, 029, 035, 040, 041, 042, 047, 057 and `055_OrchestrationV2.effect-cancellation`).
- **Migration check:** each of those migrations was read before the cut. All are schema-only (indexes or added columns, with no `UPDATE`, `INSERT` or `DELETE`), so the rule to keep one test per migration that changes data holds. `055_OrchestrationV2.test.ts` stays.
- **Leftovers removed:** 7 declarations and 9 imports that only the removed cases used. Lint shows no new unused symbols compared with `main`.
- **Checks:** the PR checks passed, and so did dispatched run [48460030081](https://github.com/anton-abyzov/specwithcode/actions/runs/48460030081).
- **Restores:** none were needed. The applied-sample error was 0 of 40 in both review passes.

## What was applied

522 delete rows by `apply.mjs`, by category:

| Category | Rows |
|---|---:|
| duplicate | 190 |
| trivial | 94 |
| heuristic | 56 |
| copy-style | 55 |
| one-off-fix | 35 |
| exotic-edge | 29 |
| type-redundant | 17 |
| each-row | 13 |
| mock-mirror | 13 |
| wrong-title | 5 |
| proof-harness | 4 |
| tooling | 4 |
| source-grep | 3 |
| stale | 2 |
| dead-export | 2 |

Eight test files were emptied and deleted:

- `cli/server.test.ts`
- `compileCache.test.ts`
- `retiredPhrases.test.ts`
- `design/systems/scanEasyChamp.test.ts`, whose `shardWeights.json` entry was dropped too
- `mcp/ThreadMetadataMcpService.test.ts`
- `mcp/toolkits/design/handlers.slides.test.ts`
- `diagnostics/ProcessResourceMonitor.test.ts`
- `apps/server/scripts/acpMockCancellationState.test.ts`

Hand work in #1477:

- 4 folds.
- `mergeMessage.test.ts` "linear time": the five cases no longer read the clock. Each parses a million-character hostile input and asserts on the output; the project test timeout is the bound.
- A wrong-title case in `GitHubPullRequestCli.test.ts`: it passed on a decode failure and never reached the head check. It now reaches the check, and a mutation run proves it.
- An order-dependent case in `PullRequestService.test.ts` (`runFork` replaced with `forkChild` plus a `Deferred`).
- A missing `gitCalls` reset in `githubStackActions.test.ts`.

The other PRs only removed declarations and imports that the removed cases left unused. Production code is unchanged, apart from `vp fmt` on 5 `pullRequest` files.

## Held for the over-cut review (T-12)

547 rows in 79 `*.over-cut-review.tsv` files, none applied.

| Category | Rows |
|---|---:|
| duplicate | 285 |
| each-row | 83 |
| trivial | 43 |
| exotic-edge | 39 |
| copy-style | 38 |
| one-off-fix | 15 |
| heuristic | 15 |
| mock-mirror | 8 |
| type-redundant | 7 |
| stale | 5 |
| source-grep | 4 |
| wrong-title | 3 |
| dead-export | 1 |
| proof-harness | 1 |

By folder: fleet 91, src-root 39, cli 38, mcp 38, auth 27, studio 25, usage 22, vcs 21, pullRequest 21, handoff 20, persistence 18, design 17, sourceControl 16, cloud 14, workspace 13, git 11, away 10, preview 10, serviceUpdate 10, terminal 10, scheduledTasks 9, projectCredentials 8, textGeneration 5, device 4, voice 4, process 2, and 44 across the 43 small folders.

Every delete or fold under `auth`, `persistence`, `handoff`, `git`, `vcs`, `serviceUpdate`, `projectCredentials`, `secrets` and `access` is held. So is every row in a file whose name mentions grants, tokens, sync, transfer, cleanup, sessions or redaction.

The slow fleet and folder-transfer rigs (`MachineHandoff`, `handoffGit*`, `folderTransfer/*`) were read for duplicate cases that start the same two-server rig. Their candidates are all held, so no fleet wall time is saved until T-12 clears them.

## Cross-check

- **Sample cross-check (`pullRequest`):** 9 of 9 sampled deletes agreed.
- **Full re-read after the over-cut addendum:** instead of a 10% sample, a second reader re-read every applicable delete and fold against the four addendum patterns.
  - `pullRequest`: 78 of 89 rows stayed (87.6%), 11 moved to hold.
  - The rest of the lane: 452 of 512 rows stayed (88.3%), 60 moved to hold. By pattern: twin without the same output 16, separate enum predicates 10, address, host or path rules 13, sole test of a gate helper 3, other sole guards 18.
  - 27 more rows moved to hold by path, before the re-read.

## Not applied (listed in `reports/lane-server-c-not-applied.tsv`)

- **321 `fix` rows:**
  - Fleet 96, serviceUpdate 27, misc 31, terminal 20, src-root 18, cli 16, design 15, voice 14, mcp 11, plus smaller counts.
  - Mostly real timers, sleeps, wall-clock deltas and shared temp folders. Their cases still run.
  - One of them timed out under local load during this audit: `workspace/OpenFileWatch.test.ts` "sees a save by rename within two seconds".
- **18 `trim` rows:** wording assertions inside kept cases. Skipping them loses no coverage.
- **7 `fold` rows outside `pullRequest`:** both cases stay.
- **1 `quarantine` row.**

## Files freed by the merged PRs

`handoff/HandoffTransferRunner.test.ts` (36 cases) and `cli/heavyCheckLock.test.ts` (11 cases), freed by #1455, were audited and kept whole; `heavyCheckLock` is the shipped `checks run` gate. `htmlRender/HtmlRender.test.ts`, freed by #1449, is also kept, with one `fix` row: a wall-clock assertion at line 646.

The tool missed three cases in it, declared through the `withShell` alias, and they were not audited. The migration tests stay as the rubric requires.

## Missing coverage

44 high-consequence paths with no test are listed in the server-c section of `reports/missing-coverage.md`. None were added in these PRs.

## Left undone

- **Hand work:** the 18 trims, 7 folds and 321 fix rows.
- **Missing-coverage tests:** none were added in-lane.
- **Unparsed cases:** the three `withShell` cases in `HtmlRender.test.ts`.

## Paths

- Ledgers: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/server-c/` (85 batch ledgers plus `late-01`; holds in `*.over-cut-review.tsv`)
- Cross-check records: `/Users/anton/.specwithcode/m4/scratch/2026-12-09-test-cleanup/server-c/xcheck/`
- Worktrees: `/Users/anton/.specwithcode/m4/scratch/2026-12-09-test-cleanup/server-c/specwithcode` (audit, at `529580a60`) and `/Users/anton/.specwithcode/m4/scratch/2026-12-09-test-cleanup/server-c/pr` (PR branches)
