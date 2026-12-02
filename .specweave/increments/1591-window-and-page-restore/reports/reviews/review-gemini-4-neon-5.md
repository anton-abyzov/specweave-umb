<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=8ad73fe68f10f3d4afcfd76b3a6948ca4944a0f8 head=e6c82ace998419d7e4fecea5a213911551dbb1bd at=2026-12-02T05:04:59.417Z -->
# Review — 1591 Window and Page Restore (Round 4)
Verdict: ship

- Increment: `1591-window-and-page-restore`
- Repository: `anton-abyzov/specwithcode`
- Reviewed commit: `e6c82ace998419d7e4fecea5a213911551dbb1bd` (PR #1196)
- Previous reviewed commit: `66d8241e5d8748a1a0f00d0251bf3c8c23fffcd8` (Round 3)
- Scope: PR #1196 (`apps/desktop/src/window/DesktopWindow.ts`, `apps/desktop/src/window/DesktopWindow.test.ts`, `apps/web/src/routes/design.$designKey.tsx`, `apps/web/src/routes/design.systems.$systemKey.tsx`, `apps/web/src/routes/-designRestoreRoutes.test.ts`)

## Round 3 Findings Status

| Round 3 Finding | Severity | Status at `e6c82ace9` | Notes |
| --- | --- | --- | --- |
| 1. `applyingFallbackMaximize` permanently blocks persistence after late display arrival or ignored `maximize()` | Major | **Fixed** | `settleFallbackMaximize()` (`DesktopWindow.ts:747-758`) drops the `!window.isMaximized()` gate so ignored/async maximize settles after 1500 ms; `onDisplayAdded` (`DesktopWindow.ts:1259`) clears fallback settle state; both paths are covered in `DesktopWindow.test.ts:1450-1541`. See Minor finding below for a narrow side effect of calling `settleFallbackMaximize()` inside `onDisplayAdded`. |
| 2. Premature redirect on restored Design / Design System pages during cold start or slow remote snapshot | Major | **Fixed** | Both `design.$designKey.tsx:48` and `design.systems.$systemKey.tsx:33` now gate on `useAllEnvironmentProjectSnapshotsReady()` (`apps/web/src/state/shell.ts:159-190`), which waits for catalog readiness, the primary connection target, and live snapshots across enabled environments. `shouldRedirectMissingRestoredSystem` (`design.systems.$systemKey.tsx:11-24`) restricts the `environmentId === null` redirect to `decoded.owner.kind === "project"` so Playground design systems wait for `primaryEnvironmentId`. |
| 3. Stale `maximized: true` persisted on quit, update restart, or `concealWindow` within 1500 ms of unmaximize | Minor | **Fixed** | `flushBoundsPersist` (`DesktopWindow.ts:911-914`), `concealWindow` (`DesktopWindow.ts:1114-1117`), and `window.on("close")` (`DesktopWindow.ts:1163-1166`) reconcile `windowedMaximized = window.isMaximized()` and clear `fullScreenTransitionMaximizedPending` when not effectively full screen before persisting. |
| 4. Pending maximize settle / full-screen transition timers not stopped on `"closed"` | Minor | **Fixed** | `window.on("closed")` (`DesktopWindow.ts:1445-1446`) now calls `stopFullScreenTransitionMaximized()` and `stopFallbackMaximizeSettle()`. |
| 5. Transient `"Project not on this machine"` flash before connect and missing design-restore route tests | Minor | **Fixed** | Both `design.$designKey.tsx:118-129` and `design.systems.$systemKey.tsx:84-95` render `"Connecting"` until `decoded.owner.kind === "project" && projectSnapshotsReady`. Redirect predicates are covered in `apps/web/src/routes/-designRestoreRoutes.test.ts:1-37` alongside `shell.test.ts`. |

## New Findings

### 1. Minor — `onDisplayAdded` calls `settleFallbackMaximize()`, which can clobber `windowedMaximized` back to `false` before `requestSavedFullScreen()`
- Location: `apps/desktop/src/window/DesktopWindow.ts:1255-1263` (interacting with `DesktopWindow.ts:747-758` and `DesktopWindow.ts:692-702`)
- Reachable scenario:
  1. A window is saved in native full screen on an external display with an underlying maximized state (`mainWindowFullScreen: true`, `mainWindowMaximized: true`, `mainWindowDisplay: <external>`).
  2. The app launches while that external display is asleep or unplugged, setting `applyingFallbackMaximize = true` and `boundsPersistenceEnabled = false` (`DesktopWindow.ts:735-739`).
  3. The external display wakes up and emits `display-added` or `display-metrics-changed` before fallback maximize has settled (either before `ready-to-show` while hidden, or within the 1500 ms settle window after reveal while `window.maximize()` is asynchronous).
  4. `onDisplayAdded` calls `window.maximize()` (`DesktopWindow.ts:1255`), sets `windowedMaximized = true` (`DesktopWindow.ts:1256`), enables persistence (`DesktopWindow.ts:1258`), and then calls `settleFallbackMaximize()` (`DesktopWindow.ts:1259`) **before** `requestSavedFullScreen()` (`DesktopWindow.ts:1261`).
  5. Inside `settleFallbackMaximize()`, `readMaximized()` (`DesktopWindow.ts:752`) runs while `isEffectivelyFullScreen()` is still `false`. Because Electron does not synchronously flip `window.isMaximized()` to `true` on a hidden window or async maximize, `readMaximized()` reads `false` and overwrites `windowedMaximized = false` (`DesktopWindow.ts:699`).
  6. Line 1261 then calls `requestSavedFullScreen()`, setting `fullScreenRestoreFiber` so `isEffectivelyFullScreen()` becomes `true` immediately. Subsequent `readMaximized()` calls return the clobbered `false`, so `"enter-full-screen"` persists `mainWindowMaximized: false` instead of `true`.
- Why Minor: Only affects the underlying `maximized: true` flag (not display, bounds, or full-screen restore, and not future persistence) and only when a missing external display reconnects inside the pre-settle window for a maximized-then-full-screen window whose `maximize()` does not settle synchronously.
- Recommended follow-up: In `onDisplayAdded` (`DesktopWindow.ts:1259`), clear fallback state directly (`applyingFallbackMaximize = false; stopFallbackMaximizeSettle();`) instead of calling `settleFallbackMaximize()`, since `onDisplayAdded` has already exited fallback mode and restored `windowedMaximized = spec.persisted.maximized`.

## Acceptance Criteria Check

- **AC-01**: **Pass** — Missing-display full-screen fallback opens maximized, keeps the saved full-screen display, moves back and re-enters full screen on `display-added` or `display-metrics-changed`, and settles `applyingFallbackMaximize` cleanly when `maximize()` is ignored or the saved display arrives early (`DesktopWindow.ts:747-758,1250-1265`).
- **AC-02**: **Pass** — Maximized-under-full-screen state is preserved across restarts and native full-screen transitions, and quick unmaximize-then-quit/close/conceal reconciles `windowedMaximized` before saving (`DesktopWindow.ts:911-914,1114-1117,1163-1166`). Only the narrow Minor edge case in Finding 1 remains when a missing external display reconnects before fallback maximize settles with async `window.maximize()`.
- **AC-03**: **Pass** — Quit/relaunch/update-install teardown freezes saves after the initial flush (`flushBoundsPersist` reconciles pending unmaximize before saving), ignores subsequent close/leave-full-screen events, and resumes saving if an install fails.
- **AC-04**: **Pass** — Restored routes (including Design and Design System pages, both project-owned and Playground) reopen cleanly without premature redirect, while excluded/non-main windows keep their own routes.
- **AC-05**: **Pass** — Restored Design and Design System routes now gate missing-project redirects on `useAllEnvironmentProjectSnapshotsReady()` (waiting for catalog readiness, the primary target, and live snapshots across enabled hosts) and wait for `primaryEnvironmentId` on Playground systems, rendering `"Connecting"` instead of flashing `"Project not on this machine"` (`design.$designKey.tsx:48,118-129`, `design.systems.$systemKey.tsx:11-24,33,84-95`).
- **AC-06**: **Pass** — Desktop and web unit tests cover the touched paths (`DesktopWindow.test.ts:1450-1541`, `-designRestoreRoutes.test.ts:1-37`, `shell.test.ts`), and PR #1196 (`e6c82ace998419d7e4fecea5a213911551dbb1bd`) merged with CI green.
