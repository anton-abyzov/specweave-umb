# Core workflow regression graders and evals

## Problem

Individual assertions cover provider changes and holds. A replayed command across a stop and fallback can still duplicate work, lose a message or change a queued choice without a visible score for that workflow.

## Scope

Grade persisted transitions in isolated server fixtures and compare public evaluation practice. Exclude live traffic, paid models and changes to user data.

## Acceptance Criteria

- [ ] AC-01: Replay send, stop, retry and switch against real orchestration. Fail CI on any lost critical outcome or missing case with separate workflow scores and frozen expectations.
- [ ] AC-02: Exercise unseen permutations and detect known bad changes. Repeat and report spread, coverage gaps and source evidence including full captions and demonstrations.
- [ ] AC-03: Resolve adversarial Review findings and merge after required checks.

## Approach

Reuse queue orchestration fixtures in the server CI shard with an explicit run on job 1 independent of changed-file filtering. Pin existing approval, coordinator and projection outcome tests by title. Compare actual ordered projections to independent expected outcomes. Contrast with model evaluations and rank gaps using historical regressions.

## Decisions

### Asked
- None

### Defaulted
- Require every deterministic case to pass. Use generated validation cases and preserve failing seeds.

### Open
- None

## Tasks

### T-01 Grade transitions and document evidence
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-verify/core-outcomes.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.queueFollowsThread.test.ts, reports/research.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-verify/core-outcomes.mjs
