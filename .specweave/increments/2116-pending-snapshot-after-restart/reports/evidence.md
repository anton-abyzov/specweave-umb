# 2116: what was proved, and what was not

App branch `2116-pending-snapshot-after-restart`, final commit `aebe5bf2ca531d9b0fbeabfb96e10ecf0272e062`, on `origin/main` at `8756ff713`. Nothing is pushed.

## Before the fix

`before-fix.log` runs the new tests at `2e4ad656c`: tests only, on unfixed source. 17 failed, 193 passed, exit 1. Every defect in the spec turned out to be real.

| Defect | What the unfixed code did in the test |
|---|---|
| Capture waiting after a restart | The main window's list was empty |
| Capture whose window closed | The main window's list was empty |
| No cleanup | All 10 old files stayed |
| Animations off | `main` came forward instead of the window that asked |
| `destinationWindow` | Linux activated `Main window` instead of `Project window` |
| No window open | The new window was not the owner after `started` |
| Failed capture | Its owner entry stayed |
| Stale pane | The thread on the project page received no image |

Two of the 17 fail only because they call `revealSnapShotWindow`, which did not exist: "reveals only the window that asked for the capture" and the "animations off" case of "gives a capture taken with no window open". They do not reproduce a defect by themselves. Every row above comes from a test that failed on behaviour.

A further test showed that a failed deletion of one file stopped the deletion of the other.

## After the fix

`after-fix.log`, on the final commit, in the shared verification copy:

| Check | Exit code | Result |
|---|---|---|
| T-01 test command | 0 | 211 passed |
| T-02 test command | 0 | 202 passed |
| Related tests (files with changed stubs, project window, web bridge) | 0 | 50 passed |
| Desktop typecheck | 0 | |
| Web typecheck | 0 | |
| Format check on changed files | 0 | |
| Lint on changed files | 0 | 21 warnings, 0 errors: "Cannot access refs during render" in `SnapShotCoordinator.tsx`, a pattern the file already used |

## Criteria

| Criterion | Proof |
|---|---|
| AC-01 | "offers a capture left on disk by the previous run to the main window only" (real window, IPC and file code on a temporary folder); "offers the capture and attaches it once, only after the person chooses Attach" |
| AC-02 | "keeps a capture's files when its window closes, then offers it to the main window": while the window is open, the main window cannot list, read or remove it |
| AC-03 | The same two desktop tests |
| AC-04 | "removes waiting captures after 7 days, image and text together"; `docs/user/snap-shot.md` |
| AC-05 | "brings forward the window that asked, not the main window, with animations off"; "reveals only the window that asked for the capture"; "activates the window that asked on Linux, not the first one in the window list" |
| AC-06 | "gives a capture taken with no window open to the window created for it" (both cases); "forgets the owner of a failed capture" |
| AC-07 | "forgets the chosen pane after a visit to a chat outside any project" |

## Deferred, not passed

- A real capture in a running Persi, on any system. Window reveal is tested against fake windows.
- How the offer looks on screen. No screenshot was made.

## Found, not fixed

- **A capture taken from a project window never attaches in that window.** `apps/web/src/lib/desktopSnapShot.ts` gives project windows no snapshot bridge, and a test asserts it. Since 1.0.110 the capture belongs to that window. So AC-05 brings the right window forward, but no image appears in it. The main window offers the capture only after the project window closes. If that window stays open for 7 days, the capture is deleted unseen. Found by reading the code; the file is outside this increment.
- **A window that reloads while its capture waits** still owns it, so the capture attaches to the chat open at that moment, without an offer. This is the existing rule for open windows.
- **A capture taken while only the start-up splash is showing** has no window, so it is offered and not attached.

## Files outside the task lists

One new line for each of two new methods in the typed test stubs: `apps/desktop/src/app/DesktopLifecycle.test.ts`, `apps/desktop/src/backend/DesktopBackendPool.test.ts`, `apps/desktop/src/window/DesktopApplicationMenu.test.ts`. No open pull request touched them on December 29, 2026.

The user guide no longer says that captures that are too large are discarded. The code never did that: it shows an error and keeps the file.
