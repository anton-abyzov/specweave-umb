# Board Parked drawer and Needs fix pill

## Problem

After the December 4, 2026 cleanup the Board's Active column holds 11 increments, but the Board in SpecWithCode 1.1.28 still reads as crowded. The owner: "sometimes acceptance criteria are too vague or maybe too strict... sometimes it might take months and years to implement it."

Evidence, from `.specweave/reports/threads/2026-12-04-board-cleanup-upgraded-specweave-status-5dc209-1fc939.md` and `origin/main` of `repositories/anton-abyzov/specwithcode`:

- `apps/server/src/project/ProjectBoard.ts:277` sends every `planned`, `backlog` and `paused` increment to the Planned column, which now holds 112 cards: about 30 that are really next, 36 paused and 46 old backlog.
- `ProjectBoard.ts:387` sets `blocked: true` on every paused increment, so the Blocked filter counts 39 while only 3 increments have a live blocked task.
- Paused increments whose closing review said "fix first" are buried in Planned with the same "Paused" chip as deliberately deferred work.
- `ProjectBoard.ts:281-286` moves an increment to Active on any finished task, so old history alone can bring a card back.
- `apps/server/src/project/IncrementCopies.ts` shows worktree-only copies of increments that were renumbered on `main` (14 old worktrees still hold `1439-recognize-existing-project-copies-...`, now `1543-...` with the same `uuid`).

## Scope

In: Phase 1 of the design, in `repositories/anton-abyzov/specwithcode` only: a collapsed Parked drawer, a Needs fix drawer and pill, a Blocked count that means blocked tasks, live-only ledger promotion, and a renumber guard for worktree copies.

Out: Phase 2 (a `specweave complete --settle` flag, `horizon: "long-term"`, a Roadmap tab, `type: "audit"`). No `specweave` CLI change, no metadata schema change, no new sprint column, no change to which copy of an increment is chosen apart from the renumber guard.

## Acceptance Criteria

- [ ] AC-01: A `backlog` increment and a `paused` increment that is not fix-first are in the Parked drawer and not in Planned. The Planned heading counts only what Planned shows.
- [ ] AC-02: The Parked drawer is folded until the person opens it, shows its count while folded, and remembers per project that it was opened.
- [ ] AC-03: A paused increment is fix-first when its metadata has `pauseKind: "fix-first"` or its `pausedReason` starts with "Fix first". It is listed under Needs fix (its own drawer above the columns, with a count that is visible while folded), never in Planned or Parked, and its card carries a "Needs fix" pill with the reason.
- [ ] AC-04: The health strip has a Needs fix filter with its count. Choosing it shows only those cards and opens their drawer.
- [ ] AC-05: Blocked counts only increments with a blocked task whose status is not planned, backlog or paused. A paused increment is no longer `blocked: true` on the wire and shows no "Blocked" chip.
- [ ] AC-06: `columnReason: "ledger"` moves an increment to Active only for a task claimed inside its lease or a blocked task, never for finished tasks alone.
- [ ] AC-07: A worktree-only copy of an increment is left off the Board when the project folder or the remote default branch holds the same increment under another folder name: the same `metadata.json` `uuid`, or, for a copy with no `uuid`, the same name after the number under a higher number. Two increments that share a number but not a name both stay.
- [ ] AC-08: A client on this version shows the same drawers and counts against a server that sends none of the new fields, and the new server's cards still decode on an older client (new fields optional, `column` and `counts.planned` keep their meaning).

## Approach

1. `packages/shared/src/specweaveIncrement.ts`: pure rules shared by server and client. `isFixFirstPause({ pauseKind, pausedReason })` and `incrementShelf(status, fixFirst)` returning `"parked"`, `"needs-fix"` or null. `isParkedIncrementStatus` keeps its meaning (explicit parking beats inferred progress) because copy choice and thread promotion rely on it.
2. `packages/contracts/src/projectBoard.ts`: one optional `shelf: "parked" | "needsFix"` on the card, optional `parked` and `needsFix` in `counts`. A shelved card keeps `column: "planned"` and stays inside `counts.planned`, so an older client shows it where it always did.
3. `apps/server/src/project/IncrementCopies.ts`: `CopyMeta` gains `uuid` and `pauseKind`. `chooseCopy` returns null for a worktree-only id that the settled copies (project folder, remote branch) hold under another name. The index of settled uuids and names is built once per board read, from metadata the read already caches.
4. `apps/server/src/project/ProjectBoard.ts`: set the two card fields and counts, `blocked` only from blocked tasks, ledger promotion only on `active > 0 || blocked > 0`.
5. `apps/web/src/studio/projectBoardModel.ts`: `BoardGroupId` grows `needsFix` and `parked`. Group, counts, Blocked, chip, health filter, drop rules. Falls back to status and `pausedReason` when the server sends no field.
6. `apps/web/src/components/studio/shell/BoardPane.tsx`, `BoardCard.tsx`, `BoardGroupSection.tsx`, `BoardIncrementView.tsx`, `board.css`: the two drawers sit above the four columns side by side, and in reading order in the stacked list (Active, Ready to close, Needs fix, Planned, Parked, Done). Both start folded; Needs fix keeps an amber count on its bar.
7. Headless fixture `apps/web/tests/project-board` gets parked and fix-first cards, checks and a screenshot.

Rejected: a fifth sprint column (the design keeps four); putting fix-first cards in Ready to close or Active (it would push those columns past the 10 to 15 target the cleanup just reached); a "same number, other name" filter for worktree copies (it would hide the real pairs 1469, 1472, 1473, 1597).

Risk: version skew between machines. Covered by AC-08 and by keeping every new field optional.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Every `backlog` increment is parked, also one with no task history → yes; Planned is the `planned` queue only (the coordinator's brief).
- D-02 Where fix-first cards sit → their own Needs fix drawer above the columns, folded, with an always-visible amber count and a health-strip filter. Not a column.
- D-03 Proof of a renumber → the same `uuid` under another folder name on the project folder or remote branch; the repository keeps no renumber log, and `uuid` survives `Renumber duplicate increment IDs` (commit `ba5b7b287a`). Name match under a higher number only for copies without a `uuid`.
- D-04 Wire compatibility → shelved cards keep `column: "planned"` and count in `counts.planned`; the client subtracts.
- D-05 Paused cards keep the "Paused" chip and reason, in a neutral tone, and leave the Blocked filter.

- D-06 `apps/web/tests/project-board/verify.mjs` is not brought up to date → it already fails on `origin/main` (it asserts the Blocked band the four-column Board removed); the fixture's cards are updated and a scratch headless script takes the captures. Stated as a proof limit in PR 1268.
- D-07 A card dropped on Parked is paused; nothing can be dropped on Needs fix (that is a review's word).

### Open
- none

## Tasks

### T-01 Shared shelf rules and contract fields
- AC: AC-03, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectBoard.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/specweaveIncrement.test.ts

### T-02 Server placement, Blocked and live-only ledger promotion
- AC: AC-01, AC-03, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectBoard.test.ts

### T-03 Renumber guard for worktree copies
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/incrementCopies.testkit.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/IncrementCopies.test.ts

### T-04 Web model: groups, counts, Blocked, Needs fix filter
- AC: AC-01, AC-03, AC-04, AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectBoardModel.test.ts

### T-05 Board pane: Needs fix and Parked drawers, pills
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardGroupSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardIncrementView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell src/themeContrastClasses.test.ts

### T-06 Headless fixture, screenshot, review, merge and release request
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-board/mocks.tsx | Test: test -s .specweave/increments/1633-board-parked-drawer/reports/board-parked-drawer.png
