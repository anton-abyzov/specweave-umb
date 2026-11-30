# Review: 1519 T-09 capture Mac shortcuts on the viewing Mac (PR #1101, round 1)
Verdict: ship · risk: medium · 19 files · 7 findings (0 critical, 0 high, 4 medium, 3 low)
Reviewer context: new session, Claude Opus 5.5 (`claude-opus-5-5`), cross-family for GPT-6.2 Astra code

Reviewed commit `d1e54c828667dcade8a4b69fafe44dd71c4e950e` on `screen-share-capture-tap`, base `screen-share-apps` at `871b6b35a`. Slice `git diff 871b6b35a...d1e54c828` (capture work `476aaf0d5` plus the merge of #1099). Every `path:line` below is at `d1e54c828`. The code was exported with `git archive` to `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-1/`. The worker checkout was not touched.

## Evidence (all run in the export, November 30, 2026, on M5)

| Check | Result |
|---|---|
| `bash native/screen-control/test.sh` | gate tests: 172 of 172 passed |
| `vp test run apps/desktop/src/screenShare apps/web/src/components/screenShare` | 29 files, 365 tests passed |
| Watchdog fixture, portable child | blur 2.5 ms, stop 3.6 ms, end 1.6 ms, heartbeat expiry 24.3 ms, SIGSTOP 131.9 ms, SIGKILL 2.7 ms |
| Watchdog fixture, real Quartz null-event tap (`SCREEN_CAPTURE_NULL_FIXTURE` built from `tests/main.swift`, `Capture.swift`, `CaptureGate.swift`) | 11 of 11 passed. blur 2.8 ms, stop 2.2 ms, end 2.2 ms, heartbeat expiry 17.0 ms, SIGSTOP inside the tap callback 128.3 ms, SIGKILL 2.0 ms, Control+Option+Escape 25.6 ms. The downstream listener received the tagged null after each release. |
| `tsc --noEmit` in `apps/web` and `apps/desktop` | exit 0, no errors (suggestions only, none in changed files) |
| Headless fixture build and `verify.mjs` | exit 0. Screenshots are in `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-1-fixture-out/`. |
| Review probes (scratch test in the export, removed afterwards) | A child that prints `needsAccess` and exits: 150 of 150 delivered as `needsAccess`. A child that prints `armed`, `escape` and exits: 150 of 150 delivered `escape` before `disarmed`. Main-thread block after `armed`, healthy helper killed out of 10 runs: 60 ms 0, 90 ms 0, 110 ms 5, 150 ms 9, 250 ms 9. |
| Files under 1,500 lines | largest changed file `packages/contracts/src/screenShare.ts` at 1,073 |

I checked fixture safety before running it. The only tap in `native/screen-control/tests/main.swift:24` subscribes to `CGEventType.null`. The fixture never calls `ViewerCapture.renew` or `run`, so the production keyboard tap is never created. The Escape case hands `ViewerCapture.handle` an in-memory `CGEvent` that is never posted. No screen sharing session was opened.

## Owner safety proofs

**1. Capture only while focused: holds in the shipped code. Three of the six conditions are enforced only by the viewer page (owner's call, finding 2).**

| Condition | Helper (`--capture`) | Main process | Viewer page |
|---|---|---|---|
| Control is live | no | no (only "this window holds this view") | yes, `ScreenViewerRun.tsx:296` |
| Viewer window is key | no | yes, every 25 ms, `screenShare.ts:312`, and `blur` kills, `screenShare.ts:340-341` | yes, `document.hasFocus()` |
| Picture area has focus | no | no (`pictureFocused: lease.on`, `screenShare.ts:313`) | yes, `useScreenControlInput.ts:180-181` |
| Setting is on | no | no | yes, `useScreenControlInput.ts:189` |
| Front app is SpecWithCode | yes, every event and every 25 ms, `Capture.swift:13-16, 34, 88`, `CaptureGate.swift:4-6` | no | no |
| Heartbeat fresh | yes, lease under 1 s, `Capture.swift:57-61` | yes, `canCaptureKeys`, `screenCaptureKeys.logic.ts:8-11` | sends every 250 ms |

The only caller in the app is `ScreenViewerRun.tsx:291`. Its `enabled` is `controlling && shortcuts !== "here" && !live.locked`. Capture starts only inside that effect, and the effect's cleanup sends `on:false` when any of those turn false (`useScreenControlInput.ts:309-332`). I found no shipped path that arms without live control.

**2. Disarm within 200 ms: holds.**

- Blur: the main process kills the helper from `win.once("blur")` (`screenShare.ts:340-341`), and the page sends `on:false` (`useScreenControlInput.ts:277-281, 299`).
- Stop and End: both blur the area first (`ScreenViewerRun.tsx:353-363`).
- Control+Option+Escape: the tap is disabled inside the callback, which returns nil (`Capture.swift:38-44`).
- Missed heartbeat: after 1 s without one, `deadline()` turns null and the next 25 ms tick kills the helper (`ScreenCaptureKeys.ts:80-89`). This is AC-38's "a missed 1 s heartbeat".

The measured times are in the evidence table.

**3. A crashed or hung helper never keeps the keyboard: holds.**

- The watchdog runs in the Electron main process. It SIGKILLs a helper that misses a pulse for 125 ms (`ScreenCaptureKeys.ts:80-89`, `screenCaptureKeys.logic.ts:14-15`).
- With the real Quartz fixture, a helper stopped inside its tap callback was released after 128.3 ms. The spike's OS fallback took 1,048 ms.
- If the main process dies, the helper's stored parent pid stops matching the front app, and its stdin closes (`Capture.swift:7, 80-83, 87-89`).
- If the main process hangs while the helper lives, the helper holds at most until its lease ends, under 1 s.

## Also checked, no finding

- **No double send.** The DOM handler returns early while armed (`useScreenControlInput.ts:232-236`). The jsdom test drives both streams at once and asserts each key once (`useScreenControlInput.test.tsx:10`).
- **Control+Option+Escape** is never forwarded, in either path (`Capture.swift:38-44`, `useScreenControlInput.ts:226-231`).
- **Tap disabled by timeout or user input:** re-enabled once, disarmed on the second (`Capture.swift:27-32`).
- **Local secure input:** the helper refuses or exits, the page stays unarmed and the DOM path takes the keys (`CaptureGate.swift:5`, `Capture.swift:61, 88`).
- **Media keys** are system-defined events outside the tap mask (`Capture.swift:63`), so they stay on M5.
- **Without Accessibility:**
  - The helper reports `needsAccess` (`Capture.swift:77`), which reaches the page.
  - The chip reads "Mac system shortcuts stay on this Mac" and shows the Accessibility button (`ScreenViewer.tsx:355-386`).
  - The DOM path keeps the Option+Tab chord.
- **Lines written just before exit** (`needsAccess`, `escape`) are delivered, not replaced by a bare `disarmed`: 300 of 300 in the probe.
- **Caps Lock:** the tap sends each change as a down (`Capture.swift:48`), and `ControlInput.key` turns each one into one tap (`screenControlInput.logic.ts:321-326`). This is correct for the tap's one event per change.
- **IPC trust:**
  - The sender id comes from the IPC event, never from the payload.
  - `viewerWindows.owns`, `screenViewing.holds` (token regex) and `win.isFocused()` are checked fresh on every tick.
  - A NaN or future heartbeat fails `canCaptureKeys`.
  - There is one owner at a time. A stale `on:false` or `on:true` from another window does nothing (`screenShare.ts:296-322`).
  - A page cannot arm another window's capture, or keep its own armed past blur or past 1 s without a heartbeat.
- **No agent path:** `captureKeys` exists only in the preload bridge and the viewer hook. Nothing in the server, the MCP tools or computer use reaches it. I grepped `captureKeys`, `SCREEN_SHARE_CAPTURE` and `--capture`.
- **D-01, D-02, D-05:**
  - Capture runs on the viewer only and touches no sharing switch.
  - Input stays off while `live.locked`.
  - Keys still need the host's control grant to land on m1.
- **Merge with #1099:**
  - Input stays gated on `shortcuts !== "here"` (`ScreenViewerRun.tsx:296`).
  - Captured keys go through the same `ControlInput` queue, so the viewer-decides held-key pings cover them (`useScreenControlInput.ts:90-93`).
  - Reconcile-before-input runs on DOM and pointer events only. Tap keys carry no modifier flags, which is safe because the tap sees every `flagsChanged`.
  - Keys bar buttons take focus (`ScreenViewerActions.tsx:38-48`), so a click blurs the picture and ends capture. Keys then stay on M5 until the picture is clicked, the same as #1099's DOM path.
  - The Option+Tab chord is the exception (finding 1).
- **Comparison with the design's table:**
  - It matches Parallels' "send macOS system shortcuts" with Accessibility, Parsec's immersive mode and NoMachine's Control+Option+K grab toggle.
  - Unlike those three, it adds a watchdog outside the helper and a focus lease, so a hang cannot keep the keyboard.

## [medium] apps/web/src/components/screenShare/useScreenControlInput.ts:76 Option+Tab still becomes Command+Tab while capture is armed

`new ControlInput({ keys2 })` leaves `chords` on, and captured keys go through the same `pending.key` (`useScreenControlInput.ts:212`, into `screenControlInput.logic.ts:320`). With capture armed:

- Option+Tab pressed on M5 opens m1's app switcher instead of reaching the m1 app as Option+Tab.
- A Command pressed during that chord is swallowed (`screenControlInput.logic.ts:365-369`).

The design limits the chord to when capture is off: "Fallback chords (only when Layer 1 is off)" (`reports/keyboard-and-apps-design.md:66`). With capture on, a real Command+Tab already reaches m1.

Fix: turn chords off while `armed`, with a `chords` setter on `ControlInput` or a per-call flag from the capture branch. Add a test that a captured Option+Tab arrives as AltLeft+Tab.

## [medium] apps/desktop/src/ipc/methods/screenShare.ts:311 "control is live" is enforced by the viewer page alone

The main-process gate requires `screenViewing.holds(id, token)`, which means a view this window holds, not live control. Control, the setting and picture focus come from the page alone: `pictureFocused: lease.on` at `screenShare.ts:313` is the payload's own flag (see the table under proof 1).

The shipped page arms only under live control. The gap matters only if the page has a bug or is compromised. In that case a view-only window can arm the tap and eat M5's Command+Tab and Command+Space while it is key. Keys still cannot reach m1 without the host's grant (D-05), so this is a local-keyboard gap in proof 1, not a remote-input hole.

The main process cannot prove the grant today, because the control session lives in the page. Two options for the owner:

- **Narrow it:** also require `viewerMenuShortcuts.keysAway(id)` (`screenViewerKeys.logic.ts:36-55`). The page sets it only after asking for control, and it resets on navigate, crash and destroy. The same page still sets it, so it does not prove the grant.
- **Accept it:** record proof 1's "control is live" as a page-side condition.

## [medium] apps/desktop/src/screenShare/ScreenCaptureKeys.ts:85 a main-process stall over about 100 ms kills a healthy helper, and capture stays off until the picture is refocused

`tick()` compares `performance.now()` with the last pulse it has *read*. After the Electron main thread blocks, Node runs the overdue interval in the timers phase. That happens before the poll phase reads the waiting `pulse` lines, so a healthy helper is SIGKILLed.

Reproduced with the real `ScreenCaptureKeys` and a healthy child. Out of 10 runs, a 110 ms block killed it 5 times and a 150 ms block killed it 9 times.

After the kill:

- The page gets `disarmed`, but it keeps its `focus` id (`useScreenControlInput.ts:215-220`).
- Its 250 ms pulses keep matching the dead owner (`screenShare.ts:319-322`).
- Capture never re-arms until the person clicks outside the picture and back.

What the person sees mid-session: the chip flips to "stay on this Mac", and Command+Tab starts switching M5's apps. The failure is safe, because keys come back to M5, but it gives no reason.

Fix:

- Give a tick that itself ran late (more than 2×`CAPTURE_POLL_MS` after the previous tick) one more round before killing. A SIGSTOPped helper is still caught within about 150 ms.
- On a `disarmed` that did not come from blur or Stop, clear `focus`, so the next pulse starts a fresh helper while the picture still has focus.

## [medium] native/screen-control/Capture.swift:38 the tap toggles on Control+Option+K key-up and repeat, so turning capture on with the hotkey can turn it straight back off (plausible)

The tap matches KeyK with Control and Option held on any event type: key-down, key-up and auto-repeat. When capture is off, the DOM path toggles on key-down only (`useScreenControlInput.ts:237-241`). That key-down re-renders the page, which sends the lease. The main process then spawns the helper, and the first 25 ms tick installs the tap.

If the tap is live before the person lets go of K, the K key-up arrives with Control and Option still held. The helper then sends `toggle` again and exits (`Capture.swift:38-44`), so capture ends up off. Holding K into auto-repeat bounces it every time.

I did not reproduce this, because doing so needs a real keyboard tap. The arm path takes one page render, one IPC, one process spawn and one tick. Key-up usually comes 50 to 150 ms after key-down.

Fix: match the toggle and escape chords on `.keyDown` without autorepeat only, and swallow the matching key-up.

## [low] apps/web/src/components/screenShare/ScreenViewerRun.tsx:328 "View in this window" shows a capture toggle that can never arm

The main window's preload also exposes `captureKeys`, so the chip and Control+Option+K appear in an in-window view. The main process refuses any sender that is not a viewer window (`screenShare.ts:296`). As a result:

- The chip stays on "Mac system shortcuts stay on this Mac".
- The toggle flips a saved setting that has no effect.
- A missing Accessibility grant is never reported.

Fix: show the chip only in a viewer window, using an `owns` answer or a flag passed to `ScreenViewerRun`.

## [low] apps/web/src/components/screenShare/ScreenViewer.tsx:368 local secure input reads as an off switch, and capture does not come back when it ends

The design says that while M5's secure input is on, "the chip says so" (`keyboard-and-apps-design.md:61`). The helper exits with a bare `disarmed` (`Capture.swift:61, 88`, `CaptureGate.swift:5`), so the chip shows the same text as when the setting is off. After secure input ends, capture stays down until a refocus, for the reason in the third medium finding.

Fix: send a `secureInput` reason and show it on the chip.

## [low] native/screen-control/Capture.swift:30 a tap reset lets go of modifiers the person still holds (plausible)

On `tapDisabledByTimeout`, the helper sends `reset` and the page calls `letGo()` (`useScreenControlInput.ts:215-216`). That sends a key-up for every held key, Command included. The tap path has no reconcile, and no new `flagsChanged` arrives while Command stays down, so the next Tab reaches m1 as a plain Tab.

Keys that arrive between the disable and the re-enable go to the DOM, which drops them while `armed`. This is rare: it needs a callback slow enough to time out.

Fix: on `reset`, keep held modifiers, or have the helper read `CGEventSource.flagsState(.hidSystemState)` and send the held modifiers again.

## Left for the owner's live check on M5 (unverified here)

On M5, with the signed release build and Accessibility on for SpecWithCode:

1. AC-37: Command+Tab, Command+Shift+Tab, Command+`, Command+Space, Control+arrows, Command+Option+Escape and Command+Q/W/H/M act on m1, not on M5.
2. The helper inherits the app's Accessibility grant (`AXIsProcessTrusted` is true in `--capture`). Without the grant, the chip shows the Accessibility line, and Option+Tab still switches m1's apps.
3. Each of these returns Command+Tab to M5 at once: clicking another app, Stop, End and Control+Option+Escape.
4. Control+Option+K turns capture on and it stays on (fourth medium finding).
5. Command-drag and Command-click on m1 while capture is armed. Pointer reconcile reads modifier flags from mouse events. If Chromium reports Command as up while the tap holds it, Command is let go on every move. This could not be checked headless.
6. With a password field focused on M5 in another app (secure input), the DOM path still works.

No test covers the production `renew` and `run` path: the lease maths, the real front-app check, a keyboard tap and a hung main process. The fixture drives `handle` and a null tap only.

Nits:

- `pictureFocused` in `canCaptureKeys` is always `lease.on` and checks nothing (`screenShare.ts:313`).
- `deliver` removes `blurred`, which is declared after the constructor that captures it (`screenShare.ts:336-340`). This is safe only because delivery is never synchronous.
- The headless `verify.mjs` fixture runs with `sendShortcuts: false` and never feeds a capture stream. The jsdom test covers that instead.

## Response (fix commit `c85bb1436`, November 30, 2026)

1. Medium, Option+Tab while captured: fixed. `ControlInput.setCaptured` stands the fallback chord down while capture is armed, and Option+Tab goes as typed. Tested both ways.
2. Medium, "control is live" was page-only: narrowed. The main process also requires `viewerMenuShortcuts.keysAway(id)`. It is set only after control is asked for, and it resets on navigation, a crash or destroy. The page still sets it, so the remaining gap is recorded as page-side.
3. Medium, a main stall kills a healthy helper: fixed. A tick that itself ran more than 2×25 ms late gets one more round, so a SIGSTOPped helper is still caught a tick later. A helper that ends on its own (a stall, the lease, local secure input) clears the page's focus id, and a fresh helper starts after 2 s while the picture keeps focus. The hook test covers the restart.
4. Medium, Control+Option+K key-up and repeat: fixed. Escape and the toggle act only on a fresh key-down. Their key-up and repeats are swallowed.
5. Low, tap reset lets go of held modifiers: fixed. After re-enabling, the helper sends the modifiers still down, read from `CGEventSource.flagsState(.hidSystemState)`.
6. Lows, in-window capture chip and secure-input wording: follow-ups.

Checks: Swift gate 172 of 172, desktop and web screen-share 366 of 366, typechecks with no errors in changed files, headless fixture 57 of 57 (`/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/t09-evidence/fixture-r1-fixes/receipt.json`).
