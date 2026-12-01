# Window state and the last open page come back after an update restart

## Problem

The owner, December 1, 2026: "A lot of times after updates, again, the window was maximized but no longer in maximized mode. Also, after restart, ideally, it would be great to reopen the same chat where the user was ... in the same project, the same thread (if it was opened), or the same page."

"Again": PR #391 (`3c3d13c39`, November 14, 2026, "Restore full screen after update restarts: macOS drops the first request") added retries for full screen. The window code has barely changed since (`git log 3c3d13c39..origin/main -- apps/desktop/src/window/`), so the gap is in what #391 did not cover:

1. Full screen comes back only when its saved monitor is connected at launch (`DesktopWindow.ts` `restoreFullScreen`). Otherwise the window opens as a plain window and waits for a `display-added` event.
2. A full-screen save records `maximized: false`, because Electron reports `isMaximized()` false in full screen. So when full screen is not restored, nothing makes the window big again.
3. The wait listens only to `display-added`. A monitor that reports its final size later, through `display-metrics-changed`, is never matched.
4. Automatic updates install when the machine is quiet, which is often while the external monitor sleeps. macOS drops a sleeping external monitor from the screen list, so the relaunch hits case 1. That fits "a lot of times after updates".

Evidence on M5: `~/.specwithcode/userdata/desktop-settings.json` holds `mainWindowFullScreen: true` on display 3 (2048x1152 at x -2048) with normal bounds 1100x780 and no maximized flag. Right now only the built-in display is connected (CGGetActiveDisplayList), so the next launch opens a plain 1100x780 window. The retained desktop trace covers about 6.5 hours and has no launch in it, so the exact launch the owner saw is not in the logs.

Second ask: every launch opens `studio://app/` with no route, so the main window lands on Overview whatever was on screen before.

## Scope

In: main and project window placement on macOS, Windows and Linux (X11 and XWayland; native Wayland reports no position). The last page of the main window is reopened on launch, with fallbacks.

Out: reopening extra project windows that were open at quit; scroll position inside a thread; the hosted web app in a browser.

## Acceptance Criteria

- [ ] AC-01: A window saved in full screen whose saved monitor is missing at launch opens maximized on the display it lands on. Its saved full screen and monitor are kept. When that monitor appears, through `display-added` or `display-metrics-changed`, the window moves there and goes back into full screen.
- [ ] AC-02: A window that was maximized when it entered full screen is saved as maximized as well as full screen. After a restart it is maximized under full screen, so leaving full screen, or a full-screen restore that cannot happen, leaves it maximized.
- [ ] AC-03: Once a quit has begun (Quit, an update install or a relaunch), a window closing does not save its placement again. The placement saved when the quit began is the one the next launch reads. An update install that fails and keeps the app running saves changes again.
- [ ] AC-04: After any restart, including an update restart, the main window opens what was on screen: the same project with the same open thread, the same thread, or the same page (a Settings section, Usage, Pull requests, Status, Releases, Design). A reload or a launch that already names a route keeps that route. Pairing, Connect, Welcome, screen viewers and installed page windows are never saved or reopened, and project windows keep their own project.
- [ ] AC-05: When the saved place is gone, the window falls back instead of showing a problem page. A thread that no longer exists opens its project, or Overview. A project that is gone opens Overview. The fallback is decided only after the app has finished loading, and never while it is still loading.
- [ ] AC-06: Unit tests cover AC-01 to AC-05, the desktop and web suites for the touched files pass, and the app PR is merged with CI green.

## Approach

Desktop (`apps/desktop/src/window/`):
- `windowPlacement.ts` gets a pure `resolveRestoreMode(saved, placement)` that returns `{ fullScreen, maximized }` for a launch: full screen only on the saved monitor, else maximized when it was full screen or maximized. AC-01, AC-02.
- `DesktopWindow.ts` uses it at reveal. It saves `maximized` as the state before full screen while in full screen, adds `display-metrics-changed` to the late-monitor wait, and skips the `close` flush once the app is quitting (`DesktopState.quitting`, which is already set by every quit path, the update install included, and cleared when an install fails). The file is already over 1,500 lines, so the logic goes into `windowPlacement.ts` and `DesktopWindow.ts` grows as little as possible.

Web (`apps/web/src/`):
- A new `lib/lastSessionLocation.ts` records the main window's route (path, search and hash) in localStorage (`studio:last-location:v1`) after each resolved navigation, skipping routes that must not reopen. The origin `studio://app` is the same across versions, and `projectReturnNavigation.ts` already keeps project returns this way.
- `main.tsx` puts the saved route into the hash before the router is created, only in the desktop main window (`getWindowRole() === "main"`) and only when the launch hash is empty. A project route gets `restoreThread=true`, so the existing thread correction (`useProjectPaneSelection`) handles a thread that is gone.
- `ThreadRouteView.tsx` and `ProjectWorkspace.tsx` fall back for a restored start, as AC-05 describes, once loading has finished (`bootstrapComplete`, hosts answered).

Rejected: storing the route in the desktop main process. It needs a new IPC method and gains nothing, since the renderer origin is stable. Also rejected: reopening full screen on whatever monitor the window lands on. On macOS that creates a full-screen Space on the laptop, which then has to be left and moved when the monitor returns.

Risk: the live M5 app hosts this thread, so no restart of it is used as a test. Placement is proven by unit tests with the Electron fakes that #391 used.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Full screen whose monitor is missing at launch → maximized on the current display until that monitor returns (reversible; full screen on the wrong monitor is the alternative).
- D-02: The last page is reopened on every launch, not only after updates (the owner said "after restart").
- D-03: The last page is kept per machine in the main window's storage; it does not follow the person to other machines.
### Open
- none

## Tasks

### T-01 Window mode restore when the monitor is missing, maximized under full screen, no save while closing for a quit
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/windowPlacement.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/windowPlacement.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-02 Reopen the last page in the main window, with fallbacks
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/lastSessionLocation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/lastSessionLocation.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadRouteView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.tsx | Test: `pnpm --dir apps/web exec vp test run src/lib/lastSessionLocation.test.ts`

### T-03 PR, CI, merge and hand the merge commit to the release thread
- AC: AC-06 | Files: .specweave/increments/1591-window-and-page-restore/reports/delivery.md | Test: `gh pr checks <n> --repo anton-abyzov/specwithcode`

### T-04 Protect fallback maximize and enter-full-screen transition state
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-05 Keep waiting for a saved monitor until the fallback is superseded
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-06 Preserve window placement during quit teardown
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-07 Normalize restored pathnames and remove stale restore markers
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/lastSessionLocation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/lastSessionLocation.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/main.tsx | Test: `pnpm --dir apps/web exec vp test run src/lib/lastSessionLocation.test.ts`

### T-08 Avoid remote-host fallback redirects before offline snapshots load
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.test.ts | Test: `pnpm --dir apps/web exec vp test run src/studio/projectCoordinatorMachine.test.ts src/lib/lastSessionLocation.test.ts`

### T-09 Fall back restored Design and Design System routes when deleted
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.$designKey.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.systems.$systemKey.tsx | Test: `pnpm --dir apps/web exec vp test run src/lib/lastSessionLocation.test.ts`

### T-10 Keep fallback maximize guarded until maximize and reveal settle
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-11 Replace timer-only full-screen deferral with event-bounded transition handling
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-12 Wait for bootstrap before restored Design System fallbacks
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.systems.$systemKey.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/lastSessionLocation.test.ts | Test: `pnpm --dir apps/web exec vp test run src/lib/lastSessionLocation.test.ts`

### T-13 Distinguish deleted, moved, and transient Design restore results
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.$designKey.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/lastSessionLocation.test.ts | Test: `pnpm --dir apps/web exec vp test run src/lib/lastSessionLocation.test.ts`

### T-14 Always settle fallback maximize before placement persistence
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-15 Restore Design and Design System routes only after hosts answer
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.$designKey.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.systems.$systemKey.tsx | Test: `pnpm --dir apps/web exec vp test run src/lib/lastSessionLocation.test.ts src/components/design/designKey.test.ts`

### T-16 Reconcile full-screen transition mode before quit and conceal saves
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-17 Stop maximize and transition timers on window destruction
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts | Test: `pnpm --dir apps/desktop exec vp test run src/window/windowPlacement.test.ts src/window/DesktopWindow.test.ts`

### T-18 Render loading states while restored design hosts load
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.$designKey.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.systems.$systemKey.tsx | Test: `pnpm --dir apps/web exec vp test run src/lib/lastSessionLocation.test.ts src/components/design/designKey.test.ts`
