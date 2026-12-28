# Evaluate and hill-climb Persi GitHub Actions pipelines

## Problem

A push to a pull request in `anton-abyzov/persi` creates seven or more workflow runs. Over December 3 to 17, 2026 (8,953 runs, 1,448 pushes):

- `PR Labels` failed to start on all 1,450 pull request runs. GitHub blocks `pull_request_target` on public repositories by default, and the repository became public around December 3.
- `Platform tests`, `Load benchmark` and `Chaos rigs` are opt-in by label, yet each creates a run on every push that ends as skipped: 1,266, 910 and 910 empty runs. A push produces 3.18 empty runs on average.
- The label gates exist to save runner minutes ("more than half of the Actions bill", "this private repository"). The repository is public, so standard runners are free and those gates only cost time and attention.
- A green push is merge-ready after a median 834 s (95% interval 816 to 846 s, 95th percentile 3,059 s). `Checks` finishes last on 549 of 668 green pushes.
- The nightly `Platform tests` run failed 15 of 15 times, and release runs failed 22 times.
- Nothing scores a CI change, so nobody can tell whether an edit to a workflow made pull requests faster or slower.

## Scope

In: a deterministic scorecard for Actions telemetry in the app repository, a baseline, a documented hill-climb loop, a purpose for every workflow, fixes for the failing workflows, and removal of the empty runs and of cost throttles that slow a pull request or a release.

Out: calling a paid model API (the loop scores telemetry, not model output), changing what the release pipeline publishes, changing repository security policy without the owner, branch protection.

## Acceptance Criteria

- [x] AC-01: `node scripts/studio-ci-eval/score.mjs <runs.jsonl>` prints the scorecard (merge-ready median and 95th percentile, empty runs per push, startup failures, failure rates, release time, per-workflow table) and `--against <baseline.json>` exits 1 when a metric is worse outside tolerance or a check stops running on green pushes.
- [x] AC-02: The baseline for December 3 to 17 is saved in the increment's `reports/`, with the raw numbers behind each headline.
- [x] AC-03: `PR Labels` no longer fails to start on a pull request, without widening what untrusted code can do.
- [x] AC-04: A push to a pull request creates no `Load benchmark`, `Chaos rigs` or `Platform tests` run; each starts only when its label is added, nightly, or by hand.
- [x] AC-05: Every file in `.github/workflows/` has a recorded purpose and verdict (keep, optimize, consolidate, remove), and a test fails when a workflow is added without one.
- [x] AC-06: The other failing workflows found in the audit are fixed or have a recorded cause in the report.
- [x] AC-07: After the change merges, the scorecard on a window of at least 30 green pushes shows empty runs per push below 0.5 and a startup failure rate of 0, with no metric worse and no always-on check dropped.
- [x] AC-08: The report answers, with data: what is free and what costs money or tokens, why a push starts seven runs, and why runs show as skipped or cancelled.

## Approach

Apply the `claude-api` skill's `build-eval` and `hillclimb` guides to CI instead of to a prompt. A case is one pull request push; the grade is computed from GitHub's own run records, so the eval costs no model tokens. The headline is seconds to merge-ready on green pushes, with a seeded bootstrap interval as the noise floor. Guardrails are failure rates and the set of checks that really ran. Each round changes one thing, then compares new telemetry with the saved baseline.

Files, in order: `scripts/studio-ci-eval/` (collect, score, tests, workflow registry), then `.github/workflows/` edits from the verified audit findings, then `docs/operations/ci-eval.md` for the loop.

Rejected: an LLM judge over CI logs (spends tokens to restate what run records already say); running the Windows suite on every push before its nightly run is green.

Risk: before and after windows hold different pull requests. The per-workflow medians and the per-shape table reduce that; the headline is only claimed when the intervals do not overlap.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 No paid API calls → the eval is deterministic over run telemetry (owner's standing rule on per-token spend).
- D-02 `PR Labels` fix → move off `pull_request_target` rather than allow the event in repository policy (reversible, no security setting changed).

### Open
- none

## Tasks

### T-01 Build the CI scorecard and take the baseline
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/lib.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/collect.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/score.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/lib.test.mjs | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/lib.test.mjs

### T-02 Fix PR Labels
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/pr-labels.yml | Test: gh run list -R anton-abyzov/persi -w "PR Labels" -L 5

### T-03 Remove empty runs and stale cost throttles
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/load-bench.yml, repositories/anton-abyzov/specwithcode/.github/workflows/chaos-nightly.yml, repositories/anton-abyzov/specwithcode/.github/workflows/platform-tests.yml | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/workflows.test.mjs

### T-04 Record a purpose for every workflow
- AC: AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/workflows.json, repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/workflows.test.mjs, repositories/anton-abyzov/specwithcode/docs/operations/ci-eval.md | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/workflows.test.mjs

### T-05 Score the change on live runs and report
- AC: AC-07, AC-08 | Files: .specweave/increments/1902-ci-pipeline-eval-hillclimb/reports/ci-eval-report.md | Test: node repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/score.mjs after-runs.jsonl --against baseline.json
