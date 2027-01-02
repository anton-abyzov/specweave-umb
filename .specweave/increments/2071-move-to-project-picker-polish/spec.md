# Improve Move to a project popup and fix move delay and stale breadcrumb

## Problem

1. The "Move to a project" popup (`apps/web/src/components/ThreadMoveDialog.tsx`) currently uses a bare text `<Select>` dropdown without project icons, search/filtering, or clear visual polish, and unmounting `<Dialog open>` on close drops keyboard focus instead of returning it to the opener.
2. When moving the REA research chat (`7f76142e-4332-4180-9e8c-7a98c0a2ec59`) on `m4` to `specweave` on December 26, 2026, two user-visible issues occurred:
   - **"Moving…" lasted ~58 seconds while `m4` was slow.** Forensic traces on `m4` (`server.trace.ndjson.3`) show `ws.rpc.orchestration.dispatchCommand` (`thread.move-to-project`) ran `16:06:32.230Z -> 16:06:35.670Z` (3,439.7 ms total; `thread.project.adopt` was 53.79 ms, while ~3.38 s was spent pre-adopt in `teamRulesForFolder` spawning `git` under heavy `m4` disk/CPU contention where `runGitCommand` took 1.8–2.0 s, concurrent `refreshSnapshot` took 18.7 s, and `statev2.sqlite` was 20.3 GB). Simultaneously, `subscribeShell` repeatedly dropped/reconnected (`16:06:19 -> 16:06:41 -> 16:07:08`), and the client had two reproducible delay bugs: (a) `ThreadMoveDialog` fired an unnecessary `readOpeningRequest` (`getThreadProjection`) even for Scratch chats while sharing the per-thread serial queue `[environmentId, threadId]` with `moveToProject`, and (b) after the move committed, `ThreadMoveDialog` waited up to 5 s in `waitForThreadMoveOutcome` for `subscribeShell` and blocked Escape/Cancel while submitting. The remaining wall-clock seconds of the ~58 s observation happened outside `ThreadMoveService.move` (no client trace was saved from that session) and cannot be reproduced as a move-code bug.
   - **Old breadcrumb stayed visible briefly after the move succeeded.** When `subscribeShell` was slow or reconnecting, `waitForThreadMoveOutcome` timed out after 5 s returning `null`, closed the dialog, and showed `"Moved to specweave"` while `environmentThreadShells` still held the old Scratch `projectId`, leaving `ChatHeader`'s breadcrumb stale until `subscribeShell` caught up. Furthermore, `createOptimisticThreadLifecycle` drops pending overlays whenever `sourceSnapshotAtom` briefly transitions through `null` on reconnect.

## Scope

**In:**
- Upgrade `ThreadMoveDialog.tsx` and `threadMove.logic.ts` with an inline searchable, keyboard-accessible project picker showing every project's real icon (`ProjectFavicon` + `withSharedProjectIcon` across logical project siblings) and Persi semantic design tokens.
- Full keyboard accessibility: open focuses search, typing filters targets, `ArrowDown`/`ArrowUp`/`Home`/`End` navigate (`role="combobox"`, `role="listbox"`, `role="option"`, `aria-activedescendant`, `aria-selected`), `Enter` ignores IME composition and zero-match states (submits in Scratch in-place mode, selects in project-to-project restart mode), `Escape` closes and returns focus to the opener (with connected fallback for transient menus).
- Fix reproducible move delay and stale-breadcrumb bugs:
  - Skip `readOpeningRequest` when `keepsThread` is true; isolate `readOpeningRequest` on its own concurrency key in `packages/client-runtime/src/state/threadCommands.ts`.
  - Wrap `moveToProject` in `createOptimisticThreadLifecycle` (`threadCommands.ts` + `threadLifecycle.ts`) to apply `projectId: input.targetProjectId` only after server confirmation (`accepted === true && input.keepsThread === true`), retaining confirmed overlays across transient `null` reconnect snapshots until `snapshotSequence >= sequence`.
  - Replace the brittle 5 s timeout guess in `ThreadMoveDialog` with sequence/outcome synchronization, add an honest slow-move status notice (>2.5 s) that allows dismissing the dialog while delivering completion/error toasts from outside the component, and preserve idempotent `commandId` on failed-move retry.
- Unit, component, token-guard, and headless Playwright real-server verification (isolated scratch data folder) with before/after screenshots.

**Out:**
- Weakening `TeamRulesScope.ts` git security/policy checks.
- Changing wire RPC schemas (`OrchestratorV2DispatchResult` stays wire-compatible).
- Merging the PR, deploying, or requesting an app release (explicitly held unmerged per user limit).

## Acceptance Criteria

- [x] AC-01: Every project row in the "Move to a project" / "Move to another project" dialog displays its own icon via `ProjectFavicon` with shared-project icon resolution (`withSharedProjectIcon`), rendering custom icons (Lucide, emoji, monogram, custom favicon) and derived monograms for projects without a custom icon.
- [x] AC-02: The dialog presents a polished inline searchable project picker using Persi semantic design tokens (passes `designTokens.guard.test.ts`), showing project title, subtle disambiguation/folder metadata, selected state, and empty-search feedback in both light and dark modes.
- [x] AC-03: Full keyboard-only operation works end-to-end: opening focuses search, typing filters targets, `ArrowDown`/`ArrowUp`/`Home`/`End` navigate, `Enter` ignores IME composition and empty results (submits in Scratch mode; selects in project-to-project restart mode), and `Escape` closes and returns focus to the trigger or a connected fallback.
- [x] AC-04: Scratch in-place moves do not dispatch `readOpeningRequest`, and `readOpeningRequest` uses an independent concurrency key so slow projection reads never block `moveToProject`.
- [x] AC-05: Confirming an in-place Scratch move updates the thread's `projectId` immediately via confirmed optimistic shell state (surviving transient `null` reconnect snapshots until `snapshotSequence >= sequence`), updating `ChatHeader`'s breadcrumb and sidebar immediately with zero stale window; project-to-project restarts wait cleanly for the target thread instead of navigating blindly on timeout.
- [x] AC-06: Slow moves (>2.5 s) show an honest `role="status"` notice and allow closing the dialog while reporting final completion or failure via toast; failed moves keep the dialog open with a `role="alert"` error message and reuse the same idempotent `commandId` on retry.
- [x] AC-07: Headless Playwright verification against an isolated scratch data folder captures before/after screenshots and proves keyboard-only use, custom vs. default icons, real move with immediate breadcrumb update, slow move, and failed move.

## Approach

1. `packages/client-runtime/src/operations/commands.ts`: Add optional client-only `keepsThread?: boolean` to `MoveThreadToProjectInput` (never sent over the wire; `moveThreadToProject` builds explicit RPC fields).
2. `packages/client-runtime/src/state/threadLifecycle.ts`: Retain confirmed updates across transient `null` snapshots during reconnect (only drop when `snapshot !== null && snapshot.snapshotSequence >= result.value.sequence`).
3. `packages/client-runtime/src/state/threadCommands.ts`: Give `readOpeningRequest` its own serial concurrency key (`opening-request:...`), and wrap `moveToProject` with `optimistic.wrap` to patch `projectId: input.targetProjectId` only when `accepted && input.keepsThread === true`.
4. `apps/web/src/components/threadMove.logic.ts`: Add pure helpers for filtering move targets by query (title, hint, folder basename), resolving shared project icon siblings (`resolveMoveTargetIconProject`), and formatting concise folder subtitle metadata.
5. `apps/web/src/components/ThreadMoveDialog.tsx`: Redesign with inline searchable project listbox (`ProjectFavicon`, semantic tokens, gold selected marker, clear button, keyboard nav, IME/empty guards, focus return with fallback, slow-move notice + non-trapping close with detached completion/error toast, inline alert on failure with idempotent retry, skip `readOpeningRequest` when `keepsThread`).
6. `apps/web/src/state/entities.ts`: Ensure `waitForThreadMoveOutcome` supports sequence-aware / cancellable completion cleanly for restart moves.
7. Tests:
   - `packages/client-runtime/src/state/threadCommands.test.ts` (concurrency isolation + confirmed optimistic `projectId` patch + transient null snapshot survival).
   - `apps/web/src/components/threadMove.logic.test.ts` (filtering, icon sibling resolution, folder metadata).
   - `apps/web/src/components/ThreadMoveDialog.test.tsx` (icons, search, keyboard navigation, IME/empty Enter guards, focus return, skipped `readOpeningRequest`, slow move + close-while-moving toast, failed move + idempotent retry).
   - `apps/web/src/designTokens.guard.test.ts` (token compliance).
   - Headless Playwright real-server verification script against an isolated scratch data dir, saving before/after screenshots and verification report in `.specweave/increments/2071-move-to-project-picker-polish/reports/`.

## Decisions

### Asked
- none (Anton's prompt settled all product requirements and limits: project icons, high-quality design, full keyboard accessibility, forensic investigation + fixes, headless scratch verification with before/after screenshots, PR green + reviewed, held unmerged).

### Defaulted (change any before sw-do)
- D-01: Inline searchable picker inside `ThreadMoveDialog` rather than a nested dropdown `<Select>` -> removes an extra click, shows icons and search immediately on open, and matches Persi's Command Palette / dialog ergonomics (reversible).
- D-02: `Enter` in search submits immediately in Scratch in-place mode (`keepsThread === true`, non-destructive, single field) and selects without auto-submitting in project-to-project restart mode (`keepsThread === false`, archives/stops source and has opening request fields) (reversible).
- D-03: Single `Escape` closes the dialog (when allowed) and returns focus to opener, matching Persi's other dialogs and Command Palette (reversible).
- D-04: Do not weaken `TeamRulesScope.ts` git checks; document `teamRulesForFolder` (~3 s git budget under `m4` load) and uncaptured pre-dispatch time honestly in the report (security-preserving).

### Open
- none

## Tasks

### T-01 Isolate readOpeningRequest and add confirmed optimistic shell update for in-place move
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadLifecycle.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadCommands.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadCommands.test.ts | Test: pnpm --filter @specweave-studio/client-runtime exec vp test run src/state/threadCommands.test.ts

### T-02 Add move-target search, folder metadata, and shared-icon helpers
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/threadMove.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadMove.logic.test.ts | Test: pnpm --filter @specweave-studio/web exec vp test run src/components/threadMove.logic.test.ts

### T-03 Redesign ThreadMoveDialog with icons, searchable keyboard picker, focus return, slow-move and error handling
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadMoveDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/state/entities.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadMoveDialog.test.tsx | Test: pnpm --filter @specweave-studio/web exec vp test run src/components/ThreadMoveDialog.test.tsx src/designTokens.guard.test.ts

### T-04 Headless real-server verification with before/after screenshots and full scenario checks
- AC: AC-07 | Files: .specweave/increments/2071-move-to-project-picker-polish/reports/verification.md | Test: node ~/.specwithcode/m4/scratch/2026-12-26-move-picker-verify/verify-move-picker.mjs

### T-05 Make Retry finish a partly failed restart move, and keep the slow-move notice through the shell wait
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadMoveDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadMoveDialog.test.tsx | Test: pnpm --filter @specweave-studio/web exec vp test run src/components/ThreadMoveDialog.test.tsx

## Known limits at close

Two low findings in `ThreadMoveDialog.tsx` stay open, without an owner. Neither can send a thread to a wrong project or move it twice.

- After an in-place move that landed but failed, toggling "Also keep it in Chats" and pressing Retry before the app has synced sends new ids. The server refuses them (review round 6 of PR #2176).
- After a restart move that failed before landing, Retry drops a changed "Also keep it in Chats" choice if another client archives the thread meanwhile (review of PR #2207).

AC-07 rests on the headless run of December 28, 2026 at `91ece4708b51`. It was not repeated for the last two commits of PR #2176, or for PR #2207, whose two fixes are covered by component tests.
