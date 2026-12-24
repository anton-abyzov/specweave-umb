# Coordinator top bar fits narrow panes

## Problem

Anton's photo (December 23, 2026) shows the coordinator top bar in a split pane about 575px wide: the "36% CPU · 22% RAM" pill is painted over the project icon, and the project name is gone.

Cause: the labels fold at one fixed breakpoint (`@container sws-topbar (max-width: 480px)`), but the row needs far more than 480px once it has the pill, "Artifacts 288", "Overview", the thread's file count and three icon buttons. The pill never shrinks (`flex-shrink: 0`) and the name box can shrink to 0 without clipping, so between the breakpoint and the row's real width the buttons run over the project icon and the machine tag. Larger counts and 100% readings widen the broken range. A second set of rules reads the window's width, not the pane's.

## Scope

In: the coordinator top bar (project icon and name, machine tags, CPU and RAM pill, Artifacts, Overview, thread artifacts, replies, settings, More) at every pane width the app allows, light and dark, macOS, Windows and Linux insets. Out: the thread header (1993), the Overview page header, the concise timeline ("View activity" rows, a separate thread), what the pill measures.

## Acceptance Criteria

- [x] AC-01: At every pane width from 300px to 1200px, with 4-digit artifact counts, 100% CPU and RAM, a busy-owner label, a waiting badge and another machine's tag, no two top bar controls overlap, none is clipped and none leaves the row's content box.
- [x] AC-02: Where the row has room, the layout is unchanged: meter with "36% CPU · 22% RAM", "Artifacts 288", "Overview".
- [x] AC-03: As the pane narrows, CPU and RAM become a chip icon and a memory icon, each with its own value; Artifacts becomes icon-only; then Overview. Both values stay visible at every width.
- [x] AC-04: The fold follows the pane's own width: the same pane width folds the same in a small and a large window, and dragging the divider either way refolds without a reload.
- [x] AC-05: Nothing in the pane scrolls sideways: wheel and programmatic scrolling to both ends leave the top bar in place.
- [x] AC-06: Every control keeps an accessible name, a tooltip or popover that names it, and a place in Tab order. A control that leaves the row is in the More menu.
- [x] AC-07: A headless check asserts AC-01 to AC-06, fails on the code before the fix, and saves before and after screenshots in `reports/`.

## Approach

- `shell/headerFold.ts`: the measuring hook from 1993 takes the fit function and the observed items, so both headers share it.
- `shell/CoordinatorTopBar.tsx` (new): the header element plus `fitTopBar`, which sets the least `data-fold` (levels 1 to 8) at which the row fits and the project name keeps 64px.
- Fold order: 1 compact CPU and RAM, 2 Artifacts icon-only, 3 Overview icon-only and the "window" note, 4 machine tag and thread artifact count, 5 CPU over RAM in two lines, 6 Settings and Agent replies move into More, 7 both Artifacts buttons follow (macOS with the sidebar collapsed leaves about 210px), 8 the waiting count is a dot.
- CSS in `shell.css`, `artifacts.css` and `machineResources.css` keys on `data-fold`; the 480px container rules and the 760px window rules for this bar go.
- Compact values reserve the width of "100%", so a reading does not move the row.
- Rejected: a larger breakpoint (any count, badge, tag or font breaks it again); a scrolling toolbar (hides controls).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: icon-only Artifacts drops its count too; the tooltip and accessible name keep it (reversible).
- D-02: when one owner takes over the machine, the compact pill shows the dot and the values; the owner's name is in the popover (reversible).
### Open
- none

## Tasks

### T-01 Measured fold for the coordinator top bar
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/headerFold.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorTopBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/artifacts.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ArtifactsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectMoreMenu.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectWorkspace.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorMachineTag.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadArtifacts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources apps/web/src/components/studio/shell

### T-02 Headless width check and evidence
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/top-bar-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/serve.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/README.md, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources | Test: node apps/web/tests/project-workspace/top-bar-check.mjs
