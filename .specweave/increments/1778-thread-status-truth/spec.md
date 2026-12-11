# Thread status tells the truth: waiting on threads, stalled work, no false Working

## Problem

On December 10, 2026 the Threads list on M5 showed "Persi brand, wordplay and site concept" under Working with "Working · 1 subagent" for over an hour. Its own last turn had ended at 3:41 PM with "Blockers: none." and named two child threads that would finish the work. Nothing visible moved.

What the live database showed (evidence in `reports/evidence/`):

1. **The label counted the wrong thing.** The "1 subagent" was a review two levels down, under a third child. `subagentDescendants` walks every depth (`apps/web/src/studio/threadSubagents.ts:124`), the count takes any running descendant (`:283`), and the word falls back to "Working" (`:341`). Two grouping routes put the parent in Working (`apps/web/src/studio/shellModel.ts:510` and `:512`, fed by `packages/client-runtime/src/state/projectAttention.ts:481-485`). The parent's own run was over.
2. **A dead child was never woken.** "Data folder retention" waited on a background workflow. The 3:39 PM app update ended it. The app recorded the loss on the run (`restartCancelledBackgroundWork`), then refused to wake the child because its task row in the parent was already terminal (`apps/server/src/orchestration-v2/LostBackgroundWorkWake.ts:468-478`). On M5, 69 threads carry lost work on their latest run with no run since, 9 of them from the last 24 hours.
3. **A finished child never woke the parent.** The update's own Stop marks every wake the thread's delegated tasks still owe as stopped (`holdStoppedThread`, `apps/server/src/orchestration-v2/Orchestrator.ts:11146-11170`). When "Persi per/si wordmark" finished at 4:06 PM its delivery was disposed (`Orchestrator.ts:12239-12256`), so the parent never ran again.
4. **"Last turn <1m" is a duration.** It is the length of the last turn (30 seconds), not when it ended (`apps/web/src/components/chat/threadTiming.ts:76`, `:99`).
5. **"Blockers: none" hides open work.** The report parser reads only the Blockers part (`packages/shared/src/reportDocument.ts:451`), so a parent that says children will finish shows no open item.

## Scope

In: the list word, tone and count for a thread whose own turn is over; a stalled state for lost background work; the two server gates that dropped wake-ups; the "Last turn" chip; tests for each state.

Out: closing leaked `tool_call` nodes on finished runs (59 on M5, no visible effect found); re-delivering every later child result to the parent as a new turn (it would wake parents on each review round); renaming `executionState` in `studio_thread_read` (it is machine placement, not work).

## Acceptance Criteria

- [ ] AC-01: A listed thread whose own run is not active, with at least one direct child at work, reads "Waiting on 1 thread" or "Waiting on N threads" with the waiting tone. It never reads "Working". N counts direct children (a child counts when it or anything below it is at work), not all descendants.
- [ ] AC-02: The waited-on threads are named and linked: the row's tooltip names them, and the open thread shows a "Waiting on" strip whose entries open each child.
- [ ] AC-03: A thread reads "Working" only while its own run is active. A child whose run is active but whose heartbeat is stale (`threadRunHealth` says stalled) does not count as at work; its parent reads "Stalled: <child title>".
- [ ] AC-04: A thread whose latest run lost background work to a restart or update, with no run since, carries `lostBackgroundWork` on its shell and reads "Stalled: lost <label>". Its parent reads "Stalled: <child title>".
- [ ] AC-05: The lost-work wake reaches a delegated child whose task row is already terminal, unless the task was cancelled or someone stopped it. The existing limits hold (24 hour age, 3 wakes per sweep, chain limit, update hold). The wake tells the child to send its final result to its parent thread.
- [ ] AC-06: An update's own Stop keeps the wakes that delegated tasks still owe. A child that finishes after the update wakes its parent. A person's Stop still drops them.
- [ ] AC-07: A parent whose direct child finished a run (not cancelled) after the parent's latest run ended, with the child not resolved, reads "Result not read: <child title>" or "N results not read", not a spinner and not nothing.
- [ ] AC-08: The header chip says when the last turn ended: "Last turn <1m · ended 3h ago".
- [ ] AC-09: Each state above has a unit test: waiting on threads, working, stalled heartbeat, stalled lost work, result not read, the wake gate, the update Stop, the chip.

## Approach

One shared derivation in `packages/client-runtime/src/state/threadDelegation.ts`, read by the web list, the open thread and (later) mobile, so every surface says the same thing. It takes the parent shell and the loaded shells and returns the direct children that are at work, stalled, or finished unread. Liveness reuses `threadRunHealth` (the shell already carries `activeRunActivityAt`), so no new timer and no flapping on long builds.

Server: a new optional shell field `lostBackgroundWork` (labels) from the latest run's `restartCancelledBackgroundWork` when no later run exists, set in both shell builders in `ProjectionStore.ts`. `LostBackgroundWorkWake` drops only cancelled or stopped tasks, not finished ones. `holdStoppedThread` skips cohort disposal when the cause is `service_update`.

Rejected: a client-side staleness timer (flaps; the server watchdog already settles dead runs); waking the parent on every later child turn (62 wakes for one child here); parsing prose for "children will finish".

Risk: on first start after the update, each machine wakes its delegated children that lost work in the last 24 hours (9 on M5), 3 per minute. Each is one turn. They are the threads that are stuck today.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A waiting-only parent stays in the Working group (live work is beneath it) but with the waiting word and tone.
- D-02 "Result not read" is shown in the list only; the parent is not woken for later child turns.
### Open
- none

## Tasks

### T-01 Shell field and shared derivation
- AC: AC-01, AC-03, AC-04, AC-07, AC-09 | Files: [repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/models.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadDelegation.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadDelegation.test.ts] | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadDelegation.test.ts

### T-02 List word, tone, group and tooltip; open-thread strip; chip
- AC: AC-01, AC-02, AC-03, AC-07, AC-08, AC-09 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/threadTiming.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/threadSubagents.test.ts apps/web/src/components/chat/threadTiming.test.ts

### T-03 Server: lost work on the shell, wake gate, update Stop
- AC: AC-04, AC-05, AC-06, AC-09 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LostBackgroundWorkWake.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RestartBackgroundNote.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/LostBackgroundWorkWake.test.ts

### T-04 Review, merge, urgent release, unstick the brand thread
- AC: AC-09 | Files: [.specweave/increments/1778-thread-status-truth/reports/] | Test: gh pr checks
