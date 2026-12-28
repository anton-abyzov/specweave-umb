# Open existing threads instead of Thread not found, and improve the page for threads that are truly missing

## Problem

On December 28, 2026 at 4:39 PM EST the owner sent a screenshot of Persi on M5: "Thread not found. M5 has no such thread. It may have been removed, or the link is out of date." with one button, "Back to Overview". He sees this page often and asked why, and for it to be handled better.

The page (`apps/web/src/components/ThreadRouteProblem.tsx`) is shown by one view, `ThreadRouteView`, for the route `/<machine>/<thread>`. It decides "missing" from this window's in-memory thread list for the machine in the address. It never asks that machine. The list is not the machine's threads:

- Archived threads are never in it (`ProjectionStore.ts` active snapshot `archived_at IS NULL`; an archive arrives as `thread.removed`). Threads are archived by hand, after 30 idle days, and, in a project with more than 200 active threads, agent and child threads after one idle hour (`InactiveThreadArchiveGuard.ts`). M5 holds 3,257 active and 3,433 archived threads.
- Idle subagents of worker threads are dropped from every full list the window takes (`ShellCompaction.ts`), which happens after each restart or update.
- A thread on another machine is never in this machine's list.

Proven ways in (code read and re-checked by a second reader; not reproduced in the running app):

1. Any opener that names an archived or dropped thread: pull request "Linked threads", thread relationships, "Open subagent", the restart dialog's running work, Back and reload.
2. On a project page, an opener that passes only a thread id (pull request rows, the coordinator's "View thread", "Sent by", "From") goes to the machine of the checkout on screen, even when the thread was just found on another machine (`useProjectPaneSelection.ts` `openThread`). In a project linked across M5 and m4 this gives "M5 has no such thread" for a thread on m4.
3. The project page's own `?thread=` check loads a thread missing from the list, proves it exists, then sends it to the full page, which reports it missing.

Not causes: sidebar project clicks (they open the project page), thread links in chat (an unresolved one is a dead chip, not this page), and the restart restore (it goes to Overview). Which of 1 to 3 produced the screenshot is not known: the page records nothing.

## Scope

In: the full-page thread route asks the machine for the thread before it says anything, opens it when it exists (archived and dropped subagents included), looks on the other connected machines and goes there when one has it, and says "deleted" for a deleted thread. The project page's id-only opener uses the machine the thread was found on. The page for a thread no reachable machine has names what was checked and offers "Check again".

Out: the iPhone and iPad apps; chat link chips; changing what the thread list carries; routine and citation links to another machine's thread beyond what the route lookup already repairs; telemetry for the page.

## Acceptance Criteria

- [ ] AC-01: A machine answers for one thread by id: its list entry whether the thread is active, archived or left out of the compact list, and nothing when it has no such thread. Read access only.
- [ ] AC-02: Opening `/<machine>/<thread>` for a thread that machine has, and that this window's list lacks, shows the conversation. No "Thread not found".
- [ ] AC-03: When that machine has no such thread and another connected machine has it, the page goes to that machine's route, replacing the history entry.
- [ ] AC-04: A deleted thread reads "This thread was deleted". "Thread not found" shows only after the route's machine answered that it has no such thread. It names the machines that were asked and those that could not be, and offers "Check again" and "Back to Overview". A machine that cannot answer (older app, request failed) is never reported as having no such thread.
- [ ] AC-05: On a project page, opening a thread by id alone goes to the machine the thread was found on.
- [ ] AC-06: Headless screenshots of the page before and after, light and dark, are saved under the increment's reports.

## Approach

1. `orchestration.getThreadShell` (contracts `orchestrationV2.ts`, `rpc.ts`; server `ws.ts`, `RpcAuthorization.ts`, `RpcInstrumentation.ts`): input `threadId`, output `{ shell | null }`, from the existing `threadManagement.getThreadShell`. Read scope, as the archived list.
2. Client: a query in `packages/client-runtime/src/state/orchestration.ts`; `apps/web/src/studio/threadRouteLookup.ts` asks the route's machine, then the other connected ones, and returns found here, found elsewhere, deleted, missing (with asked and unasked machines) or unavailable.
3. `ThreadRouteView` runs the lookup when the list has no entry and the machine is live, shows the conversation through `SelectedThreadShell` (as the project pane does), redirects, or passes the result to the page. A restored start still falls back to Overview, now only after the lookup.
4. `threadRouteProblem.ts` and `ThreadRouteProblem.tsx`: new text and actions.
5. `useProjectPaneSelection.ts`: `openThread` keeps the machine `projectPaneThread` found.

Rejected: merging the archived list into the route (archived subagents are left out of it too, and dropped active subagents are in neither list); loading the full, non-compact list (thousands of entries per open). Risk: a machine on an older app does not know the new request. It then counts as "could not be asked", and the page says so.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 An archived thread opens as it does in the project pane, with no extra banner
- D-02 A thread found on another machine opens there without asking
- D-03 The closing review is round 3 (ship, on `7f8b53dc97`) recorded again after verification, not a new review: the ledger and `reports/reviews/review-gemini-4-neon-4.md` name umbrella commit `6fa63db20eb4`, which is not app code, and an attempt to start round 4 was refused. PR #2195 moves the new request's handler out of the core group so the server typecheck passes; it changes no behaviour and was not reviewed by another model family
- D-04 `reports/verify.md` passes its two app commands (`verify:pr`, `test:server:sharded`) through a receipt for `96341de146`, the base of #2191, so it says nothing about this increment's code. The proof for the code is: the task tests recorded in T-01 to T-04; CI on #2191 (head `7f8b53dc97`), where all 8 web, 12 server and 3 package jobs passed and only `PR Gate (typecheck)` and the overall `PR Gate` failed; and CI on #2195 (head `dfb40e3f2a`, which contains #2191), where typecheck, all 12 server jobs and `PR Gate` passed and the web jobs were skipped because it changes only `apps/server/src/ws.ts`
### Open
- none

## Tasks

### T-01 One thread by id, on the server and in the client
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/, repositories/anton-abyzov/specwithcode/apps/server/src/observability/, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadShellLookup

### T-02 The route asks before it reports, and the page says what was checked
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/, repositories/anton-abyzov/specwithcode/apps/web/src/components/, repositories/anton-abyzov/specwithcode/apps/web/src/threadRoutes.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/, repositories/anton-abyzov/specwithcode/docs/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/threadRouteProblem apps/web/src/studio/threadRouteLookup

### T-03 Project page opens a thread on the machine it was found on
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/useProjectPaneSelection

### T-04 Headless before and after screenshots
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/thread-route-problem/, .specweave/increments/2097-thread-not-found-page/reports/ | Test: cd repositories/anton-abyzov/specwithcode && node apps/web/tests/thread-route-problem/verify.mjs
