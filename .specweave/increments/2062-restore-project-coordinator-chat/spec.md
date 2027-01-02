# 2062 Restore the coordinator chat when selecting a project

## Problem

An expanded project panel takes the coordinator's entire column. Selecting the project again can leave only Threads, Artifacts, Board, Library, PRs and Routines on screen. A project that stays mounted while another is open can keep that layout too. Distinguish this from a saved panel preference and check the changes in PRs #1970 and #2073.

## Scope

The desktop Projects list and the project workspace, including a narrow window that shows one pane. Keep expansion, existing drafts, worker links and checkout choices. Use only a private headless fixture with scratch data. Leave the installed app, live data and release schedule alone.

## Acceptance Criteria

- [ ] AC-01: Selecting the current project reveals its coordinator conversation and composer even when the overview or a worker filled the window.
- [ ] AC-02: Selecting another project and coming back reveals the target chat on a retained page and after a fresh start with saved preferences.
- [ ] AC-03: Wide windows retain the worker or overview beside the chat. A narrow window shows the chat alone. Explicit worker links still reach the worker.
- [ ] AC-04: A visible, labelled control brings the chat back from the full-width panel by mouse or keyboard in both layouts.

## Approach

Trace the real project row, retained workspace, saved destination and panel CSS through the release tag and main. Reproduce on the existing two-project fixture and verify the current workaround before editing production code. Cover project activation even if the URL stays the same. Reset only the layout state that obscures chat. Exercise the project and worker headers, narrow and wide layouts, reload and saved navigation. Save the measurements and screenshots in the increment reports. Run the web build, cross-family review and required CI before merging.

## Decisions

### Asked

- None.

### Defaulted

- Restore the split on wide windows to keep work in view. On a single-pane layout the project row takes precedence over a remembered worker.

### Open

- None.

## Review

- Reviewer: cross-family
- Depth: standard
- Required: yes

## Tasks

### T-01 Reproduce the missing chat and cover sidebar returns

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/fixture.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/return-selection-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/resolution-resize-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/README.md, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.lifecycle.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SidebarProjectList.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectReturnNavigation.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node apps/web/tests/project-workspace/return-selection-check.mjs

### T-02 Reveal the coordinator from project rows and the panel header

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SidebarProjectList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectReturnNavigation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectPaneBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/panes.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectPanelToggle.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ProjectWorkspace.lifecycle.test.tsx ProjectPaneBar.test.tsx ProjectThreadHeader.test.tsx SidebarProjectList.test.tsx projectReturnNavigation.test.ts

### T-03 Exercise production links in the headless fixture

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx | Test: cd repositories/anton-abyzov/specwithcode && node apps/web/tests/project-workspace/return-selection-check.mjs
