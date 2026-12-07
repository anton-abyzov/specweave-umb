# Project settings show the folder as optional on every machine

## Problem

The owner, December 7, 2026, on m1 (EasyChamp, Project settings > General): "so we still has those project folder mandatory?" Since 1645-1647 a folder is optional in the data model (`workspaceRoot` nullable, threads run in the app-managed workspace), and 1657 D-01 and D-07 (owner approved, December 5, 2026) say the General tab should show each machine's folder as an optional attachment. What shipped still reads as required: the section is titled "Project folder on {machine}", a "New folder path" box with Choose… and Check is always open like a required field, Detach floats as its own button, a machine with no folder says only "No folder", and handoff, Board and Diff panes say "No project folder yet" / "No folder yet".

## Scope

In: the General tab's folder section (web only), the other-machine rows, the Environment tab label, settings search, handoff machine status and the no-folder empty-state titles. Out: 1663 mixed linking, D-03 migration cards, D-04 Environment-tab retirement and its runtime change, D-06 read-only Board. No server or data change.

## Acceptance Criteria

- [ ] AC-01: Project settings > General shows "Where it runs" with a line saying a folder is optional and what it adds; this machine's row names the machine and shows its folder or "No folder · app-managed workspace".
- [ ] AC-02: The path box (input, Choose…, Check) is closed by default and opens from Attach folder… (no folder) or Change… (folder), with Close; Detach sits in this machine's row.
- [ ] AC-03: Other machines' rows offer Attach folder… for a copy with no folder; handoff machine status, the Environment tab and the Board and Diff empty states no longer say "Project folder" or "yet"; settings search finds the row under "project folder" and "optional".

## Approach

Rework `ProjectFolderChange` (heading, optional line, collapsed form, `detach` slot), move `ProjectFolderDetach` into that slot from `ProjectWorkspaceSettings`, and relabel the other surfaces. Tests updated for the collapsed form.

## Decisions

### Defaulted (change any before sw-do)
- D-01 Builds the layout half of 1657 D-07 now; D-04 (Environment tab fold-in) stays in its own increment (reversible).

### Open
- none

## Tasks

### T-01 General tab: Where it runs, optional line, collapsed form, Detach in row
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectFolderChange.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectLocation.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/studio/ProjectFolderChange.test.tsx src/components/studio/ProjectWorkspaceSettings.test.tsx

### T-02 Other surfaces stop calling the folder required
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectFolderCopies.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectEnvironment.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/handoffMachinePreference.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/DiffPanel.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/studio src/studio/handoffMachinePreference.test.ts src/components/chat/ChatSettingsDialog.test.tsx
