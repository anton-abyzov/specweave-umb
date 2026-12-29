# Snapshots waiting when Persi closes attach on the next launch

## Problem

A snapshot that is captured but not yet saved to a draft stays on disk. `docs/user/snap-shot.md` says it "survives closing the app mid-way and is attached on the next launch". Since 1.0.110 (`10febfaf6f`, increment 1016 T-11) it does not.

T-11 ties each capture to the window that asked for it. That link lives only in memory (`apps/desktop/src/window/DesktopWindow.ts`, `snapShotWindows`). After a restart the map is empty, and `listPendingSnapShots` in `apps/desktop/src/ipc/methods/snapShot.ts` returns only captures whose window is known. So the capture is never listed, attached or removed. The same happens when the window that asked closes while the app keeps running.

The files stay in the app's `snap-shots` folder: a PNG and a JSON file that can hold the captured window's accessibility text. The person cannot see them, and no cleanup removes them.

Found by reading the code on December 29, 2026, while closing 1016. It was not reproduced in a running app. A test on main (`apps/desktop/src/ipc/methods/snapShot.test.ts`) asserts that a capture without a known window is not listed.

## Scope

In: getting back captures that wait on disk after a restart or after their window closed; removing the ones nobody can use.

Out: capture quality, the shortcut, preview annotations, and where a new capture goes while its window is open (1016).

## Acceptance Criteria

- [ ] AC-01: A capture that was waiting when Persi closed is offered on the next launch and attached once. It is not sent into an unrelated conversation without the person seeing it.
- [ ] AC-02: A capture whose window closed while Persi keeps running can be recovered in the same way. Until then no other window can read or remove it.
- [ ] AC-03: A test keeps the capture's two files when the window that asked closes, and a restart test starts with files on disk and an empty window list.
- [ ] AC-04: Waiting captures that are not recovered are removed after a stated time, image and text together. The user guide states the behaviour and the time.

## Approach

When the main window lists waiting captures, include those with no known window and make that window their owner. Keep today's rule for captures whose window is open. Show a recovered capture as an offer instead of attaching it silently, because the conversation it was meant for may not be the open one.

## Decisions

### Asked

- none

### Defaulted (change any before sw-do)

- D-01 A recovered capture is offered, not attached silently.
- D-02 Waiting captures are removed after 7 days.

### Open

- none

## Tasks

### T-01 Recover and expire waiting captures

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/snapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/snapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.test.ts, repositories/anton-abyzov/specwithcode/docs/user/snap-shot.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/ipc/methods/snapShot.test.ts apps/desktop/src/window/DesktopWindow.test.ts apps/desktop/src/snapShot/DesktopSnapShot.test.ts apps/web/src/components/desktop/SnapShotCoordinator.test.ts
