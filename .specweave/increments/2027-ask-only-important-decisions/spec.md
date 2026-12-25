# Agents take the recommended option and ask only for important decisions

## Problem

The owner works with Full access on and still gets asked too often. The usual answer is "do as recommended". A review of past questions across several machines (October 12 to December 24, 2026) labelled 30% as not needed and 12% as something the final report could carry. On cards with a recommendation and an answer, the recommendation was taken 73% of the time. The review holds private history, so it is saved in Persi and stays out of this public repository.

## Scope

In: the prompt every provider receives on a Full access thread, the `ask_user` description, the planning skill and its CLI hint, the project's standing rules.

Out: the approval rules for public posts and messages, new spend, data migrations, auth and payment changes, unique work, cloud resources and other people's devices. Threads without Full access, and plan mode, keep their current behavior.

## Acceptance Criteria

- [ ] AC-01: "Way, way less: only important solutions to take from the user": on a Full access thread every provider is told to take the recommended option, say what it chose and keep going
- [ ] AC-02: Input the work can finish without, such as rotating a password, is reported as a recommended follow-up, and work that does not depend on an answer is finished before asking
- [ ] AC-03: Every approval the user holds today is still named in the prompt and the `ask_user` description, and a person's Stop stays final
- [ ] AC-04: Threads in the other permission modes and in plan mode receive none of the new text
- [ ] AC-05: Planning an increment defaults reversible choices and never asks to approve the plan, a task or a review
- [ ] AC-06: A saved review shows past questions by type, with counts, how often the recommendation was taken, waiting time and what was not covered

## Approach

One `<decisions>` block in `RuntimeInstructions.ts`, switched on by `takesRecommendedOptions(policy)`, reaches Claude, Codex, Cursor, OpenCode, OpenCode 2, ACP and Pi through the shared prompt. The block names the decisions that stay with the user, because a general "ask less" line would weaken them. Tests build each provider's real prompt for each mode, so removing the block or an approval fails.

Rejected: blocking `ask_user` on Full access. Most past questions were needed.

Risk: an agent takes a choice the owner wanted. It must state each choice, and choices that are costly to undo with no clear best option are still asked.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Which modes change → Full access outside plan mode only.
- D-02 Existing approval rules that also cause questions → left unchanged, listed in the report with numbers.
- D-03 Managed cloud agents → not wired, they have no permission mode.
- D-04 `sw-grill-me` → unchanged, the user starts that interview on purpose.

### Open
- none

## Tasks

### T-01 Review past questions
- AC: AC-06 | Files: .specweave/increments/2027-ask-only-important-decisions/reports/extract-questions.mjs | Test: node --check .specweave/increments/2027-ask-only-important-decisions/reports/extract-questions.mjs

### T-02 Tell Full access agents to take the recommended option
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/fullAccessDecisions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/docs/user/permission-modes.md | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/provider/fullAccessDecisions.test.ts

### T-03 Plan with the recommended option
- AC: AC-05 | Files: repositories/anton-abyzov/specweave/skills/sw-increment/SKILL.md, repositories/anton-abyzov/specweave/src/core/increment/template-creator.ts, repositories/anton-abyzov/specweave/tests/unit/skills/standalone-skills.test.ts | Test: cd repositories/anton-abyzov/specweave && npx vitest run --config vitest.unit.config.ts tests/unit/skills/standalone-skills.test.ts
