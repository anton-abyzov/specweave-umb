# Open decisions survive turns that do not answer them

## Problem

On December 9, 2026 the thread "Persi brand, wordplay and site concept" on M5 ended run 48 with "**Blockers:** two decisions are yours" (hero `>_`: Glass, Molten or Metal; app icon: refine D or stay with A). It showed "Reply needed" and counted under Needs you. Then:

- Run 49: the coordinator sent an unrelated, answer-only question with `studio_thread_send`. The thread answered it. Both decisions stopped showing as waiting, though nobody had answered them.
- Run 50: the owner typed in the thread, asked what the hero options mean and answered neither decision. The reply ended "Glass, Molten or Metal?" with no Blockers paragraph. The app-icon decision is now tracked nowhere.

The cause is how the state is modelled. A report blocker is not stored: `shellReportedBlocker` (`apps/server/src/orchestration-v2/ProjectionStore.ts`) derives it from the thread's last assistant message on every read, and loses it two ways:

1. Any later user-role message clears it, whoever sent it (a coordinator, a routine, a worker wake, the server).
2. It reads only the newest assistant message, so the answer to a side question, which has no Blockers paragraph, replaces the report that had one.

This is the earlier fix the owner remembers, and it was written down as intended: increment 1301 AC-06, "any later user-role message (the person's reply or a server continuation) clears a reported blocker", pinned by `ProjectionStore.reportedBlocker.test.ts` ("clears on a server continuation too"). 1301 solved a blocker that stayed too long (a dead usage limit) by letting every message clear every blocker. The work on question cards did not cover it either: `d75af7fc3` and 1412 gave `studio_thread_send` `answersRequestIds` and `openQuestions`, and cards do stay open across turns (`blockingRuntimeRequest.ts`), but all of that is for `ask_user` cards only. A report's Blockers paragraph has no id, no answer and no dismissal. 1412, 1597 and 1691 changed where the state is shown, not how long it lives.

## Scope

In: the server keeps a report's open decision across later turns until a report gives a verdict or the person dismisses it; the agent is told about the open decision at each turn start; the person can dismiss it in the thread; a sender is told the target still waits on the user; the 1301 limit-lifted message still clears its blocker.

Out: queueing messages at a blocked thread (see D-01); a Dismiss control on iOS and Android (they read the same `reportedBlocker` field, so they get the carry); per-decision tracking inside one Blockers paragraph (the agent restates what is left); question cards, which already survive.

## Acceptance Criteria

- [ ] AC-01: A thread whose report has a Blockers paragraph that asks the person keeps that `reportedBlocker` after any later message (the person's, a coordinator's, a routine's, a worker wake, a queued message) and the turn it starts, when that turn's reports have no Blockers part. With the Persi thread's runs 48 to 50 as input, the shell still reports the run 48 blocker after run 49 and after run 50. A thread whose report an agent reads (a provider subagent, or a child of a thread that is not a project coordinator) is the exception: its blocker ends at the next message, as before, so it can settle.
- [ ] AC-02: A later report's own Blockers part is the verdict. New text replaces the open decision. "none" in any form `reportBlocker` already reads as no blocker closes it.
- [ ] AC-03: A blocker that names a wait on something else (`reportWaitReason`: CI, a review, a merge, other threads) still ends at the next user-role message, as before.
- [ ] AC-04: The person can dismiss an open decision. The dismissal is stored on the thread, clears `reportedBlocker` on every surface and machine that reads the shell, and a Blockers paragraph reported after it shows again. The server message that tells a limit-blocked thread its usage limit is gone (1301 AC-05) still ends that blocker: the dismissal is stored with the send.
- [ ] AC-05: A turn that starts while the thread has an open decision gets one note, in the text sent to the provider only: what is open, that it stays shown to the user, and to end the report with `**Blockers:**` restating what is still unanswered, or `**Blockers:** none` when the user's answer settled it. For a message a person did not type, the note says it is not the user's answer unless it carries one. A message that starts with a command the provider runs gets no note.
- [ ] AC-06: `studio_thread_send` to another thread that has an open decision returns it as `waitingOnUser`, and the tool description says a message does not answer it.
- [ ] AC-07: No old blocker comes back. A report from before December 10, 2026 00:00 UTC counts only under the previous rule (it is the last report and no message followed it). The thread list queries and the in-memory shell give the same answer for the same thread.
- [ ] AC-08: The thread view keeps the open decision in its note above the transcript, reading "Waiting on you:" with a Dismiss button, including while a later turn runs. A wait keeps reading "Blocked:" with no button. Nothing is shown for an archived or resolved thread or one whose report goes to a parent agent, and Dismiss is offered only where the person can operate the thread.

## Approach

State model: the open decision is the newest report with a Blockers verdict, not the newest report. It ends on a verdict from the agent (who is told what is open at every turn start, AC-05) or on a stored dismissal. Who sent a message no longer decides anything, because authorship cannot tell an answer from a side question: run 50 was typed by the owner and answered nothing.

1. `packages/shared/src/reportDocument.ts`: `reportBlockerVerdict(text)` returns `open` with the text, `none`, or null when the report has no Blockers part. `reportBlocker` is built on it.
2. `apps/server/src/persistence/Migrations/080_ReportBlockerVerdict.ts`: table `orchestration_v2_projection_blocker_verdicts` (`message_id`, `thread_id`, `created_at`, `verdict` of `open` or `none`) with an index on `(thread_id, created_at DESC, message_id DESC)`. `ProjectionStore.ts` writes or removes a row when a finished assistant message is stored. It is a table of its own, not a column on the messages table, and the migration fills nothing in: a release that only creates tables and indexes keeps the update's page proof (`scripts/studio-fleet/additive_migrations.py`), where an altered table makes every machine read its whole database on update. A report with no row (written before a machine updated) is read from the newest message under the previous rule.
3. `apps/server/src/orchestration-v2/reportedBlockerState.ts` (new): one pure function used by the in-memory shell and both SQL shells. Inputs: the newest report, the newest report with a verdict since the cut, the newest user-role message time, the dismissal time. `ProjectionStore.ts` feeds it from messages (memory) or two scalar subqueries (SQL).
4. Dismissal: optional `dismissReportBlocker` on the existing `thread.metadata.update` command sets `reportBlockerDismissedAt` on the thread. No new command or event type, so older clients keep reading the stream. The limit-lifted message already carries `limitBlockedReportRunId`; the orchestrator stores the dismissal in the same commit as that message.
5. `apps/server/src/orchestration-v2/openDecisionNote.ts` (new), called from `ProviderTurnStartService.ts` next to the sender note. The standing instructions (`RuntimeInstructions.ts`) are not changed: their block has a size cap, and the note arrives exactly when a decision is open.
6. `OrchestratorMcpService.ts` and `packages/contracts/src/orchestratorMcp.ts`: `waitingOnUser` in the send result.
7. Web: a "Waiting on you" item in the composer's notice stack in `ChatView.tsx` (`chat/openDecision.ts` decides when), with Dismiss through `packages/client-runtime/src/operations/commands.ts`.

Rejected: clearing only on a person-typed message. It fixes run 49 and fails run 50. Rejected: a stored open-decision record written by a new event. It needs a new event type in every client's reducer (web, iOS, Android) for what one small table and one thread field can derive. Rejected: scanning message text in the list query. The verdict needs the Markdown parser, and a LIKE prefilter over every message of every thread is too slow for the thread list.

Risks: a model that ignores the note leaves a decision open after the person answered it. The cost is one Dismiss click, and the row says what it waits for. The reverse (today) loses the decision silently. A thread with an open decision is not settled or archived by itself until a verdict or a dismissal; that is intended, since it waits on the person.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A message that arrives at a thread with an open decision runs; it is not queued. The decision is something the person owes, not a lock on the thread: question cards already work this way, worker wakes, pull request notices and coordinator questions must still get through, and held queues were taken out of Needs you in 1597. Queueing would stall the thread on every side question until the person answered.
- D-02 A message the person typed also keeps the decision open until the next report's verdict. A person's reply can be a question back or a new request.
- D-03 The carry applies to reports from December 10, 2026 00:00 UTC. Without a cut, every old thread whose blocker was cleared by a relayed answer would show as waiting again.
- D-04 While a later turn runs the row keeps reading "Working" and is not counted under Needs you, as today; the thread view shows the open decision the whole time. The row and the count return when the turn ends.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: no

## Tasks

### T-01 Verdict, stored verdict table and one derivation for the shell
- AC: AC-01, AC-02, AC-03, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/reportedBlockerState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/reportedBlockerState.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.reportedBlocker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/WireProjection.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/080_ReportBlockerVerdict.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/080_ReportBlockerVerdict.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/055_OrchestrationV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/reconcileV2PreviewMigration.test.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/additive_migrations.py, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionMaintenance.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadHistoryRetention.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/reportedBlockerState.test.ts apps/server/src/orchestration-v2/ProjectionStore.reportedBlocker.test.ts apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/persistence/Migrations/080_ReportBlockerVerdict.test.ts apps/server/src/persistence/Migrations/055_OrchestrationV2.test.ts

### T-02 Dismissal on the thread, and the limit-lifted message uses it
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitLifted.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.limitLiftedResume.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.limitLiftedResume.test.ts apps/server/src/orchestration-v2/limitLifted.test.ts

### T-03 Tell the agent and the sender about the open decision
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/testkit/ProviderTurnStartMemory.fixture.mjs, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/openDecisionNote.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts

### T-04 The thread view shows the open decision with Dismiss
- AC: AC-08, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/openDecision.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/openDecision.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/openDecision.test.ts
