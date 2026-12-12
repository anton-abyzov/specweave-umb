# One review per finished feature, by another model family

Child of 1387. Split from 1398 on November 18, 2026, when Anton chose to deliver the first feature guide as designed (1398 D-11). Planned, not started. It does not gate the guide.

## Problem

Two rounds of hand runs for 1398 (`reports/e2e-run.md` and `reports/e2e-run-variant.md` in that increment) showed that a finished feature is reviewed, but not once and not always by another model family.

- **Two or three reviews for one feature.** With one request for the whole feature, the three runs recorded 2, 3 and 2 reviews. A review that said ship with findings made the worker add a task and ask for a second round. In two runs the coordinator then started another review or a "delivery verification" after the worker had closed.
- **A review by the builder's own family can close a feature.** `specweave review`'s default OpenAI reviewer runs `codex exec -m gpt-6.1-sol` (`repositories/anton-abyzov/specweave/src/core/review/reviewer.ts`). In one run Codex refused it ("The 'gpt-6.1-sol' model is not supported when using Codex with a ChatGPT account."), the worker fell back to a Claude reviewer for Claude-built work, and the increment closed, because an agent-written spec has no `## Review` section.
- **The automatic review misses work the coordinator hands out**, except when a message the person typed to the coordinator finishes after every task is done. Then it reviews the coordinator thread, and with the card's "Verify, review and close" request that makes two reviews.
- **The Board says little about reviews.** The open Done card names one reviewer even when several reviews are recorded, links no review thread, and its face says nothing about a review. A review thread is not linked to its increment.
- **A Planned card cannot be started from the card** when its planning thread is still linked, and the card's Start request covers only the first task.
- **A skipped automatic review is only logged**, and removing a project leaves its review override in settings.

## Scope

In: the review trigger for coordinator-launched work, one review per increment, the reviewer fallback in the CLI, what the Board shows about reviews, Start on a Planned card, the override left behind by a removed project.

Out: the first feature guide (1398), which ships first and reads whatever reviews were recorded. The default of "Review finished features", which stays off.

## Acceptance Criteria

- [x] AC-01: The automatic review also covers work the coordinator hands out (1398 D-01, decided A). The text of 1398 AC-07 applies: a new predicate `runTakesAutoReview`, a `senderRunId` stamp on launches, a walk of at most 4 hops that ends at a person, `reviewOf: {threadId, incrementId}` on review threads, and the tests listed there.
- [x] AC-02: One review per finished increment. When a ship verdict by another model family is already recorded for the increment at its current content, neither the automatic review, the closer nor the coordinator starts another. A review that asked for fixes may be followed by one more round on the fixed content, and the card shows it as the same review's second round.
- [ ] AC-03: `specweave review` never substitutes the author's own family silently. When the default reviewer of another family cannot run, the command names the reason, tries the next family in the configured order, and ends with a clear refusal when none can. The refusal of `gpt-6.1-sol` on a ChatGPT sign-in is reproduced first, and the report says whether it affects every ChatGPT sign-in or only an account at its limit.
- [x] AC-04: A skipped review is said, not only logged (the text of 1398 AC-08).
- [x] AC-05: The Board knows about reviews (1398 AC-09 and AC-10, rewritten for recorded reviews). The Done card lists every recorded review with model, family, verdict and a link to its thread when one exists, and a card whose review is finished asks only "Verify and close".
- [x] AC-06: A Planned card offers Start even when its planning thread is linked, and Start asks for every task, not the first one.
- [x] AC-07: Removing a project removes its entry in `projectSettingsOverrides`.
- [ ] AC-08: Gemini 4 Neon reviews each PR at its head (on Copilot at High first, then on Gemini CLI). Each PR is green and merged, and the scheduled release from `main` carries it.

## Approach

The increment ships in parts. The first part is AC-01 with the guard of AC-02 that widening the trigger needs (T-02 to T-05, one PR in `repositories/anton-abyzov/specwithcode`), started on December 9, 2026 after Anton approved 1733 D-10. The other criteria are planned as T-06 to T-12 and stay open.

**AC-01, how it is built.**

- `senderRunId` is a new optional field on a conversation message, beside `senderThreadId`. The server writes it, not each launch tool: `ThreadManagementService` fills it from the sending thread's live run (`activeRunId` of its shell) on every `message.dispatch` that names a `senderThreadId`, in `dispatch` and in `sendToThread`. That covers `studio_thread_launch`, `create_threads`, `studio_thread_send` and a route to the coordinator in one place. A delegated task's first message gets its parent run from the `delegated_task.request` command. On the command the field is server only, like `origin` on `thread.create`: it is absent from the public schema, so no client can set it.
- `reviewOf: {threadId, incrementId}` is a new optional field on a thread, written by `AdversarialReviewService` when it launches a review, server only on `thread.create`. `isAdversarialReviewThread` reads the mark first, then the reviewer lock a `delegate_task` review carries (`routing.reviewFamily`, `routing.reviewAuthorFamily`), then the title prefix for threads made before the mark.
- `runTakesAutoReview` in `AdversarialReviewReactor.ts` is today's rule, or, for a thread that follows the project, a walk of the launch chain (`launchChainEndsAtPerson`): from the finished run's first message to the sending thread and run, at most 4 hops, never the same thread twice, every thread in the same project, with no `origin` and not a review, ending at a run that passes `runStartedByPerson`. `PromptSuggestionReactor.ts` is not edited.

**AC-02, the part built now.** Before an automatic review starts, `AdversarialReviewService.standing` answers whether the finished work is already covered: a review delegation of the thread is still running, or every repository under review is at a commit that has a recorded review by another model family than the author (`readBranchReviewRounds().headReviewed`). Then nothing starts, and a later run of the increment asks again. The closer, the coordinator and the card's rounds are T-06. A review a sibling worker handed out for the same increment is not seen by this guard either; T-06 covers it.

Shipped: app PR 1441, merged December 9, 2026 as `9a8abdc95`, after two review rounds on Gemini 4 Neon (`reports/reviews/review-gemini-4-neon-1.md`: fix first, 3 high, 2 medium, 1 low, all fixed; `reports/reviews/review-gemini-4-neon-2.md`: ship).

The CLI part (AC-03) is in `repositories/anton-abyzov/specweave/src/core/review/`. The Board part (AC-05, AC-06) is in `apps/server/src/project/ProjectBoard.ts` and the web Board.

## Decisions

### Asked
- D-01: the automatic review for coordinator work was decided A by Anton on November 18, 2026 (1398 D-01).
### Defaulted (change any before sw-do)
- D-02: a second review round after fixes counts as the same review.
- D-03: the server stamps `senderRunId` in one place instead of each launch tool doing it, so a new launch tool cannot forget it and no client can forge it.
- D-04: a task handed out with `delegate_task` counts as handed work and is reviewed like a launched worker. A provider's own subagent, an advisor and a review are not.
- D-05: the walk ends at a run that passes `runStartedByPerson`, as 1398 AC-07 says. That predicate also passes a run the server's own wake started (a worker's report waking its coordinator), so a worker the coordinator launches after such a wake is covered. A routine's run is not.
- D-06: the same-content guard stops on any recorded review of the head by another family, "ship" or "fix first": another round on the same commit would read the same code. Fixed content is a new commit and may be reviewed.
### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Plan: turn the criteria into tasks with files and tests
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: none | Test: grep -q "^### T-02" .specweave/increments/1418-one-review-per-finished-feature-by-another-model-family/spec.md

### T-02 Automatic review follows handed work back to a person
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.senderRun.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PromptSuggestionReactor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewReactor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewReactor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewService.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/review/AdversarialReviewReactor.test.ts src/review/AdversarialReviewService.test.ts src/orchestration-v2/Orchestrator.senderRun.test.ts src/orchestration-v2/ThreadManagementService.test.ts src/orchestration-v2/PromptSuggestionReactor.test.ts

### T-03 No second automatic review of the same content
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewBranch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewBranch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/review

### T-04 Say what the switch covers: sentence, docs, 8 catalogs, changelog
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/slowerWorkNotes.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/zh.ts, repositories/anton-abyzov/specwithcode/docs/user/project-settings.md, repositories/anton-abyzov/specwithcode/docs/studio/adversarial-review.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd repositories/anton-abyzov/specwithcode && test "$(grep -l "work they hand to workers" apps/web/src/i18n/phrases/projectModels/*.ts | wc -l | tr -d ' ')" = 8 && ! grep -rq "covers threads a person starts, and any thread" apps/web/src docs

### T-05 Pull request for AC-01, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-08 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required

### T-06 One review per increment for the closer, the coordinator and the card
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/incrementReview.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/review src/project/ProjectBoard.test.ts

A `delegate_task` review and the closer start nothing when a ship verdict by another family is recorded at the current content, whoever asks, and the card shows a round after fixes as the same review's second round. The automatic trigger's side of this is T-03.

### T-07 `specweave review` never falls back to the author's family silently
- AC: AC-03 | Files: repositories/anton-abyzov/specweave/src/core/review/reviewer.ts, repositories/anton-abyzov/specweave/src/cli/commands/review.ts, repositories/anton-abyzov/specweave/tests/unit/review/review.test.ts | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast

Reproduce the `gpt-6.1-sol` refusal on a ChatGPT sign-in first and say in the report whether it affects every ChatGPT sign-in or an account at its limit.

### T-08 A skipped automatic review is said in the thread
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewReactor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewReactor.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/review/AdversarialReviewReactor.test.ts

### T-09 The Board lists recorded reviews and asks only "Verify and close"
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/incrementReview.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/project/ProjectBoard.test.ts

The link to a review thread reads `reviewOf.incrementId`, which T-02 writes; the thread shell needs the field for this.

### T-10 A Planned card offers Start for every task
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/project/ProjectBoard.test.ts

### T-11 Removing a project removes its settings override
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverSettings.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && node ../../node_modules/vite-plus/bin/vp test run src/project

### T-12 Pull requests for T-06 to T-11, each reviewed on Gemini 4 Neon and merged
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode, repositories/anton-abyzov/specweave | Test: gh pr checks --repo anton-abyzov/specwithcode --required
