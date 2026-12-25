# Every way of putting a project on another machine finds the existing copy first and links by default

## Problem

On December 25, 2026 the m4 sidebar listed "Tidebreak Run" three times under "On other machines" (m1, linux-mini, M5) and "EasyChamp" twice (m4's own row, and m3 with a Link button). Read-only inventories of m1, m3, linux-mini and M5 and a read of the app at `de9868f50` found these causes:

1. Every `ProjectService.create` gives the project its own logical id (`apps/server/src/project/ProjectService.ts:760`) and the sidebar groups by that id before the repository (`packages/client-runtime/src/state/projectGrouping.ts:347-356`). A copy is a separate row until something links it.
2. `studio_project_add_to_machine` clones and registers first and links last. On M5, Tidebreak Run is an untracked folder inside the `specweave-umb` checkout, so its repository identity is the umbrella's. The tool cloned the whole umbrella on m1 and linux-mini (which does not contain the game), registered each clone as "Tidebreak Run", and the link was refused twice. Both registrations stayed, unlinked.
3. The tool refuses to link a copy that has threads (`apps/server/src/mcp/toolkits/project/addToMachine.ts:519-525`) because "linking makes this project's coordinator the one for both machines". That is no longer true: each machine keeps its coordinator (`apps/server/src/project/ProjectLink.ts:128`). m3's EasyChamp (same origin and root commit as m4's, registered October 13 by the old fleet sync script, 7 threads) can therefore be linked only by a person in the Link dialog.
4. Agent paths that never look for a copy and never link: `studio_project_add_to_machine` with `cloneUrl`, `studio_project_create` with `machine`, local `studio_project_create`, and `specweave-studio project add`.
5. The sidebar offers Link only when one row is already linked or this machine has a copy (`apps/web/src/studio/duplicateProjectLink.ts:162-168`). Unlinked copies that are all on other machines get no offer.
6. The server finds copies with `unlinkedRemoteCopies` (`apps/server/src/fleet/remoteWorkerMatching.ts:209`) and the web app with `existingCopyOn` (`packages/shared/src/existingCopy.ts`); one lowercases the repository key and the other does not.

Increment 1543 (planned) covers a different part: finding an unregistered folder in the Add dialog. It waits for 1435 and is not changed here.

## Scope

In: the agent and server ways of putting a project on another machine (`studio_project_add_to_machine` with `projectId` or `cloneUrl`, `studio_project_create` with `machine`), what local `studio_project_create` and `specweave-studio project add` say about copies elsewhere, an explicit agent link for a copy with history, a deliberate separate option, one repository-and-place comparison for the server and the web app, the sidebar Link offer for copies that are all on other machines, user docs.

Out: discovery of unregistered folders (1543); the Add dialog's clone job, folder-copy guard and command palette clone (listed in the report as follow-ups); merging two projects that are both already linked; moving routines at link time from an agent call; relinking existing duplicates automatically (done by hand through the supported flow once this ships).

## Acceptance Criteria

- [ ] AC-01: `studio_project_add_to_machine` with `projectId` and `linkExisting` set to a project id on that machine links that copy even when it has threads, with the same prepare, accept and commit steps as before. It is refused, with nothing changed, when that project is not a copy of the same repository and place, is deleted, archived or not a code project, already belongs to another shared project, or holds a memory note with the same name as a note here (the refusal names the notes and points to Link… in the sidebar). The answer lists the copy's enabled routines, which keep running where they are.
- [ ] AC-02: Without `linkExisting`, a single matching copy with threads is still not linked silently; the refusal names the copy and says to pass `linkExisting` when the user asked for the link. It no longer says that linking moves the coordinator.
- [ ] AC-03: Before anything is cloned, copied or registered there, the tool checks that the machine can link (it reports equal coordinators) and refuses with "Update Persi on {machine}" when it cannot. No project is registered by a call that ends in that refusal.
- [ ] AC-04: A project whose folder sits inside a Git repository but is not tracked by it (untracked or ignored) is treated as having no remote: it goes to the other machine as a folder copy of that folder, never as a clone of the surrounding repository, and it is not matched to copies of that repository.
- [ ] AC-05: `studio_project_add_to_machine` with `cloneUrl` looks for a project here of the same repository at its root. One match: the copy is linked to it as if `projectId` had been passed, and the answer says so. Several: refused with the candidates, asking for `projectId` or `separate: true`. None: as before. `separate: true` skips the search and the link and the answer says the project there is on its own.
- [ ] AC-06: `studio_project_create` with `machine` and a `workspaceRoot` there: when the created project is a checkout of a repository that exactly one project here also is (same repository and place), it is linked to that project by default and the answer says `linked: true`; several candidates or a failed link leave it registered and the answer names them and the call that links (`studio_project_add_to_machine` with `linkExisting`). `separate: true` skips this.
- [ ] AC-07: Local `studio_project_create` and `specweave-studio project add`, after registering a folder that is a Git checkout, say which reachable machines already have a project of the same repository and place (machine, project id, title) and the call that links them. A machine that cannot be asked is named as not checked. Nothing is linked and creation never fails because of this check.
- [ ] AC-08: The server and the web app decide "same repository and place" with one function in `packages/shared/src/existingCopy.ts`; repository keys compare without regard to letter case on both sides.
- [ ] AC-09: When every copy of a repository is a single unlinked project and none is on this machine, the sidebar offers Link on each row but one, joining the copy with the most recent activity (ties: the lowest environment id). The existing rules stay: one copy per machine, ordinary code projects only, dismissals respected.
- [ ] AC-10: `docs/user/shared-projects.md` says that adding a project to another machine links by default, how an agent links a copy that has history, and how to keep a project separate.

## Approach

Work in the app worktree `repositories/anton-abyzov/specwithcode` on branch `1543-detect-and-link-copies`.

- `addToMachine.ts`: new inputs `linkExisting` and `separate`. `linkExistingCopy` takes `consented`: with it, the thread check is skipped and replaced by a note-name check (`studio_project_memory_list` on both sides through the existing proxy; an answer that cannot be read counts as a conflict). The equal-coordinators probe moves before the clone and the folder copy. `readCloneUrl` asks Git whether the project folder is tracked (`git ls-files` on the folder's path inside the repository, through the existing Git runner) and returns `cloneUrl: null` when it is not. The `cloneUrl` path resolves the URL's repository key with the same resolver the app uses for a checkout and searches local projects.
- `createOnMachine.ts`: after the create, match the returned project against local projects with the shared function and call the same `linkCopy`.
- `handlers.ts` (local create) and `cli/project.ts`: a best-effort lookup through `RemoteWorkers` project lists with a short timeout, added to the answer.
- `packages/shared/src/existingCopy.ts`: export the comparison used by `unlinkedRemoteCopies`, `duplicateProjectLink.ts` and `existingCopyOn`.
- `duplicateProjectLink.ts`: when no row is settled and none is here, pick the established row by latest activity.
- Rejected: joining at creation with `initialLogicalProject` for clones. It skips accept's fingerprint check, which is the only thing that stops a wrong folder from joining. Rejected: deleting a registration whose link failed. The tool never deletes a project; the precheck and the untracked-folder rule remove the two observed causes instead.
- Risk: a copy with history linked by an agent keeps its own goal and instructions on that machine, as in the dialog; the answer says so.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A copy with history is linked by an agent only with `linkExisting` naming it (the user's consent carried by the caller), never by resemblance alone.
- D-02 Notes with the same name on both sides stop an agent link; the dialog remains the place to choose per note. Nothing is overwritten.
- D-03 Routines are not moved by an agent link; they keep running on their machine and are listed.
- D-04 `separate: true` is the deliberate way to keep a project on its own; the default links.
- D-05 Local create only reports copies elsewhere: the shared project's machine must run the link, and work started from another machine may not add projects to a third.
### Open
- none

## Tasks

### T-01 Agent link for a copy with history, no orphan on a refused link, untracked folders copied not cloned
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachine.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachine.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachineTracked.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachineTracked.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/project/addToMachine.test.ts apps/server/src/mcp/toolkits/project/addToMachineTracked.test.ts

### T-02 cloneUrl and create-on-machine link by default; local create and project add report copies elsewhere
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachine.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachine.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/createOnMachine.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/createOnMachine.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/copiesElsewhere.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/copiesElsewhere.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/project.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/project.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/project/addToMachine.test.ts apps/server/src/mcp/toolkits/project/createOnMachine.test.ts apps/server/src/mcp/toolkits/project/copiesElsewhere.test.ts apps/server/src/cli/project.test.ts

### T-03 One comparison for server and web; sidebar offers Link for copies that are all elsewhere
- AC: AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/existingCopy.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/existingCopy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/remoteWorkerMatching.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/remoteWorkerMatching.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/duplicateProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/duplicateProjectLink.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/useProjectLinkSuggestions.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/existingCopy.test.ts apps/server/src/fleet/remoteWorkerMatching.test.ts apps/web/src/studio/duplicateProjectLink.test.ts

### T-04 Docs, typechecks and builds
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/docs/user/shared-projects.md, repositories/anton-abyzov/specwithcode/docs/studio/logical-projects.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/typescript/bin/tsc --noEmit --project apps/server/tsconfig.json && node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json
