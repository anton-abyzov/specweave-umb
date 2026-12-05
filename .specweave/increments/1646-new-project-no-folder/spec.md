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

## Tasks

### T-01 Plan the tasks against the code
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/1646-new-project-no-folder/spec.md | Test: grep -q "### T-02" .specweave/increments/1646-new-project-no-folder/spec.md
