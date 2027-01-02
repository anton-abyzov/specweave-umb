# 1830 Per-thread models, adversarial reviews and skills

## Problem

A thread's current selection can hide the models that ran earlier. A requested reviewer can fail before starting. People want to see who worked, who reviewed and which skills ran, and use the same facts in later reports.

## Scope

Show one summary in the desktop and web thread header. Include delegated work, explicitly linked reviews and recorded fallback runs. Preserve the existing skills detail. Exclude billing, migration, a new report builder and changes to review policy.

## Acceptance Criteria

- [ ] AC-01: Recorded runs identify providers, models and counts for the thread and its workers. Started fallback turns count, while queued selections, pre-start failures and unused preferences do not.
- [ ] AC-02: Reviews linked by reviewOf or delegation appear once under adversarial review, even after renaming. A review is never its own implementation. Family attribution uses recorded models and never certifies a verdict.
- [ ] AC-03: Reports can reuse typed per-thread results with source identities. Missing or partial records differ from an observed empty history. Existing skill callers remain compatible.
- [ ] AC-04: One header control shows models, reviews and skills. Confirmed uses and file reads stay distinct, with graceful empty and unavailable states.

## Approach

Opt into activity on the existing scoped, batched skill read. Inspect stored run and thread projections only when requested. Follow project-local review links and the worker tree, deduplicate by thread and retain counts by model and provider. Reuse 1418 review markers and family normalization. Exercise the read with an in-memory database and the existing headless menu fixture.

## Decisions

### Defaulted

- D-01: Expand the existing skills popover so the header needs no additional button.
- D-02: Report evidence of model use, independent of whether a review approved a commit. Use thread links, never an increment number alone.
- D-03: Older servers can return only the existing skill detail. Keep unknown history explicit.

## Tasks

### T-01 Read recorded models and review links with the skill summary
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/threadSkillUses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadSkillUses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadActivity.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadSkillUses.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/project/threadSkillUses.test.ts src/review/reviewRounds.test.ts

### T-02 Show the activity in the header and verify the menu
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SkillsUsedMenu.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadActivityModels.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/skills-used/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/skills-used/verify.mjs, repositories/anton-abyzov/specwithcode/docs/studio/adversarial-review.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/chat/SkillsUsedMenu.logic.test.ts src/designTokens.guard.test.ts

### T-03 Preserve attribution when a steer restarts a run
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/threadActivity.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadSkillUses.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/project/threadSkillUses.test.ts

The current run row can change before a replacement attempt starts. Check older attempts against their recorded starts. Do not charge a never-started target with the previous model's work.

### T-04 Encode the activity query's thread lists with the Effect schema
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/threadActivity.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/project/threadSkillUses.test.ts

CI flagged two direct JSON encodings inside the Effect generator. Use the same module-scoped string-array codec as the existing skill query and check the server typecheck gate against the existing baseline.

### T-05 Preserve earlier starts across long threads and keep header counts consistent
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/threadActivity.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadSkillUses.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadSkillUses.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SkillsUsedMenu.tsx, repositories/anton-abyzov/specwithcode/packages/contracts/src/threadSkillUses.ts, repositories/anton-abyzov/specwithcode/docs/studio/adversarial-review.md | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/project/threadSkillUses.test.ts src/review/reviewRounds.test.ts

The first review found a shared event window that dropped older starts. Page through the needed starts independently. Check API fallback markers, skip requeued attempts where no prompt was offered, and keep the badge and panel on the same skills across a completion.
