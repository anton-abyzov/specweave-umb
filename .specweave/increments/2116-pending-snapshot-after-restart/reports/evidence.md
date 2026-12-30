# 2116: what was proved, and what was not

App branch `2116-pending-snapshot-after-restart`, final commit `b02297dfbb4b980956bb84c24f57bd223a389954`. Round 1 ended at `aebe5bf2c`, round 2 at `ecde6291a` (pull request 2256). Round 3 adds four commits on top.

## Round 3: Persi quits right after Attach

`before-fix-3.log` runs the final tests on the source of `ecde6291a`, at `e50cc58b4`, a local commit on no branch. Exit 1: 3 failed, 106 passed. `after-fix-3.log` runs every check on `b02297dfb`.

| Problem | Unfixed code | Fix | Test |
|---|---|---|---|
| Attach is chosen while another capture is being attached | The capture was not read until the other one finished, so its 7 days did not restart | Attach reads the capture at once; delivery uses that same read | "reads an accepted capture at once, also while another one is being attached" (web). "keeps an offered capture across the limit, also when attaching outlives the app" (desktop) shows that after such a read a new session past the limit still offers it |
| The time of one file cannot be changed | A failure on the JSON file skipped the image, and the next session deleted both | Each file is handled separately, and before the files are read | "keeps a capture being attached when the time of its json / png file cannot change" (real expiry code, temporary folder, new session). The png case passed before the fix too |

The third failure on unfixed code is an existing test, "reports an accepted capture that is gone and forgets the choice". It asserted that such a capture is never read. It now expects one read, the one Attach starts.

| Check on `b02297dfb` | Exit code | Result |
|---|---|---|
| T-01 test command | 0 | 223 passed |
| T-02 test command | 0 | 214 passed |
| Related tests | 0 | 50 passed |
| Desktop typecheck, web typecheck, format check | 0, 0, 0 | |
| Lint on changed files | 0 | 21 warnings, 0 errors |

Earlier runs at `978d7d935` and `82e64e3e4` failed on the new web test only: its two captures had the same file name and size, which a draft treats as one image. Real names carry a timestamp. `978d7d935` also had a type error in that test.

**Open: a capture never offered can still expire at launch.** A capture that a window held past 7 days is deleted at the next start without an offer. The rule "offered once before it is deleted" needs a signal from the web page that it showed the offer. That adds a method to the shared desktop bridge, outside this task's files, so nothing was written for it.

## Round 2: owned and accepted captures

`before-fix-2.log` runs the final tests on the source of `aebe5bf2c`, at `dab10961e`, a local commit on no branch. Exit 1: 8 failed, 98 passed. All 8 fail on behaviour.

`after-fix-2.log` runs every check of round 1 again on `ecde6291a`.

| Problem | Unfixed code | Fix | Test |
|---|---|---|---|
| Expiry deleted captures a window owns | Both files gone after any window listed captures | Expiry skips a capture with any owner entry, also for a closed window | "never expires an owned capture when its own / another window lists captures" (the same tests delete an unowned capture of the same age) |
| A claim between the age check and the deletion | Files gone | The owner is checked last, right before the deletion | "keeps a capture claimed between its age check and its deletion" |
| The owner closes after the limit | The main window's list was empty | Same rule: the listing keeps it and offers it | "offers a capture whose window closes after the limit" |
| The offer stays open past the limit, then Attach | The capture was gone | Same rule; reading a capture to attach it also restarts its 7 days, so quitting then does not lose it | "keeps an offered capture across the limit, also when attaching outlives the app" (desktop, real expiry code, temporary folder) |
| An accepted capture is missing from the list | No message, and its ids stayed | An error is shown and all three ids are cleared | "reports an accepted capture that is gone and forgets the choice" |
| Attach or Delete fails while the old card is leaving | The new card stayed off screen | Every offer has its own toast id | "shows the new offer when Attach / Delete fails while the old one is still leaving" (real Base UI toast) |

"expires an unowned capture just over 7 days old, not one just under" passes before and after the fix. It guards the exact limit.

| Check on `ecde6291a` | Exit code | Result |
|---|---|---|
| T-01 test command | 0 | 220 passed |
| T-02 test command | 0 | 211 passed |
| Related tests | 0 | 50 passed |
| Desktop typecheck, web typecheck, format check | 0, 0, 0 | |
| Lint on changed files | 0 | 21 warnings, 0 errors, the same count as round 1 |

An earlier run at `638e72876` failed two tests. The toast test never mounted its cards, with or without the fix, because Base UI turns off its layout effects when no `document` exists at import. `ecde6291a` corrects the test only. Its earlier failure on unfixed code proved nothing, so `before-fix-2.log` was made again with the corrected test.

Limits of this rule:

- Owners are kept in memory. After a restart past the limit, the first check can delete a capture that a window held in the previous run, if nobody had tried to attach it.
- A capture of a closed window stays on disk until the main window lists it or Persi restarts.
- A claim that arrives after the deletion has started cannot save the files. That needs an unowned capture past the limit. The offer is then withdrawn, or the error is shown.

# Round 1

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
| AC-04 | "removes waiting captures after 7 days, image and text together" and "expires an unowned capture just over 7 days old, not one just under". Only captures no window has owned in this run expire; the round 2 tests prove that owned and accepted ones stay. `docs/user/snap-shot.md` says the same |
| AC-05 | "brings forward the window that asked, not the main window, with animations off"; "reveals only the window that asked for the capture"; "activates the window that asked on Linux, not the first one in the window list" |
| AC-06 | "gives a capture taken with no window open to the window created for it" (both cases); "forgets the owner of a failed capture" |
| AC-07 | "forgets the chosen pane after a visit to a chat outside any project" |

## Deferred, not passed

- A real capture in a running Persi, on any system. Window reveal is tested against fake windows.
- How the offer looks on screen. No screenshot was made.

## Found, not fixed

- **A capture taken from a project window never attaches in that window.** `apps/web/src/lib/desktopSnapShot.ts` gives project windows no snapshot bridge, and a test asserts it. Since 1.0.110 the capture belongs to that window. So AC-05 brings the right window forward, but no image appears in it. The main window offers the capture only after the project window closes. Since round 2 it is no longer deleted while Persi runs, but it can still be deleted unseen if Persi restarts after the 7 days. Found by reading the code; the file is outside this increment.
- **A window that reloads while its capture waits** still owns it, so the capture attaches to the chat open at that moment, without an offer. This is the existing rule for open windows.
- **A capture taken while only the start-up splash is showing** has no window, so it is offered and not attached.

## Files outside the task lists

One new line for each of two new methods in the typed test stubs: `apps/desktop/src/app/DesktopLifecycle.test.ts`, `apps/desktop/src/backend/DesktopBackendPool.test.ts`, `apps/desktop/src/window/DesktopApplicationMenu.test.ts`. No open pull request touched them on December 29, 2026.

The user guide no longer says that captures that are too large are discarded. The code never did that: it shows an error and keeps the file.
