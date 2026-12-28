# Make CI merge-ready time 2x faster

## Problem

Prompt 5 of the optimization round asks for CI that is 2 to 4 times faster. Two earlier attempts did not get there: increment 1662 (December 5) merged six pull requests and stayed open with the 2x target unmet, and increments 1902 and 1906 removed empty runs, startup failures and reruns but left the median where it was.

Fresh baselines, pull request pushes with every check green, measured from run records on December 25, 2026:

| Repository | Window | Green pushes | Median | 90th percentile | 95th percentile | Last to finish |
|---|---|---:|---:|---:|---:|---|
| `anton-abyzov/persi` | December 18 to 25 | 381 | 842 s (interval 816 to 864) | n/a | 1,199 s | `Checks` on 262 of 381 |
| `anton-abyzov/specweave` | December 11 to 25 | 61 | 203 s | 727 s | 852 s | `Test & Validate`, `Documentation Build` |
| `anton-abyzov/vskill-platform` | December 11 to 25 | 46 | 402 s | 502 s | 550 s | `unit tests` on 34 of 46 |

The Persi median was 832 s on December 3 to 17 and 834 s in increment 1902's spec, so it has not moved. In `Checks` the longest jobs on 14 recent green runs are `PR Gate (web 2/2)` 789 s, `PR Gate (web 1/2)` 643 s, `PR Gate (server 3)` 587 s and `PR Gate (server 2)` 546 s; then `PR Gate (Google)` 393 s, `PR Gate (Slack)` 371 s and `PR Gate (typecheck)` 343 s. One Babel plugin (the React Compiler) takes 207 s of the 225 s web build that the Google, Slack and three desktop jobs each run.

## Scope

In: workflow and CI-runner changes in `anton-abyzov/persi`, `anton-abyzov/specweave` and `anton-abyzov/vskill-platform` that shorten the time from push to required checks green; before and after measurements on real runs; section 5 of the project memory playbook.

Out: removing or weakening any test or required check; paid or larger runners; the test purge (owned by the "Web test signal audit" thread); release workflows.

## Acceptance Criteria

- [x] AC-01: A report gives, for each of the 3 repositories, the median and slow-end time from push to required checks green and the runner minutes per push, before and after, from real runs, with the scripts and run ids to repeat it.
- [x] AC-02: In `anton-abyzov/persi`, a pull request that runs the full web and server suites has no `Checks` job longer than 420 s on 3 consecutive green runs, and the verdict job still proves every server shard and every package suite ran exactly once.
- [x] AC-03: The same tests run before and after: the web and server test file and test counts summed over shards match the counts of the last run before the change, within tests added or removed on `main` in between.
- [x] AC-04: The report states plainly, per repository, whether 2x was reached, using at least 30 green pushes after the last change for Persi, or says the sample is too small.
- [x] AC-05: Pull requests pass required CI, an adversarial review by another model family has no open high finding, and they are merged.
- [x] AC-06: Project memory `reference_optimization_prompts_playbook.md` has section "5. CI speed" under 25 lines.

## Approach

1. Measure with `scripts/studio-ci-eval/collect.mjs` and `score.mjs` from the app repository, plus per-job timings from the Actions jobs API. Scratch: `~/.specwithcode/m5/scratch/2026-12-25-ci-2x/`.
2. One change per round, measured on the pull request's own runs:
   - Round 1, `.github/workflows/checks.yml`: web suite from 2 to 6 shards, server suite from 6 shards on 3 runners to 18 shards on 9 runners (originally planned 12 on 6; expanded to 18 on 9 in persi#2074 with refreshed CI shard weights).
   - Round 2: the web build in the Google, Slack and desktop jobs (the Babel transform), if a cache or a narrower filter is safe (persi#2080, stabilized across version-only releases in persi#2106).
   - Round 3: `vskill-platform` unit tests and `specweave` documentation build, the longest paths there (vskill-platform#259).
   - Round 4 (post-#2106 AC-02 closure): eliminate every remaining post-#2106 job over 420 s and bring Actions cache below the 10 GB eviction ceiling without dropping coverage or adding paid runners:
     - `T-07`: refresh `apps/server/src/testUtils/shardWeights.json` from a full 1,902-file CI run, expand server to 24 shards / 12 runners with folded pairs `(1,24)..(12,13)` and `fetch-depth: 1` on `server_full`, expand full-suite web to 8 shards, move `Grade core thread outcomes` to server 12, key Playwright and Electron caches by installed package version instead of `apps/*/package.json`, guard Linux `install-deps chromium` with `ldd` missing-lib detection in `ensure-playwright-shell.sh`, and limit `packages` `libsecret-1-dev` + Electron runtime install to group 1 (persi#2119).
     - `T-08`: shard `PR Gate (fleet)` across 3 weighted macOS runners with longest-first ordering (`scripts/studio-fleet/run-tests.sh --shard`), split Linux helper cross-compile checks across shards, and verify complete non-overlapping fleet test coverage in `verdict` (`PR Gate`) (persi#2120).
     - `T-09`: re-score `AC-02` on 3 consecutive green full-suite runs, verify cache usage and failure causes, update `ci-2x-report.md` and playbook section 5, and close the increment or report the measured floor.
3. Rejected earlier and kept rejected: retries inside a gate, automatic reruns, a tsBuildInfo cache, Linux for the release self-test.

Risk: more jobs per push can queue behind the account's concurrent job limit when many pull requests push at once. The report compares queue times.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Runner minutes may rise by the setup time of the extra shard runners (about 80 s each); the repository is public, so standard runners are free (reversible).
- D-02 Sharding changes stay in the workflow and generated CI shard weights (`shardWeights.json`, refreshed from CI in persi#2074); test files and vitest configs stay with the "Web test signal audit" thread (reversible).
### Open
- none

## Tasks

### T-01 Baselines for the 3 repositories
- AC: AC-01 | Files: .specweave/increments/2042-ci-merge-ready-2x/reports/ci-2x-report.md | Test: test -s .specweave/increments/2042-ci-merge-ready-2x/reports/ci-2x-report.md

### T-02 Persi: 6 web shards and 18 server shards on 9 runners
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/scripts/release/shardWeights.json | Test: GH_TOKEN="$(gh auth token --user anton-abyzov)" gh pr checks <pr> -R anton-abyzov/persi --required

### T-03 Persi: shorten the web build in the Google, Slack and desktop jobs
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/.github/workflows/desktop-windows-linux.yml, repositories/anton-abyzov/specwithcode/apps/web/vite.config.ts | Test: GH_TOKEN="$(gh auth token --user anton-abyzov)" gh pr checks <pr> -R anton-abyzov/persi --required

### T-04 vskill-platform and specweave: shorten the longest path
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/vskill-platform/.github/workflows/unit-tests.yml, repositories/anton-abyzov/specweave/.github/workflows/docs-build.yml | Test: GH_TOKEN="$(gh auth token --user anton-abyzov)" gh pr checks <pr> -R anton-abyzov/vskill-platform

### T-05 After measurements, review, merge, report and playbook section
- AC: AC-01, AC-04, AC-05, AC-06 | Files: .specweave/increments/2042-ci-merge-ready-2x/reports/ci-2x-report.md | Test: test -s .specweave/increments/2042-ci-merge-ready-2x/reports/ci-2x-report.md

### T-06 Keep Persi web transform cache warm across version-only releases and align Actions cache keys with salt inputs
- AC: AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/vite/transformCache.ts, repositories/anton-abyzov/specwithcode/apps/web/vite/transformCache.test.ts, repositories/anton-abyzov/specwithcode/apps/web/vite.config.ts, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/.github/workflows/desktop-windows-linux.yml | Test: node repositories/anton-abyzov/specwithcode/apps/web/vite/transformCache.ts --print-key

### T-07 Persi: cut server and packages tail, eliminate redundant Linux apt installs, and stabilize Playwright/Electron cache keys
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/testUtils/shardWeights.json, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/.github/workflows/platform-tests.yml, repositories/anton-abyzov/specwithcode/scripts/studio-verify/ensure-playwright-shell.sh | Test: GH_TOKEN="$(gh auth token --user anton-abyzov)" gh pr checks <pr> -R anton-abyzov/persi --required

### T-08 Persi: shard PR Gate (fleet) across 3 weighted macOS runners with verdict coverage proof
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/run-tests.sh, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/shardWeights.json, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-run-tests-shard.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/scripts/release/test-sharded.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/ensure-playwright-shell.sh | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-run-tests-shard.mjs

### T-09 Re-score AC-02 on 3 consecutive green full-suite runs, verify cache and failures, update report and playbook, and close 2042
- AC: AC-01, AC-02, AC-04, AC-05, AC-06 | Files: .specweave/increments/2042-ci-merge-ready-2x/reports/ci-2x-report.md, .specweave/increments/2042-ci-merge-ready-2x/spec.md | Test: test -s .specweave/increments/2042-ci-merge-ready-2x/reports/ci-2x-report.md
