# Review Response 1

Source: [Gemini 4 Neon review](review-gemini-4-neon-1.md)

Fix PR: https://github.com/anton-abyzov/specwithcode/pull/1177

Merge commit: `4bc67676311f416d12d25cd45def18763c0094f7`

## 1. Fallback maximize race

Fixed. `DesktopWindow.ts` now keeps fallback maximize phase state, suppresses fallback-deviation persistence until reveal/maximize settles, and re-captures fallback bounds after reveal. The saved monitor listener remains independent of fallback state changes until the user supersedes the fallback.

## 2. Enter-full-screen overwrites maximized state

Fixed. `DesktopWindow.ts` now defers native unmaximize/resize transitions, preserves the pre-transition `windowedMaximized` snapshot, restores it on `enter-full-screen`, and the desktop regression test emits the intermediate unmaximize and resize events.

## 3. Saved display wait timeout

Fixed. The two-minute timeout was removed. `display-added` and `display-metrics-changed` remain registered until the saved display returns, the window is superseded by user edits/full-screen state, or the window closes.

## 4. Offline remote projects redirect too early

Fixed. `ProjectWorkspace.tsx` now suppresses restored-project fallback while relevant host state is unreachable or not live. The lifecycle fixture covers an offline host and confirms the restored project is retained.

## 5. Encoded and decoded project path mismatch

Fixed. `lastSessionLocation.ts` normalizes saved and resolved pathnames consistently and compares href-derived pathnames rather than mixing encoded href text with decoded router pathnames. Regression coverage includes an encoded project path.

## 6. Pre-reveal saved-monitor state

Fixed. `maximizeOnReveal` is now mutable and is updated when the saved monitor returns. `DesktopWindow.ts` no longer restarts the stale launch-time restore maximize after the monitor restoration changes the reveal state.

## 7. Quit teardown reads maximized too early

Fixed. `scheduleBoundsPersist()` now checks placement freeze and quit state before reading native maximized state. Frozen quit teardown therefore cannot mutate `windowedMaximized`.

## 8. Restore marker and deleted Design routes

Fixed. `lastSessionLocation.ts` strips `restoreThread=true` from persisted routes. Project/standalone missing-thread correction remains in place. `design.$designKey.tsx` and `design.systems.$systemKey.tsx` now redirect restored deleted Design and Design System routes to Overview after the route has resolved and the missing state is confirmed.
