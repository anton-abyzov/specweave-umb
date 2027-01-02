# GitHub Actions CI/CD Optimization Report (Increment 1662)

Date: December 5, 2026
Increment: `1662-ci-cd-pipeline-optimization`
Baseline window: November 21, 2026 to December 5, 2026 (14 days; raw data in `/Users/anton/.copilot-acpRegistry_github_copilot_2/session-state/0ce24b52-5e25-4665-b2fa-84419ea67740/files/ci-baseline-14d.json`)
Post-change data: `/Users/anton/.copilot-acpRegistry_github_copilot_2/session-state/0ce24b52-5e25-4665-b2fa-84419ea67740/files/ci-post-metrics.json`

## January 2, 2027 · Mobile split and platform shards

**Keep 1662 open.** Splitting the two slowest app workflows cut their time by 1.4 to 1.9 times. The platform's unit tests barely moved. Neither reached 2x. Runner minutes did not fall, and in the merged Android run they rose by 11%.

```chart
bars | Speed-up in time, median of three runs | times
App: iOS Device Layout | 1.86
App: Android | 1.48
Platform: unit tests | 1.05
```

The target is 2. The three runs are three versions of each pull request, so the merged version has one pull request run.

### App, AC-01: [PR #2298](https://github.com/anton-abyzov/persi/pull/2298)

Before is the median of the 20 latest successful first-attempt pull request runs (December 28, 2026 to January 2, 2027). Time runs from the first job's start to the last job's end, so it leaves out the first wait for a runner.

| Workflow | Run | Time | macOS minutes | Linux minutes |
|---|---|---:|---:|---:|
| iOS Device Layout | Before, 20 runs | 2,267 s | 37.8 | 0 |
| | [First split](https://github.com/anton-abyzov/persi/actions/runs/53266575011) | 1,213 s | 33.6 | 0.1 |
| | [After review fixes](https://github.com/anton-abyzov/persi/actions/runs/53269413644) | 1,218 s | 40.7 | 0.1 |
| | [Third run](https://github.com/anton-abyzov/persi/actions/runs/53271739011) (attempt 1, failed on one test) | 1,315 s | 37.5 | 0.1 |
| | The same run until green, with attempt 2 | 1,678 s | 42.4 | 0.1 |
| Android | Before, 20 runs | 1,957 s | 0 | 69.3 |
| | [First split, by name](https://github.com/anton-abyzov/persi/actions/runs/53266575003) | 1,368 s | 0 | 69.9 |
| | [Split by seven slow tests](https://github.com/anton-abyzov/persi/actions/runs/53269413550) | 1,247 s | 0 | 69.0 |
| | [Split by ten slow tests](https://github.com/anton-abyzov/persi/actions/runs/53271738972) (merged version) | 1,320 s | 0 | 76.9 |

The third iOS run failed once on `timeInTheBackgroundDoesNotCount`, a timing test that also failed on December 29, 2026 on an unrelated branch. The old check name went red as it should, and only the failed jobs ran again.

The runs are not the same code as the 20 before them, and runner speed varies: the same iPhone layout tests took 391 s in one run and 555 s in the next.

Every test still runs. The Android result check compared the results with the sources and found all 100 tests once on both Android versions. The iOS filters are the ones the single job used.

`Checks` was not changed here. Its latest 20 pull request runs had a median of 413 s and 48.7 minutes at 08:30 UTC on January 2, 2027.

### Platform, AC-04: [PR #271](https://github.com/anton-abyzov/vskill-platform/pull/271)

Before is the 24 four-shard pull request runs since December 25, 2026. The longest chain is the slowest shard plus the merge job, without waits. It is the fairest comparison, because the waits depend on how many other runs are going.

| Unit tests | Longest chain | Linux minutes |
|---|---:|---:|
| Before, 24 runs | 273 s | 12.1 |
| [First version](https://github.com/anton-abyzov/vskill-platform/actions/runs/53268131241) | 271 s | 13.4 |
| [Slow files first](https://github.com/anton-abyzov/vskill-platform/actions/runs/53269210942) | 243 s | 12.1 |
| [Merged version](https://github.com/anton-abyzov/vskill-platform/actions/runs/53270768903) | 260 s | 12.7 |
| [After the merge, on main](https://github.com/anton-abyzov/vskill-platform/actions/runs/53271743176) | 260 s | 13.1 |

- All 10,928 tests pass on the merged version. The coverage denominator is 163,866 lines, against 163,819 on `main` before it. The 47 new lines are the split's own config file. A local run of both splits on the first version's code gave 163,860 lines each time.
- 0826 and 0896 are unchanged. A PostgreSQL shortcut for them was removed again: the review found that `ubuntu-latest` is now Ubuntu 26.04 and has no PostgreSQL 16, so it never ran.
- The suite grew by 18%, from [9,258 tests on December 4, 2026](https://github.com/anton-abyzov/vskill-platform/actions/runs/47424505192) to 10,928, which hides part of the earlier gains.

**Why 2x is out of reach here.** Half the December 5 minutes leaves 97 s for the whole 0826 job. Its build, server start and Playwright tests alone take [113](https://github.com/anton-abyzov/vskill-platform/actions/runs/53271743175) to [117 s](https://github.com/anton-abyzov/vskill-platform/actions/runs/53269210992). 0896 has 94 s, and restoring packages and building the worker alone takes [94 s](https://github.com/anton-abyzov/vskill-platform/actions/runs/53271743392), before its tests. More shards shorten the unit tests but add about 25 to 31 s of setup each, so minutes go up.

### Billing

GitHub's timing API reports zero billable milliseconds for every app run above. It also reports zero for the private platform runs, which does not prove that they were free: the same API returned zero while those runs used 14 to 16 rounded minutes each. The actual charge for the private repository stays **unavailable**.

### Criteria

| Criterion | State |
|---|---|
| AC-01 app | Not met. Time is closer to 2x on mobile. macOS minutes are about flat, and Android minutes rose from 69.3 to 76.9. |
| AC-04 platform | Not met. |
| AC-06 reviews, merges and measurements | Open. The private repository's bill is unavailable. |

### Verification

`specweave verify` is not green. Seven of nine commands passed, including the full platform suite (10,930 tests) and the vskill suite (7,859 tests). The two app commands, `npm run verify:pr -- --jobs 1 --no-server` and `npm run test:server:sharded`, were stopped by the 8-minute limit set for that run, so they prove nothing either way. The app pull request itself passed every required check on GitHub. T-09 and T-10 are blocked, so AC-01, AC-04 and AC-06 stay open.

## December 12, 2026 · Persi follow-up to round 4

**Keep 1662 open.** Across four matched pairs, time to PR Gate fell 13.1% (1.15×) and Linux runner time fell 41.7% (1.72×). Both web pairs took longer. This supersedes the scoped PR estimates below. These runs measure the merged #1305 and #1318 changes, before [PR #1611](https://github.com/anton-abyzov/specwithcode/pull/1611).

| Scope and changed file counts | Before | After | Seconds to PR Gate | Linux minutes |
|---|---|---|---:|---:|
| Server 1 → 1 | [#1258](https://github.com/anton-abyzov/specwithcode/actions/runs/47373655636) | [#1388](https://github.com/anton-abyzov/specwithcode/actions/runs/47757564435) | 840 → 604 | 53.32 → 26.13 |
| Server 2 → 3 | [#1254](https://github.com/anton-abyzov/specwithcode/actions/runs/47366793707) | [#1387](https://github.com/anton-abyzov/specwithcode/actions/runs/47754489291) | 851 → 570 | 66.93 → 19.78 |
| Web 20 → 17 | [#1284](https://github.com/anton-abyzov/specwithcode/actions/runs/47470188392) | [#1395](https://github.com/anton-abyzov/specwithcode/actions/runs/47893667768) | 603 → 628 | 46.05 → 29.38 |
| Web 34 → 27 | [#1251](https://github.com/anton-abyzov/specwithcode/actions/runs/47369845811) | [#1393](https://github.com/anton-abyzov/specwithcode/actions/runs/47855990825) | 769 → 859 | 52.80 → 52.40 |
| Total from unrounded seconds | | | 3,063 → 2,661 | 219.10 → 127.70 |

Matched successful first-attempt Checks runs on merged PR heads from December 4–5 and December 7, 2026 by single-app source scope, similar diff size, Linux-only execution and a pnpm cache hit on the first corresponding shard. Both later server jobs missed the Chromium cache. Different test graphs, queue times and the small sample limit attribution. The larger web pair retained two web shards. PR Gate finished last in each Checks run. Elapsed seconds include queue time from workflow creation. Runner minutes sum started-to-completed time across executed jobs. macOS and Windows each ran zero minutes in this sample. Other workflows are excluded.

**Billing.** GitHub's per-run timing API reported zero billable milliseconds on every OS in all eight runs. The observed billable compute savings were $0. This excludes storage and separate workflows. The public-rate estimates below are projections. [Job times and billing records](./matched-checks-1611.json) preserve the inputs.

**Verification.** [#1318](https://github.com/anton-abyzov/specwithcode/pull/1318) capped concurrency at two after [a slow-query failure](https://github.com/anton-abyzov/specwithcode/actions/runs/47568471495). The [corrected run](https://github.com/anton-abyzov/specwithcode/actions/runs/47582068191) passed with a 23m45s server job. The old local 35-minute timeout remains a failed receipt. On December 12, all three mock update server tests and all 12 shard driver tests passed in the dependency-equipped checkout at `174d9e521` with identical test and implementation files. The extracted planner at `f324c96da` passed 13 cases including all five existing web fixture paths, the driver, weights, sequencer, workflow, ordinary edits, dispatch and push.

[Hosted platform run](https://github.com/anton-abyzov/specwithcode/actions/runs/48943857969) passed both Linux server jobs, both Windows web jobs and Windows packages. The Windows pnpm and Chromium setup steps passed on server shard 1. Windows desktop and all five Windows server jobs failed during tests. Shard 1 included a project path rejection and missing process output. These failures still require Windows triage. The [independent Gemini review](studio://thread/thread%3Adelegated-task%3Acommand%253Amcp%253Ab85a4a53-7622-40a6-a5f4-800f08397a03%253Adelegate-task%253A1662-review-1611-f324c96da) cleared #1611 at `f324c96da` with zero findings. A second local run passed all 13 planner cases. The [hosted planner](https://github.com/anton-abyzov/specwithcode/actions/runs/48974441414/job/150632465300) selected all six server shards and both web shards. PR #1611 merged to main at [`e20eed8fa`](https://github.com/anton-abyzov/specwithcode/commit/e20eed8fad76ceaeb8e17b1e2d11d5ad03f65b83) after 20 checks passed. The three platform entries skipped because the PR lacked the Windows label. The dependency scan skipped because the lockfile was unchanged. The [final gate](https://github.com/anton-abyzov/specwithcode/actions/runs/48974441414/job/150636887985) combined six server shards with 1,710 files, 22,343 tests reported and zero failures. Both web shards passed. The merged workflow matches the reviewed file byte for byte. AC-01 and AC-06 are open. The earlier AC-04 regression and AC-02 evidence gap remain outside this repository assignment.

### T-07 Windows investigation

The December 12 scheduled run predates PR #1611. All six failed jobs reached their test commands. No cache step failed. Vitest counted **51 failed server files and three failed desktop files** across the jobs. The logs show several failure modes, including a refused socket listener on shard 2, path separator differences on shard 4 and a duplicated drive letter on shard 5. The sample below names the first failing file in each log, relative to the app package. The failures do not establish a cache or shard planner regression.

| Job log | Failed files | First reported file |
|---|---:|---|
| [Windows desktop](https://github.com/anton-abyzov/specwithcode/actions/runs/48943857969/job/150534964006) | 3 | `src/artifactApps/ArtifactAppInstaller.icons.test.ts` |
| [Windows server-1](https://github.com/anton-abyzov/specwithcode/actions/runs/48943857969/job/150534964028) | 16 | `src/worktreeCleanupSweep.safety.test.ts` |
| [Windows server-2](https://github.com/anton-abyzov/specwithcode/actions/runs/48943857969/job/150534964092) | 12 | `src/mergedCloneSweep.test.ts` |
| [Windows server-3](https://github.com/anton-abyzov/specwithcode/actions/runs/48943857969/job/150534964067) | 7 | `src/storageCleanup.test.ts` |
| [Windows server-4](https://github.com/anton-abyzov/specwithcode/actions/runs/48943857969/job/150534964042) | 11 | `src/staleGitPacks.test.ts` |
| [Windows server-5](https://github.com/anton-abyzov/specwithcode/actions/runs/48943857969/job/150534964050) | 5 | `src/childStdinErrorListeners.test.ts` |

### AC-06 · SpecWeave evidence reported by M4

| AC-02 measure | Before | After | Interpretation |
|---|---:|---:|---|
| Pricing documentation build | 627 s | 105 s | 5.97× faster |
| Daily deployment median | 885 s | 226 s | 3.92× faster |
| Watcher dispatches | 26 | 13 | 39 verified, 50% fewer |
| Identical deployments | 0 | 0 | No demonstrated reduction |
| Actual billing | Unavailable | Unavailable | Savings unverified |

M4 reported that [PR #2379](https://github.com/anton-abyzov/specweave/pull/2379) passed review and retains responsibility for CI and merge. The dispatch count measures watcher activity. Neither period contained an identical deployment, so the data cannot establish that deduplication reduced deployments. The timing gains alone do not close AC-06.

Source on M4, as relayed by the coordinator on December 12, 2026, is `/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1662-ci-cd-pipeline-optimization/reports/specweave-ci-evidence.md`.

## Original December 5 summary

All five repository optimization PRs passed live GitHub Actions CI, underwent cross-family adversarial review (`GPT-6.2-Sol` on Codex), and are merged to their default branches:

| Repository | PR | Merge Commit | Wall-Clock Before → After | Runner-Minutes Before → After | Reached >=2x? |
|---|---|---|---|---|---|
| `anton-abyzov/specwithcode` | `anton-abyzov/specwithcode#1305` | `9916c99b` | `Checks`: 407s p50 / 945s p90 → 15s (measured non-code push), 805s (measured full workflow-edit PR); ~180–374s (projected scoped PR) | `Checks`: 29.68m avg (74m full PR) → 0.18m (measured non-code push), 74.17m (measured full workflow-edit PR); ~12–18m (projected scoped PR) | **Unverified on scoped PRs (projected >=2x minutes; measured runs were full workflow-edit PR and non-code push)** |
| `anton-abyzov/specweave` | `anton-abyzov/specweave#2351` | `2184c527` | `Docs Build` PR: 737s → **110s (6.7x)**; `Deploy Docs` push: 724s → **209s (3.5x)**; `Test & Validate`: 165s → 166s PR / 203s push | `Docs Build` PR: 11.94m → **1.75m (6.8x)**; `Deploy Docs`: 12.90m → **3.32m (3.9x)**; `release-watch`: 1,786 runs → ~298 runs (**6.0x projected**) | **Yes on the 2 measured docs workflows (83% of baseline minutes; 3.5x–6.8x)** |
| `anton-abyzov/vskill` | `anton-abyzov/vskill#258` | `49302c09` | `CI`: 114s p50 → **111s PR / 113s push** (1.01x–1.03x; 2 runs only, p90 not yet measurable) | `CI`: 14.25m/run → **7.10m PR (2.01x) / 7.60m push (1.88x)**; equiv cost $0.36 → $0.135 PR / $0.129 push (~2.7x equiv) | **Minutes: ~1.9x–2.0x (2.01x PR, 1.88x push); Wall-clock p50: No (1.03x)** |
| `anton-abyzov/vskill-platform` (private) | `anton-abyzov/vskill-platform#232` | `abb17e0d` | `unit tests`: **285s → 348s PR / 465s cold push (regression)**; `0826 E2E`: 226s → 198–202s; `0896`: 248s → 180–192s | `unit tests`: 11.01m → 10.17m PR (1.08x) / 12.68m cold push; `0826`: 3.22m → 3.25–3.32m; `0896`: 3.12m → 2.95–3.13m | **No (unit-tests wall-clock regressed; 0826/0896 1.13x–1.33x wall)** |
| `anton-abyzov/anymodel` | `anton-abyzov/anymodel#8` | `e82984bb` | `CI`: 18s p50 → **15–16s** (1.13x) | `CI`: 0.22m → **0.17–0.18m** (1.29x) | **No (already 18s; concurrency hygiene only per AC-05)** |

Note: Dollar figures throughout this report are **equivalent cost** estimates from GitHub's public/private per-OS minute multipliers; actual GitHub Actions billing API savings are unverified. Increment `1662-ci-cd-pipeline-optimization` remains **open** pending `reports/verify.json`, `anymodel` `ownerCommands` configuration, and a final-head post-verify review.

## Per-Repository Breakdown

### 1. `anton-abyzov/specwithcode` (`anton-abyzov/specwithcode#1305`, merged `9916c99b`)

**Baseline (14 days):** 9,885 runs, 113,230.8 hosted runner-minutes ($2,141.97 equivalent). Top consumers: `Checks` (63,330m, p50=407s, p90=945s, 29.68m avg), `Platform tests` (23,613.6m, 159.59m avg on Windows), `Desktop Windows and Linux` (8,776.6m, p50=494s, 26.44m avg).

**Changes shipped:**
- `.github/workflows/checks.yml`:
  - Path-gated `web`, `server`, `google`, and `first-run-fixtures` with strict `PR Gate` expected-vs-actual verdict checking (every expected job must report `success`; `skipped` allowed only when planner output is `false`).
  - Added safe `vitest --changed` mode for ordinary `apps/web/src/`-only edits (excluding config, setup, fixtures, manifests, lockfiles, deletions, renames) with full-suite fallback and unconditional filesystem-guard tests (`desktop-windows-linux-workflow.test.ts` etc.).
  - Consolidated 3 server runners into 1 runner on server-only diffs (eliminating ~240s of duplicate install/build setup across shards 2 and 3).
  - Added Playwright Chromium headless shell cache in `checks.yml`.
- `.github/workflows/platform-tests.yml`:
  - Added OS-scoped Windows pnpm store cache (`runner.temp\pnpm-store`), Electron runtime cache, and Playwright Chromium headless shell cache while preserving the exact single-web-shard and 5-Windows-server-shard matrix enforced by `scripts/studio-verify/platform-tests-workflow.test.mjs`.
- `.github/workflows/desktop-windows-linux.yml`:
  - Added PR `concurrency` (`cancel-in-progress: true`) while preserving independent `linux`/`macos`/`windows` jobs (required by `scripts/desktop-windows-linux-workflow.test.ts`) and `apps/web/src/i18n/messages/en.ts` trigger coverage.

**Measured post-change runs:**
- `Checks` on PR #1305 (`11e73d18`, edits `.github/workflows/checks.yml` → triggers full safety matrix): 805s wall, 74.17m (`52.58m` Linux, `21.58m` macOS), 21 successful checks and six skips.
- `Checks` on post-merge push (`9916c99b`): 15s wall, 0.18m (`No assistant attribution` 6s + `Changed paths` 2s + `PR Gate` 3s).
- `Desktop Windows and Linux` on PR #1305 (`11e73d18`): 708s wall, 34.12m (runs all 3 OSes independently as required by workflow test).

**Why not a uniform 2x on every PR:**
- Typical scoped PRs (`apps/web/src/`-only or `apps/server/src/`-only) are **projected** to skip unrelated suites (`Google` 335s, `fleet` 534s, `release` 526s, `mobile native` 235s, and opposite web/server shards), cutting runner-minutes by ~2.0x–3.0x, but this remains a projection until comparable post-merge scoped PRs complete.
- Broad PRs touching shared packages or workflow files intentionally run the full matrix (`PR Gate (packages)` 779s, `PR Gate (typecheck)` 374s) so no release-protecting gate is weakened.
- `Platform tests` Windows cache savings will materialize on the next `windows-tests`-labeled PR or nightly run; `scripts-macos.yml` was left untouched because its tests import workspace packages (`packages/contracts`, `packages/shared`, `apps/server`).

### 2. `anton-abyzov/specweave` (`anton-abyzov/specweave#2351`, merged `2184c527`)

**Baseline (14 days):** 2,424 runs, 3,737.7 hosted runner-minutes ($31.14 equivalent). `Deploy Documentation` (2,631.8m, 70% of repo), `Documentation Build` (465.8m, 12%), `SpecWithCode release watch` (218.3m, 1,786 runs), `Test & Validate` (193.3m).

**Changes shipped:**
- `.github/workflows/docs-build.yml`: Build `--locale en` on PRs unless `docs-site/i18n/**` or workflow files change; added Docusaurus/webpack cache.
- `.github/workflows/deploy-docs.yml`: Added Docusaurus/webpack build cache and reduced daily scheduled rebuild from 2x/day to 1x/day.
- `.github/workflows/specwithcode-release-watch.yml`: Changed poll schedule from every 5 minutes to every 30 minutes (`7,37 * * * *`), cutting 14-day runs from ~1,786 to ~298 (**6.0x** fewer runs and fewer redundant doc redeploys).
- `.github/workflows/test.yml`: Cached Playwright browsers and path-gated the Windows job on docs-only PRs.

**Measured post-change runs (live post-merge runs on `develop`):**
- `Documentation Build` (PR run `47558270584`, `7f0be97b`): **110s wall / 1.75m** vs 737s p50 / 11.94m baseline (**6.7x faster wall-clock, 6.8x fewer minutes**).
- `Deploy Documentation to GitHub Pages` (push run `47558491912`, `198cac5b`): **209s wall / 3.32m** vs 724s p50 / 12.90m baseline (**3.5x faster wall-clock, 3.9x fewer minutes**).
- `Test & Validate`: 166s wall / 6.18m on workflow PR, 203s / 4.98m on push (baseline 165s p50).

**Result:** Exceeded **>=2x** on both wall-clock (**3.5x–6.7x**) and runner-minutes (**3.9x–6.8x**) on the two measured documentation workflows (`Deploy Documentation` + `Documentation Build`), which represent **83%** of baseline repo minutes. The 6.0x run-count reduction in `specwithcode-release-watch.yml` (5.8% of baseline minutes) is projected from the 5m → 30m cron change.

### 3. `anton-abyzov/vskill` (`anton-abyzov/vskill#258`, merged `49302c09`)

**Baseline (14 days):** 296 runs, 1,137.0 hosted runner-minutes ($28.61 equivalent). `CI` alone used 612.7m ($15.54) at 14.25m/run (`6.82m` Linux, `4.49m` Windows, `2.94m` macOS), p50 wall 114s, p90 wall 469s.

**Changes shipped:**
- `.github/workflows/ci.yml`: Consolidated 4 separate 3-OS matrix jobs (`diff-smoke`, `unit`, `keys-store-cli`, `install-smoke` = 12 runners) into 1 unified 3-OS `cross-platform` matrix job (3 runners), preserving every test and smoke assertion plus `unit-full` (3 Linux shards) and `publish-guard`.

**Measured post-change runs:**
- `CI` on PR #258 (`393ef3ff`): **111s wall / 7.10m** (`5.10m` Linux, `0.97m` macOS, `1.03m` Windows, $0.1347 equiv).
- `CI` on post-merge push (`49302c09`): **113s wall / 7.60m** (`5.60m` Linux, `0.82m` macOS, `1.18m` Windows, $0.1291 equiv).

**Why wall-clock p50 did not reach 2x:**
- Runner-minutes dropped **2.01x on the PR** (14.25m → 7.10m) and **1.88x on the push** (14.25m → 7.60m), macOS minutes dropped **3.0x** (2.94m → 0.97m), Windows minutes dropped **4.4x** (4.49m → 1.03m), and equivalent cost dropped **~2.7x**. (With only 2 post-change runs, p90 tail-latency improvement cannot yet be measured.)
- Median wall-clock stayed at **111s–113s vs 114s (1.01x–1.03x)** because the critical path is `unit-full (2/3)` (99–103s on Linux), which already ran in parallel with the old matrix jobs and was not weakened.

### 4. `anton-abyzov/vskill-platform` (`anton-abyzov/vskill-platform#232`, merged `abb17e0d`, **private repo**)

**Baseline (14 days):** 1,292 runs, 440.3 raw hosted minutes (~1,600+ billed minutes due to 1-minute rounding on 1,215 `dead-man` probes). `unit tests`: 285s p50 / 11.01m (4 shards); `0826 E2E`: 226s p50 / 3.22m; `0896`: 248s p50 / 3.12m.

**Changes shipped:**
- `.github/workflows/unit-tests.yml`: Versioned prepared `node_modules` cache (keyed on `package.json`, `package-lock.json`, `.npmrc`, `prisma/schema.prisma`, Node, OS, arch) skipping `npm run setup` on exact cache hit; consolidated 4 unbalanced shards to 2 shards while preserving coverage merge and thresholds.
- `.github/workflows/0826-e2e.yml` and `.github/workflows/0896-private-publishing.yml`: Added shared `node_modules` + Playwright caches.
- `.github/workflows/deadman.yml`: Intentionally untouched (D-05) to preserve independent external uptime monitoring.

**Measured post-change runs:**
- `unit tests`: **348s wall / 10.17m** on PR #232 (`d72bb138`); **465s wall / 12.68m** on cold-cache merge push (`abb17e0d`).
- `0826 E2E`: **202s wall / 3.32m** (PR), **198s wall / 3.25m** (push) vs 226s / 3.22m baseline.
- `0896`: **192s wall / 3.13m** (PR), **180s wall / 2.95m** (push) vs 248s / 3.12m baseline.

**Why `vskill-platform` did not reach 2x (and regressed on unit-test wall-clock):**
1. Moving `unit-tests.yml` from 4 shards to 2 shards slightly reduced warm-cache total minutes (11.01m → 10.17m, 1.08x), but doubling the test workload per shard **regressed wall-clock time** from 285s to 348s on the PR and 465s on the cold-cache push (269s/294s warm, 422s cold per shard). A follow-up should benchmark 2 vs 4 shards on the same commit and cache state before deciding whether to restore 4 shards or split heavy integration specs.
2. In `0826`/`0896`, setup caching saved ~30–68s, but ~150–180s is actual E2E execution against the local app/database stack.
3. `dead-man` accounts for ~75% of private-repo billed minutes due to GitHub's 1-minute per-job billing floor and was kept intact by policy (D-05).

### 5. `anton-abyzov/anymodel` (`anton-abyzov/anymodel#8`, merged `e82984bb`)

**Baseline (14 days):** 5 runs, 1.2 hosted minutes total ($0.01). `CI`: 18s p50 wall, 0.22m/run.
**Changes shipped:** Added PR `concurrency` (`cancel-in-progress: true`) in `.github/workflows/ci.yml`.
**Measured post-change runs:** **16s wall / 0.17m** (PR #8), **15s wall / 0.18m** (push).
**Why not 2x:** Already 15–18s total (single `npm ci && vitest` job); tracked as concurrency hygiene only (AC-05).

## Adversarial Review Trail

All workflow diffs were reviewed from fresh cross-family threads (`GPT-6.2-Sol` on Codex):
- Round 1: Reviewed all 5 PRs; **Ship** on `vskill#258` and `anymodel#8`; identified concrete findings on `specweave#2351`, `vskill-platform#232`, and `specwithcode#1305`.
- Round 2: **Ship** on `specweave#2351` (`21a947ca`) and `vskill-platform#232` (`d72bb138`); 4 remaining findings on `specwithcode#1305`.
- Round 3 (`reports/reviews/review-gpt-6.2-sol-9.md`): Verified all 5 Round 2 fixes on `specwithcode#1305` and flagged 4 remaining items (`components/ui/` in `first_run`, `scheduledTasks/` in `google`, `en.ts` in `desktop-windows-linux.yml`, no-op comment in `scripts-macos.yml`), all fixed in `70e9adbb` + `11e73d18` (21 successes and six skips on live CI).
