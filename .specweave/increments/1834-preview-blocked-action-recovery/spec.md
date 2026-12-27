# Recover blocked Preview actions without answering stale cards

## Problem

An unreadable Preview page can produce payment instructions without evidence of a checkout. Multiple unanswered requests can outlive a stopped run and keep the message editor read-only.

## Scope

Handle uncertain Preview reads and provide explicit dismissal of abandoned Preview actions in the thread composer. Keep real checkout and Chrome controls, authorization and queued work unchanged. No live actions, game changes or forced release.

## Acceptance Criteria

- [ ] AC-01: An unreadable Preview page blocks the requested action, explains the failed check to the person and agent in neutral language and offers no grant. An explicit stop shows its label in chat and keeps the canonical decline in the record. A readable ordinary page works. Missing host or tab errors remain distinct and never execute the action.
- [ ] AC-02: A recognized checkout keeps its existing payment review and person-only rules. Decline retains its canonical value. Evaluation cannot be authorized on a checkout or an uncertain read.
- [ ] AC-03: A person can dismiss one or several pending blocked Preview actions in the current thread, including earlier cards. This never submits an answer, changes unrelated questions, starts a turn, interrupts a run or grants consent. Duplicate gestures, a pending answer and failed delivery are safe.
- [ ] AC-04: Mouse and keyboard remain usable with queued turns. After the last dismissal the editor accepts input and preserves drafts. A remaining question still has its own controls.

## Approach

Keep the fixed read and block on uncertainty. Change only unreadable Preview copy. Reuse the request identity, value and provenance contract. Recognize the known legacy and current blocked Preview cards narrowly. Offer a visible, scoped recovery action via the existing cancel-only question dismissal. Use persisted state to remove each request. Check with isolated browser fixtures and an in-memory orchestrator with no provider worker.

## Decisions

### Asked

- D-01 The owner authorized implementation, review and normal delivery. No payment-flow changes or automatic answers.

### Defaulted

- D-02 Recovery is explicit and per thread. Stop and elapsed time do not imply a decision. Keep the page blocked on failed or absent reads.

### Open

- None.

## Review

- Reviewer: google
- Depth: deep
- Required: yes

## Tasks

### T-01 Keep failed Preview reads blocked and explain them without implying a purchase
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/paymentApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts | Test: cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-84c09ed6/repositories/anton-abyzov/specwithcode && HOME=/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-12-1811-preview-84c09ed6/home PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/preview/handlers.test.ts apps/server/src/mcp/toolkits/paymentApproval.test.ts apps/server/src/orchestration-v2/CardAnswerGate.test.ts apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts --maxWorkers=4

### T-02 Dismiss blocked Preview requests without answering and recover the composer
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPendingUserInputPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPendingUserInputPanel.compact.dom.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/questionCard.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx | Test: cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-84c09ed6/repositories/anton-abyzov/specwithcode && HOME=/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-12-1811-preview-84c09ed6/home PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ComposerPendingUserInputPanel.compact.dom.test.tsx apps/web/src/components/chat/ComposerPendingUserInputPanel.permissions.test.tsx apps/web/src/components/chat/ComposerPendingUserInputPanel.test.tsx apps/web/src/components/chat/questionSendOutcome.test.ts apps/web/src/studio/coordinatorQuestionAnswers.test.ts apps/web/src/pendingUserInput.test.ts apps/web/src/components/chat/cardAnswerLine.test.ts packages/client-runtime/src/state/threadRequests.test.ts --maxWorkers=4
