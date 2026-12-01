<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=8ad73fe68f10f3d4afcfd76b3a6948ca4944a0f8 head=66d8241e5d8748a1a0f00d0251bf3c8c23fffcd8 at=2026-12-01T16:44:34.740Z -->
# Review of 1591-window-and-page-restore (Round 3)
Verdict: fix first

Reviewed commit: `66d8241e5d8748a1a0f00d0251bf3c8c23fffcd8` (PR #1183, base: `4bc67676311f416d12d25cd45def18763c0094f7`)

## Round 2 findings status

| Round 2 # | Area | Status at `66d8241e5` |
| --- | --- | --- |
| 1 (Major) | Fallback maximize guard cleared before post-reveal `window.maximize()` retry (`DesktopWindow.ts`) | **Partially fixed; new regression** — resize-during-maximize wipe is fixed, but `applyingFallbackMaximize` can now remain `true` permanently after `onDisplayAdded` or a non-maximizing WM (Major 1 below) |
| 2 (Major) | Full-screen transition timer / cleanup (`DesktopWindow.ts`) | **Partially fixed** — added `isDestroyed()` guard, post-expiry `scheduleBoundsPersist()`, and `"close"` cleanup, but still relies on a 1500ms timer with a stale `maximized: true` flush race on quit/update/conceal and missing `"closed"` cleanup (Minor 1, Minor 2 below) |
| 3 (Major) | `design.$designKey.tsx` redirects moved designs and unloaded projects | **Partially fixed** — `loaded.movedTo === null` fixes the moved-design race, but unloaded-project detection uses `useAllEnvironmentShellsBootstrapped()`, which latches `true` prematurely on cold launch and with offline remote hosts (Major 2 below) |
| 4 (Major) | `design.systems.$systemKey.tsx` redirects while projects/primary are still loading | **Not fixed** — uses `useAllEnvironmentShellsBootstrapped()` alone and applies the `environmentId === null` redirect to Playground systems as well (Major 2, Minor 3 below) |
| 5 (Minor) | Double `decodeURI` in `trackLastLocation` (`lastSessionLocation.ts`) | **Fixed** — `trackLastLocation` now compares `pathnameOf(toLocation.href)` directly, with spaces and `%25` unit tests |
| 6 (Minor) | Missing tests for Round 2 desktop edge cases (`DesktopWindow.test.ts`) | **Partially fixed** — pre-show dropped maximize and late display arrival are tested, but post-`displayAdded` persistence and quit-within-deferral are still untested |
| 7 (Minor) | Missing route-level restore tests for Design / Design System | **Not fixed** — no route-level tests added for `design.$designKey.tsx` or `design.systems.$systemKey.tsx` (Minor 3 below) |
| 8 (Minor) | `restoreThread=true` remains in URL after restore | **Accepted** — verified `response-2.md` against `useProjectPaneSelection.ts:178-184` and `projectReturnNavigation.ts:51,65`; `restoreThread=true` must remain until `threadsLoaded` settles so missing threads close cleanly without an error banner, and keeping it until the next thread switch matches existing sidebar-return behavior |

---

## Major findings

### 1. `applyingFallbackMaximize` permanently blocks bounds and mode persistence after late display arrival or when `window.maximize()` does not settle as maximized
- **Location**: `apps/desktop/src/window/DesktopWindow.ts:747-771, 870, 1226-1253`
- **Problem**: When a window saved in full screen opens maximized on a fallback display, `applyingFallbackMaximize` starts `true` (`lines 735-739`), and `scheduleBoundsPersist()` returns early whenever `applyingFallbackMaximize` is `true` (`line 870`). Two concrete paths leave `applyingFallbackMaximize` stuck at `true` permanently:
  1. **Late saved display wake-up (`onDisplayAdded`, `lines 1226-1253`)**: If the saved display wakes up before the fallback maximize settles (before `ready-to-show`, or after `ready-to-show` while the 1500ms `fallbackMaximizeSettleFiber` is pending because pre-show `maximize()` was dropped or async — the exact scenario tested in `DesktopWindow.test.ts:1070-1122`), `onDisplayAdded` unmaximizes the window (`line 1242`), moves it to the saved bounds (`line 1243`), sets `boundsPersistenceEnabled = true` (`line 1247`), and calls `requestSavedFullScreen()` (`line 1250`), **without clearing `applyingFallbackMaximize = false` or calling `stopFallbackMaximizeSettle()`**. When the saved window had `spec.persisted.maximized === false`, `window.isMaximized()` is now `false`; when the 1500ms timer later runs `settleFallbackMaximize()` (`line 766`), `line 748` (`if (!applyingFallbackMaximize || window.isDestroyed() || !window.isMaximized()) return;`) returns early without clearing `applyingFallbackMaximize`. Every subsequent move, resize, or full-screen change is silently dropped by `line 870` for the rest of the session.
  2. **WM ignores `maximize()` or user acts before settle (`lines 747-771`)**: `startFallbackMaximizeSettle()` schedules a 1500ms timeout that calls `settleFallbackMaximize()`, which bails if `!window.isMaximized()`. On tiling window managers (or if the user unmaximizes/drags the window before maximize settles), the timeout exits early, clears `fallbackMaximizeSettleFiber = undefined`, and leaves `applyingFallbackMaximize = true` permanently, disabling all persistence for that window.
- **Fix**:
  - In `onDisplayAdded` (`DesktopWindow.ts:1226-1253`), immediately set `applyingFallbackMaximize = false` and call `stopFallbackMaximizeSettle()`.
  - In `startFallbackMaximizeSettle()` (`DesktopWindow.ts:759-771`), when the 1500ms timeout expires, settle unconditionally (`applyingFallbackMaximize = false`, capturing the current bounds/mode/display as the fallback baseline if `!boundsPersistenceEnabled`) instead of returning early on `!window.isMaximized()`.
  - Add unit tests in `DesktopWindow.test.ts` verifying that moving/resizing/leaving full screen after `onDisplayAdded` (when fallback maximize had not yet settled) and after a dropped/ignored `maximize()` still persists new bounds.

### 2. `useAllEnvironmentShellsBootstrapped()` settles prematurely on cold launch and with offline remote hosts, redirecting valid restored Design and Design System pages to `/`
- **Location**: `apps/web/src/routes/design.$designKey.tsx:39, 67-83`, `apps/web/src/routes/design.systems.$systemKey.tsx:18, 49-57`, `apps/web/src/state/shell.ts:41-71`, `packages/client-runtime/src/state/connections.ts:46-70`
- **Problem**: Both routes gate their missing-owner redirect on `shellsBootstrapped` (`useAllEnvironmentShellsBootstrapped()`):
  - `design.$designKey.tsx:76-82`: redirects to `/` when `isRestoredStart() && decoded?.owner.kind === "project" && shellsBootstrapped && environmentId === null`.
  - `design.systems.$systemKey.tsx:50-56`: redirects to `/` when `isRestoredStart() && (decoded === null || (shellsBootstrapped && environmentId === null))`.

  `useAllEnvironmentShellsBootstrapped()` cannot be used alone to decide that a project or environment is absent for three reasons:
  1. **Immediate cold-start latch (`connections.ts:46-70` + `shell.ts:41-71`)**: `environmentCatalog.catalogAtom` is created with `{ initialValue: EMPTY_ENVIRONMENT_CATALOG_STATE }` (`{ isReady: false, entries: new Map() }`). Because Effect stream atoms with `initialValue` start as `AsyncResult.success(initialValue)` (with `waiting: true`), `AsyncResult.value(get(input.catalogAtom))` at `shell.ts:43` immediately returns `Option.some({ isReady: false, entries: new Map() })`, not `Option.none()`. `createAllEnvironmentShellsBootstrappedAtom` checks neither `catalog.value.isReady` nor primary-environment registration, so `enabledEnvironmentIds(catalog.value)` is empty, the loop runs zero times, it returns `true`, and `line 42` (`if (Option.getOrElse(get.self<boolean>(), () => false)) return true;`) **permanently latches `true`**. Even after `isReady` turns `true`, persisted entries can emit before primary discovery registers the local environment (as documented in `shell.ts:166-176` and `ProjectWorkspace.tsx:322-329`). On cold launch restoring any valid project design, project design system, or Playground design system, `environmentId` is `null` on mount while `shellsBootstrapped` is already `true`, immediately redirecting the user to `/`.
  2. **Playground design systems redirected on startup (`design.systems.$systemKey.tsx:53`)**: Unlike `design.$designKey.tsx:77` (which restricts the `environmentId === null` redirect to `decoded?.owner.kind === "project"`), `design.systems.$systemKey.tsx:53` has no owner-kind guard. For a Playground design system, `environmentId` is `primaryEnvironmentId`; before the primary environment connects, `environmentId === null`, so valid restored Playground design systems redirect to `/` instead of waiting for `primaryEnvironmentId`.
  3. **Offline or slow paired remote machine (`shellBootstrap.ts:10-35`)**: Even after primary startup, `allEnvironmentShellsBootstrappedAtom` intentionally settles to `true` when a paired remote host is offline or slow past `BOOTSTRAP_ATTEMPTS`. A restored design or design system belonging to a project on that remote host has `environmentId === null` and is erroneously redirected to `/`.
- **Fix**:
  - For project-owned designs and design systems, gate the missing-project redirect on `useAllEnvironmentProjectSnapshotsReady()` (`apps/web/src/state/shell.ts:159-190`) — or the full `ProjectWorkspace.tsx:326-345` readiness check (`environmentCatalogReady`, `primaryEnvironmentId !== null`, live snapshots, and no unreachable remote hosts) — never `useAllEnvironmentShellsBootstrapped()` alone.
  - In `design.systems.$systemKey.tsx:53`, restrict the `environmentId === null` redirect to `decoded.owner.kind === "project"` (matching `design.$designKey.tsx:77`), so restored Playground design systems wait for `primaryEnvironmentId` instead of redirecting while connecting.

---

## Minor findings

### 3. Full-screen transition deferral is still a 1500ms timer and can persist stale `maximized: true` on quit, update restart, or `concealWindow`
- **Location**: `apps/desktop/src/window/DesktopWindow.ts:659-702, 909-916, 1107-1114`, `apps/desktop/src/updates/DesktopUpdates.ts:1082-1087`
- **Problem**: Contrary to `response-2.md` (which described replacing the timer-only state with event-bounded transition handling), `DesktopWindow.ts:677` still uses `Effect.sleep(1500)` to defer clearing `windowedMaximized` after `"unmaximize"` / `"resize"`. If a user unmaximizes a maximized window and within 1500ms triggers an update restart (`DesktopUpdates.ts:1082-1087` sets `quitting = true` and calls `flushMainWindowBounds` before destroying windows), quits (`before-quit` -> `flushMainWindowBounds`), or hides the window (`concealWindow` at `DesktopWindow.ts:1107-1114`), neither `flushBoundsPersist` nor `concealWindow` reconciles `fullScreenTransitionMaximizedPending`. `readMaximized()` (`lines 693-696`) therefore returns the stale `windowedMaximized === true`, persisting `maximized: true` even though the window was unmaximized.
- **Fix**: In `flushBoundsPersist` and `concealWindow`, if `fullScreenTransitionMaximizedPending` is `true` and `!window.isFullScreen()`, reconcile `windowedMaximized = window.isMaximized()` and call `stopFullScreenTransitionMaximized()` before persisting.

### 4. `stopFullScreenTransitionMaximized()` and `stopFallbackMaximizeSettle()` are not called on `window.on("closed")`
- **Location**: `apps/desktop/src/window/DesktopWindow.ts:1154-1158, 1429-1456`
- **Problem**: Both helpers are invoked only in `window.on("close")`. When a window is torn down via `window.destroy()` (e.g., updater quit as noted in `DesktopUpdates.ts:1085`), `"close"` does not fire and only `"closed"` runs, leaving both timers alive until expiry.
- **Fix**: Call `stopFullScreenTransitionMaximized()` and `stopFallbackMaximizeSettle()` in `window.on("closed")` alongside `clearBoundsPersist()` and `stopFullScreenRestore()`.

### 5. `design.systems.$systemKey.tsx` flashes `"Project not on this machine"` while loading, and Design / Design System restore routes lack route-level tests
- **Location**: `apps/web/src/routes/design.systems.$systemKey.tsx:66-75`
- **Problem**:
  1. Once Major 2 is fixed so `design.systems.$systemKey.tsx` waits for project snapshots before redirecting, `lines 66-72` immediately render `"Project not on this machine"` whenever `decoded.owner.kind === "project"` and `environmentId === null`, even while environments/projects are still loading (compare `ProjectWorkspace.tsx:350-363`, which shows a loading state until hosts answer).
  2. Neither `design.$designKey.tsx` nor `design.systems.$systemKey.tsx` has route-level tests covering cold-start unready catalog, offline remote hosts, moved designs, or deleted designs/systems — which allowed Major 2 to ship without test failure.
- **Fix**: Render a loading state in `design.systems.$systemKey.tsx` while project snapshots are not ready, and add route-level tests for `design.$designKey.tsx` and `design.systems.$systemKey.tsx` covering cold-start restore, offline remote host, moved design, and deleted design/system fallback.

---

## Acceptance Criteria Check

| AC | Status | Notes |
| --- | --- | --- |
| **AC-01** | **Fail** | Fallback maximize on missing display works initially, but late display arrival before settle (`onDisplayAdded`) or an ignored `maximize()` leaves `applyingFallbackMaximize = true` permanently, breaking subsequent persistence (Major 1). |
| **AC-02** | **Fail** | Post-restore full-screen/maximized changes can be dropped after late display arrival (Major 1), and unmaximizing within 1500ms of quit/update/conceal persists stale `maximized: true` (Minor 1). |
| **AC-03** | **Pass with minor caveat** | Quit teardown skips close-flush and failed update installs resume saving, though `flushMainWindowBounds` within 1500ms of unmaximize saves stale `maximized: true` (Minor 1). |
| **AC-04** | **Fail** | Restored project Design, project Design System, and Playground Design System routes are prematurely redirected to `/` on cold launch because `useAllEnvironmentShellsBootstrapped()` latches `true` before catalog/primary/projects load (Major 2). |
| **AC-05** | **Fail** | Violates *"decided only after the app has finished loading, and never while it is still loading"*: Design and Design System routes decide missing-owner fallback before catalog/primary/remote project snapshots load (Major 2). |
| **AC-06** | **Fail** | Missing tests for post-`displayAdded` persistence (Major 1), quit-within-deferral (Minor 1), and Design / Design System route restoration (Major 2, Minor 3). |
