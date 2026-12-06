# Board: Needs you only when the owner must act

## Problem

The Board's third column is labelled "Needs you", but the server fills it with every increment whose tasks are all done or skipped (`columnReason: "tasks"`). On December 6, 2026 the owner opened 1680 "Apple Watch app in the TestFlight build" in that column: 5/5 tasks, 6/6 criteria ticked, 0 of 6 verified, PR #1345 merged, one idle thread. The detail pane said "In Needs you because every task is done or skipped. Its status file still says active." Nothing there waits on the owner: an agent can verify the criteria and run `specweave complete`. The owner asked what exactly the card waits for, whether it moves by itself after they reply in a thread, and asked that a card that really needs them be highlighted with what it waits for and how to resolve it.

Root cause: 1655 O-01 renamed the server's `review` column ("Ready to close") to "Needs you" and also moved cards whose thread waits on a person into it (`boardWithPromotions`). Two different states, one agent-owned and one owner-owned, share one name, and neither card says which it is.

## Scope

In: the Board tab of `repositories/anton-abyzov/specwithcode` (web client only). The server's `review` column is shown as "Ready to close" again and is agent-owned closure work. "Needs you" becomes its own group that holds only cards with a thread waiting on the owner (an open question, a permission or access request, a sign-in, a plan to approve, a report's Blockers, a usage-limit stop), plus the exception routines it already holds. Each such card and its detail pane show one highlighted block: what it waits for, the question's own words, and the button that resolves it. The detail pane of a Ready to close card says an agent closes it and offers "Review and close".

Out: server column derivation and the `projects.board` contract (unchanged; older clients keep working), closing 1680 itself, SpecWeave CLI changes.

## Acceptance Criteria

- [ ] AC-01: A card whose tasks are all done or skipped and whose threads ask nothing of the owner is listed under "Ready to close", never under "Needs you"; its detail pane says it is ready to close, that an agent verifies and closes it, and offers "Review and close" when no thread is working or waiting (an idle thread does not hold it).
- [ ] AC-02: A card with a thread waiting on the owner (approval, question, sign-in, plan, report Blockers or usage-limit stop) is listed under "Needs you", whatever its tasks say (a ready-to-close card that also waits on the owner is in Needs you); parked, paused and done cards never are.
- [ ] AC-03: When that thread no longer waits (answered, approved, resumed), the card leaves Needs you on the next render without a board refresh and returns to its stage column (Active, Ready to close or Planned; a planned card whose thread now works goes to Active).
- [ ] AC-04: A Needs you card shows one highlighted block naming what it waits for ("Answer needed", "Approval requested", "Sign-in needed", "Plan ready", "Reply needed", "Usage limit reached"), the question's own text when the thread gives one, and a button (Answer, Review the request, Sign in, Review the plan, Reply, Choose how to continue) that opens that thread; the detail pane shows the same block, one row per waiting thread.
- [ ] AC-05: Group and filter counts agree: the Needs you heading counts its cards plus its exception routines, Ready to close, Active and Planned each count what they list, and the health strip has a "Needs you" filter and a "Ready to close" filter that select those same cards.
- [ ] AC-06: Dropping a card on Needs you or Ready to close is refused with a sentence that says what puts a card there.

## Approach

1. `apps/web/src/studio/boardNeedsYou.ts` (new): `boardThreadWait(thread)` turns a thread shell into `{ reason, what, detail, action }` from `observeProjectThread` + `classifyProjectActions` (the same rules the Threads pane's Needs you group uses) and the request's `prompt`, access title or the report's Blockers line.
2. `apps/web/src/studio/projectBoardModel.ts`: `review` label back to "Ready to close"; new client group `needsYou` first in `BOARD_GROUPS`; `boardGroups`/`boardGroupCounts`/`boardCardGroup` take the waiting set; `boardWithPromotions` no longer rewrites a waiting card's column; `boardWaitingEvidence` includes ready-to-close cards; health filters `needsYou` and `ready`; drop refusals.
3. `apps/web/src/components/studio/shell/BoardThreads.tsx`: each `BoardThread` carries its `wait`.
4. `BoardCard.tsx`, `BoardIncrementView.tsx`, `board.css`: the highlighted Needs you block; the Ready to close line in the view (`boardIncrementModel.columnWhy`).
5. `BoardPane.tsx`: Needs you renders as a full-width band above the columns when side by side (first group when stacked), and exception routines move there.

Rejected: a server-side column (contract change, older clients, and the waiting state lives only in the client's thread list); keeping waiting cards in Active with only a chip (the owner asked for one place that lists what needs them, and 1655 O-02 puts exception routines there).

Risk: `BoardPane.tsx` is 1,331 lines; the change adds under 60.

## Decisions

### Asked
- none (the coordinator relayed the owner's request on December 6, 2026)
### Defaulted (change any before sw-do)
- D-01 Needs you vs Ready to close → Needs you is owner-only (thread waits on the person, or an exception routine); all-tasks-done is "Ready to close", agent-owned. This revises 1655 O-01 back toward the December 3 "4-column Board" decision: the four lifecycle columns stay Planned, Active, Ready to close, Done, and Needs you is an attention band above them, like the Parked and Needs fix drawers.
- D-02 A card that is both ready to close and waiting on the owner → Needs you (the owner's action comes first).
- D-03 The resolve button opens the waiting thread, where the question card is answered; the Board does not answer questions inline.
### Open
- none

## Tasks

### T-01 Needs you vs Ready to close model rules
- AC: AC-01, AC-02, AC-03, AC-05, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardNeedsYou.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardNeedsYou.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardIncrementModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardIncrementModel.test.ts] | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/boardNeedsYou.test.ts src/studio/projectBoardModel.test.ts src/studio/boardIncrementModel.test.ts`

### T-02 Highlighted Needs you block on the card, the view and the pane
- AC: AC-01, AC-02, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardIncrementView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardNeedsYouBlock.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardGroupSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardExample.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardNeedsYou.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardIncrementView.test.tsx] | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell/`

### T-03 Headless before and after screenshots
- AC: AC-01, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/project-board/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-board/needs-you-shots.mjs] | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/project-board/vite.config.ts && node apps/web/tests/project-board/needs-you-shots.mjs /Users/anton/Projects/github/specweave-umb/.specweave/increments/1691-board-needs-you-clarity/reports/after`
