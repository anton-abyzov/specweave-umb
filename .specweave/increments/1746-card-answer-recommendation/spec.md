# Answered decision cards show the recommended option

## Problem

An answered ask_user decision card shows only what was chosen ("You chose B"). Anton's screenshot of the card "Decision · 3 answered" (thread "Why Orca and bb grew, and our star plan", `/Users/anton/.specwithcode/userdata/attachments/project-coordinator-aed6d625-728f-47fa-a2be-fca0b276b965-fb91ac14-d671-408a-a9db-990244ee7287.png`) shows no sign of which option the agent recommended. So nobody can see when Anton went against the recommendation. His words: "If I chose not the recommended approach, we should also be able to see."

The agent that asked has the same gap. `questionAnswerProviderText` (`apps/server/src/orchestration-v2/questionAnswerText.ts`) sends the question and the answer, but not whether the answer matched the recommendation. The flag is already stored on `item.questions[].options[].recommended`, or as a "(Recommended)" label suffix from provider-native cards, so the data exists on every machine.

## Scope

In:
- A shared helper that finds a question's recommended options and compares them with the answer.
- The web answered card (`DecisionCard`, used in thread timelines and the project coordinator), in light and dark themes.
- The agent-facing answer text for message-mode cards (ask_user and others on the same path).
- The Expo app's answered-question history, the only mobile client that shows answer text.

Out:
- The native iOS and Android apps. They show only an "Answered" chip, never the choice.
- Provider-native answer payloads (Claude AskUserQuestion, Codex, Grok, ACP, OpenCode). Their shape belongs to the provider, and the asker already sees its own "(Recommended)" label.
- The person's own answer message text, which stays their words only.
- Handoff and fork transcripts.

## Acceptance Criteria

- [ ] AC-01: A shared helper in `packages/shared` reports, for a question and its answer value(s), the recommended options (letter and label, from the flag or a "(Recommended)" suffix) and whether the answer followed them: `followed`, `differed`, `typed` (the person's own words, which may accept or qualify it, so never called a disagreement), or `none` when nothing was recommended or nothing was answered. For a multi-select, `followed` means the chosen set equals the recommended set, and an explicit empty selection is `differed`.
- [ ] AC-02: On the expanded web DecisionCard, when the answer differs from the recommendation, a muted line under the choice reads "Recommended: B, <label>" (several recommended options joined with " · "). When it matches, the chosen chip shows a small "Recommended" mark, styled like the pending card's badge (`bg-info/12 text-info-foreground`). A question with no recommendation looks as it does today.
- [ ] AC-03: The collapsed web DecisionCard stays one line. When any answer differs from the recommendation it shows a "Not the recommended choice" mark next to the summary, so a differing decision is visible without expanding the card.
- [ ] AC-04: Light and dark themes both render the new marks with readable contrast, and a narrow panel (under 26rem) keeps the card compact. Headless screenshots of both themes are saved to the increment's `reports/`.
- [ ] AC-05: The text the asking agent receives for a message-mode card answer names its recommendation and whether the person followed it. Example lines: "You recommended: B, <label>. They chose your recommendation." or "You recommended: B, <label>. Their answer differs from your recommendation." A typed answer reads "They answered in their own words; read them against it." Questions without a recommendation add no line. The stored answer message the person sees is unchanged.
- [ ] AC-06: The Expo app's answered-question history shows "Recommended: <label>" under an answer that differs from the recommendation, using the theme's muted foreground in light and dark.
- [ ] AC-07: Unit tests cover the helper (flag, suffix, single, multi, typed, none), the web card (match, differ, none, collapsed mark), the agent text, and the Expo history. New phrases have entries in all 8 web locales, and `i18n.test.ts` passes.

## Approach

1. `packages/shared/src/questionRecommendation.ts` (new export `./questionRecommendation`): `isRecommendedOption`, `stripRecommendedSuffix`, `questionRecommendation(question, answerValue)`. Web `presentQuestionOption` reuses the suffix rule so there is one definition.
2. Web: `deriveDecision` adds `recommended` to each choice and a `recommendation` per question (`{ status, options: [{letter,label}] }`). `DecisionCard.tsx` renders the mark, the "Recommended:" line and the collapsed mark. It reuses the `Recommended` phrase and adds new phrases to the 8 catalogs.
3. Server: `withAskedQuestions` passes `item.questions` (with options) and `item.questionAnswer?.answers` to `questionAnswerProviderText`, which appends one recommendation line per question that has one.
4. Expo: `QuestionAnswerHistory` takes the item's questions when present (from `structuredPayload`) and adds the line.
5. Evidence: extend the `apps/web/tests/question-cards` fixture with a differing case and run `scripts/studio-verify/question-cards.mjs` headless for light and dark.

Risk: providers that mark the recommendation only in the label suffix. The shared helper handles both forms. Exact-string server tests change on purpose.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Wording on the card: "Recommended: B, <label>" when the answer differs, and a "Recommended" chip mark when it matches (from the coordinator's brief).
- D-02 The native iOS and Android apps are out of scope because they never show the choice.
- D-03 The agent text says "Their answer differs from your recommendation" rather than judging the choice; a chat-typed reply that matches no option counts as differing.
### Open
- none

## Tasks

### T-01 Shared recommendation helper
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/questionRecommendation.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/questionRecommendation.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && npx vp test run src/questionRecommendation.test.ts

### T-02 Web answered card shows the recommendation
- AC: AC-02, AC-03, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/questionCard.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/questionCard.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/DecisionCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/DecisionCard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/chat/DecisionCard.test.tsx src/components/chat/questionCard.logic.test.ts src/i18n/i18n.test.ts

### T-03 Agent receives the recommendation with the answer
- AC: AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/questionAnswerText.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/questionAnswerText.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/orchestration-v2/questionAnswerText.test.ts src/orchestration-v2/Orchestrator.questionAnswers.test.ts

### T-04 Expo answered history shows a differing recommendation
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/QuestionAnswerHistory.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/QuestionAnswerHistory.test.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/thread-work-log.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/mobile && npx vp test run --config ../../vite.config.ts src/features/threads/QuestionAnswerHistory.test.tsx

### T-05 Headless light and dark screenshots
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/question-cards/main.tsx, repositories/anton-abyzov/specwithcode/scripts/studio-verify/question-cards.mjs, .specweave/increments/1746-card-answer-recommendation/reports/ | Test: node repositories/anton-abyzov/specwithcode/scripts/studio-verify/question-cards.mjs .specweave/increments/1746-card-answer-recommendation/reports/screens
