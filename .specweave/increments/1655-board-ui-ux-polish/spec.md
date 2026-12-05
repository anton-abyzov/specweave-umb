# Board UI/UX polish, overflow fixes, clickable provenance, and accurate counts

## Problem

On the SpecWithCode project Board tab, long thread status strings (such as `Reply needed · The round 2 review…` and `Answer needed · Review round 8: F…`) overflow past the right edge of cards, collide with machine chips (`M5`), and spill into adjacent columns because `.sws-board-thread-status` is `flex: none` with no wrapping or truncation and cards lack horizontal containment. On narrow columns, thread titles get crushed to ~8 characters beside status + machine chips, and the card status row orphans the `...` move button onto its own second line. In addition, several provenance elements on cards (the worktree/remote source line, blocked/paused/fix-first reason items, and machine chips) are non-interactive text instead of clickable provenance controls.

## Scope

In:
- Fix horizontal overflow and element collisions in `BoardCard`, `BoardThreads`, and `board.css` across narrow (~900px) and wide (~1800px) viewports, including long increment titles, long thread titles, and long `Reply needed` / `Answer needed` status reasons.
- Refactor card status row wrapping so progress and right-side controls (`PR`, primary action, `...` move menu) stay grouped and never orphan the move button alone on a new line.
- Make every card provenance element clickable with clear hover/focus states and tooltips: thread rows + answer-needed status lines (open thread), PR chips (open PR / PR menu with state tooltip), machine chips (filter by machine when multi-machine), worktree/remote source line (open increment view with source provenance tooltip), and blocked/paused/fix-first reasons (open increment view).
- Polish Board card spacing, typography, alignment, and semantic colors, and verify that Board counts and columns match real increment and thread state.
- Update and add focused unit tests and headless Playwright visual verification screenshots at ~900px and ~1800px.

Out:
- Replacing the four-column Board wire model (`planned`, `active`, `review`, `done`) or the `Needs fix` / `Parked` drawers.
- Surfacing healthy/quiet recurring routines on the Board (they stay in the `Routines` tab).

## Acceptance Criteria

- [ ] AC-01: Long thread status strings (including `Reply needed · …` and `Answer needed · …`), long thread titles, and long increment titles stay strictly inside their card and column bounds with zero horizontal overflow or collision with machine chips at both ~900px and ~1800px viewports.
- [ ] AC-02: Thread rows display the thread title and machine chip cleanly on the top line and render the status/reason line below with readable wrapping/clamping so titles are not crushed to a few characters on narrow columns.
- [ ] AC-03: Card status row controls (PR chip, primary action button, and `...` move trigger) stay grouped together so the `...` move button never wraps alone onto a separate line.
- [ ] AC-04: Clicking a card's worktree/remote source line or its blocked/paused/fix-first reasons opens the increment view (`BoardIncrementView`), and hovering shows provenance details.
- [ ] AC-05: Clicking a card's machine chip (`BoardMachineMark`) filters the board by that machine (and toggles off when already active) when multi-machine filtering is available, while preserving its machine provenance tooltip.
- [ ] AC-06: Single-PR chips display a provenance tooltip with PR state when known, and thread rows show full untruncated title, status/reason, machine, and bound task in their tooltip while opening that thread on click.
- [ ] AC-07: Board counts (`not done`, health strip pills, machine legend counts, and column/drawer counts) stay consistent with real increment and thread state under filtering and thread promotions.
- [ ] AC-08: The `review` column and health filter display as `Needs you` (keeping close eligibility separate from waiting-thread promotion so a waiting increment returns to `Active` once answered), cards classify conservatively into `Engineering` vs `Marketing` behind a top-level Kind filter (`All | Engineering | Marketing | Routines`, retaining `All` if an active filter clears), and only enabled exception routines (failed run, waiting thread, or unsettled `prepareOnly` draft not already represented by an increment thread) surface in `Needs you` outside increment totals and close/drag actions.

## Approach

1. `repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx` & `board.css`:
   - Restructure each thread list item in `BoardThreadLines` so the main row holds `[dot] [title (flex: 1, ellipsis)] [BoardMachineMark]`, and when `entry.status` is present a full-width second line inside the clickable thread button displays the status/reason with 2-line clamping and `overflow-wrap: anywhere`.
   - Add provenance tooltips on thread buttons (full title, full status/reason, bound task if any).
   - Upgrade `BoardMachineMark` to accept optional `onPickMachine` and `active` props so card machine chips are clickable filter buttons with provenance tooltips (`Runs on M5 — click to filter by M5`).
   - Enforce `min-width: 0` on cards, columns, and inner rows so nothing can ever spill outside a card.
2. `repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx` & `board.css`:
   - Group progress (`meter` + `count`) into `.sws-board-card-progress` and right-side controls (`PR` + action + move `...`) into `.sws-board-card-controls` (`flex-wrap: nowrap; margin-left: auto`) so the `...` button never orphans on its own line.
   - Convert `.sws-board-card-source` from `<p>` to a clickable `<button>` calling `onOpen(card.incrementId)` with worktree/remote provenance tooltip (source name + spec path).
   - Make `.sws-board-reasons` clickable (calling `onOpen(card.incrementId)`) with subtle hover/focus feedback.
   - Add a provenance tooltip to single-PR chips showing PR state when available.
   - Thread `onPickMachine` and `selectedMachine` from `BoardPane.tsx` into `BoardCard` -> `BoardThreadLines` -> `BoardMachineMark`.
3. `repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx`, `tests/project-board/mocks.tsx`, & `tests/project-board/verify.mjs`:
   - Add unit tests for clickable worktree source, clickable reasons, clickable machine chip filtering, and long thread status containment.
   - Extend the headless fixture with long `Reply needed · …` / `Answer needed · …` thread statuses and capture ~900px and ~1800px screenshots to `.specweave/increments/1655-board-ui-ux-polish/reports/`.

## Decisions

### Asked
- O-01 `Ready to close` column semantics and name → Owner approved renaming to **`Needs you`** and including marketing posts / items waiting on a person to review, approve, or publish.
- O-02 Marketing work and scheduled routines on the Board → Owner chose **Kind filter + exception-only routines** (`All | Engineering | Marketing | Routines`, with quiet healthy routines staying in the `Routines` tab).
- O-03 Delivery sequencing → Owner chose **Bundle into 1655 before merging #1304**.
### Defaulted (change any before sw-do)
- D-01 Thread row layout → Two-line thread row (Line 1: dot + title + clickable machine chip; Line 2: status/answer-needed reason clamped to 2 lines) so titles stay readable on narrow columns and long status strings never collide with machine chips.
- D-02 Machine chip click action → Toggles the Board's `Runs on` machine filter (when multi-machine filtering is available), matching the legend's behavior.
### Open
- none

## Tasks

### T-01 Fix Board thread/card overflow, status row wrapping, and visual polish
- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css] | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell/BoardPane.test.tsx`

### T-02 Make all card provenance elements clickable and verify counts consistency
- AC: AC-04, AC-05, AC-06, AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx] | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell/BoardPane.test.tsx src/studio/projectBoardModel.test.ts`

### T-03 Headless visual verification at ~900px and ~1800px with long titles and statuses
- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/project-board/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-board/verify.mjs] | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/project-board/vite.config.ts && node apps/web/tests/project-board/verify.mjs /Users/anton/.specwithcode/worktrees/specweave-umb/1655-board-ui-ux-polish/.specweave/increments/1655-board-ui-ux-polish/reports`

### T-04 Bundle Needs you column semantics, Kind filter (Engineering/Marketing/Routines), and exception-only routines
- AC: AC-08, AC-07 | Files: [repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPolish.test.tsx] | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectBoardModel.test.ts src/studio/boardIncrementModel.test.ts src/components/studio/shell/BoardPane.test.tsx src/components/studio/shell/BoardPolish.test.tsx src/components/studio/shell/BoardIncrementView.test.tsx`

