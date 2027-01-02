# 1662 Optimize GitHub Actions CI/CD pipelines across 5 repos

## Problem

Across the five repositories under `repositories/anton-abyzov/`, GitHub Actions CI/CD consumed **118,546.7 hosted runner-minutes** (**$2,205.26** equivalent at GitHub standard rates, plus direct private-repo billing on `vskill-platform`) over the 14-day baseline window (2026-11-21 to 2026-12-05), with slow PR feedback loops:

| Repo | Visibility | 14d Runs | Hosted Mins (14d) | Equiv Cost (14d) | Key Bottlenecks |
|---|---|---:|---:|---:|---|
| `specwithcode` | public | 9,885 | 113,230.8 | $2,141.97 | `Checks` (63,330m, wall p50=407s/p90=945s, `web 1/2` 729s on every code PR, `Google` 286s on every code PR, 3 server runners doing 120s setup for 40s tests); `Platform tests` (23,614m, Windows pnpm cache off); `Desktop Win/Lin` (8,777m, triggered by `en.ts` on every UI string PR); `Scripts on macOS` (2,471m macOS, 252s full monorepo install for 60s script tests) |
| `specweave` | public | 2,424 | 3,737.7 | $31.14 | `Deploy Documentation` (2,632m = 70% of repo, 204 runs, 724s p50 sequential 9-locale build); `Docs Build` (466m, 737s p50 all 9 locales on every PR); `SpecWithCode release watch` (1,786 runs every 5 min firing 151 dispatches/14d); `Test & Validate` (193m, uncached Playwright + Windows job on docs PRs) |
| `vskill` | public | 296 | 1,137.0 | $28.61 | `CI` (613m / $15.54, 4 separate 3-OS matrix jobs = 12 runners each doing full `npm ci && build` for 5-10s smoke/unit checks) |
| `vskill-platform` | **private** | 1,292 | 440.3 (~1,600+ billed) | $3.53 raw (~$13+ billed) | `dead-man` (1,215 runs = ~1,215 billed mins); `unit tests` (198m, p50=285s, shard 1/4 takes 227s vs shard 3/4 69s, `npm run setup` re-run on cache hit); `0826 E2E` (55m) & `0896` (53m) uncached `node_modules` & Playwright |
| `anymodel` | public | 5 | 1.2 | $0.01 | Already 18s p50; missing concurrency cancel-in-progress on PRs |

## Scope

In:
- Optimize GitHub Actions workflows across `specwithcode`, `specweave`, `vskill`, `vskill-platform`, and `anymodel` for **>=2x faster PR/workflow wall-clock** and **>=2x lower runner-minutes and cost** without weakening any release-protecting quality gate, required check name (`PR Gate`, `vitest`, `unit-full`, `results`), or security/signing/notarization step.
- Verify every modified workflow on real GitHub Actions PR runs, pass adversarial review on Gemini 4 Neon from a fresh thread, merge green PRs, and publish a full before/after report.

Out:
- Changing application runtime code, `apps/web` source files, or release signing/notarization architecture (`release-macos.yml`, `release-train.yml`, four release manifests).
- Changing branch protection rules or weakening `claude-review`/`E2E Live (nightly)` non-blocking policy or `windows-tests` label gating.

## Acceptance Criteria

- [ ] AC-01: `specwithcode` PR workflows (`checks.yml`, `desktop-windows-linux.yml`, `platform-tests.yml`) cut typical PR wall-clock and runner-minutes/cost by >=2x (path-gating `web`/`server`/`google`/`first-run-fixtures` with strict `PR Gate` expected-vs-actual verdict checking, safe `--changed` for `apps/web/src/`-only edits with full-suite fallback and unconditional filesystem-guard tests, consolidating 3 server runners to 1 on server-only diffs to eliminate 240s+ duplicate setup, Playwright/Electron/Windows-pnpm caching, PR `concurrency` cancel-in-progress in `desktop-windows-linux.yml` while preserving independent OS jobs and `en.ts` coverage) while preserving `PR Gate` required check and full test coverage on `workflow_dispatch`/nightly.
- [ ] AC-02: `specweave` workflows (`deploy-docs.yml`, `docs-build.yml`, `specwithcode-release-watch.yml`, `test.yml`) cut PR docs build wall-clock by >=2x (English-only unless `i18n/**` changes), speed up `deploy-docs.yml` (measuring both wall-clock and runner-minutes), cut `specwithcode-release-watch.yml` polling and redundant deploys by >=2x, and cache Playwright + path-gate Windows job in `test.yml`.
- [ ] AC-03: `vskill` `ci.yml` consolidates the 4 redundant 3-OS matrix jobs (`diff-smoke`, `unit`, `keys-store-cli`, `install-smoke`) into 1 unified 3-OS matrix job, cutting CI runner-minutes and macOS/Windows cost by >=2x while keeping every single test and smoke assertion plus `unit-full` and `publish-guard`.
- [ ] AC-04: `vskill-platform` workflows (`unit-tests.yml`, `0826-e2e.yml`, `0896-private-publishing.yml`) cut PR CI wall-clock and runner-minutes by >=2x (versioned `node_modules` cache keyed on `package.json`, `package-lock.json`, `.npmrc`, `prisma/schema.prisma`, Node, OS, arch so `npm run setup` skips only on exact prepared cache hit; shared `node_modules` + Playwright caches across `0826`/`0896`; balanced `unit-tests.yml` shards preserving exact coverage denominators and thresholds) while leaving `deadman.yml` external uptime probe cadence untouched.
- [ ] AC-05: `anymodel` `ci.yml` has PR `concurrency` (`cancel-in-progress`) hygiene and stays green (already 18s p50, noted as hygiene rather than 2x target).
- [ ] AC-06: Every modified repo's PR passes real GitHub Actions CI, passes cross-family adversarial review from a fresh thread, is merged to its default branch, and matched before/after measurements (wall-clock to last required check, summed runner-minutes by OS, and actual billed cost separately) are saved in `.specweave/increments/1662-ci-cd-pipeline-optimization/reports/ci-optimization-report.md`.

## Approach

1. Work in clean, isolated git worktrees branched from `origin/main` (or `origin/develop` for `specweave`) — never touching the dirty shared `repositories/anton-abyzov/specwithcode` checkout.
2. Execute repo by repo in impact order: `specwithcode` → `specweave` → `vskill` → `vskill-platform` → `anymodel`.
3. For each repo:
   - Edit only `.github/workflows/*.yml` (and `.github/actions/*` if needed); keep all job names required by release scripts (`PR Gate`, `Run smoke tests`, `Run unit tests`, `unit-full`, `vitest`).
   - Validate YAML syntax locally, commit cleanly (no AI attribution trailers in `specwithcode` per `check-commit-attribution.sh`), push branch, and open PR as `anton-abyzov`.
   - Wait for real CI runs to complete and record actual post-change wall-clock and runner-minute timings.
4. Run an adversarial review on Gemini 4 Neon from a fresh thread covering all PR diffs before merging.
5. Merge green PRs, verify post-merge runs, save the before/after report, and verify/close `1662-ci-cd-pipeline-optimization`.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 `specwithcode` PR `apps/web` tests → path-gate to web/shared changes; use `vitest --changed` ONLY for ordinary `apps/web/src/` edits (no config/setup/fixtures/packages/manifests/lockfiles/deletions/renames) with proper base-commit fetch and automatic fallback to the full suite (reversible).
- D-02 `specwithcode` `PR Gate` verdict → assert every job's actual result matches the change planner's expected flag (`true` → must be `success`; `false` → `skipped` allowed), and require server shard artifacts iff server tests were expected (reversible).
- D-03 `specwithcode` `desktop-windows-linux.yml` and `scripts-macos.yml` → keep independent `linux`/`macos`/`windows` jobs and `en.ts` path trigger in `desktop-windows-linux.yml` (required by `scripts/desktop-windows-linux-workflow.test.ts` and full onboarding coverage) while adding PR `concurrency` cancel-in-progress; keep full workspace install in `scripts-macos.yml` because its tests import workspace packages (`packages/contracts`, `packages/shared`, `apps/server`) (reversible).
- D-04 `specweave` `docs-build.yml` PRs → build `--locale en` when `docs-site/i18n/**` did not change, and all 9 locales when it did; `specwithcode-release-watch.yml` polls every 30 min (`7,37 * * * *`) instead of every 5 min, and `deploy-docs.yml` daily schedule runs once/day instead of twice/day (reversible).
- D-05 `vskill-platform` `deadman.yml` → keep existing cadence untouched so independent external outage detection is never weakened (reversible).
### Open
- none

## Tasks

### T-01 Optimize specwithcode GitHub Actions workflows
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/.github/workflows/desktop-windows-linux.yml, repositories/anton-abyzov/specwithcode/.github/workflows/platform-tests.yml | Test: gh pr checks --repo anton-abyzov/specwithcode

### T-02 Optimize specweave GitHub Actions workflows
- AC: AC-02 | Files: repositories/anton-abyzov/specweave/.github/workflows/deploy-docs.yml, repositories/anton-abyzov/specweave/.github/workflows/docs-build.yml, repositories/anton-abyzov/specweave/.github/workflows/specwithcode-release-watch.yml, repositories/anton-abyzov/specweave/.github/workflows/test.yml | Test: gh pr checks --repo anton-abyzov/specweave

### T-03 Optimize vskill GitHub Actions workflows
- AC: AC-03 | Files: repositories/anton-abyzov/vskill/.github/workflows/ci.yml | Test: gh pr checks --repo anton-abyzov/vskill

### T-04 Optimize vskill-platform GitHub Actions workflows
- AC: AC-04 | Files: repositories/anton-abyzov/vskill-platform/.github/workflows/unit-tests.yml, repositories/anton-abyzov/vskill-platform/.github/workflows/0826-e2e.yml, repositories/anton-abyzov/vskill-platform/.github/workflows/0896-private-publishing.yml | Test: gh pr checks --repo anton-abyzov/vskill-platform

### T-05 Add PR concurrency hygiene to anymodel CI
- AC: AC-05 | Files: repositories/anton-abyzov/anymodel/.github/workflows/ci.yml | Test: gh pr checks --repo anton-abyzov/anymodel

### T-06 Adversarial review, merge, post-change measurement, and report
- AC: AC-06 | Files: .specweave/increments/1662-ci-cd-pipeline-optimization/reports/ci-optimization-report.md | Test: test -s .specweave/increments/1662-ci-cd-pipeline-optimization/reports/ci-optimization-report.md

### T-07 Verify the app shard and fixture fixes and measure the remaining gap
- AC: AC-01, AC-06 | Files: .specweave/increments/1662-ci-cd-pipeline-optimization/reports/ci-optimization-report.md | Test: gh pr checks 1611 --repo anton-abyzov/specwithcode

The app owner retains PR 1611. Check the Windows desktop and server failures and compare matched PRs against the original target.

### T-08 Measure redundant SpecWeave deployments and comparable documentation builds
- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specweave/.github/workflows/deploy-docs.yml, repositories/anton-abyzov/specweave/.github/workflows/docs-build.yml, repositories/anton-abyzov/specweave/.github/workflows/specwithcode-release-watch.yml, repositories/anton-abyzov/specweave/.github/workflows/test.yml | Test: gh run list --repo anton-abyzov/specweave --workflow specwithcode-release-watch.yml

Separate English-only and full-locale runs. Check the current deduplication logic and count redundant deployments independently from polling frequency.

### T-09 Meet the platform unit and end-to-end CI targets
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/vskill-platform/.github/workflows/unit-tests.yml, repositories/anton-abyzov/vskill-platform/.github/workflows/0826-e2e.yml, repositories/anton-abyzov/vskill-platform/.github/workflows/0896-private-publishing.yml, repositories/anton-abyzov/vskill-platform/scripts/ci/vitest-shards.config.mts, repositories/anton-abyzov/vskill-platform/scripts/ci/__tests__/vitest-shards.test.ts | Test: gh run list --repo anton-abyzov/vskill-platform --workflow unit-tests.yml

Measure PR wall time, minutes by OS and billed cost separately. Preserve the exact setup cache, coverage thresholds and denominators, and the uptime probe cadence.

### T-10 Meet the app pull request targets
- AC: AC-01, AC-06 | Files: .specweave/increments/1662-ci-cd-pipeline-optimization/reports/ci-optimization-report.md | Test: gh run list --repo anton-abyzov/persi --workflow android.yml

T-07 measured the gap but did not close it. On January 2, 2027 iOS Device Layout was 1.86 times faster, Android 1.48 times, and runner minutes did not fall.
