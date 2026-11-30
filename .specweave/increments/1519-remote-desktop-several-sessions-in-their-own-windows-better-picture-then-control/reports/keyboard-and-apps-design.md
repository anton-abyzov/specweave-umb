# Remote control keyboard and apps: design (November 30, 2026)

Scope: M5 (viewer, macOS 27, app 1.1.2) controlling m1 (macOS 27.2, app 1.1.2). Sources: six read-only research passes of November 30, 2026, and the shipped tag. Code paths are relative to `repositories/anton-abyzov/specwithcode` and cite tag `v1.1.2`. Nothing here was run on a Mac. Every behavior marked "spike" or "owner check" is unproven.

Goal: keys, shortcuts and apps on m1 work from the viewer as well as Parallels Desktop does for a guest, without loosening any safety rule the owner has not approved.


> **Owner decision, November 30, 2026 (replaces section 4 and AC-32 to AC-36).** Asked to choose A or C, the owner answered: "We must be able to do everything, even typing in the password field, so remove that rule. Go ahead and complete the job. The keyboard must be fully functional." So D-17 = D-04 removed. Under control every key and click reaches the controlled Mac: browsers, web and native password fields, macOS secure input and system prompts included. The only gate left is the lock screen (D-02). Grants given under the old wording keep working. Read AC-32 as "D-17 recorded", AC-33 to AC-35 as "with a browser in front, a password field focused, secure input on, or a system prompt up, typed keys and clicks reach m1", and AC-36 as "while m1 is locked, every key-down, click and named action except `release` is blocked". The owner check that measures secure input per browser is no longer needed.

## What the owner saw (each gap, its verified root cause, path:line)

1. **"Typing is off while a browser is in front on m1."** This is the browser gate working as designed. `currentBlock()` returns `"browser"` when the front bundle id is listed (`native/screen-control/main.swift:115`). Every key-down is then skipped (`main.swift:425-427`). Chrome is on the list (`apps/desktop/src/screenShare/screenControl.logic.ts:27-30`). The note text is `apps/web/src/components/screenShare/screenViewer.logic.ts:835`. The owner chose this in 1490 D-04 (`.specweave/increments/1490-*/spec.md:85`), and 1519 AC-13 keeps it (`spec.md:66`).
2. **The gate's reason is wrong.** D-04 assumed web password fields do not turn macOS secure input on (`screenControl.logic.ts:23-25`, 1490 `spec.md:85`). Chromium, WebKit and Firefox all call `EnableSecureEventInput()` while a password field has focus. The helper already blocks on secure input (`main.swift:114`). Sources in "How others do it".
3. **No keyboard way out of Chrome.** Modifiers are ordinary codes in the same table (`main.swift:56-58`), so they are dropped too. Only key-ups of held keys pass (`main.swift:428-430`). Cmd+Tab, Ctrl+F3 and Cmd+Space all die on m1.
4. **System shortcuts never leave M5, gate or not.** The viewer reads only DOM `keydown`/`keyup` on the picture area (`apps/web/src/components/screenShare/useScreenControlInput.ts:105-119`, `:141-142`). Chromium returns NO from `performKeyEquivalent` for keys reserved by the system, so M5 handles Cmd+Tab, Cmd+Space, Ctrl+arrows, Cmd+Opt+Esc and the media row itself.
5. **Keys that can never be sent.** Only codes in `SCREEN_SHARE_KEY_CODES` go (`useScreenControlInput.ts:113`, `packages/contracts/src/screenShare.ts:200-247`). Missing: Fn/Globe, NumpadClear, Help, F20, IntlYen, IntlRo, Lang1, Lang2, ContextMenu, media and brightness keys. An unknown code reaching a host ends the whole session with `protocol_error` (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1262-1263`).
6. **Modifier and lock faults.** `postKey` replaces the event's flags (`main.swift:339`), so arrows and F keys may lose `maskNumericPad` and `maskSecondaryFn` (inferred). No left/right device bits are set. Caps Lock has no `maskAlphaShift` (`main.swift:70-75`). Repeats are posted as fresh presses with no autorepeat field (`main.swift:335-341`). After Cmd+C, macOS sends no C key-up (`apps/desktop/src/window/QuitHold.ts:11-12`), so C stays held in the viewer (`apps/web/src/components/screenShare/screenControlInput.logic.ts:241-247`) and the helper (`main.swift:337`). A modifier held with no other input for 5 s is let go (`contracts screenShare.ts:189`, `screenShareSession.logic.ts:1281-1287`).
7. **M5's menu may eat Cmd+Q/W/H/M.** The viewer window has no `before-input-event` and no `setIgnoreMenuShortcuts` (`apps/desktop/src/screenShare/ScreenViewerWindows.ts:157-191`). The page's `preventDefault` (`useScreenControlInput.ts:115`) probably keeps the menu out while the picture has focus. Needs a one-minute test on M5.
8. **No Dock.** The bar has no Dock, app list, Mission Control or Spotlight control (`apps/web/src/components/screenShare/ScreenViewer.tsx:222-324`). Moves are read only on the canvas (`useScreenControlInput.ts:65-67`, `:135`). The helper posts absolute moves with no delta (`main.swift:172-189`), so it never "pushes" against m1's edge. The point is clamped to the last row (`screenControl.logic.ts:213-216`). m1's Dock is probably auto-hidden (screenshot only, low confidence). m1 reported one display (`ScreenViewer.tsx:294`), and the list is read once at go-live (`screenShareSession.logic.ts:773`, `:790-791`).
9. **Banner says "A Mac (ID VEE7)".** No `machine` came with the open frame, so the approved label is used (`apps/desktop/src/screenShare/screenShareWindows.logic.ts:32-35`). The server adds it only with a linked machine (`apps/server/src/screenShare/ScreenShareHttp.ts:237-238`). "A Mac" is the stand-in (`apps/server/src/fleet/connectDeviceNames.ts:78`). Likely cause: the 1038 announce makes one-shot reads before the target connection exists in a `/screen/` window (`apps/web/src/components/screenShare/screenShareBrowser.ts:181-182`, `:236-237`), and every failure is silent (`apps/web/src/components/screenShare/viewerVouch.logic.ts:13`, `:42-49`).

## How others do it (table: product, technique, source URL)

| Product | Technique | Source |
|---|---|---|
| Parallels Desktop | "Send macOS system shortcuts": Auto, Always, Never. Needs Accessibility on the viewing Mac. Per-OS keyboard profiles. | https://docs.parallels.com/landing/pdfm-ug/v20-en-us/parallels-desktop-for-mac-20-users-guide/parallels-desktop-preferences-and-virtual-machine-settings/parallels-desktop-preferences/shortcuts-preferences ; https://kb.parallels.com/en/116172 |
| Parallels Desktop | Devices > Keyboard menu sends a chosen combination. Coherence puts guest apps in the Mac Dock. | https://download.parallels.com/desktop/v18/docs/en.lproj/43108.htm ; https://kb.parallels.com/en/4670 |
| Jump Desktop | Shortcut passthrough toggle (Ctrl+Cmd+Left). Option+Tab is remote Cmd+Tab. Cmd+Opt+Shift+Esc is remote Force Quit. Remote Dock reveal fixed in 4.0. | https://support.jumpdesktop.com/hc/en-us/articles/38889067048973-Jump-Desktop-Quick-Start-Guide ; https://support.jumpdesktop.com/hc/en-us/articles/216425743-Mac-How-do-I-show-the-Dock |
| Chrome Remote Desktop | On Cmd up, release every key still held. Caps Lock change becomes a down and up. Host sets AlphaShift and left/right flags. Text sent with `CGEventKeyboardSetUnicodeString`. | https://chromium.googlesource.com/chromium/src/+/refs/tags/60.0.3112.103/remoting/client/normalizing_input_filter_mac.cc ; https://chromium.googlesource.com/chromium/src/+/2ea4cd09beb47ca62bb96133aeb66494de766db2/remoting/host/input_injector_mac.cc |
| RustDesk | Map (physical codes), Translate (characters), Legacy. On focus loss releases keys and re-taps Alt. | https://github.com/rustdesk/rustdesk/blob/master/src/keyboard.rs |
| Parsec | Immersive mode sends Cmd+Tab. Needs Accessibility. Cmd+Alt+Z detaches input. | https://support.parsec.app/hc/en-us/articles/32361385571860-Immersive-Mode-Setting |
| Apple Screen Sharing / ARD | Copy, Cut, Paste always sent. Volume, brightness, eject never sent. Full-screen toolbar at top. | https://support.apple.com/guide/remote-desktop/apd2450a787/mac ; https://support.apple.com/guide/mac-help/mh14066 |
| TeamViewer | "Send system key combinations" per session. Users report Cmd+Tab still local Mac to Mac. | https://community.teamviewer.com/English/kb/articles/109253-use-key-commands-in-sessions |
| NoMachine | "Grab the keyboard input" (Ctrl+Option+K) sends Cmd+Tab and Cmd+Space. | https://kb.nomachine.com/?p=11896 |
| Edovia Screens | Switch between physical keystrokes and Unicode text. | https://help.edovia.com/en/screens-5/features/advanced-keyboard-settings |
| Chromium (Chrome, Edge, Brave, Arc, Electron) | `ScopedPasswordInputEnabler` turns secure input on for password fields. | https://chromium.googlesource.com/chromium/src/+/main/content/browser/renderer_host/render_widget_host_view_mac.mm ; https://chromium.googlesource.com/chromium/src/+/main/ui/base/cocoa/secure_password_input.mm |
| WebKit (Safari) | `updateSecureInputState` turns secure input on in a password field. | https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/mac/WebViewImpl.mm |
| Firefox | `EnableSecureEventInput` for password editors. | https://github.com/mozilla-firefox/firefox/blob/main/widget/cocoa/nsCocoaWindow.mm |
| Chromium accessibility | Tree built in stages on demand, full mode after a 2 s debounce. An AX-first gate would read "unknown". | https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/chrome_browser_application_mac.mm |
| macOS event taps | Active taps need Accessibility or root. Secure input hides keys from every tap. | https://developer.apple.com/library/archive/technotes/tn2150/_index.html ; https://developer.apple.com/forums/thread/707680 |
| Electron | `before-input-event` preventDefault blocks page and menu. `setIgnoreMenuShortcuts`. `globalShortcut` fails silently for OS-owned keys. | https://www.electronjs.org/docs/latest/api/web-contents ; https://www.electronjs.org/docs/latest/api/global-shortcut |
| Keyboard Lock API | Full screen only. On macOS, browser shortcuts only, not Cmd+Tab. | https://lists.w3.org/Archives/Public/public-webapps-github/2025Aug/0373.html |
| NSRunningApplication | `activate` is not guaranteed on macOS 14 and later. | https://developer.apple.com/documentation/appkit/nsrunningapplication/activate(from:options:) ; https://developer.apple.com/forums/thread/807805 |
| macOS shortcuts | Ctrl-F3 focuses the Dock. Opt-Cmd-D and Fn-A flip auto-hide. Ctrl-F2 menu bar. Ctrl-Cmd-Q lock. | https://support.apple.com/102650 |
| Pointer Lock | Relative movement past window edges. | https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API |

What we take: Parallels' and Parsec's Accessibility-backed capture on the viewing Mac, CRD's Mac key normalizing, RustDesk's Map mode by default, Jump's translated chords as the no-permission fallback, and a Parallels-style app list in place of a Dock.

## Design

### 1. Keyboard capture on the viewer (M5)

**Layer 0, no permission.** While controlling, the viewer window calls `webContents.setIgnoreMenuShortcuts(true)` and adds a `before-input-event` handler, as preview windows do (`apps/desktop/src/preview/Manager.ts:1542-1555`). Cmd+Q, Cmd+W, Cmd+H, Cmd+M and Cmd+, then go to m1 and never quit, close or hide the app on M5. Turned off when control ends or the window closes.

**Layer 1, Mac shortcuts (the Parallels model).** The same signed helper gets a viewer mode, `studio-screen-control --capture`, started on M5 by the main process. It creates an active `CGEventTap` at the session level for key down, key up, flags changed and system-defined events.
- Permission: Accessibility for SpecWithCode on M5. The helper runs under the app's grant (`main.swift:6-7`). If missing, the chip says "Mac shortcuts stay on M5: allow SpecWithCode in Accessibility" and opens the existing setup route.
- It is armed only when all hold: control is live, the viewer window is key, the picture area has focus, the setting is on, the front app's pid is SpecWithCode's, and the main process sent a heartbeat in the last second. Any miss disarms within 200 ms, so a hung renderer never eats M5's Cmd+Tab.
- While armed, the tap is the only key source. It swallows every key event and sends `{"t":"key","code","down","repeat"}` to the main process, which forwards it over IPC to that window's input queue. The DOM key handler stands down, so no key is sent twice.
- Control+Option+Escape is never forwarded. It disarms and blurs the area, as today (`useScreenControlInput.ts:106-111`).
- `kCGEventTapDisabledByTimeout` or `ByUserInput`: re-enable once, report, disarm on a second failure.
- While M5 itself has secure input on, the tap gets nothing. The chip says so and the DOM path takes over.
- Media and brightness keys (system-defined events) stay on M5 by default, as in Apple Screen Sharing. A setting sends them.

**Setting and chip.** "Mac shortcuts: Send to {machine} / Keep on this Mac", default Send. Toggle hotkey Control+Option+K (NoMachine's). The chip reads one of: "Keys → m1, including ⌘Tab"; "Keys → m1, system shortcuts stay on M5"; "Keys stay on M5: click the screen"; "Typing off on m1: {reason}".

**Fallback chords** (only when Layer 1 is off): Option+Tab sends Cmd+Tab, Option held cycles, release commits. Cmd+Opt+Shift+Esc sends Force Quit. Both as in Jump.

Not used: `globalShortcut` (silent failure, no key-up) and Keyboard Lock (full screen only, no Cmd+Tab on macOS).

### 2. Key translation on the host (m1)

- **Physical codes stay** (RustDesk Map, CRD key events). m1's own layout, Option characters, dead keys and input method produce the characters. Layer 1 sends raw keys before M5's input method, so m1's IME composes.
- **Flags:** `event.flags = event.flags.union(flags())`, never a replacement. Add left/right device bits for Shift, Control, Option and Command, AlphaShift while Caps Lock is on, and SecondaryFn while Fn is held.
- **Caps Lock:** the viewer turns each lock change into a down and up pair and sends the lock state (CRD). The helper keeps `capsOn` and sets AlphaShift on every key. Spike: also flip m1's real lock with `IOHIDSetModifierLockState`.
- **Repeat:** the viewer passes `repeat: true`. The helper sets `.keyboardEventAutorepeat` to 1.
- **Stuck keys:** on MetaLeft or MetaRight up, the viewer queues an up for every non-modifier key still held. The helper does the same on its side. While any key is held, the viewer sends a `ping` every 2 s so the 5 s release never drops a held modifier.
- **New codes,** added to both tables in one change: Fn 0x3F (after an m1 check), NumpadClear 0x47, Help 0x72, F20 0x5A, IntlYen 0x5D, IntlRo 0x5E, Lang1 0x68, Lang2 0x66, ContextMenu 0x6E.
- **Media keys** go as named actions (section 3) posted as `NSEvent` system-defined events, subtype 8. Spike.
- **Version skew:** the host announces `keys2`, `actions`, `apps` and `edge_push` in `live.features` (`contracts screenShare.ts:582`). A viewer sends new codes, fields and records only to a host that announced them. Old host, new viewer and the reverse are tested as in AC-04.
- **Layouts:** the helper reports m1's input source name (`TISCopyCurrentKeyboardInputSource`). When it differs from M5's, the bar says "m1 types with ABC; this Mac uses Russian". A Unicode text mode (CRD, RustDesk Translate) is later work and needs a contract change (`contracts screenShare.ts:250-258` says keys are never text).

### 3. "Send keys" menu and named actions

New record `{"t":"action","name":...}` checked against one allow-list on both sides. The host runs a fixed chord or API call, never free text, and releases every modifier it pressed. Lock and system-prompt gates always apply. An unknown name is ignored and counted, never a session end.

| Name | Host does | Notes |
|---|---|---|
| `show_dock` | Ctrl-F3, then edge push | Never Opt-Cmd-D or Fn-A: they change m1's setting |
| `mission_control` | open `Mission Control.app` | Works even if m1 remapped Ctrl-Up |
| `apps` | Fn-Shift-A, or open the Apps or Launchpad app | Spike on 27.2 |
| `spotlight` | Cmd-Space | |
| `show_desktop` | F11 (default shortcut) | Spike |
| `previous_app` | Cmd-Tab tap | |
| `force_quit` | Cmd-Opt-Esc | |
| `lock` | Ctrl-Cmd-Q | Ends control: m1 locks |
| `screenshot` | Cmd-Shift-5 | |
| `menu_bar` | Ctrl-F2 | |
| `send_escape_combo` | Ctrl-Opt-Esc | The viewer reserves it locally |
| `volume_up/down/mute`, `brightness_up/down` | system-defined event | Spike |
| `activate` + `bundleId` | activation chain, section 5 | |

The menu also has "Release keys" (sends `release`). Each item's tooltip shows the Mac shortcut it sends.

### 4. Browser and password-field rule (written for both owner answers)

Gate order for every key-down, both options: unreadable front app or loginwindow → `locked`; SecurityAgent or coreautha → `system_prompt`; window list unreadable → `system_prompt`; `IsSecureEventInputEnabled()` → `secure_input` (`main.swift:100-117`, unchanged).

**(A) Type in browsers, block password fields, fail closed.**
- The bundle-id block becomes a "verified browsers" list: browsers measured on m1 to raise secure input in a password field (Chrome, Safari, Firefox, Edge, Brave, Arc as measured). A browser on the old list but not verified keeps today's block. Unsure means blocked.
- Extra block, never the gate: read the front app's focused element with `AXUIElementSetMessagingTimeout` of 50 ms. `AXSecureTextField` blocks. A timeout or error falls back to secure input and does not drop the key. Never set `AXEnhancedUserInterface` or `AXManualAccessibility`.
- Click race: after a button-down while a browser is front, key-downs wait up to 150 ms for a gate read newer than the click. A field that turns secure input on is then seen before the first key.
- Stated limit: CSS-masked text inputs, code and PIN boxes, a revealed password and canvas pages are typed into. No macOS API tells them apart.
- The viewer note becomes "Typing is off: a password field has focus on {machine}". Consent text (`screenShareWindows.logic.ts:138`), `docs/studio/screen-sharing.md:151-153, 192-197, 250-252`, the code comment, 1490 D-04 and 1519 AC-13 change. Grants record a rules version. The first control after the change shows on m1's banner "Typing in browsers is on; password fields stay blocked".

**(C) Keep D-04.**
- The browser block stays for text. These pass while a browser is front: modifier keys alone; Cmd+Tab, Cmd+Shift+Tab, Cmd+`; Ctrl+arrows; Ctrl+F2, Ctrl+F3; Cmd+Q, Cmd+W, Cmd+H, Cmd+M; Escape; every named action. Never letters, digits, Return, Tab, Delete or Cmd+V.
- The Apps menu switches away from the browser with a click, and typing resumes in the app that comes forward.
- The note becomes "Typing is off while {browser} is in front on {machine}. Shortcuts and the Apps menu still work."
- The code comment at `screenControl.logic.ts:23-25` is corrected to state the real reason, owner preference.

Recommendation: A. It restores D-04's original intent ("nothing is typed into any secure field") with a check that needs no round trip, and it fixes the complaint.

### 5. Dock and app access

**Edge reveal.** While controlling, the viewer tracks the pointer on the window, not only the canvas. Leaving through an edge sends one move clamped to that edge. Moving past the bottom sends `y > 1` with a downward delta (`edge_push`). The helper sets `.mouseEventDeltaX/Y` from `lastPoint` on every move, and turns a push into three moves on the last row with delta +8, 50 ms apart. A viewer full-screen mode (`setFullScreen`) with the bar revealed at the top keeps M5's own Dock out of the way.

**Apps strip (the Parallels Coherence idea).** `{"t":"apps"}` returns `NSWorkspace.runningApplications` filtered to `.regular`: bundle id, name, active, hidden, and a 32 px PNG icon, at most 40 apps. Changes are pushed from launch, terminate and activate notifications. The bar shows them as an icon strip with a dot on the front app.

**Activation chain,** because activation is not guaranteed on macOS 14 and later: (1) `AXPress` on the matching `AXApplicationDockItem` in the Dock process; (2) `NSWorkspace.openApplication` with `activates = true`; (3) `NSRunningApplication.activate`. Then read `frontmostApplication` and say "Chrome is in front on m1" or "m1 did not bring Notes forward".

**Bar layout** (`ScreenViewer.tsx:222-324`): left, machine, status, time. Middle, only while controlling: Apps, Dock, Mission Control, Spotlight, Show Desktop, then ⋯ (Previous app, Apps or Launchpad, Force Quit, Lock, Screenshot, Menu bar, Send Ctrl+Opt+Esc, volume and brightness, Release keys). Right: keyboard chip, Low bandwidth, display picker, Stop control, End.

**Displays:** the session refreshes its display list on `display-added` and `display-removed`, as the banner does (`apps/desktop/src/screenShare/ScreenShareWindows.ts:154`).

### 6. Viewer-name fix

- `announceFrom` and `requestMachine` wait for `primaryEnvironmentIdAtom` and both prepared connections with `suspendOnWaiting` and a timeout, as `readScreenShareAccess` does (`screenShareBrowser.ts:52-77`). `VIEWER_VOUCH_TIMEOUT_MS` goes from 3 s to 6 s. The announce still finishes before `open()`.
- Log the outcome with the failed step, and have `deliver` return `linked`. The view receipt records it.
- Fallback: when the approved record is a stand-in and has no machine, the banner adds the claimed name: `A Mac, calls itself "M5" (ID VEE7)`. It names, it grants nothing.

## Acceptance criteria (numbered AC-32 onward, each testable)

- [ ] AC-32: The owner's answer (A or C) is recorded as D-17 in `spec.md` before any gate change ships.
- [ ] AC-33 (if A): With a verified browser in front and no password field focused, letters typed in the viewer appear on m1. With a `type=password` field focused, no key-down is posted and the viewer reads "Typing is off: a password field has focus on m1".
- [ ] AC-34 (if A): Fail closed: an unreadable front app or window list blocks; a listed browser not verified blocks text; a key-down that follows a click in a browser within 150 ms waits for a fresh gate read; an AX timeout never lets a key through that secure input blocks.
- [ ] AC-35 (if C): With a browser in front, the navigation set in section 4 (C) reaches m1, and letters, digits, Return, Tab, Delete and Cmd+V do not.
- [ ] AC-36: Under either answer, lock and system-prompt gates still block every key-down and every named action except `release`.
- [ ] AC-37: With Accessibility on M5 and capture on, Cmd+Tab, Cmd+Shift+Tab, Cmd+`, Cmd+Space, Ctrl+Up/Down/Left/Right, Cmd+Opt+Esc, Cmd+Q, Cmd+W, Cmd+H and Cmd+M act on m1 and not on M5.
- [ ] AC-38: The tap disarms within 200 ms of blur, the window losing key status, Stop, End, Control+Option+Escape or a missed 1 s heartbeat, and M5's own shortcuts then work.
- [ ] AC-39: Without Accessibility on M5, the chip says shortcuts stay on M5, Cmd+Q in the viewer never quits the app on M5, and Option+Tab switches apps on m1.
- [ ] AC-40: After Cmd+C released on the viewer, neither the viewer's nor the helper's held set contains KeyC within one input record.
- [ ] AC-41: A modifier held for 10 s with no other input stays held on m1.
- [ ] AC-42: With Caps Lock on at the viewer, letters typed reach m1 in upper case; with it off, lower case.
- [ ] AC-43: A held key arrives on m1 as one press followed by events with the autorepeat field set.
- [ ] AC-44: Posted events keep their own flags (numeric pad, Fn) and carry left/right modifier bits.
- [ ] AC-45: The new codes are in both key tables, a test compares the tables, and a viewer never sends a new code, field or record to a host that did not announce the feature (old and new skew tests pass).
- [ ] AC-46: When m1's input source differs from M5's, the bar names both.
- [ ] AC-47: "Dock" shows m1's auto-hidden Dock and `defaults read com.apple.dock autohide` is unchanged after it.
- [ ] AC-48: Moving the pointer off the picture's bottom sends a move on m1's last row; a continued push sends moves with a positive deltaY.
- [ ] AC-49: The Apps strip lists m1's regular apps with icons, updates within 1 s of a launch or quit, and a click brings the app forward or says it did not.
- [ ] AC-50: Each named action runs only from the allow-list, releases every modifier it pressed, and an unknown name is ignored without ending the session.
- [ ] AC-51: A display connected to m1 during a session appears in the display picker within 2 s.
- [ ] AC-52: m1's banner names M5 when the link succeeds; otherwise it shows the approved name plus the claimed name; the announce outcome is logged with its failed step.
- [ ] AC-53: Docs, consent text, the viewer notes and the code comment match the chosen answer.
- [ ] AC-54: Before merge, an adversarial security review on the project's reviewer order (not Claude) finds no open blocker or major.

## Tasks (each with files and a test or headless fixture; no task needs agents to reach screen sharing)

Files below are relative to `repositories/anton-abyzov/specwithcode/` unless they start with `.specweave/`.

- T-01 Owner decision D-17. AC-32. Files: `.specweave/increments/1519-*/spec.md`. Test: manual, the spec quotes the answer and date.
- T-02 Gate as a pure decision. AC-33 to AC-36. Files: `native/screen-control/main.swift` (`gateDecision(...)` plus `--self-test` reading a table), `.specweave/increments/1519-*/reports/control-gate-fixture/cases.json`, `apps/desktop/src/screenShare/screenControl.logic.ts`, `screenControl.logic.test.ts`. Test: `vp test run apps/desktop/src/screenShare/screenControl.logic.test.ts` checks the TS mirror against the same table; `swift native/screen-control/main.swift --self-test` in CI on macOS.
- T-03 Host key translation. AC-40 to AC-45. Files: `native/screen-control/main.swift`, `packages/contracts/src/screenShare.ts`, `apps/desktop/src/screenShare/screenControl.logic.ts`, `screenShareSession.logic.ts`, `screenShareControl.session.test.ts`, `apps/web/src/components/screenShare/screenControlInput.logic.ts`, `screenControlInput.logic.test.ts`. Test: `vp test run apps/desktop/src/screenShare/ apps/web/src/components/screenShare/` (Cmd-up release, caps pairs, repeat flag, ping, table parity, skew).
- T-04 Named actions. AC-36, AC-50. Files: `main.swift`, `contracts screenShare.ts`, `screenControl.logic.ts`, `ScreenControlHelper.ts`, `ScreenControlHelper.test.ts`, `screenShareSession.logic.ts`. Test: session test with a fake helper asserts allow-list, gates and modifier release.
- T-05 Viewer bar and Keys menu. AC-47, AC-50. Files: `apps/web/src/components/screenShare/ScreenViewer.tsx`, `screenViewer.logic.ts`, `screenViewer.logic.test.ts`, `apps/web/tests/screen-share/main.tsx`, `verify.mjs`. Test: headless fixture clicks each item and checks the record sent.
- T-06 Apps strip and activation chain. AC-49. Files: `main.swift`, `ScreenControlHelper.ts`, `screenShareSession.logic.ts`, `contracts screenShare.ts`, `ScreenViewer.tsx`, fixture files. Test: session test with a fake app list; headless fixture renders the strip and the "did not come forward" note.
- T-07 Edge reveal. AC-48. Files: `useScreenControlInput.ts`, `screenControlInput.logic.ts`, `screenControlInput.logic.test.ts`, `screenControl.logic.ts`, `main.swift`. Test: unit tests for leave-clamp and push records; headless fixture drives a pointer out of the bottom.
- T-08 Viewer window menu shortcuts. AC-39. Files: `apps/desktop/src/screenShare/ScreenViewerWindows.ts`, `screenViewerWindows.logic.ts`, `screenViewerWindows.logic.test.ts`. Test: fake window deps assert `setIgnoreMenuShortcuts(true)` while controlling and false after.
- T-09 Capture mode. AC-37 to AC-39. Files: `main.swift` (`--capture`), new `apps/desktop/src/screenShare/ScreenCaptureKeys.ts`, `screenCaptureKeys.logic.ts`, `screenCaptureKeys.logic.test.ts`, `apps/desktop/src/ipc/methods/screenShare.ts`, `apps/desktop/src/preload.ts`, `useScreenControlInput.ts`. Test: arming logic unit tests (heartbeat, key window, focus, escape); headless fixture feeds a fake tap stream and checks no double send.
- T-10 Layout report. AC-46. Files: `main.swift`, `ScreenControlHelper.ts`, `screenViewer.logic.ts`, tests. Test: unit test of the note text.
- T-11 Display refresh. AC-51. Files: `screenShareSession.logic.ts`, `ScreenControlDeps.ts`, `screenShareSession.logic.test.ts`. Test: fake `display-added` updates `phase.displays`.
- T-12 Viewer name. AC-52. Files: `apps/web/src/components/screenShare/screenShareBrowser.ts`, `viewerVouch.logic.ts`, `viewerVouch.logic.test.ts`, `apps/desktop/src/screenShare/screenShareWindows.logic.ts`, `screenShareWindows.logic.test.ts`. Test: a late connection still links; banner fallback text.
- T-13 Docs and text. AC-53. Files: `docs/studio/screen-sharing.md`, `screenShareWindows.logic.ts`, `screenControl.logic.ts`, `screenViewer.logic.ts`, `.specweave/increments/1490-*/spec.md`, `.specweave/increments/1519-*/spec.md`. Test: `screenViewer.logic.test.ts` and `screenShareWindows.logic.test.ts` assert the new wording.
- T-14 Security review. AC-54. Files: `.specweave/increments/1519-*/reports/`. Test: manual, review file with no open blocker or major.

## Owner checks (On M5: ..., On m1: ...)

On m1, before code (read only): run `defaults read com.apple.dock autohide`, `defaults read com.apple.dock orientation` and `system_profiler SPDisplaysDataType`. Then focus a `type=password` field in Chrome, Safari, Firefox, Edge, Brave, Arc and one Electron app, and in each run `ioreg -l -w 0 | grep kCGSSessionSecureInputPID` and, after 3 s, `swift -e 'import Carbon; print(IsSecureEventInputEnabled())'`. Repeat with "show password" on and with a CSS-masked text field. Save results in `.specweave/increments/1519-*/reports/secure-input-by-browser.md`.

On m1, for the name: check the VEE7 entry in `~/.specwithcode/userdata/connect-devices.json` for `label`, `named` and `machine`, and search the server log for "Did not link a device to a machine." and "Linked an approved device".

On M5, before T-08: with control live and the picture focused, press Cmd+W, Cmd+Q, Cmd+H and Cmd+R, and note whether any acts on M5.

On M5 against m1 after the build, Chrome in front on m1: type in the address bar; type in a password field (refused, with the password reason); Cmd+C then Cmd+V (no held C left); Cmd+Tab, Cmd+Space, Ctrl+Up and Cmd+Q (each acts on m1, M5's app stays open); Caps Lock on and type; hold a key (repeats); Dock button and edge push with auto-hide on; pick Notes in the Apps strip; read m1's banner (names M5).

## Risks and open questions

- The tap may not stop Cmd+Tab or Ctrl+Up on macOS 27. A short spike under the signed app on M5 settles it before T-09.
- Asking for Accessibility on M5 is a new permission prompt. It is the owner's call under the AGENTS.md rule on auth changes.
- Synthetic edge pushes may not reveal the Dock (Apple forum reports). Ctrl-F3 and the Apps strip do not depend on it.
- App activation from a helper can fail on macOS 14 and later. The chain reports the outcome rather than hiding it.
- Option A types into fields that are not real password fields. Option A also changes text the m1 person consented to; the rules-version notice is a proposal, not a decision.
- Named shortcut actions follow m1's keyboard settings; a remapped shortcut does something else. App-launch actions avoid this where possible.
- Fn chords, system-defined media events and `IOHIDSetModifierLockState` are unproven under the helper's grant.
- Open: does Spotlight count as front for `frontmostApplication` while Chrome reads front? Under C this decides whether typing into Spotlight works.
- Open: the screenshot's picture ratio (about 1.60) does not match the 3456x2234 in `spec.md:11`; m1's display size needs a check.
- Open: 40 icons at 32 px must fit a sealed record; measure before T-06 ships.
