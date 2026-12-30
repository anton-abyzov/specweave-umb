# Snapshots waiting when Persi closes attach on the next launch

## Problem

A snapshot that is captured but not yet saved to a draft stays on disk. `docs/user/snap-shot.md` says it "survives closing the app mid-way and is attached on the next launch". Since 1.0.110 (`10febfaf6f`, increment 1016 T-11) it does not.

T-11 ties each capture to the window that asked for it. That link lives only in memory (`apps/desktop/src/window/DesktopWindow.ts`, `snapShotWindows`). After a restart the map is empty, and `listPendingSnapShots` in `apps/desktop/src/ipc/methods/snapShot.ts` returns only captures whose window is known. So the capture is never listed, attached or removed. The same happens when the window that asked closes while the app keeps running.

The files stay in the app's `snap-shots` folder: a PNG and a JSON file that can hold the captured window's accessibility text. The person cannot see them, and no cleanup removes them.

Found by reading the code on December 29, 2026, while closing 1016. It was not reproduced in a running app. A test on main (`apps/desktop/src/ipc/methods/snapShot.test.ts`) asserts that a capture without a known window is not listed.

The closing review of 1016 found three more defects in the same code, each confirmed by reading and not reproduced:

- With `snapShotAnimations` off, `DesktopSnapShot.ts` calls `desktopWindow.activate`. That brings the main window forward, or opens a new one, although the capture goes to the project window that asked for it. `destinationWindow` has the same mistake.
- When no app window is open, the window created for `started` is not recorded as the owner until `ready`, so an early animation call from it is refused.
- `SnapShotCoordinator.tsx` clears the remembered pane only on project routes. Choosing the coordinator pane, visiting a chat outside any project and returning to the project's thread can send the next capture to the coordinator instead of the thread.

## Scope

In: getting back captures that wait on disk after a restart or after their window closed; removing the ones nobody can use; the three defects from the 1016 review.

Out: capture quality, the shortcut, preview annotations.

## Acceptance Criteria

- [x] AC-01: A capture that was waiting when Persi closed is offered on the next launch and attached once. It is not sent into an unrelated conversation without the person seeing it.
- [x] AC-02: A capture whose window closed while Persi keeps running can be recovered in the same way. Until then no other window can read or remove it.
- [x] AC-03: A test keeps the capture's two files when the window that asked closes, and a restart test starts with files on disk and an empty window list.
- [x] AC-04: Waiting captures that are not recovered are removed after a stated time, image and text together. The user guide states the behaviour and the time.
- [x] AC-05: With animations off, the window that asked for the capture comes forward, and no other window is revealed or created while it is open.
- [x] AC-06: A capture taken with no app window open belongs to the window created for it from the first event on. A failed capture leaves no owner entry behind.
- [x] AC-07: Visiting a chat outside any project clears the remembered pane, so the next capture on the project page goes to the thread shown there. A test fails on the code of December 29, 2026.

## Approach

When the main window lists waiting captures, include those with no known window and make that window their owner. Keep today's rule for captures whose window is open. Show a recovered capture as an offer instead of attaching it silently, because the conversation it was meant for may not be the open one.

## Decisions

### Asked

- none

### Defaulted (change any before sw-do)

- D-01 A recovered capture is offered, not attached silently.
- D-02 Waiting captures are removed after 7 days.
- D-03 A capture is offered once before it is deleted. After 7 days, one that a window can list goes only if its offer has been on screen in front of the person, in any run. That is noted on disk beside the capture, so it survives a restart or a crash. Choosing Attach clears the note. Leftovers no window can list still go by age alone.

### Open

- none

## Tasks

### T-01 Recover and expire waiting captures

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/snapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/snapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.test.ts, repositories/anton-abyzov/specwithcode/docs/user/snap-shot.md, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/DesktopIpcHandlers.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/ipc/methods/snapShot.test.ts apps/desktop/src/window/DesktopWindow.test.ts apps/desktop/src/snapShot/DesktopSnapShot.test.ts apps/web/src/components/desktop/SnapShotCoordinator.test.ts

### T-02 Reveal the right window and forget a stale pane choice

- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/snapShot/DesktopSnapShot.test.ts apps/desktop/src/window/DesktopWindow.test.ts apps/web/src/components/desktop/SnapShotCoordinator.test.ts
