# Board accounts for waiting, stopped and failed threads

## Problem

The owner sees about 50 Planned and Active cards on the Board, while the Threads pane lists many threads under Waiting and Stopped. Nothing on the Board says where those threads are, so the two views look like they disagree (owner, December 31, 2026).

An audit named 4 bugs and one clarity gap. Each was checked against the app at `d3b076b6b` by one verifier and one refuter; the full findings are in `reports/verification.md`. What holds:

1. A failed or stalled thread counts as work (`WORK_TONES` holds `failed`). Its card counts as Live, is kept out of Stalled, and loses its "No active runner" tag. The claimed promotion to Active is rare: a card whose status is literally `planned` is never promoted by a thread.
2. The Board has no count or filter for threads in the pane's Waiting or Stopped groups, and a thread bound to no increment is dropped before it is classified. A linked thread does show "Stopped" or "Waiting on X" on its card line, so "never surfaces" was too strong.
3. `thread_increment_links` has 0 rows by design: it holds links made by hand, and bindings are derived on every read. Not a bug. Persisting derived bindings would freeze a thread to its first increment.
4. The Board reads at most 8 pages of 100 threads per machine and project. Past that, resolved threads are dropped without a word, and an unresolved one dropped leaves the Board never answered. No project on this machine is near it (largest Board input is about 156 threads), so this is hardening.
5. The header shows "140 not done" with no breakdown, while 81 of those sit in the folded Parked shelf. The cards are not lost; the total is unexplained.

## Scope

In: the web client of the app (`repositories/anton-abyzov/specwithcode`), its tests and docs. Out: the server and contracts; the Threads pane's own newest-100 read; the `boardMove` guard that reads only link rows (follow-up); buttons that jump from the header to a group; opening Parked by default; what "not done" counts.

## Acceptance Criteria

- [ ] AC-01: A thread whose tone is `failed` (failed run, stalled children, lost background work) is not work: it does not promote a card, does not count the card as Live, does not keep it out of Stalled, and does not hide "No active runner" or keep it out of Not started. Its red line stays on the card and it stays out of Needs you unless it asks something.
- [ ] AC-02: The increment view does not say a failed thread "is working" and does not poll every 10 s for it.
- [ ] AC-03: Every non-archived thread the Board receives is classified with the same function and inputs the Threads pane groups by, whether or not it is bound to an increment, using a status cache of the Board's own.
- [ ] AC-04: The health strip has "Waiting threads" and "Stopped threads" filters that count and narrow to open cards holding a thread in that pane group. A thread that needs the person (tone `waiting`) does not match "Waiting threads".
- [ ] AC-05: Under the header a thread line gives the project's Waiting and Stopped thread totals, equal to the Threads pane's unfiltered group headings for the same thread list, and how many of them are on no open card. Pressing it opens the Threads tab.
- [ ] AC-06: The "on no open card" part shows only when the links were really read: every page answered, the read was allowed, and no search narrows the cards. Otherwise only the totals show.
- [ ] AC-07: No unresolved thread goes unread at any project size: an overflowing page is split into reads of at most 100 ids with unique keys, so the Board always becomes answered. `cut` and its legend message are gone.
- [ ] AC-08: Resolved threads may still go unread past the page limit, so a project with thousands of them does not multiply reads; when that happens the thread line says how many resolved threads were not read.
- [ ] AC-09: Page keys and reads are unchanged for projects up to 480 threads per machine.
- [ ] AC-10: The header shows the total and its parts, for example "140 not done: 9 Active · 9 Ready to close · 41 Planned · 81 Parked", built from every non-empty open group in board order. The parts are omitted when they do not add up to the total (a search narrows the counts).
- [ ] AC-11: `docs/internals/thread-status.md`, `docs/studio/plan-progress.md` and `docs/user/plans-and-board.md` describe the new behaviour, including that Board auto-start also writes `thread_increment_links`.
- [ ] AC-12: The focused tests, the web typecheck and the web build pass through `persi checks run`; an adversarial review ran and its confirmed findings are fixed; the pull request is merged with required CI green.

## Approach

1. `projectBoardModel.ts`: `WORK_TONES` loses `failed`. No caller changes (4 callers of `threadShowsWork`).
2. `BoardThreads.tsx`: `boardThreadPages` keeps the 8-page hash (keys stable). A bucket over 100 is ranked unresolved first; the first 100 keep today's key, further unresolved threads go to extra chunks keyed with a part number; resolved overflow is counted in `unreadResolved`. `cut` is deleted from the hook, `BoardPane` and `BoardMachineLegend`.
3. `useBoardThreads` classifies every thread with the pane's status function through its own `createThreadStatusCache`, adds `paneGroup` to `BoardThread`, and returns `placements` (group and increment id or null) plus `readable`. `useThreadIncrementState` exposes `readable`.
4. New `boardThreadTotals.ts` (pure): totals per group split into on open cards, on other increments, no increment. New health filters match on `paneGroup`, never on tone.
5. `BoardStrips.tsx`: the thread line and the not-done parts. `boardNotDoneParts` lives in the new module too, since `projectBoardModel.ts` is at 1,358 lines.

Rejected: writing derived bindings to `thread_increment_links` (a row outranks the live claim); cards for threads without an increment (the Board is a board of increments); unbounded page doubling (a project with thousands of resolved threads would poll 32 to 64 pages every 15 s); jump buttons in the header (filter changes go through an un-awaited navigation and race the scroll restore).

Risks: `BoardPane.tsx` (1,378 lines) and both big test files are near the 1,500-line limit, so new tests go in new files. A card line can still differ from its pane group when a thread moved to an unreachable machine: the line keeps the Board's reachability rule.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: A failed thread is not work. This replaces the `failed` part of 1338 AC-12 and D-09; `docs/internals/thread-status.md` already says a failure never enters Needs you and names "No active runner" as its cue.
- D-02: `thread_increment_links` stays as it is; no backfill.
- D-03: The header breakdown is plain text, not buttons.
- D-04: Waiting and Stopped are shown as filters on cards plus one line of thread totals, not as new columns or cards.
- D-05: Resolved threads past the read limit stay unread, and the Board says so.
### Open
- none

## Tasks

### T-01 A failed thread is not work
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardIncrementModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardIncrementModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx, repositories/anton-abyzov/specwithcode/docs/internals/thread-status.md | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/studio/projectBoardModel.test.ts apps/web/src/studio/boardIncrementModel.test.ts apps/web/src/components/studio/shell/BoardPane.test.tsx`

### T-02 Every unresolved thread is read
- AC: AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardMachineLegend.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.view.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardNeedsYou.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPolish.test.tsx | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/BoardThreads.test.tsx apps/web/src/components/studio/shell/BoardPane.test.tsx`

### T-03 The Board accounts for Waiting and Stopped threads
- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useThreadIncrementProgress.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardThreadTotals.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardThreadTotals.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardStrips.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreadSummary.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.test.tsx | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/studio/boardThreadTotals.test.ts apps/web/src/components/studio/shell/BoardThreadSummary.test.tsx apps/web/src/components/studio/shell/BoardThreads.test.tsx apps/web/src/studio/projectBoardModel.test.ts`

### T-04 The not-done total shows its parts
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardThreadTotals.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardThreadTotals.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardStrips.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreadSummary.test.tsx | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/studio/boardThreadTotals.test.ts apps/web/src/components/studio/shell/BoardThreadSummary.test.tsx`

### T-05 Docs
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/docs/internals/thread-status.md, repositories/anton-abyzov/specwithcode/docs/studio/plan-progress.md, repositories/anton-abyzov/specwithcode/docs/user/plans-and-board.md | Test: `git -C repositories/anton-abyzov/specwithcode diff --stat origin/main -- docs` lists the three files

### T-06 Checks, review, pull request and merge
- AC: AC-12 | Files: .specweave/increments/2132-board-thread-state-mismatch/reports/checks.md, .specweave/increments/2132-board-thread-state-mismatch/reports/review.md | Test: `gh pr view --repo anton-abyzov/persi <number> --json state,mergedAt` shows MERGED
