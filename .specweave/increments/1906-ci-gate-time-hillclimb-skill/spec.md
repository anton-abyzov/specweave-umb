# Cut CI gate time and publish a portable hillclimb skill

## Problem

Actions run `50080111825` on `anton-abyzov/persi` (pull request #1734, one changed file, `scripts/release/minor-request.json`) took 32 minutes and 3 attempts to go green.

- A wall-clock assertion in `packages/shared/src/htmlRender.test.ts` (1,000 ms limit, 1,061 and 1,070 ms measured on slow runner hosts) failed twice. The pull request did not touch that package.
- Each rerun repeated the whole packages job (563, 570 and 429 s): 91 s of setup plus all 15 suites on one runner.
- The macOS release self-test took 617 s and is the longest job on every pull request that touches release scripts or `checks.yml`.
- The typecheck job spends 176 of 440 s deleting unused toolchains although the image has 85 GB free.
- 27 pull-request copies of the Playwright cache hold about 2.7 GB of the 10 GB cache, because `checks.yml` uses a different key and path list from the workflow that saves it on `main`.

The hill-climb loop from increment 1902 exists only as `ci-hillclimb` inside the app repository, tied to its CI scripts. There is no general hill-climb skill by us in the vSkill registry.

## Scope

In: time cuts in `checks.yml`, `scripts/studio-verify/pr-gate.sh` and the release self-test that keep every required gate as strong as it is; removal of tight wall-clock limits from unit tests; a general `hillclimb` skill in the vskill repository, published to the registry.

Out: retries inside a required gate, cached typecheck state, moving the release self-test off macOS, `vitest --changed` for the packages gate, and changes to real release bookkeeping (all rejected or deferred, see Approach).

## Acceptance Criteria

- [x] AC-01: The report shows where run `50080111825` spent its 32 minutes, per attempt, job and step, with the root cause of each failure.
- [x] AC-02: The packages gate runs as 3 groups on 3 runners that together run the same 15 suites, the verdict job requires all 3, and a rerun of one failed group repeats only that group.
- [ ] AC-03: A pull request that changes only `scripts/release/minor-request.json` runs a validation of that file and none of the packages, typecheck or release jobs.
- [x] AC-04: The typecheck job deletes toolchains only when free disk is below a stated threshold, and the 4 Playwright cache steps in `checks.yml` use the key and paths that `main` saves.
- [x] AC-05: The release self-test runs its independent groups in parallel, reports the same 149 checks, and takes under 400 s on the macOS runner.
- [x] AC-06: No stage-1 unit test fails on a wall-clock limit tighter than 10 times its measured time on a slow runner, and the lint baseline for wall-clock tests does not grow.
- [x] AC-07: `npx vskill info anton-abyzov/vskill/hillclimb` shows the published skill, its page on verified-skill.com returns HTTP 200, and the skill names no host-specific tool and needs no API key.
- [x] AC-08: Checks on the pull request are green, an adversarial review by another model family has no open high finding, and the pull requests are merged.

## Approach

App repository (`repositories/anton-abyzov/specwithcode`), one pull request:

1. `scripts/studio-verify/pr-gate.sh`: `--group i/n` runs a fixed partition of the stage-1 list; the coverage guard still checks the full list. Longest suites start first.
2. `.github/workflows/checks.yml`: packages matrix of 3; verdict requires each; `minor-request.json` handled as its own path class with a validation step; guarded disk cleanup; Playwright cache keys aligned; dead Electron cache step removed; stale comments fixed; CPU and memory logged.
3. `scripts/release/release-self-test.sh`: independent machine groups run as parallel subshells with separate work folders; the closing checks run once over all of them.
4. Unit tests with wall-clock limits: replace with a deterministic bound or widen to a catastrophic-only limit.

vskill repository: `skills/hillclimb/SKILL.md`, merged to `main`, then `npx vskill submit anton-abyzov/vskill --skill hillclimb --wait`.

Rejected: a retry inside the gate (turns an intermittent regression green), `tsBuildInfo` caching (the result would depend on cache state), Linux for the release self-test (it tests BSD tools on purpose), an automatic rerun of failed jobs. Deferred: `vitest --changed` for packages (needs a full run on `main` first), fewer Python launches in release bookkeeping (touches real releases).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The metric stays deterministic (timestamps from the Actions API), so no model and no API spend is needed. The skill tells readers how to pick a model only for model-graded metrics, through a subscription CLI.
- D-02 The general skill lives in `anton-abyzov/vskill` under `skills/hillclimb`, next to `html-report` and `rea`.
### Open
- Criterion AC-03 is implemented and simulated on 5 file lists, but no pull request that changes only `minor-request.json` has run since the merge. It was accepted unobserved at closure; see the section below.

## Scope narrowed on December 29, 2026

- Criterion AC-03 accepted as-is: the rule is merged and was simulated on 5 file lists. It has not been observed on a real pull request.
- Accepted limitation: no pull request has changed only `scripts/release/minor-request.json` since [#1750](https://github.com/anton-abyzov/persi/pull/1750) merged on December 17, 2026.
- Still unverified: that such a pull request skips the packages, typecheck and release jobs, and that the `Check the minor request` step and the `verdict` job pass on it. The next minor release request will show it.
- Where it lives now: nowhere, dropped. If those jobs run on the next minor request, that is a new small fix.

Anton did not name this criterion. His general direction of December 29, 2026 ("see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog"), relayed by the M5 project coordinator, let the board audit choose it.

## Tasks

### T-01 Split and order the packages gate
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-verify/pr-gate.sh, repositories/anton-abyzov/specwithcode/scripts/studio-verify/jobs.sh, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml | Test: bash repositories/anton-abyzov/specwithcode/scripts/studio-verify/pr-gate.sh --list --group 1/3

### T-02 Path class for the minor request, disk cleanup and caches
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml | Test: python3 -c "import yaml,sys; yaml.safe_load(open('repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml'))"

### T-03 Run the release self-test groups in parallel
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release-self-test.sh, repositories/anton-abyzov/specwithcode/scripts/release/release-self-test-lib.sh | Test: bash repositories/anton-abyzov/specwithcode/scripts/release/release.sh --self-test

### T-04 Remove tight wall-clock limits from unit tests
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/htmlRender.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/voice/vocabulary.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenCaptureKeys.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenCaptureKeys.logic.test.ts, repositories/anton-abyzov/specwithcode/oxlint-plugin-studio/test-signal-baseline.json | Test: git -C repositories/anton-abyzov/specwithcode grep -nE "(performance|Date)\.now\(\).*toBeLessThan" -- packages apps/desktop

### T-05 Publish the general hillclimb skill
- AC: AC-07 | Files: repositories/anton-abyzov/vskill/skills/hillclimb/SKILL.md, repositories/anton-abyzov/specwithcode/.agents/skills/ci-hillclimb/SKILL.md | Test: npx vskill info anton-abyzov/vskill/hillclimb

### T-06 Review, merge and report
- AC: AC-01, AC-08 | Files: .specweave/increments/1906-ci-gate-time-hillclimb-skill/reports/run-50080111825-report.md | Test: gh pr checks -R anton-abyzov/persi
