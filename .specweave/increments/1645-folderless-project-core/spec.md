# Folderless project core

## Problem

Part of 1643 (projects without a mandatory folder, with computer environments). The owner chose the design on December 4, 2026. Design: `.specweave/increments/1643-optional-folder-environments/reports/environments-design.md`, section 4.2, phase 1 (Folderless Project Core (Contracts, DB, Server & Managed Workspace)).

Goal: A project can exist with `workspaceRoot: null` on the server, run threads safely in a managed workspace, and keep all existing folder-backed projects unchanged.

This increment includes a data migration (`projection_projects.workspace_root` becomes nullable). The owner approved it on December 4, 2026 (1643 D-07). Test it on a scratch data folder before release, never the live app.

## Scope

In: the ACs below. Out: the other 1643 phases.

## Acceptance Criteria

- [ ] AC-01: `Project` and `OrchestrationProjectShell` accept `workspaceRoot: string | null`; SQLite migration makes `projection_projects.workspace_root` nullable with a partial uniqueness index (`WHERE workspace_root IS NOT NULL AND deleted_at IS NULL`) and preserves all existing rows unchanged.
- [ ] AC-02: `ProjectService` creates, updates, and locks folderless projects by `projectId` without calling `realpath` or triggering `ProjectConflictError` when multiple projects have `workspaceRoot: null`.
- [ ] AC-03: Threads in a folderless project execute with `cwd` inside `<baseDir>/project-workspaces/<projectId>/` (lazily created); `exposesProtectedFolder` (`~`, `/`, credential dirs) remains enforced and no thread ever falls back to `~`.
- [ ] AC-04: Goal, instructions, `project_memory`, routines, MCP/Google connections, and Office/Design artifacts (`.specweave/artifacts/`, `.specweave/design/` inside the managed workspace) work end-to-end on a folderless project.
- [ ] AC-05: `specweaveState`, `ProjectEnrichmentService`, `PullRequestService`, `ProjectKnowledge`, and `WorkspaceFileSystem` handle `workspaceRoot: null` cleanly (returning `"off"` / empty results with zero unhandled errors).
- [ ] AC-06: Unit and integration tests cover creating two folderless projects, running a turn in one, saving memory + an artifact, and verifying an existing folder-backed project's migration is lossless.

## Approach

Follow the design report, phase 1. Check every claim it makes against the code before building.

## Decisions

### Asked
- See 1643 D-01 to D-04 (owner, December 4, 2026).
- D-07 (from 1643): the `workspace_root` migration → Approved (owner, December 4, 2026).
### Open
- none

## Tasks

### T-01 Plan the tasks against the code
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/1645-folderless-project-core/spec.md | Test: grep -q "### T-02" .specweave/increments/1645-folderless-project-core/spec.md

### T-02 Contracts, wire form and the workspace_root migration
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationProject.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectFolderWire.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectFolderWire.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/applicationEvent.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/078_ProjectWorkspaceRootOptional.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/078_ProjectWorkspaceRootOptional.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts | Test: node node_modules/vite-plus/bin/vp test run packages/contracts/src/projectFolderWire.test.ts apps/server/src/persistence/Migrations/078_ProjectWorkspaceRootOptional.test.ts

### T-03 ProjectService and ProjectStore without a folder
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectCommands.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.folderless.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectService.folderless.test.ts

### T-04 Threads run in the project's app folder, never home
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRuntimeRoot.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.folderless.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/RuntimePolicy.folderless.test.ts

### T-05 Goal, memory, connections and artifacts in the app folder
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/OfficeArtifactService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/design/DesignService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectConnectionService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRuntimeRoot.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.folderless.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectRuntimeRoot.test.ts apps/server/src/project/ProjectWorkspaceService.folderless.test.ts

### T-06 Git, pull requests, knowledge, handoff and clients treat no folder as off
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/, repositories/anton-abyzov/specwithcode/packages/shared/src/, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/, repositories/anton-abyzov/specwithcode/apps/web/src/, repositories/anton-abyzov/specwithcode/apps/mobile/src/ | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectLink.test.ts apps/server/src/mcp/WorktreeMcpService.test.ts

### T-07 Lossless migration on a copy of real data
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/persistence/liveDatabaseSnapshot.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/persistence/liveDatabaseSnapshot.test.ts apps/server/src/persistence/Migrations/078_ProjectWorkspaceRootOptional.test.ts
