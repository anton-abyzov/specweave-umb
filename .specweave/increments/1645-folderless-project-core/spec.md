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
