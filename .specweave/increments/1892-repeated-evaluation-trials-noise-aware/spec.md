# Repeated evaluation trials and noise-aware grading

## Problem

A proposed edit changes the thing being tested. A trial repeats a measurement without changing it. The current local exact experiment discards trial order and usage, and a tied holdout can approve an edit. Core CI records one summary without a reusable trial record.

## Scope

Extend the two existing runners. Keep experiments local, manually initiated and read-only. No paid calls, persistence migration, release, or changes to closed increments. Keep one owner for both repositories.

## Acceptance Criteria

- [ ] AC-01: Core CI keeps one deterministic run against the fixed perfect baseline. An explicit 3 or 5 repeats uses one seed and identical cases. Report each trial, workflow spread and zero model use. Any missing or failed check vetoes the run.
- [ ] AC-02: Skill Studio offers 3 or 5 trials per version and 1 to 3 edit rounds independently, defaulting to 3 trials and 2 rounds. Show call budget, actual calls, known token usage, each trial score, spread and matched comparisons. Reject invalid settings before generation.
- [ ] AC-03: A tie, unstable output, regression, incomplete measurement or holdout-only failure cannot promote. Protect holdouts from optimization, stop on ambiguity and preserve the original. Prove stable gains, noise, overfit, failures and budget bounds with offline tests.
- [ ] AC-04: Verify UI headlessly, document measured costs and limits, adversarially review design and code, merge both PRs on green CI.

## Approach

In Persi run the existing grader in fresh processes. Keep every independent workflow floor. Record structured results and the seed in a CI artifact and summary. No model calls. In Skill Studio freeze inputs, score complete passes through each set, and retain the incumbent measurement for comparison on identical examples and repetition indices. Use range in percentage points and reject any per-case inconsistency even at zero range. Only stable, strictly better edits without a lost case advance. Reserve final validation for the original and one finalist. Require strict improvement and a perfect finalist there. Never expose holdout answers in the report or proposals. Keep exact comparisons deterministic. Model outputs can vary. Count chat calls and separate input/output tokens when reported. Distinguish unknown usage from zero. Offer a local score export. Cap calls by the chosen plan and keep existing timeouts.

## Decisions

- One pass for deterministic CI, 3 by default for noisy outputs. A 5-trial run costs up to 5/3 as many scoring calls. The screenshot’s three rounds are optional edit attempts. Stop at a plateau or a perfect development score.
- No automated adoption. Reuse the measured incumbent within a run to avoid redundant inference. Repeat counts measure observed variability, not statistical confidence.

## Tasks

### T-01 Record deterministic core trial results
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-verify/core-outcomes.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/core-trials.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/core-trials.test.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml | Test: node --test scripts/studio-verify/core-trials.test.mjs

### T-02 Measure and display Skill Studio trials
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/vskill/src/eval/experiment-report.ts, repositories/anton-abyzov/vskill/src/eval/experiment.ts, repositories/anton-abyzov/vskill/src/eval-server/__tests__/experiment.test.ts, repositories/anton-abyzov/vskill/src/eval-ui/src/pages/workspace/Experiment.tsx, repositories/anton-abyzov/vskill/README.md | Test: npx vitest run src/eval-server/__tests__/experiment.test.ts

## Design review decisions

Count trial scores and mixed cases separately. Reuse each incumbent only for identical frozen rows, trial seeds and settings. Trial matching reduces sampling variation but cannot ensure deterministic inference. Stop without a candidate on any mixed case, loss, tie or incomplete run. Require stable original holdout and a perfect, strictly better finalist. Keep the ten-minute deadline. Enforce the per-plan generation limit before calls, excluding model inspection and separate drafting. Record attempted calls, partial usage, plan, completed trials and incomplete counts even on model failures. Export only numeric grades and fixed labels on user action. Exclude skill, prompts, answers, outputs and raw errors. The core runner emits one combined summary, fails closed on malformed or missing evidence and always uploads its score artifact after an attempted run.
