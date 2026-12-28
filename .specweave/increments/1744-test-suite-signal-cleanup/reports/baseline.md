# 1744 baseline: executed tests, static counts, slow files, flake ledger

Taken December 9, 2026 on `anton-abyzov/specwithcode` `main` at `268b32b73`. Long tables are in `baseline-data/` (paths at the end). Nothing in the app repository was changed.

## 1. Executed tests from the full `Checks` dispatch

Run [48385620367](https://github.com/anton-abyzov/specwithcode/actions/runs/48385620367), `workflow_dispatch` on `main`, **success on the first attempt, no failed jobs, no rerun needed**.

| | |
|---|---|
| Wall time (created to finished) | 1,118 s (18.6 min) |
| Sum of job seconds | 6,781 s (113.0 min) |
| Runner minutes, each job rounded up | 123 min: 98 on `ubuntu-24.04`, 25 on `macos-15` (fleet, release self-test, mobile native); per job in `baseline-data/run-jobs.tsv` |
| Slowest jobs | web 2/2 878 s, server 1 815 s, web 1/2 765 s, packages 748 s, server 3 684 s |

### Executed tests per job

| job | runner s | test files | tests passed | skipped | failed |
|---|---:|---:|---:|---:|---:|
| PR Gate (server 1 to 3), six shards | 815 / 581 / 684 | 1,684 | 23,141 | 79 | 0 |
| PR Gate (web 1/2 and 2/2), `unit` project | 765 / 878 | 1,596 | 20,271 | 1 | 0 |
| PR Gate (packages), see table below | 748 | 1,125 | 16,082 | 73 | 0 |
| PR Gate (fleet), Python scripts | 569 | 86 scripts | 86 (2 acceptance proofs skipped) | 2 | 0 |
| PR Gate (release), `release.sh --self-test` | 578 | 1 script | 140 | 0 | 0 |
| PR Gate (Linux worker rollout), Python unittest | 11 | 1 module | 40 | 0 | 0 |
| PR Gate (mobile native), vitest | 263 | 2 | 5 | 0 | 0 |
| PR Gate (Google), headless account check | 341 | no test count | pass | | |
| PR Gate (typecheck) | 392 | 15 packages, 0 new diagnostics | pass | | |
| **Total test cases** | | | **59,765 passed + 153 skipped = 59,918** | | **0** |

Server shards (from the `pr-gate-server-*` artifacts, `SHARD EXIT SECONDS FILES TESTS FAILED`): shard 1 706.5 s, 268 files, 3,733 tests; 2 715.4 s, 282, 4,078; 3 473.1 s, 283, 3,570; 4 425.9 s, 283, 3,734; 5 555.8 s, 284, 4,111; 6 550.2 s, 284, 3,994. Web shards: 676 s and 798 s, 798 files each (10,290 and 9,982 tests).

Packages job. Seconds are from this run. **The packages job uploads its per-package logs only on failure, so the file and test counts come from the nearest artifact that has them, run 48095141999 (December 8, a few commits older).** Seven test files were added after it (3 desktop, 1 relay, 3 shared; see section 2), so these counts are low by about 7 files and under 100 tests. Everything else in this report is from the dispatched run itself.

| package | files | tests passed | skipped | s |
|---|---:|---:|---:|---:|
| contrast (`themeContrastClasses`) | 1 | 2 | 0 | 13 |
| apps/chrome-extension | 2 | 48 | 0 | 0 |
| apps/desktop | 237 | 3,648 | 4 | 120 |
| apps/marketing | 2 | 10 | 0 | 0 |
| apps/mobile | 244 | 2,223 | 5 | 99 |
| infra/relay | 66 | 759 | 0 | 104 |
| oxlint-plugin-studio | 13 | 181 | 0 | 47 |
| packages/client-runtime | 162 | 2,776 | 0 | 90 |
| packages/contracts | 90 | 1,254 | 0 | 30 |
| packages/effect-acp | 6 | 78 | 0 | 11 |
| packages/effect-codex-app-server | 5 | 41 | 0 | 2 |
| packages/shared | 208 | 3,529 | 0 | 80 |
| packages/ssh | 5 | 42 | 1 | 8 |
| packages/tailscale | 1 | 24 | 0 | 1 |
| scripts (44 vitest files, 745 tests; 39 `node --test` files, 785 tests, 63 skipped) | 83 | 1,467 | 63 | 100 |

Server tests by `src` folder: `baseline-data/executed-server-by-folder.tsv`. Web by folder: `executed-web-by-folder.tsv`.

## 2. Static counts against executed

Static = `it`/`test` call sites (regex, excludes `.each` row expansion) in the 4,430 `*.test.*`/`*.spec.*` files at `268b32b73`, excluding `.repos/`. The earlier 49,217 figure used a different counter; this one is the baseline for static comparisons (`baseline-data/static-files.tsv`, per file).

| folder | static files | static calls | static MB | executed files | executed tests |
|---|---:|---:|---:|---:|---:|
| apps/server | 1,695 | 18,270 | 28.8 | 1,684 | 23,220 |
| apps/web | 1,599 | 16,471 | 14.4 | 1,596 | 20,272 |
| apps/desktop | 240 | 2,814 | 3.3 | 237 (+3 new) | 3,652 |
| packages/shared | 211 | 2,684 | 1.9 | 208 (+3 new) | 3,529 |
| apps/mobile | 244 | 1,715 | 1.5 | 244 | 2,228 |
| packages/client-runtime | 162 | 1,712 | 2.1 | 162 | 2,776 |
| scripts | 83 | 1,042 | 1.0 | 83 | 1,512 vitest + node:test |
| packages/contracts | 90 | 802 | 0.5 | 90 | 1,254 |
| infra/relay | 67 | 684 | 1.0 | 66 (+1 new) | 759 |
| packages/effect-acp | 6 | 69 | 0.1 | 6 | 78 |
| apps/chrome-extension | 2 | 48 | 0.1 | 2 | 48 |
| packages/effect-codex-app-server | 5 | 38 | 0.05 | 5 | 41 |
| packages/ssh | 5 | 30 | 0.06 | 5 | 43 |
| packages/tailscale | 1 | 24 | 0.02 | 1 | 24 |
| .github | 3 | 24 | 0.02 | 0 | not in Checks |
| oxlint-plugin-studio | 13 | 16 | 0.04 | 13 | 181 |
| apps/marketing | 2 | 10 | 0.01 | 2 | 10 |
| native | 2 | 5 | 0.004 | 0 | none |
| **total** | **4,430** | **46,458** | **54.9** | | |

Executed exceeds static where tests are parameterized or built through helpers (oxlint rule testers, `it.each`).

### Test files no job executed

Method: the 4,430 paths from `git ls-tree -r --name-only 268b32b73` were compared with the files named in the dispatched run (server shard JSON reports, both web logs, the December 8 package artifact), then the 65 unmatched paths were checked by hand against `scripts/package.json`, the vitest include patterns, and `git grep` of `.github/`, `package.json`, `scripts/studio-verify` and `docs/operations`. Confidence: high for server and web (full file lists), medium for packages (older artifact, resolved by file-added dates). Full table: `baseline-data/test-files-not-matched-in-logs.tsv`.

- **Truly not executed by any job: 5 files.** `apps/web/tests/settings-design/reach.test.tsx`, `apps/web/tests/workflow-settings/verify.test.mjs`, `apps/web/vite/excalidrawAssets.test.ts`, `native/kde-snap-shot/src/activate.test.ts`, `native/kde-snap-shot/src/feedbackGeometry.test.ts`.
- **Not run by `Checks` but by another workflow: 3 files.** `.github/scripts/check-nightly-release.test.cjs`, `stage-preview-bundle.test.py` (only `ci.yml`, dispatch only, last run failed November 13) and `thread-transfer-report.test.cjs` (`thread-transfer-report.yml`).
- **Not test files: 11.** `apps/server/**/*.test.fixture.ts` fixtures other tests import or spawn.
- **Executed, not named in logs: 39** (`scripts/studio-*/**/*.test.mjs` and `release/verify-built-app.test.mjs` run by `node --test`, whose TAP output names no files) **and 7 added December 8 or 9** (desktop 3, relay 1, shared 3), after the package artifact.
- Separately, `apps/web/tests/` holds about 1,300 proof-harness files that are not named `*.test.*` and are outside this comparison; T-04 owns them.

## 3. Slowest and largest files

Slowest 30 by in-worker wall seconds (server from shard JSON, web from vitest lines, packages from the December 8 artifact). Times include contention from parallel workers, so use them for ranking. The top 100 are in `baseline-data/slowest-files.tsv`. Every one of the 30 is in `apps/server`; the slowest web file is about 15 s.

| # | s | tests | file (under `apps/server/`) |
|---:|---:|---:|---|
| 1 | 233.1 | 124 | src/orchestration-v2/testkit/OrchestratorReplayFixtures.integration.test.ts |
| 2 | 87.8 | 126 | src/orchestration-v2/Adapters/AcpAdapterV2.test.ts |
| 3 | 85.8 | 177 | src/vcs/GitVcsDriverCore.test.ts |
| 4 | 79.3 | 15 | src/htmlRender/motionDeck.browser.test.ts |
| 5 | 71.9 | 72 | src/orchestration-v2/testkit/ProviderSwitch.integration.test.ts |
| 6 | 65.7 | 40 | src/orchestration-v2/Adapters/AcpAdapterV2.executeGrant.test.ts |
| 7 | 60.9 | 42 | src/storageCleanup.test.ts |
| 8 | 56.1 | 124 | src/git/GitManager.test.ts |
| 9 | 52.9 | 77 | src/fleet/MachineHandoff.test.ts |
| 10 | 50.5 | 96 | src/terminal/elevatedRun.test.ts |
| 11 | 42.4 | 32 | src/worktreeCleanupSweep.test.ts |
| 12 | 42.3 | 50 | src/fleet/handoffGit.test.ts |
| 13 | 41.8 | 21 | src/worktreeCleanupSweep.safety.test.ts |
| 14 | 40.8 | 45 | src/provider/acp/AcpJsonRpcConnection.test.ts |
| 15 | 34.7 | 32 | src/fleet/handoffGit.existingCopy.test.ts |
| 16 | 32.9 | 260 | src/orchestration-v2/CardAnswerProvenance.integration.test.ts |
| 17 | 28.2 | 12 | src/fleet/ProjectSyncExtras.round8.test.ts |
| 18 | 27.5 | 4 | src/fleet/folderTransfer/destinationService.realRunSecrets.test.ts |
| 19 | 27.1 | 9 | src/orchestration-v2/Adapters/AcpRegistryAdapterV2.devinPlan.test.ts |
| 20 | 24.5 | 20 | src/persistence/DatabaseReclaim.test.ts |
| 21 | 22.9 | 90 | src/project/AgentSessionScanner.test.ts |
| 22 | 22.6 | 49 | src/fleet/ProjectSync.test.ts |
| 23 | 22.5 | 47 | src/handoff/HandoffSetMoves.test.ts |
| 24 | 22.3 | 49 | src/handoff/handoffIncoming.test.ts |
| 25 | 21.3 | 10 | src/fleet/folderTransfer/twoServer.verify.test.ts |
| 26 | 21.0 | 29 | src/fleet/folderTransfer/sourceDrift.test.ts |
| 27 | 20.8 | 16 | src/fleet/folderTransfer/destinationService.test.ts |
| 28 | 20.5 | 199 | src/pullRequest/PullRequestService.test.ts |
| 29 | 20.1 | 8 | src/fleet/folderTransfer/twoServer.secrets.test.ts |
| 30 | 19.8 | 13 | src/fleet/folderTransfer/apply.test.ts |

Largest 30 by bytes (top 100 in `baseline-data/largest-files.tsv`):

| # | KB | lines | calls | file |
|---:|---:|---:|---:|---|
| 1 | 599 | 15,526 | 120 | apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.test.ts |
| 2 | 481 | 13,140 | 148 | apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts |
| 3 | 454 | 11,735 | 162 | apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts |
| 4 | 261 | 7,777 | 175 | apps/server/src/pullRequest/PullRequestService.test.ts |
| 5 | 247 | 6,449 | 81 | apps/server/src/orchestration-v2/ProviderSessionManager.test.ts |
| 6 | 244 | 6,428 | 34 | apps/server/src/orchestration-v2/runtimeLayer.test.ts |
| 7 | 240 | 6,512 | 112 | apps/server/src/git/GitManager.test.ts |
| 8 | 231 | 6,218 | 123 | apps/server/src/terminal/Manager.test.ts |
| 9 | 228 | 5,444 | 135 | apps/server/src/vcs/GitVcsDriverCore.test.ts |
| 10 | 214 | 4,764 | 3 | apps/server/src/mcp/OrchestratorMcpToolkit.integration.test.ts |
| 11 | 196 | 6,005 | 112 | apps/web/src/components/chat/MessagesTimeline.logic.test.ts |
| 12 | 187 | 5,282 | 34 | apps/server/src/orchestration-v2/ProjectionStore.test.ts |
| 13 | 179 | 4,272 | 89 | apps/server/src/serverSettings.test.ts |
| 14 | 172 | 4,123 | 16 | apps/server/src/orchestration-v2/testkit/ProviderSwitch.integration.test.ts |
| 15 | 170 | 4,592 | 51 | apps/server/src/orchestration-v2/RunExecutionService.test.ts |
| 16 | 169 | 4,203 | 83 | apps/server/src/orchestration-v2/Adapters/OpenCode2AdapterV2.test.ts |
| 17 | 165 | 4,396 | 10 | apps/desktop/src/preview/Manager.test.ts |
| 18 | 157 | 4,693 | 131 | apps/server/src/pullRequest/GitHubPullRequestCli.test.ts |
| 19 | 147 | 3,880 | 58 | apps/server/src/provider/ProviderRegistry.test.ts |
| 20 | 144 | 4,126 | 101 | apps/web/src/components/chat/MessagesTimeline.test.tsx |
| 21 | 134 | 3,627 | 38 | apps/server/src/orchestration-v2/FoundationPersistence.test.ts |
| 22 | 134 | 3,497 | 65 | apps/server/src/project/AgentSessionScanner.test.ts |
| 23 | 133 | 3,988 | 67 | apps/desktop/src/snapShot/DesktopSnapShot.test.ts |
| 24 | 128 | 3,593 | 135 | apps/web/src/composerDraftStore.test.ts |
| 25 | 125 | 3,245 | 49 | apps/server/src/orchestration-v2/ThreadLaunchService.test.ts |
| 26 | 118 | 3,066 | 89 | packages/client-runtime/src/connection/supervisor.test.ts |
| 27 | 115 | 2,903 | 61 | apps/server/src/project/ProjectFolderChange.test.ts |
| 28 | 113 | 2,695 | 58 | apps/desktop/src/window/DesktopWindow.test.ts |
| 29 | 112 | 2,961 | 22 | apps/server/src/provider/acp/AcpRegistrySupport.test.ts |
| 30 | 109 | 3,154 | 60 | apps/server/src/terminal/elevatedRun.test.ts |

Five of these (ranks 1 to 3, 10 and 17) are over 160 KB with 3 to 148 cases each. Under the 1,500-line file rule, 4 of the 30 hold 10,000+ lines.

## 4. Flake ledger

Source: the last 1,000 `Checks` runs, December 1 to 9, 2026 (`gh run list -w Checks --limit 1000`). For every run that failed or was rerun I fetched the jobs of every attempt (`.../runs/<id>/attempts/<n>/jobs`), downloaded the failed job logs, and for packages and fleet also the `pr-gate-logs` and `pr-gate-fleet-logs` artifacts to name the failing test. 349 failing (run, attempt, job, test) rows came out of 104 failing attempts. Rows: `baseline-data/flake-failures.tsv`. Per test: `flake-ledger.tsv` (241 entries) and per file `flake-by-file.tsv` (75 entries).

How each failure was judged:

- **flake, hard evidence**: a later attempt of the same run on the same SHA passed.
- **flake, inferred**: the failed run's next completed passing run on the same branch had a different SHA whose diff (GitHub compare API) touched nothing in the test's folder (`apps/server/<dir>`, `apps/web/<dir>`, `scripts/studio-fleet/` for fleet, the package for packages). Weaker: the diff may still have changed something the test reads.
- **real break**: the next passing commit changed that test's folder, or a `*.guard.*` test caught content in the PR.
- **not a test**: typecheck, Google, attribution job failed.

### Headline numbers (1,000 runs, 515 completed PR runs)

| measure | count |
|---|---:|
| Completed PR runs (success 448 + failure 67; 234 cancelled and 2 `action_required` excluded) | 515 |
| PR runs with at least one failed attempt | 92 |
| PR runs whose final attempt failed | 67 |
| PR runs that needed a rerun (attempt above 1) | 35 (24 ended green) |
| Failed, then passed on rerun with the same SHA (hard evidence) | 23 |
| Failed, then the next commit passed with the test's folder untouched (inferred) | 15 |
| **Failed then passed with no code change (23 + 15)** | **38** |
| **Flake rate (38 / 515)** | **7.4%** (hard evidence only: 23 / 515 = 4.5%) |
| Real breaks (next commit changed the area, or a guard test caught the PR) | 36 |
| Non-test job failed, next commit passed (typecheck, Google, attribution) | 7 |
| Failed with no passing run after (abandoned or open) | 5 |
| Failed on every attempt, no later pass | 3 |
| Mixed | 3 |

The earlier scrape counted 11 no-change reruns in 600 runs; this ledger covers 1,000 runs and checks every attempt, not only the last one. Of the 24 rerun-green runs, one had no failed job recorded (a cancelled job).

### Tests that failed (3 or more runs; the full 75-file list is in `flake-by-file.tsv`)

| test file | runs failed | rerun passed | next commit passed, untouched | real break or guard | failed again on rerun | error line |
|---|---:|---:|---:|---:|---:|---|
| `apps/server/src/handoff/HandoffTransferRunner.test.ts` (3 titles) | 11 | 8 | 3 | 0 | 1 | `Error: ENOTEMPTY: directory not empty, rmdir '/tmp/sws6-…/vt-…'` (temp cleanup race) |
| `apps/web/src/components/screenShare/screenShareClient.test.ts` ("falls behind by frames only…") | 10 | 3 | 5 | 0 | 2 | `AssertionError: expected [ 3, 5 ] to deeply equal [ 1, 3, 5 ]` |
| `apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts` | 7 | 1 | 0 | 1 | 8 attempts | `AssertionError: expected 87.53 to be below 50` (wall-clock budget; fails on rerun too) |
| `scripts/` (node:test) "on SIGTERM stops every child group and removes its temporary folders" | 6 | 3 | 1 | 2 | 0 | `error: 'Missing expected exception.'` |
| `scripts/studio-fleet/test-idle-agents.py` | 6 | 3 | 3 | 1 | 1 | `AssertionError: False is not true` |
| `scripts/studio-fleet/test-rehearse-update.py` | 6 | 0 | 1 | 5 | 0 | fleet FAIL line only |
| `scripts/studio-fleet/test-page-continuity.py` | 6 | 0 | 0 | 6 | 0 | fleet FAIL line only |
| `apps/web/src/retiredIcons.guard.test.ts` | 6 | 0 | 0 | 6 (guard) | 0 | guard caught a PR |
| `scripts/studio-fleet/test-update-migration-coverage.py` | 4 | 0 | 0 | 4 | 0 | fleet FAIL line only |
| `scripts/studio-fleet/test-fleet-desktop-app-stops.py` | 4 | 4 | 0 | 1 | 0 | fleet FAIL line only |
| `apps/web/src/quietLabelledButtons.guard.test.ts` | 4 | 0 | 0 | 4 (guard) | 0 | guard caught a PR |
| `apps/web/src/i18n/i18n.test.ts` | 4 | 0 | 0 | 4 | 0 | phrase list drift |
| `scripts/studio-fleet/test-protected-tables-after-restart.py` | 3 | 0 | 3 | 0 | 0 | fleet FAIL line only |
| `apps/server/src/orchestration-v2/testkit/OrchestratorReplayFixtures.integration.test.ts` | 3 | 2 | 1 | 0 | 0 | `AssertionError: expected [ { taskId: 'bt3kw2qpn', … } ] to deeply equal …` |
| `apps/server/src/persistence/Migrations/055_OrchestrationV2.test.ts` (2 titles) | 3 | 0 | 0 | 3 | 0 | migration count 77 vs 78 (real, PR added a migration) |

Also in the ledger with fewer failures: `ProviderTurnStartService.memory.test.ts` (4 titles, one run), `chrome/handlers.test.ts`, `serverBoot.test.ts`, `mcp/toolkits/core.test.ts`, `twoServer.lan.test.ts`, `limitHandoffTrack.test.ts`, `noAgentPath.test.ts`, `heavyCheckLock.test.ts` is not in this window. `packages/client-runtime` "throttles server configuration writes" failed once on a 5,000 ms timeout; `apps/desktop` "allows two accounts to complete independently" once on a callback port in use.

Non-test job failures: `PR Gate (typecheck)` 12 failing attempts (all fixed by the next commit; real type errors, not flakes), `PR Gate (Google)` 2 (locator click timeout, `Service not found: effect/sql/SqlClient`), `No assistant attribution` 1.

**Top five by runs failed, excluding guard tests and typecheck:** `HandoffTransferRunner.test.ts` (11), `screenShareClient.test.ts` (10), `ProjectionStore.slowQueries.test.ts` (7), the `scripts` SIGTERM node:test (6), `test-idle-agents.py` (6). `test-rehearse-update.py` and `test-page-continuity.py` also failed in 6 runs but each failure came with a change in `scripts/studio-fleet/`, which the folder-wide fleet scope cannot separate from a real break; treat them as unproven.

Caveat on the real-break column: "the next commit changed that folder" shows the author touched the area, not that the test caught a bug. A flake fixed by editing the test lands here too (for example `ProjectionStore.slowQueries`, 1). Read the by-file table for the real picture; the headline flake rate counts only the two flake classes above, so it is more likely to under- than over-state.

### Other workflows (up to 30 recent runs each)

| workflow | runs found | test failures |
|---|---|---|
| Release stage (`release-stage.yml`, `workflow_call` only) | 0 listed (called by `release.yml`, which also lists 0); its test stages run on the release Mac through `release.sh`, outside GitHub logs | none observable |
| Release train / Release scheduled (the active release workflows) | 30 and 21, all success | none |
| `ci.yml` (dispatch only) | 1, November 13, failure | `ProjectionStore.slowQueries.test.ts` (wall-clock budget) and `026_CanonicalizeModelSelectionOptions.test.ts` in Test Server 1; `074_ShellReadIndexes.test.ts` in Test Server 6; Lint, Typecheck, Brand Audit, Release Smoke, Mobile Native Static Analysis also failed. Stale, 26 days before `main` at this commit |
| `windows-tests.yml` (dispatch only) | 1, November 12, failure | `claudeLoginProbe.test.ts` failed to load (suite error) in `Test (apps/server)` |
| `platform-tests.yml` (label-gated) | 30, all `skipped` | none ran |
| `Scripts on macOS` (extra, 30 runs) | 27 success, 3 cancelled | none |
| `Desktop Windows and Linux` (extra, 30 runs) | 10 success, 9 skipped, 8 cancelled, 3 scheduled success | none |

## 5. How to repeat this

Use the owner login per command, never `gh auth switch`.

```bash
export GH_TOKEN="$(gh auth token --user anton-abyzov)"
REPO=anton-abyzov/specwithcode
UMB=/Users/anton/Projects/github/specweave-umb
OUT=~/.specwithcode/m4/scratch/<date>-test-cleanup/after; mkdir -p $OUT/run $OUT/scripts
cp $UMB/.specweave/increments/1744-test-suite-signal-cleanup/reports/baseline-data/scripts/* $OUT/scripts/

# 1. full dispatch on main, then wait (call again on exit 2)
gh workflow run checks.yml --repo $REPO --ref main
RUN=$(gh run list --repo $REPO -w Checks --event workflow_dispatch --limit 1 --json databaseId --jq '.[0].databaseId')
bash $UMB/scripts/release/ci-wait.sh run $REPO $RUN

# 2. jobs, seconds, runner minutes, artifacts and job logs
gh run view $RUN --repo $REPO --json createdAt,updatedAt,startedAt,jobs > $OUT/run/jobs.json
for n in $(gh api repos/$REPO/actions/runs/$RUN/artifacts --jq '.artifacts[].name'); do
  gh run download $RUN --repo $REPO -n $n -D $OUT/run/art/$n; done
# per job log: gh api --allow-escape-sequences repos/$REPO/actions/jobs/<job id>/logs
#   web:    "Test Files / Tests" lines and "✓ unit <file> (N tests) Nms" lines
#   fleet:  "Fleet tests: N run, M failed" line
#   server: run/art/pr-gate-server-*/server-N.json (vitest JSON) and shards.json
#   packages: per-package table in the log; counts need a failing run's pr-gate-logs artifact,
#             or run the package's `test` script in a copy from `specweave-studio checks copy`

# 3. static counts and the file list
cd $UMB/repositories/anton-abyzov/specwithcode && git fetch origin
git ls-tree -r --name-only origin/main | grep -E '\.(test|spec)\.' | grep -v '^\.repos/'

# 4. flake ledger (reads runs1000.json from the working folder)
cd $OUT
gh run list --repo $REPO -w Checks --limit 1000 --json databaseId,conclusion,attempt,headSha,headBranch,event,createdAt,updatedAt,status,displayTitle > runs1000.json
python3 -I scripts/fetch_jobs.py .      # jobs per attempt + failed job logs (jobs/, logs/)
python3 -I scripts/extract.py .         # failures.json
bash scripts/dl.sh art/todo.txt         # packages and fleet artifacts for named failures (todo.txt: "<run> <attempt> <artifact>")
python3 -I scripts/classify.py && python3 -I scripts/classify2.py && python3 -I scripts/aggregate.py
```

`aggregate.py` writes `flake-ledger.tsv`, `flake-by-file.tsv` and `flake-run-classes.json` into the increment's `baseline-data/`; point `U` at the `after` folder before running it for the cleanup. Compare the same headline rows: completed PR runs, rerun-passed, next-commit-passed-untouched, flake rate (38 / 515 = 7.4% before). For the "after" the window should be the same length (about 1,000 runs, 8 days).

## Data files (`baseline-data/`)

`run-jobs.tsv`, `run-48385620367-jobs.json`, `executed-server-by-folder.tsv`, `executed-web-by-folder.tsv`, `static-files.tsv`, `largest-files.tsv`, `slowest-files.tsv`, `test-files-not-matched-in-logs.tsv`, `checks-runs-1000.json`, `flake-failures.tsv`, `flake-ledger.tsv`, `flake-by-file.tsv`, `flake-run-classes.json`, `scripts/`.
