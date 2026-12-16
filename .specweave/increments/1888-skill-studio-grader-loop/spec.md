# 1888 Skill Studio graders and bounded hill climbing

## Problem

Studio generates boolean assertions and can rewrite a skill and its tests together. A model can raise a judge score by changing the test or adding plausible words. A single lucky run can also look like a win.

## Scope

Add an opt-in experiment to Studio for text-only skills with exact outputs. Keep existing semantic and integration evaluations. No autonomous apply, paid provider fallback, external actions or migrations.

## Acceptance Criteria

- [ ] AC-01: Studio can draft development examples from the skill with a model and let the user correct them before running.
- [ ] AC-02: Frozen exact checks reject echoed explanations, malformed or duplicate cases and per-case regressions even when total scores rise.
- [ ] AC-03: An explicit bounded run compares repeated trials, proposes at most two edits and tests only the final challenger against separate user-supplied holdouts. No holdout feedback enters optimization.
- [ ] AC-04: Show scores and a reviewable candidate only on a verified gain. Failure, cancellation and rejection leave the original skill and tests intact.

## Approach

Use a text-only local model with no tools for drafts, proposals and fresh trials. The server grades independently. Freeze real, reviewed examples before proposals. Reject unstable gains and increased failures. Holdouts are evaluated once per experiment after selection. Report limitations of repeat runs. Compare with historical or reproducible product examples.

## Decisions

### Defaulted

- Exact text after trimming for narrow contracts. Model judges stay advisory for subjective quality. Do not use substring or executable model-authored graders.
- Local Ollama only, no automatic writes. Require independent holdout prompts and expected answers. Review candidate manually.
### Open

- None.

## Tasks

### T-01 Add local experiment and regression checks

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/vskill/src/eval/experiment.ts, repositories/anton-abyzov/vskill/src/eval-server/improve-routes.ts, repositories/anton-abyzov/vskill/src/eval-server/__tests__/experiment.test.ts, repositories/anton-abyzov/vskill/src/eval-ui/src/pages/workspace/TestsPanel.tsx, repositories/anton-abyzov/vskill/src/eval-ui/src/pages/workspace/Experiment.tsx, repositories/anton-abyzov/vskill/README.md | Test: cd repositories/anton-abyzov/vskill && npx vitest run src/eval-server/__tests__/experiment.test.ts
