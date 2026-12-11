# Personal assistant recognizes the project that owns a request and routes it there

## Problem

On December 10, 2026 the owner typed into the personal assistant on M5: "My computer is still super slow. Go ahead and investigate why it is. Maybe I just need to install the latest version. Was there a fix in it, like on M5 for the SpecWeaveCode, which is Persi?" The assistant sent it to its own topic "M5 CPU hog processes", which then worked on the app's pull requests. Three minutes later the owner said "You could find this project, actually, and make sure to merge it" and the assistant again told its own topic to merge.

Evidence from the turn records (`persi db query`):

1. The turn made one tool call, `studio_thread_send` to its own topic. It never called `studio_route_targets` or `studio_project_route`. The prompt puts "send a follow-up to the worker already owning that area" and "continue a matching topic" before the routing rule, and says "Everything else stays here ... or start a worker here".
2. No project name matched. The owning project is titled `specweave` in folder `specweave-umb`, with an empty goal. The app lives in a nested repository `specwithcode`. "SpecWeaveCode" and "Persi" appear in no title or folder name, and "Persi" is also the assistant's own title. Matching uses whole-word title and folder names only.
3. On M5 the assistant reaches no project: reach is unset and it has no approved folders, so `studio_route_targets` returns no targets. It never offered the all-projects card (`studio_route_reach_propose`), which the prompt mentions only after a refused route.

## Scope

In: a server-computed owner-check note placed before each typed message to the assistant's coordinator, built from project titles, folder names and held repository names (including run-together names); the assistant prompt settles owners first and never does a project's work in its own topics; an owner outside the approved folders is named and the reach card offered; `studio_route_targets` lists each project's repositories; tests with both owner messages verbatim; one recorded live check.

Out: user-set aliases (follow-up; bare "Persi" collides with the assistant's title), any change to the 1687 confirm-card guard, the reach default or narrow mode, a server block on same-project sends.

## Acceptance Criteria

- [ ] AC-01: Either owner message, typed into the assistant's coordinator, gets a "[Persi owner check" note naming project "specweave", placed after the context delta and before "Current user message:", with a warm and with an empty repository cache.
- [ ] AC-02: A plain personal message, a message naming only the assistant's own title, and a message naming nothing get no note and unchanged provider text.
- [ ] AC-03: The note is computed only for person-typed messages in the personal assistant's coordinator thread, on the typed words alone (read from the stored message, context-link addresses removed); commands, compaction, agent and routine messages get none.
- [ ] AC-04: Projects switched off for the assistant, other personal, scratch, automated and deleted projects are never matched. Names come only from title, folder name and held repository names; goal, memory, thread titles and increments are never names.
- [ ] AC-05: Two projects named by different words are both listed; one word that fits two projects yields one ask; a project's own title or folder beats another project's repository.
- [ ] AC-06: The personal coordinator role says "settle owners first" before the follow-up and topic rules, names `studio_route_reach_propose` for an owner outside the approved folders, and forbids doing a project's work in a topic or worker here. Other roles are unchanged.
- [ ] AC-07: `studio_route_targets` returns `repositories` on every target and unavailable row without running Git; tool descriptions and refusal texts carry the new wording.
- [ ] AC-08: The 1687 guard is unchanged: `routeGuards.ts` is not edited, and `projectNamedIn` stays false for both owner messages.
- [ ] AC-09: The reach default, the reach card and narrow mode are unchanged; nothing is auto-granted.
- [ ] AC-10: No lines are added to `ProviderTurnStartService.ts` or `mcp/toolkits/project/handlers.ts`; every touched file stays under 1,500 lines.
- [ ] AC-11: One live check is recorded in `reports/` with its proof limit.

## Approach

A pure matcher (in `sharedRepositories.ts`, with the typed-words gate in `workerFollowUp.ts`, so the program file order of `main` is kept) turns the typed words into owners: exact names over 1 to 3 joined tokens, plus a compound rule (a token that starts with a name of 8 or more characters and continues with 3 or more letters that are not an inflection), which maps "SpecWeaveCode" to "specweave". The assistant's own names are skipped. `ProjectWorkspaceService.assistantOwnerNote` builds candidates from other projects and the cached repository discovery; `withProjectContext` prepends the note outside the context receipt. The prompt gets one owner-first line and four rewritten lines. Full design, wording and test rows: the judged plan from three independent designs, kept in the PR description.

Rejected: a user-set aliases field (not needed for these messages, adds a card-skip source); a static projects section in the context (reverses a privacy decision); edit-distance matching (false positives such as "skill" to vskill); loosening `projectNamedIn`.

Risks: the model can still disobey, since nothing on the server blocks a same-project send; only the live sample shows compliance. Repository-only matches miss on the first turn after a restart.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Aliases setting → deferred to a follow-up increment (reversible).
- D-02 Reach stays the owner's choice; the assistant only offers the card (auth, not changed).
### Open
- none

## Tasks

### T-01 Typed words come from the stored message, without context-link addresses
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/workerFollowUp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/projectRouting.test.ts

### T-02 Owner-check matcher, note and typed-words gate
- AC: AC-01, AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/sharedRepositories.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/workerFollowUp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/projectRouting.test.ts

### T-03 Workspace owner note and the personal prompt
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceSharedRepositories.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectWorkspaceService.test.ts apps/server/src/project/ProjectWorkspaceSharedRepositories.test.ts

### T-04 Deliver the note before the user's message
- AC: AC-01, AC-02, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextRuntime.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/runtimeLayer.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectContextRuntime.test.ts apps/server/src/project/ProjectContextDelivery.test.ts

### T-05 Refusal texts and the 1687 guard pinned
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/routeGuards.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/projectRouting.test.ts apps/server/src/project/routeGuards.test.ts

### T-06 Route targets list repositories; tool descriptions
- AC: AC-07, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.integration.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/project/route.integration.test.ts

### T-07 Docs, typecheck and build
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/docs/studio/project-orchestration.md | Test: node node_modules/typescript/bin/tsc --noEmit --project apps/server/tsconfig.json && node apps/server/scripts/cli.ts build

### T-08 Live check recorded
- AC: AC-11 | Files: .specweave/increments/1771-assistant-routes-to-owning-project/reports/live-owner-routing.md | Test: manual steps in a private test home, receipts in reports/

### T-09 Live check on the released build
- AC: AC-11 | Files: .specweave/increments/1771-assistant-routes-to-owning-project/reports/live-owner-routing.md | Test: private server on the released build, receipts in reports/
