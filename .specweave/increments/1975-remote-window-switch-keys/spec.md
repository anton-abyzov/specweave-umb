# Remote screen control: switch windows with Cmd+` and reach window shortcuts from the Keys bar

## Problem

While m4 controls m1 in the Persi screen viewer, the owner cannot switch between the windows of the front app on m1, for example Chrome profile windows, which macOS does with Command+` ("Move focus to next window"). His screenshot of December 19, 2026 shows the Keys bar (`Dock | Mission Control | Apps | Spotlight | Desktop | Keys`), the chip "Mac system shortcuts stay on this Mac" and the line "Click the screen to type on m1."

Read from the code at `b79fb84ed` (paths relative to `repositories/anton-abyzov/specwithcode`):

- Nothing names window cycling. `SCREEN_SHARE_ACTION_NAMES` (`packages/contracts/src/screenShare.ts:553-568`) has app switching (`previous_app`) and no window action, so the bar and the Keys menu offer no way to do it with the mouse.
- The typed chord only works while the viewer's key capture is armed. Armed, the tap swallows keycode 50 and sends `Backquote` (`native/screen-control/main.swift:79`, `Capture.swift:116`), and the host posts 0x32 with the Command flag. Not armed, Chromium does not hand a reserved system hotkey to the page, so the DOM path never sees Command+` and the viewing Mac cycles its own Persi windows.
- Using the bar disarms the capture. Bar buttons and Keys menu items take focus from the picture (`ScreenViewerActions.tsx:84-114`), a blur stops the capture (`useScreenControlInput.ts:426-430`), and nothing gives focus back (`ScreenViewerRun.tsx:493`). After one click on "Dock", Command+` and Command+Tab stay on m4 until the picture is clicked again. This is the state in the screenshot.
- The chip does not say why. One text covers four causes: picture not focused, the switch off, Accessibility missing on the viewing Mac, capture disarmed (`ScreenViewer.tsx:437-441`).

## Scope

In: named actions for next window, previous window and the front app's windows, in the Keys bar and Keys menu, gated by a new host feature; focus returns to the picture after a bar or menu action so the capture stays armed; a chip that says which cause applies and what to do; tests for the typed Command+` path through the capture; docs; a headless fixture of the viewer bar with screenshots.

Out: a main-process intercept of Command+` on the viewing Mac when the capture is not armed (it cannot be proven without posting real keys on a live desktop; `DesktopWindow.ts` is not touched); an Option+` fallback chord (it would take the grave dead key from remote typing); reading a rebound "Move focus to next window" hotkey on the host (the action posts the default, keycode 50); translations of viewer strings (none of the neighbours are translated).

## Acceptance Criteria

- [ ] AC-01: `SCREEN_SHARE_ACTION_NAMES` has `next_window`, `previous_window` and `app_windows`. The helper presses Command+` (`MetaLeft`, `Backquote`), Command+Shift+` (`MetaLeft`, `ShiftLeft`, `Backquote`) and Control+Down Arrow (`ControlLeft`, `ArrowDown`) for them. The Swift names and chords equal the app's lists (existing parity tests pass), and `Backquote` posts keycode 0x32.
- [ ] AC-02: A host that can be controlled names the feature `window_keys`. A viewer sends the three actions only to a host that names it: the reducer sends nothing for them otherwise, and the bar and the Keys menu do not show them. Older hosts and older viewers keep working unchanged.
- [ ] AC-03: With the feature, the Keys bar shows a "Next window" button after "Desktop", and the Keys menu shows "Next window (Command+`)", "Previous window (Command+Shift+`)" and "App windows (Control+Down Arrow)" after "Switch app (Command+Tab)". Each sends its action record.
- [ ] AC-04: A click on a bar button does not take focus from the picture, and after any bar or Keys menu action the picture has focus, so the capture stays armed and the next typed Command+` goes to the machine.
- [ ] AC-05: The chip says which case applies: armed ("Mac shortcuts go to {machine}, including ⌘Tab and ⌘`"), switch off, Accessibility missing, picture not focused, keys as characters (unchanged text), and capture not running. A pure function returns the text and has a test per case.
- [ ] AC-06: Tests pin the typed path: with keys from the capture, `MetaLeft` down then `Backquote` down reaches the queue as those two keys with no chord rewriting, the same for `ShiftLeft` and for `IntlBackslash`; the Swift table maps 0x32 to `Backquote` and 0x0A to `IntlBackslash` both ways.
- [ ] AC-07: `docs/studio/screen-sharing.md` describes the window actions, typed Command+` and its Accessibility need, and that both Macs need this version for the buttons.
- [ ] AC-08: A headless fixture renders the real `ScreenViewerView` with a static model; its verify script checks the bar with and without `window_keys`, the chip cases, and that focus is on the picture after a button click, and saves screenshots to this increment's `reports/`.
- [ ] AC-09: Local Persi shortcuts are unchanged when the window is not controlling: no new key handler, menu item, accelerator or global shortcut is added on the viewing Mac.

## Approach

All paths below are under `repositories/anton-abyzov/specwithcode`.

1. Contracts: add the three names and `SCREEN_SHARE_FEATURES.windowKeys = "window_keys"` with `SCREEN_SHARE_WINDOW_ACTION_NAMES`. `packages/contracts/src/screenShare.ts` is at 1,443 lines, so comments stay short.
2. Host: `native/screen-control/Actions.swift` (`actionChord`, `actionNames`), `apps/desktop/src/screenShare/screenControl.logic.ts` (`ACTION_CHORD_KEYS`), `screenShareTyping.logic.ts` (`liveFeatures` names `window_keys` with `actions`). `screenShareActions.logic.ts` reads the contracts list and needs no edit. The helper is compiled from source at release, with no pin to bump.
3. Viewer reducer: `screenViewer.logic.ts` sends a window action only when the phase names `window_keys`; `SCREEN_VIEWER_KEY_BUTTONS` and `SCREEN_VIEWER_KEY_MENU` items carry an optional `feature`, and `screenViewerKeyItems(model)` filters them.
4. Viewer UI: `ScreenViewerActions.tsx` renders the filtered lists, prevents default on bar mouse-down and gives the Keys menu `finalFocus` on the picture; `ScreenViewer.tsx` passes `areaRef` and focuses the picture after an action; the chip text comes from a new `screenViewerShortcuts.logic.ts`.
5. Fixture `apps/web/tests/screen-viewer-keys/` shaped like `apps/web/tests/text-window/`.

Key decisions:

- A feature flag, not a silent send. An older host drops a well-formed unknown action name without a reply (`screenShareSession.logic.ts:1268-1269`), so without the flag the new buttons would do nothing and say nothing.
- The action is a fixed chord like every other named action (D-19, AC-50 of 1519): no text, no path, refused while locked through the existing `actionAllowed`. No agent path is added.
- Control+Down Arrow ("Application windows") is included because it shows every window of the front app at once, which is the fastest way to pick one of several Chrome profile windows.

Risks: a host whose "Move focus to next window" hotkey was rebound or turned off in System Settings gets no effect from the action (same class as `show_dock` and `show_desktop`). On an ISO keyboard the physical key may send `IntlBackslash`; the typed path forwards the physical key as is, and the action always posts keycode 50. Whether Command+` reaches the page without the capture is unproven; nothing here depends on it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Window actions sit behind a new feature `window_keys`, so older hosts never show dead buttons.
- D-02 No Option+` fallback chord: it would take the grave dead key from typing on the machine. The bar button covers a viewer without Accessibility.
- D-03 No main-process intercept of Command+` on the viewing Mac in this increment.
- D-04 "Next window" is the one new bar button; previous window and app windows live in the Keys menu to keep the bar short.
### Open
- none

## Tasks

### T-01 Contracts and host: window actions and the `window_keys` feature
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/native/screen-control/Actions.swift, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareTyping.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareTyping.session.test.ts | Test: bash native/screen-control/test.sh && vitest run apps/desktop/src/screenShare/screenControl.logic.test.ts apps/desktop/src/screenShare/screenShareTyping.session.test.ts

### T-02 Viewer reducer and Keys bar: gated window items
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerActions.tsx | Test: vitest run apps/web/src/components/screenShare/screenViewer.logic.test.ts

### T-03 Focus stays on the picture and the chip says why
- AC: AC-04, AC-05, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerActions.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerShortcuts.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerShortcuts.logic.test.ts | Test: vitest run apps/web/src/components/screenShare/screenViewerShortcuts.logic.test.ts

### T-04 Pin the typed Command+` path
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenControlInput.logic.test.ts, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift | Test: vitest run apps/web/src/components/screenShare/screenControlInput.logic.test.ts && bash native/screen-control/test.sh

### T-05 Docs
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md | Test: grep -n "Next window" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md

### T-06 Headless fixture and screenshots
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/index.html, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/verify.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/fixture.css | Test: node apps/web/tests/screen-viewer-keys/verify.mjs <reports dir>
