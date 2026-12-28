# One owner per ask: coordinator never relays worker blockers

## Problem

A worker on m4 waited for a command approval. The coordinator on M5 was woken with "Tell the user", wrote `**Blockers:** On M4, open … and approve`, and that blocker carried across every later turn. The pane counted the coordinator ("1 needs you · partial (1 coordinator)"), the pill "Persi · Reply needed" opened the coordinator, the real ask read "Working", and the owner had to reply in the coordinator after approving on m4.

Design and evidence: `.specweave/reports/threads/2026-12-14-blockers-live-one-place-coordinator-d1db2d-c19ff4.md`.

## Scope

In: Option A of the design, chosen by the owner on December 14, 2026. An ask counts only on the thread that holds it; the coordinator links and never relays; every needs-you count opens the thread that needs you; a worker waiting on another machine is a counted row.

Out: answering a worker's request from the pane, the coordinator or a notification (Option B). A native iOS notification tap handler. Any change to how a worker's own blocker carries.

## Acceptance Criteria

- [ ] AC-01 The wake for a remote worker that waits on the person no longer tells the coordinator to tell the user: it says to end the turn without a reply and never to write Blockers for it. Its notification still names the worker.
- [ ] AC-02 The coordinator role says a worker's ask is that thread's to hold, never to restate it or write Blockers for it, and that a coordinator asks its own decision with an ask_user card. The `waitingOnUser` tool text no longer says to tell the user. The shared report rule stays as it is: every thread pays for it on every turn and only a coordinator relays.
- [ ] AC-03 On a project coordinator, a report whose Blockers part links a thread yields no `reportedBlocker`: it does not count, does not carry and gets no restate note. A linkless coordinator blocker and every worker blocker behave as before.
- [ ] AC-04 In the threads pane the needs-you and working figures are buttons: needs-you opens the first thread that needs you, then the next. The coordinator pill shows only for the coordinator's own ask.
- [ ] AC-05 The sidebar project badge and the coordinator's composer chip open the first thread that needs you when a worker holds the ask. The coordinator view shows the open-decision note with Dismiss. A worker link whose thread is not loaded keeps the standard link chip, which already opens it on any connected machine or says why it cannot (review round 2: the added chip branch was unreachable and was removed).
- [ ] AC-06 A followed remote worker that waits on the person is a counted row under Needs you with its machine named, counted once whether or not its thread is also loaded here. The header names the unreadable machine instead of "partial".
- [ ] AC-07 Once the follower first sees a pending request it confirms it after 15 s instead of a second 120 s wait. Deferred to a follow-up increment: an instant first signal, the request's kind, a finished worker's open blocker, and removal of the coordinator wake. The wake stays (reworded in T-01 so it no longer relays) because a remote worker whose thread is not loaded here still has no desktop alert of its own (D-03).
- [ ] AC-08 A pointer raises no desktop alert: alerts follow `reportedBlocker`, which is null for a pointer since T-02. Android is unchanged: `ShellSummaries.topLevelThreads` already lists a project's worker threads; not built or run here (no Android toolchain on this machine). `docs/notifications.md`, `docs/studio/thread-status.md` and `docs/internals/agent-instructions.md` state the model.

## Approach

Server first, because `reportedBlocker` on the shell feeds the desktop, the phones and the relay alike: once a pointer yields null there, no client counts it.

1. Text: `RemoteWorkerFollower.remoteWorkerWaitingOnYou`, the coordinator lines in `ProjectWorkspaceService.projectContextText`, `REPORT_RULES`, and the `openQuestions` / `task_status` tool text.
2. Guard: `reportedBlockerState` takes `coordinator`; a coordinator verdict whose text links a `studio://thread/` is null. Unconditional, no schema change. A conditional rule (only while the worker's ask is open) was rejected: it fails open on follower lag, on an ask answered while the coordinator streams, and on a finished remote worker.
3. Pane and clicks, on what is already loaded.
4. Remote signal, then the counted remote row and removal of the wake. Starts by finding why a connected m4 thread was not matched into the project's represented threads (the screenshot showed "Open on m4" and "partial" together).
5. Alerts, Android, docs.

Risks: a coordinator that writes its own decision as a linked Blockers paragraph loses the count (the text stays in chat; the prompt sends such decisions to a card). The wake stays until step 4 because it may be the only alert on Telegram or in a window with no connection to the worker's machine.

## Decisions

### Asked
- D-01 Which option: A, B or C → A (owner, December 14, 2026).
### Defaulted (change any before sw-do)
- D-02 Pointer rule → unconditional on a link, coordinator threads only (reviewer finding, verified).
- D-03 Wake removal → only after the remote row and its alert exist (T-04).
- D-04 Delivery → one pull request per task group: T-01 and T-02 first, since they alone stop the double blocker.
### Open
- none

## Tasks

### T-01 Stop the relay in the wake and the prompts
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkerFollower.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkerFollower.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/RemoteWorkerFollower.test.ts apps/server/src/provider/RuntimeInstructions.test.ts apps/server/src/project/ProjectWorkspaceService.test.ts

### T-02 A coordinator blocker that links a thread is a pointer
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/reportedBlockerState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/reportedBlockerState.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.reportedBlocker.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/reportedBlockerState.test.ts apps/server/src/orchestration-v2/ProjectionStore.reportedBlocker.test.ts apps/server/src/orchestration-v2/openDecisionNote.test.ts

### T-03 Pane figures, pill, badge, chip, Dismiss and link chip open the owner
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SidebarProjectList.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/shellModel.test.ts

### T-04 Remote waiting worker: fast signal, counted row, wake removed
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkerFollower.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkerFollower.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectAttention.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/remoteWorkerCards.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/RemoteWorkerCards.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/nextNeedsYou.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/projectAttention.test.ts apps/server/src/fleet/RemoteWorkerFollower.test.ts

### T-05 Alerts, Android worker rows and docs
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin, repositories/anton-abyzov/specwithcode/docs/notifications.md, repositories/anton-abyzov/specwithcode/docs/studio/thread-status.md, repositories/anton-abyzov/specwithcode/docs/internals/agent-instructions.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: node scripts/studio-brand-audit.mjs
