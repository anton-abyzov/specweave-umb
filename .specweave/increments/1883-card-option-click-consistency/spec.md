# Card options select exactly what was clicked

## Problem

Anton clicked option A on a question card and option B ended up selected (photo `IMG_1062.HEIC`, December 15, 2026: a web multi-select card, question 2 of 4, options A "Akhilesh and Dario" and B "Fabijan" both marked Recommended, the pointer on A, B ticked, "1 selected").

Root cause. `apps/web/src/pendingUserInput.ts` gave an untouched multi-select the asker's recommended options as its starting ticks (added in 1687 for the all-projects card). "Untouched" meant `draft === undefined`. Both hosts wrap the stored draft with attachment state before showing it (`ChatView.tsx`, `useCoordinatorQuestion.ts`), so the card never saw `undefined` and showed nothing ticked. The toggle did pass the raw `undefined` draft, so the first click silently ticked A and B and then removed the one clicked. Click A: B selected. With only A recommended, a click on A selected nothing.

An audit of every card surface (five lanes, each finding re-verified against the code) confirmed more ways a press could differ from what was stored or shown:

- The project coordinator's card had the same hidden-seed defect.
- A double click, or a fast second click, on a single-select landed on the next question 200 ms later, or on the next waiting card, at the same position. A letter key pressed twice did the same.
- A pending auto-advance survived a question change made by another route (a reply in chat, Back) and skipped a question.
- With two cards on screen (coordinator beside a thread), a letter or Cmd+Enter went to whichever card registered its listener first.
- A layout re-measure, or a row opening on focus, could move rows between pointer down and click.
- `ask_user` accepted two options with one label. Both rows ticked on a press of either, and the answer could not say which was meant.
- The phone (Expo) and the watch did not apply the opening-tick rule or the optional empty answer, so one card behaved differently per surface.
- The answer history showed the stored value (a project id on the all-projects card), not the label that was pressed.

## Scope

In: the web question card (chat thread, project coordinator, requests dialog), its draft helpers, the shared rule for opening ticks, the Expo card's draft helpers and answer history, the watch question view, the `ask_user` tool's option check, regression tests, a headless real-browser check with saved evidence.

Out: the iPhone and Android transcript cards (read-only, no option taps); provider-native questions that repeat a label (the answer goes back to the provider by label, so the server cannot rename them; rows are now keyed by position); approval cards.

## Acceptance Criteria

- [x] AC-01: On a multi-select whose options are recommended, a first click on A ticks A and only A, on the chat thread card and the coordinator card. What the card shows ticked, what a click changes and what Submit sends come from one function, whatever wrapper the host puts around the stored draft.
- [x] AC-02: Only an optional multi-select (`required: false`) opens with its recommended options ticked, and the card shows those ticks. Every other card opens with nothing chosen. The all-projects card (1687 AC-07) keeps its pre-ticks.
- [x] AC-03: After a card moves to another question or another waiting card, pointer presses and option letter keys on the new question are ignored for 400 ms. A press on the same question is never ignored. A pending auto-advance is dropped when the question changes by another route.
- [x] AC-05: With several answerable cards on screen, a letter, number or Cmd/Ctrl+Enter goes to the card that contains the key's target, else to the card last pressed or focused, else to none. With one card it works as before. The card does not switch between its roomy and compact layouts, or open a row on focus, while a pointer press is in progress.
- [x] AC-07: `ask_user` refuses a question with two options that would be stored as the same answer, with a message naming the question, the label and both positions.
- [x] AC-08: The Expo card and the watch card apply the same opening-tick rule and accept an optional multi-select with nothing ticked. Watch rows are identified by position.
- [x] AC-09: The answer history on web and phone shows the labels that were pressed; typed answers stay as typed.
- [x] AC-10: A headless real-browser check clicks and types on the real card and saves screenshots and a report under this increment's `reports/evidence/`.

## Approach

1. `packages/shared/src/questionRecommendation.ts`: `openingSelectedOptionValues` (the one rule for every client), `questionAnswerLabels`, `repeatedOptionValue`.
2. `apps/web/src/pendingUserInput.ts`: `isUntouchedPendingUserInputDraft` treats an absent draft and a wrapper that holds nothing the same; `effectivePendingUserInputDraft` is the draft every reader uses. `ChatView.tsx` and `useCoordinatorQuestion.ts` pass the toggle the attachment state the card showed.
3. `ComposerPendingUserInputPanel.tsx` and `questionCard.logic.ts`: the carried-over press guard, the dropped stale timer, shortcut ownership, rows keyed by position. `questionOptionsLayout.ts` holds a re-measure during a press.
4. `OrchestratorMcpService.ts`: the `ask_user` label check.
5. `apps/mobile/src/lib/threadActivity.ts`, `QuestionAnswerHistory.tsx`, `MessagesTimeline.tsx`, `WatchQuestionView.swift`, `TurnItem.swift`: the same rule and the labels.

Rejected: showing recommended options pre-ticked on every multi-select. A card would then open already answerable, so Cmd+Enter, or a reply in chat on a later question, could send options nobody picked. On an optional multi-select the card is already sendable untouched, so pre-ticks add no such risk there.

Risk: the 400 ms guard drops a deliberate press made within 400 ms of a new question appearing. A person cannot have read the question by then.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Pre-tick recommended options only on an optional multi-select (`required: false`); elsewhere "Recommended" is a badge. Reversible in `openingSelectedOptionValues`.
- D-02 `ask_user` refuses repeated option labels instead of renaming them, so the agent fixes its own question.
- D-03 The guard after a step is 400 ms (`QUESTION_STEP_GUARD_MS`).

### Open
- none

## Proof limits

- The watch rule (`openingChoices`) is in the Swift package and its unit test runs only in CI (`iOS Device Layout`, which now includes `WatchWireTests`): this machine has no Xcode. The watch view that uses it (`apps/ios/Watch/WatchQuestionView.swift`) is not compiled by any CI job or locally, so that file was checked by reading only. No watch or phone device run was made.
- The Expo card was verified through its draft helpers' unit tests, not on a device.

## Tasks

### T-01 One rule for opening ticks, shown and toggled alike
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/questionRecommendation.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/questionRecommendation.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/pendingUserInput.ts, repositories/anton-abyzov/specwithcode/apps/web/src/pendingUserInput.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useCoordinatorQuestion.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/questionRecommendation.test.ts apps/web/src/pendingUserInput.test.ts

### T-02 The card ignores carried-over presses and routes keys to the right card
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPendingUserInputPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/questionCard.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/questionOptionsLayout.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPendingUserInputPanel.clicks.dom.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ComposerPendingUserInputPanel.clicks.dom.test.tsx apps/web/src/components/chat/ComposerPendingUserInputPanel.test.tsx apps/web/src/components/chat/ComposerPendingUserInputPanel.compact.dom.test.tsx

### T-03 ask_user refuses repeated option labels
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.callerLoad.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/OrchestratorMcpService.callerLoad.test.ts

### T-04 Phone, watch and answer history follow the same rule
- AC: AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/lib/threadActivity.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/lib/threadActivity.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/QuestionAnswerHistory.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchQuestionView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/TurnItem.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchWireTests.swift, repositories/anton-abyzov/specwithcode/.github/workflows/ios-device-layout.yml | Test: node node_modules/vite-plus/bin/vp test run apps/mobile/src/lib/threadActivity.test.ts packages/shared/src/questionRecommendation.test.ts

### T-05 Headless real-browser evidence
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/question-card-clicks/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/question-card-clicks/verify.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/question-card-clicks/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/question-card-clicks/index.html, repositories/anton-abyzov/specwithcode/apps/web/tests/question-card-clicks/fixture.css, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: node node_modules/vite-plus/bin/vp build --config apps/web/tests/question-card-clicks/vite.config.ts && node apps/web/tests/question-card-clicks/verify.mjs /Users/anton/Projects/github/specweave-umb/.specweave/increments/1883-card-option-click-consistency/reports/evidence/after
