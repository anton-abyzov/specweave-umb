# Unpin a topic or thread from the thread list

## Problem

Persi's Topics list shows a "Pinned" group, but a row in it offers no way to unpin. Right-click on a row opens the system Cut/Copy/Paste/Select All menu, and the only row button is Resolve (the checkmark). Owner report, December 11, 2026, with a screenshot of "Twitch streaming setup on M5" under "Pinned 1".

Evidence in `repositories/anton-abyzov/specwithcode` at `ea7126b14`:

- `apps/web/src/components/studio/shell/ThreadsPane.tsx` rows (the `article.sws-thread-row` block) have no `onContextMenu` and no pin control. The desktop window then shows its default edit menu (`apps/desktop/src/window/DesktopWindow.ts`, `context-menu` handler).
- Pin and Unpin exist only in `apps/web/src/hooks/useThreadActionMenu.ts`. That hook is bound to one thread and mounted only by the open thread's header (`ProjectThreadHeader.tsx`, `ChatHeader.tsx`). The other routes are the `thread.pin` shortcut (Cmd+Shift+P, only while the thread is open) and the agents' `studio_thread_organize` tool.
- So a topic can be unpinned only after opening it and finding the header's menu. The list, the one place that shows "Pinned", has nothing.
- Projects, artifacts and pinned pages each have an unpin path wherever they show the pinned state (sweep, December 11, 2026). The gap is threads only.

## Scope

In: the thread action menu on every row of the Threads and Topics pane (right-click, the Menu key and Shift+F10), and an Unpin button on a pinned topic's row. Out: Rename from a list row (the list has no inline title editor; the open thread's heading keeps it), pin state in the sidebar's chat rows and on the board, a command palette entry, drag to pin.

## Acceptance Criteria

- [ ] AC-01: Right-click on a row of the Threads or Topics pane opens the app's thread menu for that row's thread, not the system text menu. A pinned thread's menu has "Unpin thread" ("Unpin topic" for Persi), an unpinned one has "Pin thread".
- [ ] AC-02: The Menu key and Shift+F10 on a focused row open the same menu.
- [ ] AC-03: A pinned topic's row in the Topics pane shows an Unpin button; one click unpins it (after the existing confirmation when that setting is on). It is disabled where the person cannot change the thread.
- [ ] AC-04: The list row's menu has no Rename item; the two thread headers keep theirs, and their menus are otherwise unchanged.
- [ ] AC-05: A row whose thread the menu cannot read (an archived-only row) keeps today's behaviour instead of swallowing the right-click.
- [ ] AC-06: `ThreadsPane.tsx` stays under 1,500 lines.

## Approach

1. `apps/web/src/hooks/useThreadActionMenu.ts`: add `openMenuFor(threadRef, position)` beside `openMenu`, sharing one implementation. It returns whether a menu opens. A caller with no heading passes no rename handler, and `buildThreadActionMenuItems` then leaves Rename out (`renameUnavailable`).
2. `ThreadsPane.tsx`: optional `onThreadMenu(thread, position)` and `onUnpin(thread)` props. The row calls them from `onContextMenu` and from the Menu key and Shift+F10. The pane stays presentational. The subagent-requests block moves to its own file to keep the pane under the line limit.
3. `ProjectWorkspaceSurface.tsx`: one hook instance for the pane, wired to both props.
4. A headless check in `apps/web/tests/project-workspace/` with a pinned topic in the fixture.

Rejected: one hook instance per row (hundreds of rows, each subscribing to settings and projects).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Rename from a list row → left out; the heading of the open thread renames (reversible).
- D-02 The Unpin button shows only in the Topics pane, where pinned state is shown at all (reversible).
### Open
- none

## Tasks

### T-01 Menu hook opens for any thread
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useThreadActionMenu.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useThreadActionMenu.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadActionMenu.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadActionMenu.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run --project unit src/hooks/useThreadActionMenu.test.ts src/components/threadActionMenu.logic.test.ts

### T-02 Pane rows open the menu and unpin
- AC: AC-01, AC-02, AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadRowRequests.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/handoff.css | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run --project unit src/components/studio/shell/ThreadsPane.test.tsx

### T-03 Project workspace wires the menu; headless check
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.test-fixtures.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/unpin-check.mjs | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node tests/project-workspace/unpin-check.mjs
