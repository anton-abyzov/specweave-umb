# Percy reaches every project: route guards, no-shell conversations, all-projects default

## Problem

The owner wants Percy to be the front door: say one sentence anywhere and the right project acts. Today Percy can send work only to projects inside its own folder or one of at most 16 approved folders, and the default list is empty.

Opening that list as the code stands would widen what one poisoned email can do. Read at app `origin/main` `fc7f16fb3` (paths under `repositories/anton-abyzov/specwithcode`):

- The model picks the target project. `userAskedIn` (`apps/server/src/project/projectRouting.ts:72-86`) only checks that the quoted words appear in something the user typed.
- The model picks which earlier message to forward (`apps/server/src/mcp/toolkits/project/route.ts:327-362`), so an injected turn can replay "deploy to production" from last week.
- The model writes a note that is delivered ahead of the user's words, unchecked (`route.ts:388`).
- "The user wrote it" is forgeable: a card answer is stored as a message with `createdBy: "user", creationSource: "server"` (`apps/server/src/orchestration-v2/Orchestrator.ts:9280-9372`), and `ask-user:` cards accept an answer from code. Percy can author an option label and have it come back as "the user's message".
- A route is refused when the target runs in a broader mode than the Percy conversation (`route.ts:364-380`), which pushes the one conversation that reads email toward full access with a shell.
- Percy reads every local project's threads with no per-project switch (`apps/server/src/mcp/threadAccess.ts:261-287`).

Source and owner approval: `.specweave/reports/threads/2026-12-06-percy-front-door-access-specweaves-a01a99-c59388.md` section 1, answered "Yes, guards first" (December 6, 2026). Memory: `decision_percy_front_door.md`.

## Scope

In, shipped as three pull requests merged in this order (the app releases `main` every 6 hours, so step 3 never reaches `main` before step 2):

1. Four guards on routing and status reads. They tighten today's behaviour and widen nothing.
2. A narrow mode in which Percy conversations cannot run shell commands or write files outside Percy's own folder, enforced on Claude.
3. The "all my projects" reach: Percy reads status in, and forwards the owner's words to, every project the owner owns on this machine. One person-only card confirms the list. Work runs in each project under that project's own permissions.

Out:

- Projects on other machines (report increment D).
- No-shell enforcement on providers other than Claude. On those a Percy conversation is never counted as narrow, so it keeps today's folder rule and mode ceiling. Named in Approach.
- App Settings layout. The new switches live in project settings (the project's General tab and Percy's Environment tab), which the Settings regroup thread does not touch.
- Files, shell, Gmail, Calendar, Drive and connections: they stay explicit, exactly as today.
- Confirming a person-only card on the iPhone. The phone shows question cards read-only today, Gmail send included.
- Making guard 3 cover the whole topic instead of the turn (see D-03).

## Acceptance Criteria

- [ ] AC-01: A route goes straight through, with no card, only when all of this holds: the routed message is the one that started the turn; a person typed it in this thread (a card answer, a server-created or agent-created message never counts); that message names the target project as a whole word by its title or folder name, and the name is at least four characters and fits exactly one project; and the call carries no note. The delivered text is that message, word for word, with the routing header and no note.
- [ ] AC-02: Every other route (an earlier message, a project the message did not name, a "yes" to Percy's offer, a route with a note) records one person-only card in Percy's thread that shows the project, the exact text and the note labelled as Percy's, with the choices "Send" and "Don't send". The route runs only after a person answered "Send", and only for the same project, message and note the card showed; a second call with a different note or message gets its own card. Code, an agent and Full access cannot accept it, Stop does not close it, and after "Don't send" that same route is refused without a new card.
- [ ] AC-03: A turn that has read outside content asks. If the run has made any tool call other than listing route targets, listing projects and the route itself (a Google, connection, browser or web tool, a delegated task or its result, a thread read, a shell command, a file read), the route goes to the card even when AC-01 holds. When the server cannot tell what the run called, the route goes to the card.
- [ ] AC-04: Each project has a switch "Percy can read and send work here", on by default, and a "Shared or work project" flag, off by default; flagging a project turns the switch off until the owner turns it on again. With the switch off Percy cannot list the project as a route target, route to it, read or search its threads, read its settings, routines or pull requests, and the refusal says the owner controls it in that project's settings. Only a person can change either value: `studio_project_update` and temporary sessions refuse them.
- [ ] AC-05: With the narrow mode on, a Percy conversation (its coordinator topics and chats) on Claude has no shell tool and cannot write a file outside Percy's own folder, in every permission mode including Full access, in native subagents, and when the instance's launch arguments skip permissions. Its Google, connection, browser and routing tools work as before. A Percy worker started by `delegate_task` keeps shell and files in the approved folders and is refused the Google and connection tools. The mode is on for a new Percy and stays off on an existing one until the owner turns it on; on a provider that cannot enforce it the conversation is not narrow and the setting says so.
- [ ] AC-06: Percy has a reach setting, "Projects Percy can read and send work to": "All my projects" or "Only inside approved folders". With "All my projects" and a narrow conversation, every project on this machine that is not deleted, archived, paused, moved away, switched off (AC-04) or another personal assistant is a route target; with "Only inside approved folders", or when the conversation is not narrow, the folder rule applies to routing as today. Status reads stay open as before this increment under either reach, except in projects switched off (AC-04): the reach and the folder rule govern where Persi sends work, not what status it reads. Approved folders keep their other job, file access for Percy's workers, and reach adds no file, shell, Gmail or connection access.
- [ ] AC-07: The reach turns to "All my projects" only when a person accepts one card that lists every project with a tick, says that Percy conversations stop running shell commands, and pre-unticks projects flagged shared or work and projects a team grant names. On accept the server applies the list (reach, narrow mode, each unticked project's switch) itself. An update, an agent or Full access never turns the reach on, and a declined card changes nothing and is not shown again by itself.
- [ ] AC-08: Under "All my projects" in a narrow conversation, a route that went straight through under AC-01 and AC-03, or that a person confirmed on the card, is delivered even when the target's coordinator runs in a broader mode than the Percy conversation. In every other case the mode ceiling refuses the route as today.

## Approach

All paths are under `repositories/anton-abyzov/specwithcode`. `apps/server/src/mcp/toolkits/project/handlers.ts` is 1,585 lines already, so new logic goes in new files.

### Pull request 1: guards

- `apps/server/src/project/routeGuards.ts` (new, pure): `projectNamedIn(text, target, allProjects)` (whole-word match on title or folder basename, four characters or more, unique across projects, compared with the same word normalisation as `userAskedIn`); `personTyped(message)` (role user, `createdBy: "user"`, and a creation source that is a client composer, never `"server"` or `"mcp"`; the exact field values are enumerated from the contracts and listed in the test); `straightThrough({...})` returning the reason a card is needed or null.
- `apps/server/src/mcp/RunToolLog.ts` (new): an in-memory set of studio tool names per `(threadId, runId)`, written at the one dispatch every studio tool passes (`McpToolAccess.toLayer` and `toWorkerLayer`), dropped when the run ends. Guard 3 reads it together with the run's persisted turn items (`getThreadRecords(..., ["turnItems"], { turnItemRunId })`): any `dynamic_tool` whose name is not on the allow-list, and any `web_search`, `command_execution`, `file_change` or `file_search` item, means a card. Both sources are needed: the log sees a studio call as it happens, the turn items see provider built-ins and survive a server restart. The allow-list is `studio_route_targets`, `studio_project_list`, `studio_project_route`.
- `apps/server/src/project/routeApproval.ts` (new, modelled on `apps/server/src/mcp/toolkits/chrome/cloudDeleteApproval.ts`): card id `project-route:v1:<thread>:<routeKey>:<sha256 of project id, exact words, note>`. `routeApprovalState(requests)` returns approved (resolved, answer "Send", `isPersonAnswer(answeredBy)`; a missing `answeredBy` is not approved), pending, declined or none. On none the tool records the card with `user_input_request.record` and fails with a message that tells Percy to end its turn and call again with the same `projectId`, `forwardMessageId` and `note` after the answer. Because the answer starts a new turn, an approved card replaces the turn-message and `userAsked` checks for that call; the hash in the id is what binds the delivered text to what the person saw.
- `packages/contracts/src/cardAnswerProvenance.ts`: `project-route:` prefix and `ROUTE_DECLINE = "Don't send"` folded into `isPersonOnlyQuestionCard` and `isPersonOnlyQuestionDecline`. `apps/server/src/mcp/toolkits/thread/handlers.ts`: `studio_pending_request_respond` refuses it.
- `route.ts`: the order becomes target state, access (AC-04, then folders), message is a person's, straight-through test, else card; then the mode ceiling; then send. A straight-through route drops the note.
- `packages/contracts/src/projectWorkspace.ts`: `assistantAccess` and `sharedOrWork` as `Schema.optionalKey(Schema.Boolean)` on the settings and the patch. Effective access is `assistantAccess ?? !sharedOrWork`. No migration: settings are a JSON column.
- `apps/server/src/project/assistantAccess.ts` (new): `assistantMayReach(project)` and `assertAssistantMayRead(callerProject, targetProject)`. There is no single choke point, so it is called from `assertPersonalThreadReadable` (covers thread list, read, wait, search, pending requests, queue), `routeTargets`, `routeToProject`, `studio_project_list` (hidden), `studio_project_read`, `list_scheduled_tasks` and `list_thread_pull_requests`.
- `apps/server/src/mcp/toolkits/project/projectSettings.ts` and `apps/server/src/project/ProjectMutation.ts`: refuse or strip both keys for agents and temporary sessions. Setting `sharedOrWork: true` clears `assistantAccess` in the decider.
- `apps/web/src/components/studio/ProjectWorkspaceSettings.tsx` and `projectSettingsSearch.logic.ts`: two checkbox rows on a code project's General tab, with search entries.
- Percy's prompt (`apps/server/src/project/ProjectWorkspaceService.ts:311-327`), `ROUTE_NOT_ASKED_MESSAGE` and the two tool descriptions in `apps/server/src/mcp/toolkits/project/tools.ts` describe the card flow: route in the same turn, do nothing else first, and a card appears when the message did not name the project.

### Pull request 2: narrow mode

- `packages/contracts/src/projectEnvironment.ts`: `providerEnforcesNoShell(driver)`, true for `claudeAgent` only, beside `providerEnforcesProjectFolders`. Percy's settings gain `narrowConversations` (`optionalKey` boolean). A new personal project is created with it on.
- `apps/server/src/project/assistantNarrowMode.ts` (new, pure): `threadIsConversation(thread)` (not a `delegate_task` child) and `conversationIsNarrow({ project, thread, driver })`.
- `apps/server/src/orchestration-v2/RuntimePolicy.ts`: `resolve` sets a new policy field `noShell: { writableRoot }` for a narrow conversation, beside the advisor branch. Where the project cannot be read the personal check fails closed.
- `apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`: with `noShell`, the `tools` list drops the shell tools, `disallowedTools` names them, and a `PreToolUse` hook, installed in every permission mode, denies a write tool whose path resolves outside `writableRoot`. Verified by a real headless run under `bypassPermissions`, with the skip-permissions launch argument and from an Agent-tool subagent, recorded in the increment's `reports/`.
- `apps/server/src/mcp/toolkits/google/handlers.ts` (`callerContext`) and `apps/server/src/mcp/toolkits/projectConnections/handlers.ts`: refuse a Percy worker when the mode is on. Percy's prompt changes so the conversation reads mail, calendar and Drive itself and sends file work to a project or a worker.
- Percy's Environment tab shows the switch and, on another provider, the line that this provider cannot enforce it.

Known gaps, named in the report: MCP servers the user configured in the provider's own settings stay available to the conversation; a worker's brief is written by the model, so an injected instruction can travel into a worker, bounded by the approved folders; Codex, Cursor, OpenCode, Pi and the ACP agents (Copilot, Gemini and others) are not enforced. Codex and Muse can only be sandboxed, and Cursor and the ACP registry agents decide themselves whether to ask before a command.

### Pull request 3: the default

- Percy's settings gain `reach: "all" | "folders"` (`optionalKey`, absent means folders). `route.ts` `evaluate` grants a target under "all" when the calling conversation is narrow; `assertAssistantMayRead` keeps status reads on the same rule only for the switch (AC-04), since status reads are open today.
- `apps/server/src/project/assistantReachCard.ts` (new): one person-only card (`project-action:` family, applied by the server on answer as `ProjectActionRequests.ts` does) with a multi-select question listing every project. It is raised from the button "Use all my projects" on Percy's Environment tab and from a new coordinator tool `studio_route_reach_propose`, which Percy calls when a route is refused for `outside_folders`; the refusal text names it. The settings carry `reachCardAnswered` so a declined card is not raised again by a tool call, only by the button.
- The ceiling in `route.ts` is skipped only for the two cases of AC-08.

### Rejected

- Flat access to everything (report option B): an email-reading conversation with a shell and every repository.
- Refusing Percy on providers that cannot enforce no-shell. It would break existing setups; instead the wider reach is tied to a conversation that is verifiably narrow.
- A deny-list of "outside content" tools for guard 3. Percy delegates reads, so outside content arrives through task results and thread reads too; an allow-list fails closed.
- Checking that a note is "made of the user's words". "Delete the branch" can be cut out of "do not delete the branch".
- Turning the narrow mode on for existing installs by update. It would silently remove a tool from conversations that use it today.

## Decisions

### Asked
- D-01 Approve the path guards, narrow mode, then "all my projects" with one confirm card? → "Yes, guards first" (owner, December 6, 2026).

### Defaulted (change any before sw-do)
- D-02 No-shell is enforced on Claude only in this increment; other providers keep today's folder rule and ceiling (reversible: add a provider to `providerEnforcesNoShell` with its own proof).
- D-03 Guard 3 covers the turn, as the approved text says, not the whole topic. Guards 1 and 2 bound the damage: the worst case left is the owner's latest message, word for word, in a project that message named.
- D-04 The per-project switch is on by default and hides the project from Percy entirely when off, including its title in `studio_project_list`.
- D-05 "Don't send" is final for that message, project and note; the owner sends the request again to change their mind.
- D-06 The narrow mode is on for a new Percy and off for an existing one until the owner accepts the reach card or flips the switch.
- D-07 A team grant that names a project pre-unticks it on the card; nothing else is guessed as shared or work.

### Open
- none

## Review

- reviewer: google (gemini-4-neon)

## Tasks

### T-01 Route guards: named project, person-typed message, no note
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/routeGuards.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/routeGuards.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.integration.test.ts | Test: vp test run apps/server/src/project/routeGuards.test.ts apps/server/src/mcp/toolkits/project/route.integration.test.ts

### T-02 Person-only route card
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/routeApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/routeApproval.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.ts | Test: vp test run apps/server/src/project/routeApproval.test.ts apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts apps/server/src/mcp/toolkits/project/route.integration.test.ts

### T-03 A turn that read outside content asks
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/RunToolLog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/RunToolLog.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/McpToolAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.ts | Test: vp test run apps/server/src/mcp/RunToolLog.test.ts apps/server/src/mcp/toolkits/project/route.integration.test.ts

### T-04 Per-project switch and shared-or-work flag
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectWorkspace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/assistantAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/assistantAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/threadAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/projectSettings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectMutation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.ts | Test: vp test run apps/server/src/project/assistantAccess.test.ts apps/server/src/mcp/toolkits/project/route.integration.test.ts

### T-05 Prompt and tool text for the card flow; pull request 1 reviewed and merged
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts | Test: gh pr checks <pull request 1> --required

### T-06 Narrow mode: no shell, writes only in Percy's folder, on Claude
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectEnvironment.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectWorkspace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/assistantNarrowMode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/assistantNarrowMode.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts | Test: vp test run apps/server/src/project/assistantNarrowMode.test.ts apps/server/src/orchestration-v2/RuntimePolicy.test.ts apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts

### T-07 Workers lose Google and connection tools; setting, prompt, headless proof; pull request 2 reviewed and merged
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/google/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/projectConnections/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx | Test: gh pr checks <pull request 2> --required

### T-08 Reach setting and all-projects targets
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectWorkspace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.ts | Test: vp test run apps/server/src/project/projectRouting.test.ts apps/server/src/mcp/toolkits/project/route.integration.test.ts

### T-09 Confirm-the-list card
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/assistantReachCard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/assistantReachCard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx | Test: vp test run apps/server/src/project/assistantReachCard.test.ts

### T-10 Ceiling lifted for guarded and confirmed routes; pull request 3 reviewed and merged
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.integration.test.ts | Test: gh pr checks <pull request 3> --required
