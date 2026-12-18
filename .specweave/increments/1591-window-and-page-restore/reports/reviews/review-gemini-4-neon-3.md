<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=8ad73fe68f10f3d4afcfd76b3a6948ca4944a0f8 head=4bc67676311f416d12d25cd45def18763c0094f7 at=2026-12-01T15:49:08.544Z -->
# Review of 1591-window-and-page-restore (Round 2)
Verdict: fix first

Reviewed commit: `4bc67676311f416d12d25cd45def18763c0094f7` (base: `d8cea89c328a4b5a255425972be1e875b3ba54dc`)

## Round 1 findings status

| Round 1 # | Area | Status at `4bc676763` |
| --- | --- | --- |
| 1 (Major) | Fallback maximize race in `DesktopWindow.ts` | **Not fixed** (Finding 1 below) |
| 2 (Major) | Enter-full-screen overwrites `windowedMaximized` in `DesktopWindow.ts` | **Partially fixed; new regressions** (Finding 2 below) |
| 3 (Major) | 2-minute display-wait timeout in `DesktopWindow.ts` | **Fixed** (`SAVED_DISPLAY_WAIT_MS` and `waitFiber` removed) |
| 4 (Major) | Offline remote host redirects restored project in `ProjectWorkspace.tsx` | **Fixed** (Minor fleet-wide caveat in Finding 7) |
| 5 (Major) | Missing Design/Design System fallback & encoded pathnames | **Partially fixed; new startup regression** (Findings 3, 4, 5 below) |
| 6 (Minor) | Pre-reveal `maximizeOnReveal` stale in `DesktopWindow.ts` | **Fixed** |
| 7 (Minor) | `readMaximized()` called before freeze/quit guard in `DesktopWindow.ts` | **Fixed** |
| 8 (Minor) | `restoreThread=true` lingers in URL / storage | **Partially fixed** (stripped from storage; live URL caveat in Finding 8) |

---

## Major findings

### 1. Fallback maximize guard is cleared and baseline captured before the post-reveal `window.maximize()` retry
- **Location**: `apps/desktop/src/window/DesktopWindow.ts:731-735, 834-848, 1351-1375`
- **Problem**: `enterSavedFullScreen` sets `applyingFallbackMaximize = false` (line 1358) and snapshots `fallbackWindowMaximized = readMaximized()` (line 1362) **before** running the post-reveal retry `window.maximize()` (lines 1366-1373):
  ```ts
  const enterSavedFullScreen = Effect.sync(() => {
    applyingFallbackMaximize = false;
    const bounds = readPersistableBounds();
    if (bounds !== null) {
      fallbackWindowBounds = bounds;
      fallbackWindowMaximized = readMaximized();
      ...
    }
    if (
      maximizeOnReveal &&
      !window.isDestroyed() &&
      !window.isMaximized() &&
      !window.isFullScreen()
    ) {
      window.maximize();
    }
    if (fullScreenOnReveal) requestSavedFullScreen();
  });
  ```
- **Failure scenario (macOS / Linux X11)**:
  1. Window launches with a missing saved external monitor (`fullScreen: true`, `boundsPersistenceEnabled = false`, `applyingFallbackMaximize = true`).
  2. Pre-show `window.maximize()` (line 1352) is dropped by macOS (window not ordered in yet) or has not yet settled on X11 (`_NET_WM_STATE_MAXIMIZED` is asynchronous).
  3. On reveal, `enterSavedFullScreen` clears `applyingFallbackMaximize = false` and reads `fallbackWindowMaximized = false`.
  4. Line 1372 calls `window.maximize()` with `applyingFallbackMaximize` already `false`.
  5. When Electron emits `"maximize"` / `"resize"` as that retry succeeds, `scheduleBoundsPersist()` sees `readMaximized()` (`true`) !== `fallbackWindowMaximized` (`false`) (line 841), sets `boundsPersistenceEnabled = true` (line 848), overwrites the saved external monitor and `fullScreen: true` on disk, and causes `onDisplayAdded` (line 1186) to abort the late-monitor restore.
  6. Note that `apps/desktop/src/window/DesktopWindow.test.ts:1070-1116` did not catch this because `fakeWindow.maximize()` never flips `isMaximized()` to `true` or emits `"maximize"`, and `"resize"` was fired synchronously before reveal ran `enterSavedFullScreen`.
- **Fix**: Keep `applyingFallbackMaximize = true` across the post-reveal `window.maximize()` retry (and a brief settle window for asynchronous WM maximize on X11/macOS), capture `fallbackWindowBounds` / `fallbackWindowMaximized` **after** the maximize settles, and clear `applyingFallbackMaximize = false` only after recording that settled baseline. Update the test so `maximize()` actually sets `isMaximized = true` and emits `"maximize"`/`"resize"` on the post-reveal retry.

### 2. 500ms `deferMaximizeUpdateForFullScreenTransition` fails on macOS animations, throws on quick close, and drops fallback unmaximize
- **Location**: `apps/desktop/src/window/DesktopWindow.ts:655-698, 835-848, 1110-1126, 1390-1394`
- **Problem**: Three concrete defects stem from the 500ms deferral fiber:
  1. **Too short for macOS native full-screen animation**: Electron emits `"enter-full-screen"` on `NSWindowDidEnterFullScreenNotification` after the Space animation completes (~700-1000ms on macOS, longer under load). If `enter-full-screen` has not arrived within `Effect.sleep(500)` (line 677) and `window.isFullScreen()` is still false (or on Linux/Windows WMs with >500ms transitions), line 682 resets `fullScreenTransitionMaximizedPending = false` and sets `windowedMaximized = false` before `"enter-full-screen"` fires, losing `maximized: true`.
  2. **Destroyed-window defect and stale save on close within 500ms**: `window.on("closed")` (lines 1390-1394) does not call `stopFullScreenTransitionMaximized()`, and line 682 calls `isEffectivelyFullScreen()` / `window.isMaximized()` without checking `window.isDestroyed()`. Closing a window within 500ms of unmaximizing triggers an unhandled `TypeError: Object has been destroyed` fiber defect, and the `"close"` flush during those 500ms reads `readMaximized() === true`, persisting `maximized: true` for a window the user just unmaximized.
  3. **User unmaximize on a fallback maximized window is silently dropped**: When a fallback window opens maximized (`boundsPersistenceEnabled === false`, `fallbackWindowMaximized === true`) and the user unmaximizes it without changing its normal bounds, `"unmaximize"` sets `fullScreenTransitionMaximizedPending = true`, causing `scheduleBoundsPersist()` (line 841) to read `readMaximized() === true === fallbackWindowMaximized` and return early without enabling persistence. When the 500ms timer expires at line 682, it updates `windowedMaximized = false` but never calls `scheduleBoundsPersist()`. The user's unmaximize is never saved, and a waking external monitor still overrides their window.
- **Fix**:
  - Interrupt `fullScreenTransitionMaximizedFiber` in `window.on("closed")` (and guard line 682 with `if (window.isDestroyed()) return;`).
  - Rather than freezing `readMaximized()` to `true` during genuine unmaximizes (which breaks close-flush and fallback unmaximize detection), record a timestamped `lastMaximizedBeforeUnmaximize` (e.g. valid for ~1500-2000ms covering macOS Space transitions) and restore it inside `"enter-full-screen"` if the transition came directly from that unmaximize, while letting `"unmaximize"` itself update `windowedMaximized = false` normally (or re-running `scheduleBoundsPersist()` when the deferral expires and flushing true native state on `"close"`).

### 3. Restored Design System routes immediately redirect to Overview on startup before data loads
- **Location**: `apps/web/src/routes/design.systems.$systemKey.tsx:42-52`
- **Problem**:
  ```tsx
  const environmentId =
    decoded === null
      ? null
      : decoded.owner.kind === "project"
        ? (project?.environmentId ?? null)
        : primaryEnvironmentId;
  useEffect(() => {
    if (isRestoredStart() && (environmentId === null || decoded === null)) {
      void navigate({ to: "/", replace: true });
    }
  }, [decoded, environmentId, navigate]);
  ```
  On cold launch / update restart, the route mounts before the backend WebSocket bootstrap finishes: `projects` starts as `[]` and `primaryEnvironmentId` can initially be `null`. As a result, `environmentId` is `null` on initial mount for **every valid restored project Design System** (and Playground Design System before `primaryEnvironmentId` resolves). The `useEffect` immediately navigates to `/` with `replace: true` and overwrites `studio:last-location:v1` with `"/"`.
- **Impact**: Breaks AC-04 (valid `/design/systems/$systemKey` pages never restore after restart) and directly violates AC-05 ("The fallback is decided only after the app has finished loading, and never while it is still loading").
- **Fix**: Gate the `environmentId === null` fallback on `useBootstrapReady()` (and `unreachable.size === 0` for project-owned systems), just as `ProjectWorkspace.tsx` does. Only malformed `decoded === null` keys can redirect immediately.

### 4. Restored Design fallback mishandles deleted projects, moved Playground designs, and transient errors
- **Location**: `apps/web/src/routes/design.$designKey.tsx:50-73`
- **Problem**:
  1. **Deleted project leaves restored design stuck**: For a project design (`p.<projectId>.<designId>`) whose project was deleted, `project` is `null` after bootstrap, so `environmentId` is `null`. Line 64 checks `environmentId !== null`, so the fallback never fires and the restored window stays stuck on `"Project not on this machine"` (lines 84-90) instead of falling back to Overview (AC-05).
  2. **Moved Playground design races with redirect to Overview**: Per `apps/web/src/components/design/movedDesign.ts:1-5`, a Playground design moved into a project returns `DesignError` with `code: "not_found"` and `movedTo`. Both `loaded.notFound` and `loaded.error !== null` are true. Because line 67 checks `(loaded.notFound || loaded.error !== null)` without excluding `loaded.movedTo !== null` — and runs before `useMovedDesignRedirect(loaded.movedTo)` on line 73 — a restored moved design triggers `navigate({ to: "/", replace: true })` instead of following `movedTo` to its new project address.
  3. **Transient RPC errors redirect valid designs to Overview**: Checking `loaded.error !== null` falls back to `/` on temporary connection/RPC errors rather than only confirmed `loaded.notFound` (when `loaded.movedTo === null`).
- **Fix**:
  - When `decoded === null`, fall back immediately.
  - When `decoded.owner.kind === "project"` and `environmentId === null`, wait until `useBootstrapReady()` is true (and no remote host is unreachable) before falling back to `/`.
  - When `environmentId !== null`, fall back only on `loaded.notFound && loaded.movedTo === null` (not transient `loaded.error !== null`).

---

## Minor findings

### 5. `trackLastLocation` double-decodes `toLocation.href` and leaves encoded-path restoration untested
- **Location**: `apps/web/src/lib/lastSessionLocation.ts:64-72, 113-115, 134, 146-154`; `apps/web/src/lib/lastSessionLocation.test.ts:69-76`
- **Problem**: `pathnameOf(href)` already runs `decodeURI(pathname)` (line 68), and `trackLastLocation` wraps it in a second `decodeURI(pathnameOf(toLocation.href))` (line 148), while `restoreLastLocation` (line 134) calls `pathnameOf(href)` only once. A route containing a literal `%` (encoded as `%25`, e.g., `%2520`) decodes once in `restoredPathname` (`%20`) and twice in `hrefPathname` (` `), clearing `restoredPathname` on the first resolved navigation. In addition, `decodeURI` does not decode percent-encoded reserved characters (`%2F`, `%3A`) produced by `encodeURIComponent` in path params, `isRestoredStart(pathname)` compares raw `pathname` against decoded `restoredPathname`, and `lastSessionLocation.test.ts:69-76` never calls `trackLastLocation` or `isRestoredStart()`.
- **Fix**: Normalize pathnames through a single shared helper (decoding each path segment once or normalizing consistently in `restoreLastLocation`, `trackLastLocation`, and `isRestoredStart`) and test `restoreLastLocation` -> `trackLastLocation` -> `isRestoredStart` end-to-end with encoded characters.

### 6. `restoringInitialFullScreen` stays `true` if initial full-screen retries fail
- **Location**: `apps/desktop/src/window/DesktopWindow.ts:640, 909-911, 1119-1120, 1133`
- **Problem**: If `requestSavedFullScreen()` exhausts `FULL_SCREEN_RESTORE_RETRY_DELAYS_MS` without entering full screen, `restoringInitialFullScreen` is never cleared to `false`. When the user later manually enters full screen in the same session, `initialFullScreenEvent` is `true`, so `scheduleBoundsPersist()` is skipped at line 1133 and full screen is not saved.
- **Fix**: Clear `restoringInitialFullScreen = false` when `requestSavedFullScreen` finishes/gives up (line 909) or when `stopFullScreenRestore()` stops a failed/cancelled restore.

### 7. Fleet-wide `unreachable.size === 0` blocks deleted-local-project fallback when an unrelated remote host is offline
- **Location**: `apps/web/src/components/studio/ProjectWorkspace.tsx:333-348`
- **Problem**: Using `unreachable.size === 0` prevents any restored project from falling back to Overview whenever any paired remote machine happens to be offline, even if the restored project was a deleted local project. Because a logical project slug does not identify its host, this is a conservative trade-off, but worth noting (or scoping when the URL carries `?checkout=<host>`).

### 8. `restoreThread=true` remains in the live URL on restored projects
- **Location**: `apps/web/src/lib/lastSessionLocation.ts:43-56`; `apps/web/src/studio/projectReturnNavigation.ts:65`
- **Problem**: `rememberLastLocation` now strips `restoreThread` before writing `localStorage`, fixing persistence across restarts. However, while the restored project stays open on a valid thread, `restoreThread=true` remains in the live URL search params, keeping `rememberProjectDestination` suppressed until the user switches routes.

---

## Acceptance Criteria Check

| AC | Status | Notes |
| --- | --- | --- |
| **AC-01** | **Fail** | Post-reveal `window.maximize()` retry still runs after `applyingFallbackMaximize = false` and baseline capture (Finding 1); unmaximizing a fallback maximized window is silently dropped (Finding 2). |
| **AC-02** | **Partial** | `enter-full-screen` deferral (500ms) is shorter than macOS Space animations (~700-1000ms), risks destroyed-window crash / stale `maximized: true` on quick close (Finding 2), and failed initial full-screen restore leaves `restoringInitialFullScreen = true` (Finding 6). |
| **AC-03** | **Pass** | Quit-in-progress freeze/flush and failed-install recovery hold; `readMaximized()` now guards on `placementFrozen || quitBegun()`. |
| **AC-04** | **Fail** | Valid restored `/design/systems/$systemKey` pages redirect to `/` on initial mount before bootstrap populates `projects` / `primaryEnvironmentId` (Finding 3). |
| **AC-05** | **Fail** | Design Systems redirect while still loading (Finding 3); deleted-project Designs stay stuck on error page, and moved Designs / transient errors redirect to `/` (Finding 4). |
| **AC-06** | **Pass** | Secondary windows, explicit route opens, and reloads still keep their own routes. |
