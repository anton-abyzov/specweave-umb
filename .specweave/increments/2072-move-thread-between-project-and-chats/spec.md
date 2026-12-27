# Move a thread fully between a project and Chats, or keep it in Chats

## Problem

Anton, December 26, 2026 (dictated): "There should be a way to completely migrate a thread to a project so that it's not shown in chat, and the other way around. Maybe you want it to be stuck kind of in chat."

App repo `anton-abyzov/persi`, `origin/main` at `bad5679a8`. Read from code:

- **Chat to project exists and works on the server.** `thread.move-to-project` on a "No project" thread changes only its `projectId` (`thread.project.adopt`, `apps/server/src/orchestration-v2/Orchestrator.ts`, `dispatchProjectAdopt`). Same thread, conversation, folder and runs.
- **But it stays under Chats, for good.** The sidebar's Chats list is not "threads with no project". It is every thread no agent owns: `buildChatGroups` (`apps/web/src/studio/shellModel.ts`) drops only what `isProjectOwnedChat` claims, and that needs `createdBy === "agent"` at the root (`apps/web/src/studio/projectPaneThreads.ts`, "A chat the person started stays a chat, even in a project with a coordinator"). A move does not change who started the thread. The project's Threads list uses the same test, so the moved chat is also missing there.
- **The other way does not exist.** No menu item and no command. Sending `thread.move-to-project` with the "No project" project as target would restart the thread as an empty one.
- A chat's subagents are left behind in "No project" when it moves.

## Scope

In: server, contracts, client runtime and web (desktop renders the same web UI).

Out: moving to a project on another machine (that is a handoff); iOS, Android and React Native actions (they have no project move today; they relist a moved thread from its `projectId`); project to project, which keeps starting fresh; the picker's look, icons, search, keyboard and slow-move handling, owned by increment 2071.

## Acceptance Criteria

- [x] AC-01: After "Move to project…" on a chat the person started, the chat is gone from Chats and listed among the project's threads, with the same thread id, conversation and folder. A project without a coordinator counts too. A thread is never hidden from Chats when its project's page cannot show it.
- [x] AC-02: The move dialog has "Also keep it in Chats", off by default. With it on, the thread belongs to the project and is listed in both places.
- [x] AC-03: A project thread's menu has "Show in Chats" or "Show only in the project", whichever changes something, so a thread moved before this shipped can be taken out of Chats.
- [x] AC-04: "Move to Chats…" on a project thread keeps its id, conversation, runs, queue, model and access mode, puts it in "No project", lists it under Chats and removes it from the project's threads. It keeps working in the folder it had: a worktree stays its worktree; a thread that ran in the project folder is pinned to that folder, never to the folder all chats share.
- [x] AC-05: From then on it gets no project goal, instructions, memory or knowledge, its agent is told so, and project memory tools refuse it. Moved back to the same project it returns in place, its folder pin is undone, and it gets the project's full context again.
- [x] AC-06: A chat that came from project A and moves to another project B starts there as a fresh thread, exactly as A to B does, so A's session and files never enter B.
- [x] AC-07: A thread's own subagents and delegated tasks move with it, both ways, in the same step as the thread.
- [x] AC-08: Refused with a plain reason, nothing changed: a working thread or helper leaving a project, an active routine that posts to the thread (named), a project's coordinator, a helper of another thread, a personal assistant topic, a thread that moved or was handed off, a missing project folder, and an agent's or another machine's server credential. A window on another of the person's machines, a local command-line sign-in (a headless server's startup link uses it) and a Connect device not yet approved may move a thread, as on main before this; raising to Full access stays person-only. A chat moving into a project may still be working, as today.
- [x] AC-09: File restore from a checkpoint stays refused for a thread pinned to a project folder. A moved thread never gets access to the folder that holds the other chats.
- [x] AC-10: When the thread's machine is offline, the dialog says which machine and that nothing changed, and does not queue the move. A server without the new capability does not offer the new actions.
- [x] AC-11: Headless run on a seeded server: screenshots of both directions and of "Also keep it in Chats".

## Approach

**One saved choice, apart from ownership.** New optional thread field `listing: "project" | "chats"`, on the thread and its shell. It says where the thread is listed. `createdBy` and agent ownership do not change.

| Thread | Chats | Project page |
|---|---|---|
| In a project, `listing` unset | as today (a person's own) | as today (an agent's; every thread in a linked project) |
| In a project, `listing: "project"` | no | yes |
| In a project, `listing: "chats"` | yes | yes |
| No project | yes | no |

**What each move does**

| | Chat to project | Project to Chats |
|---|---|---|
| Conversation, runs, queue, id | kept | kept |
| Folder | kept | kept; project folder is pinned as the thread's own path |
| Access mode | the project's default, next turn (as today) | unchanged |
| Subagents, delegated tasks | move along | move along |
| Goal, instructions, memory, knowledge | given from the next turn | stop; what the conversation already holds stays in it |
| Reports, designs, increment link, linked files | stay where they were made | stay with the project |
| Working thread | moves, keeps working (as today) | refused until it stops |

**Origin.** `leftProject: { projectId, pinnedFolder }` is saved on a thread that moves to Chats. It decides three things: return in place only to that project (AC-06), undo only a pin the move made (AC-05), and grant the thread the folders it already had, never the shared chats folder (AC-09).

Steps:

1. Contracts: `listing`, `leftProject`; command `thread.move-to-chats { commandId, threadId }`; `listing` on `thread.move-to-project` and `thread.metadata.update`; capability `threadMoveToChats`.
2. Orchestrator: `thread.project.adopt` gains `listing`, `worktreePath`, `leftProject`, `requireIdle`, and moves every subagent descendant in the same transaction. The idle check runs inside the command, so a turn cannot start in between.
3. `ThreadMoveService.moveToChats`, plus the origin rule, routine check and hand-off check for `move`.
4. `ProjectEnvironmentRuntime`: folders of a chat with `leftProject` come from that project; the chats folder is never granted. `CheckpointRestoreSafety`: a pinned folder is shared. `ProjectContextDelivery`: a receipt older than one for another project is not a baseline.
5. Web: `studio/projectPaneThreads.ts` holds the listing rules; sidebar, project page, navigation and attention use them. `MoveToChatsDialog.tsx` is new. `ThreadMoveDialog.tsx` gets the checkbox and the origin rule only.

Rejected: reusing `thread.move-to-project` with "No project" as target (older servers would restart the thread empty); setting `createdBy` to `agent` (it would falsify who started it); moving routines along (it would change what a routine may reach without anyone choosing that).

Risk: 2071 rewrites `ThreadMoveDialog.tsx` and `threadMove.logic.ts`. Changes there stay small so either can merge first.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 "Stuck kind of in chat" -> it stays listed in Chats while it belongs to the project (`listing: "chats"`). The reverse move does not cover this: that takes the thread out of the project. (reversible)
- D-02 "Move to project…" takes a chat out of Chats by default. (reversible per thread)
- D-03 Threads already in a project keep their place until the person changes it. Nothing is migrated. (reversible)
- D-04 Leaving a project needs an idle thread. A live turn already holds the project's context and permissions, so moving under it would only look finished. (reversible)
- D-05 An active routine blocks the move. (reversible)
- D-06 Offline machine -> refused, not queued: a move that lands days later would surprise. (reversible)

### Open
- none

## Tasks

### T-01 Contracts, adopt command and projections
- AC: AC-01, AC-04, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/SubagentProjection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadMoveService.test.ts

### T-02 Move to Chats service and its guards
- AC: AC-04, AC-05, AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMoveService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMoveService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadMoveService.test.ts

### T-03 Folders, file restore and context after a move
- AC: AC-05, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CheckpointRestoreSafety.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/scratchProject.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectEnvironmentRuntime apps/server/src/project/ProjectContextDelivery apps/server/src/orchestration-v2/CheckpointRollbackService.test.ts

### T-04 Listing rules in the sidebar, project page and navigation
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneThreads.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectAttentionScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/models.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/projectPaneThreads.test.ts apps/web/src/studio/shellModel.test.ts apps/web/src/studio/projectWorkspaceModel.test.ts

### T-05 Menus and dialogs
- AC: AC-02, AC-03, AC-04, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/MoveToChatsDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadPlacement.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadPlacement.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadMoveDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadMove.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadActionMenu.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useThreadActionMenu.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.tsx, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadCommands.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/threadActionMenu.logic.test.ts apps/web/src/components/threadMove.logic.test.ts apps/web/src/components/MoveToChatsDialog.test.tsx

### T-06 Headless run with screenshots, review, PR
- AC: AC-11 | Files: none | Test: headless run against a seeded server, evidence outside the repository
