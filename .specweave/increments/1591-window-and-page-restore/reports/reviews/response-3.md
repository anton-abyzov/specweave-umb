# Response to Gemini 4 Neon Round 3 Review

PR: https://github.com/anton-abyzov/specwithcode/pull/1196

Merge commit: `e6c82ace998419d7e4fecea5a213911551dbb1bd`

## Major 1: fallback maximize guard

Fixed.

- `DesktopWindow.ts` now settles `applyingFallbackMaximize` unconditionally when the fallback maximize timer expires, taking a bounds and mode snapshot even if Electron reports that the window is not maximized.
- Moving to the saved display clears the fallback guard and stops the settle timer before placement persistence is re-enabled.
- Window destruction stops the fallback timer.
- Regression coverage includes ignored maximize and saved-display arrival during fallback maximize settlement.

Relevant files:

- `/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-6174ca1a/repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts`
- `/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-6174ca1a/repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts`

## Major 2: premature design route fallbacks

Fixed.

- Both Design route files now use `useAllEnvironmentProjectSnapshotsReady()` instead of the prematurely latched shell bootstrap atom.
- Project-owned Designs and Design Systems wait for host snapshots before deciding that a project is absent.
- Playground Design Systems no longer take the project-missing redirect while the primary environment is loading.
- Loading states are shown until snapshots answer for project-owned routes.
- Added route-level restore readiness tests.

Relevant files:

- `/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-6174ca1a/repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.$designKey.tsx`
- `/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-6174ca1a/repositories/anton-abyzov/specwithcode/apps/web/src/routes/design.systems.$systemKey.tsx`
- `/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-6174ca1a/repositories/anton-abyzov/specwithcode/apps/web/src/routes/-designRestoreRoutes.test.ts`

## Minor 3: stale full-screen transition mode

Fixed.

- `flushBoundsPersist`, `concealWindow`, and `close` reconcile `windowedMaximized` from the native window state before saving when a full-screen transition is pending and the window is no longer full screen.

## Minor 4: timers survive window destruction

Fixed.

- `window.on("closed")` now stops both full-screen transition and fallback maximize settle timers.

## Minor 5: loading flash and route tests

Fixed.

- Restored project Design and Design System routes render a connecting/loading state while project snapshots are not ready.
- Added route-level tests for cold-start snapshot readiness and project versus Playground missing-owner behavior.

## Verification

- Desktop targeted suites: 73/73 passed.
- Web targeted suites: 17/17 passed.
- Amended PR CI: green across typecheck, web gates, desktop packages, server gates, package gates, and macOS/Linux/Windows install and launch.
