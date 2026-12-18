# The coordinator question banner and Input needed alerts show only while a question card is open

## Problem

On December 6, 2026 at 12:00 AM EST the owner looked at the EasyChamp project from the M5 window. Its coordinator runs on m1. Under a turn that read "Working… 9s" the page showed the notice "The coordinator asked you a question." with the button "Answer the coordinator", and an "Input needed · EasyChamp" toast. The button opened a dialog with no request in it. The owner: "it shows that the coordinator asks something, but when you click, now no requests are there. It seems like nothing is asked, and nobody is waiting on the response." About a minute later the card did appear ("Approve the final re-review of Console PR #605?") and was answered.

What m1 held (read with `studio_thread_read`, thread `project-coordinator:58004cd4-5d17-4ad7-9f40-216d98da3bd2`): the open request was `update-reopen:ask-user:…:dcfc-short-ui-pr605-final-test-only-re-review-approval-20261205`, a question a service update on m1 had closed and asked again. `ServiceUpdateReopenQuestions.askAgain` records the reopened card on the turn that first asked, so its `user_input_request` item carries an old turn's ordinal.

The cause is in the client reducer, `packages/client-runtime/src/state/orchestrationV2Projection.ts`. A window that shows a long thread holds only its recent turns (a partial timeline). For such a thread `applyOrchestrationV2ProjectionEvent` drops a `turn-item.updated` event whose item is not loaded and whose ordinal is at or below the newest loaded one (`shouldDropMissingPartialTurnItem`), because that is how history outside the window looks. A question card recorded on an earlier turn looks the same, so it is dropped too. The `runtime-request.updated` event beside it is kept, and the thread summary (the shell) reports the open request. The result:

- the shell says a question is open, so the banner, the toast, the Needs you row and the count all show;
- the thread detail has the request but not its card, and `derivePendingThreadRequests` skips a request with no card, so the page and the requests dialog have nothing to show;
- the card comes back only on the next subscription, where `pendingQuestionsNeedHydration` reloads the snapshot. The server's bounded snapshot already keeps open cards from outside the window (`threadHistoryPaging.ts`, `pendingControlItems`); the live path does not.

The iOS and Android reducers (`ThreadReducer.swift`, `ThreadReducer.kt`) copy the same rule.

A second, smaller fault is in the page: while the shell reports a question that the page has not loaded, `ProjectWorkspaceSurface.tsx` still offers the button, which can only open an empty dialog.

## Scope

In: the reducer rule for open question and approval cards in a partial timeline (web and desktop, plus the same rule on iOS and Android), and the coordinator notice on the project page while its question has not loaded.

Out: where a service update records a reopened card, whether a review round may ask the owner at all (1672), the thread summary's own flag, and a general re-sync when the summary runs ahead of the detail.

## Acceptance Criteria

- [ ] AC-01: In a partial timeline, a `turn-item.updated` event for a `user_input_request` or `approval_request` item that is not loaded and belongs to a turn at or before the newest loaded one is kept in `turnItems` when the item is still open or its request is pending in the projection, whichever event arrives first.
- [ ] AC-02: After a pending `runtime-request.updated` and that card's `turn-item.updated` are applied to a partial timeline, `derivePendingThreadRequests` returns the question with its text and options, and `pendingQuestionsNeedHydration` is false.
- [ ] AC-03: Any other unloaded item of an earlier turn is still dropped from a partial timeline, and so is a card whose request the projection knows as resolved.
- [ ] AC-04: While the coordinator's summary reports an open question that the project page has not loaded, the notice never offers a button that opens an empty requests list: it says the question is loading (detail not current), says it shows once its machine is connected (machine not connected), or offers "Load the question", which subscribes to the thread again (current detail holds the request without its card). Once the card loads the page shows it, and once current detail shows no open question the notice goes.
- [ ] AC-06: Loading older history into a partial timeline keeps an open question or approval card that the window already held.
- [ ] AC-05: The iOS and Android reducers keep the same cards under the same rule, each with a unit test.

## Approach

1. `packages/client-runtime/src/state/orchestrationV2Projection.ts`: a helper `isOpenRequestCard(projection, item)` that is true for a `user_input_request` or `approval_request` item whose status is not terminal, or whose `requestId` names a pending runtime request, and false when the projection holds that request as not pending. The `turn-item.updated` case skips the drop for such an item. The visible-timeline rule (`upsertVisibleTurnItem`) is left as it is: the card is read from `turnItems`, and the bounded snapshot keeps open cards the same way.
2. `apps/web/src/studio/projectCoordinatorThreads.ts` and `apps/web/src/components/studio/ProjectWorkspaceSurface.tsx`, `CoordinatorConversation.tsx`: `coordinatorAttention` takes whether the question is loaded; when it is not, `questionCard` is `loading`, `unreachable` or `missing`. The first two have no action and no button; `missing` offers "Load the question", which refreshes the thread detail subscription (`useReloadEnvironmentThread` in `apps/web/src/state/threads.ts`) so the snapshot brings the card.
3. `packages/client-runtime/src/state/threadHistoryMerge.ts` and `apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadHistory.kt`: merging older history re-inserts retained `user_input_request` and `approval_request` items, as it does `run_interrupt_request`.
4. `apps/ios/SWCKit/Sources/SWCSync/ThreadReducer.swift` and `apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadReducer.kt`: the same exception, with a test each.

Rejected: recording a reopened card on the latest turn. It would move an old question's place in the timeline, and any card recorded on an earlier turn would still be lost. Rejected: reloading the snapshot whenever the summary reports a request the detail lacks. It costs a snapshot load on every ordinary question, since the two streams never arrive together.

Risk: an open card from far back enters `turnItems` of a window that does not show its turn. The bounded snapshot already does this, so readers handle it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The card is kept in `turnItems` only; the visible timeline keeps its window rule.
- D-02: While the question has not loaded the notice stays, so the person still sees that something waits; its only button, when there is one, loads the question.
- D-03: No release request; the app's release cadence picks the change up.
### Open
- none

## Tasks

### T-01 Keep open request cards in a partial timeline
- AC: AC-01, AC-02, AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/orchestrationV2Projection.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/orchestrationV2Projection.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadHistoryMerge.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadHistoryMerge.test.ts | Test: cd repositories/anton-abyzov/specwithcode/packages/client-runtime && node ../../node_modules/vite-plus/bin/vp test run src/state/orchestrationV2Projection.test.ts src/state/threadHistoryMerge.test.ts

### T-02 Coordinator notice while its question loads
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorThreads.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorThreads.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.question.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.test-fixtures.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/state/threads.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/one-percy/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectCoordinatorThreads.test.ts src/components/studio/ProjectWorkspace.question.test.tsx

### T-03 The same rule on iOS and Android
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadReducer.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ThreadReducerTests.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadReducer.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/ThreadReducerTest.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadHistory.kt | Test: the pull request's iOS and Android unit test jobs
