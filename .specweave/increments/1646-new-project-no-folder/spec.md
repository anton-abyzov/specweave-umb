# New project with no folder by default

## Problem

Part of 1643 (projects without a mandatory folder, with computer environments). The owner chose the design on December 4, 2026. Design: `.specweave/increments/1643-optional-folder-environments/reports/environments-design.md`, section 4.2, phase 2 (New Project Dialog, Progressive Folder Attach/Detach & Folderless UI).

Goal: Users can create a project with just a name, see a calm folderless workspace UI, and attach or detach folders/repos at any time.

Owner decision (1643 D-03, December 4, 2026): New project starts with no folder by default. "Folder or repository" expands to choose one. Depends on 1645.

## Scope

In: the ACs below. Out: the other 1643 phases.

## Acceptance Criteria

- [ ] AC-01: The New Project dialog enables **Create project** with only a Name and Environment (Folder defaults to optional/collapsed); choosing Existing folder, New folder, or Clone repo preserves today's creation flows.
- [ ] AC-02: In a folderless project, Git/PR controls, branch pickers, and worktree toggles are hidden; Board and Source Control show a clear empty state with an **Attach folder or repository** action; `ChatView`, `MessagesTimeline`, and `ProjectArtifactShelf` render without errors.
- [ ] AC-03: Attaching a folder or cloning a repository onto a folderless project sets `workspaceRoot`, immediately activates Git/PR enrichment, file search, scripts, and SpecWeave setup, and persists across reload.
- [ ] AC-04: Detaching the primary folder (refused while threads are running) sets `workspaceRoot: null` without deleting any files on disk and preserves all threads, goal, instructions, and memory.
- [ ] AC-05: `studio_project_create` supports creating a folderless project (without running `git init` or creating a directory in `~/Projects`), and `studio_project_read` reports `workspaceRoot: null` and attached folders accurately.
- [ ] AC-06: UI/component tests verify New Project creation with and without a folder, progressive unlock on attach, and safe refusal of detach while busy.

## Approach

Follow the design report, phase 2. Check every claim it makes against the code before building.

## Decisions

### Asked
- See 1643 D-01 to D-04 (owner, December 4, 2026).
### Open
- none

### Deferred
- Clone onto a project (part of the third criterion): cloning a repository straight onto an existing project with no folder is not built. A person clones to a folder, then attaches it with Project settings > General > Project folder. The New project dialog still says "attach a folder or clone a repository anytime". Reported to the owner on December 5, 2026; Gemini 4 Neon rounds 1 to 3 list it as open.
- Artifacts across attach and detach: sheets, documents and whiteboards are files under the project's folder, so ones saved with no folder stay in the app folder and do not show after attach, and ones saved in an attached folder do not show after detach (nothing is deleted). Goal, instructions and memory stay. Seen in the v1.1.42 check on December 5, 2026.
- Smaller follow-ups: the CLI prints the internal app folder for a project with no folder; suggested first threads ("Write a README", "Explore the codebase") assume a folder; the fleet rehearsal test never runs 078's column rebuild; a symlinked `project-workspaces` folder slips past the app-folder guard.

## Tasks

### T-01 Plan the tasks against the code
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/1646-new-project-no-folder/spec.md | Test: grep -q "### T-02" .specweave/increments/1646-new-project-no-folder/spec.md

### T-02 Server: create with no folder, detach, MCP noFolder
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedProjectFolders.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectMutation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/projectCreate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.folderless.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/projectCreate.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectFolderChange.test.ts apps/server/src/project/ProjectService.folderless.test.ts apps/server/src/mcp/toolkits/project/projectCreate.test.ts

### T-03 New project dialog with no folder by default
- AC: AC-01, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectCreation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useNewProject.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/ProjectsStep.tsx | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectCreation.test.tsx src/hooks/useNewProject.test.tsx

### T-04 Folderless workspace: empty states, attach and detach
- AC: AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.ts | Test: node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json
