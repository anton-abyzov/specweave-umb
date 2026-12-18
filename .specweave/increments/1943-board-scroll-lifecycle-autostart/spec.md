# Board column scroll, lifecycle states and auto-start

## Problem

The project Board has four product gaps confirmed in live usage on December 18, 2026:

1. **Broken column scrolling:** All columns sit inside a single outer scroll container (`.sws-threads-body`) with `flex-flow: row wrap; align-items: stretch`, so scrolling one long column scrolls every column together, pushes column headings off-screen, and loses scroll position across refreshes, moves, and view switches.
2. **Mixed lifecycle states and inconsistent counts:** Enabled marketing routines are routed into `Planned` and double-counted across `All`, `Marketing`, and `Routines` (`186 not done` vs `All 189`), while completed social/marketing drafts waiting for owner publish approval have no dedicated `Ready to post` state and stale `Active` cards with zero work or runners blend into live work.
3. **Opaque wait reasons:** Planned cards do not distinguish agent proposals, explicit plan-only items, stopped work, future schedules, genuine approval gates, blockers, incomplete specs, or unconfirmed legacy planned items.
4. **Authorized planned work waits indefinitely:** Persi has no scheduler source dispatching ready, authorized planned increments into worker execution, and `projects.boardMove(target: "active")` only flips `metadata.json` to `active` without launching a worker.

## Scope

In:
- Independent vertical scrolling per column, sticky reachable column/group headings (mouse and keyboard), responsive wide/narrow layouts with horizontal overflow fallback, and preserved scroll positions across 30s refreshes, card moves, view open/close, and tab switches.
- Dedicated `Scheduled` shelf/drawer for scheduled routines and future-scheduled increments (never inside `Planned`), a `Ready to post` lifecycle group for completed social/marketing drafts and `prepareOnly` routine drafts awaiting owner approval, preserved SpecWeave closure gates for `Ready to close`/`Done`, stale `Active` indicators, and exact count consistency across all Board headers, strips, drawers, and columns.
- Explicit wait-reason classification, metadata fields, visible card chips, and 1-line reasons for proposals, plan-only, Stop, future schedules, genuine approvals, blockers, incomplete specs, capacity queuing, and unconfirmed legacy planned items.
- Automatic transition of explicitly authorized, ready, unblocked planned increments into actual worker execution via Persi's existing `Scheduler`, `CoordinatorRole`, `CoordinatorWakeGate`, `ProjectAdmission`, `ThreadLaunchService`, and `WorkerLaunchRoom` with deduplication, capacity controls, failure backoff, and marking an increment `Active` only after worker launch succeeds.
- Unit, integration, and headless Playwright visual verification with screenshots saved in this increment's `reports/` folder.

Out:
- Bulk-editing or auditing live increment cards on disk (owned separately by the backlog audit thread).
- Automatic social posting, bypassing owner approvals, reviving stopped items, or auto-starting unconfirmed legacy planned increments.

## Acceptance Criteria

- [ ] AC-01: In wide side-by-side (`columns`) mode, each open Board column scrolls vertically on its own (`overflow-y: auto`) without moving sibling columns, keeps its heading pinned and keyboard-reachable, and falls back to horizontal scroll when columns exceed container width. In narrow/split (`stack`) mode, stacked groups keep sticky reachable headings while scrolling.
- [ ] AC-02: Per-column and stacked scroll positions persist across 30s Board refreshes, card moves, detail view open/close, and tab switches for the same project, resetting only when search or project changes.
- [ ] AC-03: Scheduled routines and future-scheduled increments are separated into a dedicated `Scheduled` shelf/drawer and never appear inside `Planned`. Completed social/marketing drafts and `prepareOnly` routine drafts waiting for owner approval surface in `Ready to post` without automatic posting or approval bypass, and `Done` remains gated by SpecWeave closure (`specweave complete`) while refusing unapproved `Ready to post` drafts.
- [ ] AC-04: Board counts are mathematically consistent across the `not done` summary, kind strip (`All`, `Engineering`, `Marketing`, `Routines`), health strip, drawers (`Needs fix`, `Parked`, `Scheduled`), and columns (`Planned`, `Active`, `Ready to post`, `Ready to close`, `Done`), with stale `Active` cards (no active runner and zero task activity) visibly badged.
- [ ] AC-05: Planned and waiting cards classify and display explicit wait-reason chips and 1-line reasons for `proposal`, `plan-only`, `stopped`, `scheduled`, `approval`, `blocked`, `incomplete-spec`, `queued`, `ready`, and `unconfirmed` (legacy planned items without explicit authorization).
- [ ] AC-06: `BoardAutoStartService` runs through Persi's existing `Scheduler`, `CoordinatorRole`, `CoordinatorWakeGate`, `ProjectAdmission`, `ThreadLaunchService`, and `WorkerLaunchRoom` to launch only explicitly authorized, ready, unblocked, spec-complete local planned increments, while never auto-starting proposals, plan-only, stopped, future-scheduled, approval-gated, blocked, incomplete-spec, or unconfirmed legacy items.
- [ ] AC-07: Auto-start enforces deduplication (live thread/run links, active task check, in-flight guard, deterministic command ID, transient failure backoff) and capacity limits (global, per-project, max 1 launch per project per tick, provider launch room), and calls `specweave start` / marks an increment `Active` ONLY after `ThreadLaunchService.launch` succeeds with a live `threadId`.
- [ ] AC-08: Automated unit/integration tests and headless Playwright checks verify independent/preserved scrolling, responsive desktop/medium/mobile light/dark layouts, count consistency, stale states, lifecycle transitions, wait reasons, and auto-start guarantees, with screenshot evidence saved under `.specweave/increments/1943-board-scroll-lifecycle-autostart/reports/` and every modified file under 1,500 lines.

## Approach

1. **Shared contracts & metadata (`packages/shared`, `packages/contracts`):** Keep `PROJECT_BOARD_COLUMNS = ["planned", "active", "review", "done"]` wire-compatible while adding optional `waitState`, `waitReason`, `readyToPost`, `scheduledFor`, `staleActive`, `authorized`, and `publishState` fields on `ProjectBoardCard` and `scheduled`/`readyToPost` counts on `ProjectBoardResult.counts`. Add deterministic wait-state and spec-placeholder helpers in `packages/shared/src/specweaveIncrement.ts`.
2. **Server Board reader & gates (`apps/server/src/project/`):** Parse authorization, wait-reason, schedule, and publish-state metadata from `metadata.json` and `spec.md` in `IncrementCopies.ts` and `ProjectBoard.ts`. Surface `waitState`, `readyToPost`, and `staleActive`. Gate `moveProjectBoardCard(target: "done")` so unapproved `readyToPost` drafts cannot bypass approval or SpecWeave closure.
3. **Server auto-start dispatcher (`apps/server/src/project/BoardAutoStartService.ts` + `server.ts`):** Register a `board-auto-start` scheduler source behind `CoordinatorRole`, `CoordinatorWakeGate`, and `ProjectAdmission.withLock`. Check strict eligibility, deduplication against `thread_increment_links` and active runs, global/per-project/provider capacity via `workerLaunchWithRoom`, and transient backoff. Record capacity-queued state so the Board reflects `Queued`. Launch the worker thread and bind it first; only on launch success call `moveProjectBoardCard(..., target: "active")`.
4. **Client Board model (`apps/web/src/studio/`):** Extract wait-state and lifecycle helpers into `boardWaitState.ts` so `projectBoardModel.ts` stays well under 1,500 lines. Route scheduled routines and future-scheduled increments to a `Scheduled` shelf/drawer, route completed social/marketing drafts and `prepareOnly` routine drafts to `Ready to post`, and make `All`/`Engineering`/`Marketing`/`Routines` and `notDone`/health/column counts strictly disjoint and consistent.
5. **Client Board UI & scroll persistence (`apps/web/src/components/studio/shell/`):** Extract scroll persistence (`useBoardScroll.ts`) and top strip/drawer controls (`BoardStrips.tsx`) so `BoardPane.tsx` stays well under 1,500 lines. Update `board.css`, `board-view.css`, `BoardPane.tsx`, `BoardGroupSection.tsx`, and `BoardCard.tsx` for independent column vertical scroll, sticky reachable headings in both wide and narrow/stack layouts, horizontal overflow fallback, `Scheduled` drawer, `Ready to post` group, and wait-reason/stale chips.
6. **Headless Playwright evidence & full checks:** Add `apps/web/tests/project-workspace/board-scroll-lifecycle-check.mjs`, save screenshots to `.specweave/increments/1943-board-scroll-lifecycle-autostart/reports/`, run full checks via `persi checks`, review on Gemini 4 Neon, merge green PR, and close increment.

## Decisions

### Asked
- D-01 Ownership split → This increment owns all Board product code, auto-start service, tests, and UI evidence; live increment card audits and edits remain with the separate backlog audit owner (coordinator).
- D-02 Approval and closure gates → No automatic social posting, no bypassing approvals, no reviving stopped items, and no stampeding unconfirmed legacy planned items (user/coordinator).
- D-03 Review routing → Run review on Gemini 4 Neon (Copilot High first, Antigravity second); do not use Astra or paid API routes (coordinator).

### Defaulted (change any before sw-do)
- D-04 Wire compatibility → Keep `PROJECT_BOARD_COLUMNS = ["planned", "active", "review", "done"]` unchanged on the wire and add optional `waitState`, `readyToPost`, `scheduledFor`, `staleActive`, and `counts.scheduled`/`counts.readyToPost` fields so older clients and servers remain compatible (reversible).
- D-05 Explicit authorization contract → Auto-start only picks up `planned` increments with explicit authorization (`authorized === true`, `origin === "user" | "user-request"`, or `executionMode === "auto"`), complete non-placeholder spec with >= 1 task, and no blocking wait state; legacy `planned` increments without authorization metadata display `Unconfirmed` and wait for confirmation (reversible).

### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Shared Board wait-state, lifecycle and metadata contracts
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/specweaveIncrement.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectBoard.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/shared exec vp test run src/specweaveIncrement.test.ts && pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/contracts typecheck

### T-02 Server Board metadata parsing, lifecycle gates and stale-active detection
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoardIncrement.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio exec vp test run src/project/ProjectBoard.test.ts

### T-03 Server BoardAutoStartService with deduplication, capacity and mark-active-only-when-started
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/BoardAutoStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/BoardAutoStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio exec vp test run src/project/BoardAutoStartService.test.ts src/project/ProjectBoard.test.ts

### T-04 Client Board lifecycle model, Scheduled drawer, Ready to post and count consistency
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardWaitState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vp test run src/studio/projectBoardModel.test.ts

### T-05 Board independent column scroll, sticky headings, scroll persistence and wait-reason UI
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/useBoardScroll.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardStrips.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardGroupSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board-view.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vp test run src/components/studio/shell/BoardPane.test.tsx src/studio/projectBoardModel.test.ts

### T-06 Headless Playwright visual verification and screenshots
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/board-scroll-lifecycle-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/board-fixture.tsx, .specweave/increments/1943-board-scroll-lifecycle-autostart/reports | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/board-scroll-lifecycle-check.mjs
