# Remote desktop: several sessions in their own windows, better picture, then control

Follow-up to [1490](../1490-remote-desktop-see-and-control-another-of-your-machines-from-your-own-devices/spec.md) (slice 1, view-only, shipped in 1.0.443, PR #955). Its threat model, access rules, sealed channel and `plan.md` sections 5 to 9 stand and are not repeated here. Two pull requests: PR 1 (sessions, windows, picture; no security rule changes), then PR 2 (control, 1490 slice 2).

## Problem

On November 28, 2026 the owner viewed m1 from M5 and said: "I cannot click anything, also. ... I should be able to run multiple remote desktop connections connecting to different machines. ... Maybe it could even be detached from the window, or down in a separate window ... research the best implementation." Then: "go and complete the job as recommended".

What the code has today (app `origin/main` `7cf4849eb`, 1.0.460):

1. **One view at a time, inside the window.** `apps/web/src/components/screenShare/ViewScreenButton.tsx` opens a Dialog over the app window. There is no window of its own, no way to watch two machines side by side, and the dialog covers the app.
2. **Computer use can resume while a remote screen is still shown.** `apps/desktop/src/ipc/methods/screenShare.ts` keeps `screenShareViewing` as a Set of window ids. Two views in one window both call `setViewing(true)`; closing one calls `setViewing(false)` and clears the window, so computer use resumes while the other still shows another machine's screen. Each `setViewing(true)` also adds another `destroyed` listener.
3. **The picture is fixed and slow.** Frames are at most 1920 px on the long edge whatever the window size (m1's screen is 3456x2234), at most one every 330 ms, JPEG quality 60. `ScreenCapture.ts` calls `desktopCapturer.getSources` on every tick and encodes JPEG before it compares, so a still screen costs capture and encode every 330 ms. Nothing measures frame rate, bytes or delay.
4. **No control.** Slice 1 accepts only four viewer records (1490 AC-10). D-05 (November 28, 2026) decided how control is granted; nothing implements it.

## Research

Sources and the full comparison: `reports/research-remote-desktop-products.md`. Summary of what decides this increment:

| | Transport and codec | Several hosts at once | Host consent | Input and elevated prompts |
|---|---|---|---|---|
| macOS Screen Sharing | RFB/VNC with Apple security types; High Performance over UDP, 30 or 60 fps; codec not named by Apple | saved hosts in a Connections window; window model unverified | ask permission, or allowed users and password | unverified |
| Chrome Remote Desktop | WebRTC (ICE, STUN/TURN); VP8, VP9, AV1; 30 fps target | one browser tab per session | share dialog, banner, 30-minute recheck, PIN for unattended | Windows service injects, including SAS |
| Parsec (u) | own UDP protocol over DTLS 1.2; H.264, H.265 options | separate app instances | host approves guests, per-guest input permission | Windows SYSTEM service |
| RustDesk | own protocol over TCP/UDP with relay; VP8, VP9, AV1, H.264, H.265; 30 fps default, adaptive | tabs, or separate windows | accept window with permission toggles; password, click or both | Windows service, SendSAS |
| ScreenCaptureKit + CGEvent | `SCStream` with `minimumFrameInterval`; stills or VideoToolbox | up to the app | up to the app; macOS shows its capture indicator | `CGEventPost` needs Accessibility; secure input cannot be bypassed (`IsSecureEventInputEnabled`) |

(u): Parsec's help pages refused every fetch; those cells rest on search summaries. Each cell's source URL is in the report.

What follows for SpecWithCode: one native window per machine is the common pattern and the one the owner asked for. A still-frame protocol is bounded by one round trip per frame because of its backpressure, so away from home (owner in Boston, m1 at home) the frame rate is limited by the round trip through Cloudflare, not by capture. That is an estimate: no TURN or WebRTC path exists yet to measure. WebRTC video (slice 3) removes the per-frame round trip; TURN (slice 4) is the fallback when no direct path forms. Windows (DXGI or Windows Graphics Capture with `SendInput`) and Linux (xdg-desktop-portal ScreenCast and RemoteDesktop through PipeWire and libei) stay later slices, 6 and 7 of 1490 `plan.md`.

## Scope

In, PR 1 (no change to who may view, the switch, grants, prompt or banner):

- Several sessions at once, each to a different machine. One session per target machine stays (the target answers "busy" to a second viewer).
- One native window per machine, titled "Screen of <machine>", resizable, remembering its size and place; "View screen" opens it or brings it forward. A view can still open inside the current window. In a plain browser tab, where there is no desktop bridge, the in-page viewer stays.
- Computer use on the viewing machine pauses while any window shows a remote screen, counted per view.
- A sharper, faster picture: capture sized to the viewer's window times its pixel ratio, more frames while the screen changes, change detection before JPEG encoding, a size guard before sealing, and a "Low bandwidth" choice.
- Measurement: frame rate, bytes per frame and capture-to-confirm time on the target's own clock, shown in the viewer on request.
- Version skew: the new parts run only when both ends support them.

In, PR 2 (1490 slice 2, macOS): pointer, keys and scroll from the viewer, a separate control grant (D-05), the banner saying "is controlling", computer use paused on the target, D-04's typing rules (replaced by D-17 on November 30, 2026: every key and click reaches the machine, only a lock stops input), held keys released at every end.

Out: WebRTC video, TURN, the iPhone viewer, Windows and Linux targets, clipboard, audio, files (all later slices of 1490 `plan.md`); several viewers on one machine; tabs or a grid of sessions inside one window.

## Acceptance Criteria

PR 1:

- [ ] AC-G1: PR 1 delivers one resizable native viewer window per machine (with in-window fallback), token-counted computer-use pause, version-skewed adaptive picture up to 2,880 px with low-bandwidth and stats, and unchanged slice-1 access rules. Met only when every detail below holds: AC-01 to AC-08.
- Detail AC-01: On the desktop app, "View screen" on a machine's card opens a native window for that machine on the viewer route, titled "Screen of <name>", or brings forward the one already open. The window is resizable, remembers its bounds per machine, and shows only the viewer: it follows no other route and opens no other page. Opening views of two different machines gives two windows, each with its own session.
- Detail AC-02: The card also offers "View in this window". When a view of that machine is already open (in a window or in another app window), either choice brings that view forward instead of starting a second session. In a browser tab with no desktop bridge the button opens the in-page viewer as before.
- Detail AC-03: The main process counts every view that shows a remote screen by a token per view, from start to end: a repeated start or end with the same token changes nothing, a renderer that reloads, crashes or closes drops its tokens, and a native viewer window counts from creation to close whatever its page says. Computer use on this machine refuses a whole-screen screenshot while the count is above zero. A test opens two views in one window, closes one, and computer use stays paused until the second closes.
- Detail AC-04: The machine announces what it supports inside the sealed session, in the `live` state (`features`). The viewer sends a new record only to a machine that announced it, and the machine sends new frame fields only after it received a new record from that viewer. A test with the slice-1 state, frame-header and record rules frozen from 1.0.443 shows: a new machine and an old viewer run a full session with no new record and no new field the old viewer rejects; a new viewer and an old machine run a full session with no new record sent.
- Detail AC-05: A viewer that knows the feature sends its picture area (`viewport`: integer device pixels, the window's size times its pixel ratio) when live and when the window is resized, at most 4 a second. The machine clamps the long edge between 640 px and the display's native size and 2,880 px, ignores extra viewport records beyond the rate, and ends the session on a malformed one.
- Detail AC-06: While the picture changes the machine looks again after 100 ms; after 3 unchanged looks it goes back to 330 ms. One unconfirmed frame at a time stays. A look whose picture is unchanged is detected before JPEG encoding and costs no encode. A frame whose encoded size would pass 3.5 MB is re-encoded smaller (lower quality, then smaller size) and never sent over the record limit.
- Detail AC-07: The viewer has a "Low bandwidth" choice (long edge at most 1,280 px, quality 50) and shows, on request, frames per second, kilobytes per frame and the machine's capture-to-confirm time for the last frame (measured on the machine's clock, sent in the next frame's header). Measurements over Connect from M5 to m1, before and after, are in `reports/picture-measurements.md`.
- Detail AC-08: No access rule changes: the server's guards, the knock, the handshake, the transcript, the prompt, the grants, the banner and the store are byte-for-byte the same in PR 1, and `noAgentPath.test.ts` stays green.

PR 2:

- [ ] AC-G2: PR 2 delivers remote pointer, click, scroll and keyboard control behind a separate Touch ID control grant, slice-1 store compatibility, a controlling banner, a pipe-scoped helper releasing held keys at every end, and security review. Met only when every detail below holds: AC-09 to AC-16.
- Detail AC-09: A spike report (`reports/control-spike.md`) shows, under the installed signed app on a Mac, whether a signed helper inside the bundle posting `CGEvent`s runs under the app's Accessibility grant, and how secure input and a focused system prompt are detected. If it cannot work safely as planned, PR 2 stops and the report says what blocks it and the options.
- Detail AC-10: Control is its own grant (D-05). From a live view the viewer's "Request control" asks the machine inside the sealed session, only when the machine announced `control`. The first time a device controls a machine, a person there sees "<device> wants to control this Mac" with Deny and "Always allow control"; Always allow needs system authentication run by the main process, under the same dialog rules as the view grant (1490 AC-02, AC-08). After that the device controls with nobody there until 30 days after the grant's last use. A view grant never allows control and a control grant never skips the view rules.
- Detail AC-11: The new store opens a slice-1 store as it is: switch, view grants, machine key, devices that typed the code, cooldowns and audit all kept (fixture test from a 1.0.443 store). A store written by PR 2 that an older app opens reads as slice 1 did, or as reset with the reason shown, never as a broken session.
- Detail AC-12: While a device controls the machine, the banner reads "<device> is controlling this screen", Stop ends control and the session within 1 second, and computer use on the machine is paused.
- Detail AC-13 (typing limits superseded by D-17, November 30, 2026; only the lock still stops keys and clicks): The machine forwards pointer moves, buttons, scroll and keys only while live and in control mode, mapped from frame pixels to the display. Typed text is not forwarded while secure input is on, while a system prompt (SecurityAgent, loginwindow) has focus, or while a browser is the front app (D-04, browser list in `docs/studio/screen-sharing.md`); clicks are not sent while a system prompt has focus. The viewer says why typing is off.
- Detail AC-14: At every end of control (Stop, session end, viewer gone, helper exit, app quit) every held key, modifier and button is released. The helper runs only during a live control session, takes commands only over a pipe inherited from the app, and exits when the pipe closes or after 2 minutes of silence.
- Detail AC-15: The viewer shows clearly whether it is viewing or controlling, and sends control records only to a machine that announced `control`. Old viewer against new machine and new viewer against old machine are tested as in AC-04.
- Detail AC-16: Before merge, an adversarial security review on the project's reviewer order (not Claude) finds no open blocker or major.

PR 3 (setup guidance; scope widened by the owner on November 28, 2026: "Think about how we should explicitly, maybe, instruct people/users on doing this on a specific machine." Research: `reports/permission-setup-research.md`):

- [ ] AC-G3: PR 3 delivers live readiness reporting, person-device readiness and setup-ask routes, machine-card setup steps, quiet update notifications, Settings permission recovery, and Windows/Linux non-claim cards. Met only when every detail below holds: AC-17 to AC-25.
- Detail AC-17: The app on a Mac reports its readiness to its own server inside the host status (`readiness`): Screen Recording allowed, why control cannot work (`accessibility`, `helper_missing`, or none), the name its macOS gives the control list (`device_control` or `accessibility`), and `controlWasAllowed` (control was seen allowed on another version of the app and is refused on this one). States only: no names, paths, devices or history. It checks every 30 seconds and whenever Settings reads its state, and tells the server only when the reading changed. An older server ignores the field; an older app sends none.
- Detail AC-18: The machine's server answers `POST /api/screen-share/readiness` and `POST /api/screen-share/ask-setup` only for a person's approved device (`personDeviceOf`, as the view socket). Agents' worker grants, paired browsers, management keys, this machine's own app and unsigned requests get 401 or 403, and the refusal is logged. Neither route opens a session, reaches the screen, changes the switch or a grant. `noAgentPath.test.ts` names both routes, and a real-HTTP test proves each refusal.
- Detail AC-19: Another Mac's card in Settings > Machines shows a readiness line before any view starts, for example "Viewing ready · control needs Device Control and Data Access on Mac Studio", and the missing steps in the order they are done, each starting "On <machine>: ...". It reads again every 30 seconds while the page is visible and when the window comes back to the front. A machine that does not answer the route reads "Update SpecWithCode on <machine> to see what screen sharing needs there"; one whose app is not open reads "SpecWithCode is not open on <machine>".
- Detail AC-20: When something is missing, the card offers "Ask <machine> to set up". It sends one ask; the machine's server passes it to its app only when that app reported readiness, at most once per device every 10 minutes. The app shows one quiet system notification, "<device> wants to view or control this Mac", whose click opens Settings > Machines > Screen sharing. The ask grants nothing, turns nothing on and starts no session (1490 D-01). The card says what happened: asked, already asked, app not open, update first, or nothing missing.
- Detail AC-21: Settings > Machines > Screen sharing on the Mac itself shows one row per need with its live state (Allowed or Not allowed in macOS): the switch, Screen Recording, and control. Each blocked permission row has "Open System Settings", which shows macOS's own prompt the first time and then opens the exact Privacy & Security pane. Screen Recording adds "Quit and reopen", which macOS needs before a new grant applies. The rows read again every 5 seconds while the page is visible, and at once when the window comes back to the front.
- Detail AC-22: A permission that reads as on but is refused gets the fix the research supports, first step first. Control: turn SpecWithCode off and on again in the list; then "Reset and ask again" (clears only this app's entry) or remove and add it again. Screen Recording: turn it off and on, then quit and reopen; never "remove it with the minus button", which can stop macOS asking again until a restart. When `controlWasAllowed` is true, the row and the card say the switch is likely left from an earlier version.
- Detail AC-23: After an update on which control was allowed before and is refused now, while sharing is on, the person at the Mac gets one quiet notification for that version ("Screen control needs you again"), which opens Screen sharing settings. Never more than once per version, and never while sharing is off.
- Detail AC-24: The viewer of a machine whose control is blocked keeps showing Request control disabled with the reason and the steps from AC-22 in that machine's words, updated live (#1042, #1045).
- Detail AC-25: Windows and Linux are spec-only here (section "Other systems" below): their cards say the machine cannot share its screen, and no route or row claims otherwise.

PR 4 (speed and keyboard; owner, November 29, 2026: "Remote control seems to be working, but it's really slow ... Even though it's on a local network, it must be really, really fast" and "the keyboard is not working". Findings: `reports/speed-and-keyboard.md`):

- [ ] AC-G4: PR 4 delivers faster change- and input-driven frame looks, prepare and input-to-picture timing stats, capped session receipts, and a headless keyboard-focus fixture. Met only when every detail below holds: AC-26 to AC-31.
- Detail AC-26: The machine looks again as soon as the viewer received a picture that is still changing, instead of at its next timer, and 16 ms after it reads input from a controlling device; while controlled the quick looks come every 50 ms. A viewer that sent no viewport (slice 1) and "classic" keep slice 1's pace exactly.
- Detail AC-27: Each frame to a 1519 viewer carries the time spent preparing the picture (resize and compare) besides capture and encode, and the number of the last input record the machine had read when its look began. A viewer numbers its input records; an older machine ignores the number, and one that is not a positive whole number is not echoed.
- Detail AC-28: The viewer's stats line shows prepare time, input to picture (p50/p95, from the key press or click itself, so time waiting to send counts, to the first frame painted that the machine looked at after reading it, on the viewer's clock) and the route (`relay`, `lan`, `tailnet`, `loopback`, `public`).
- Detail AC-29: When a view ends in the desktop app, the viewing machine writes one line to `logs/screen-share-sessions.ndjson`: route, picture setting, seconds, frames, fps, size, and p50/p95 of frame size, confirm, capture, prepare, encode, draw and input to picture, keys pressed and keys pressed while typing was off, by reason. Numbers and states only, checked against a schema in the main process; only a view the window began leaves a line; the file is capped at 512 KB.
- Detail AC-30 (superseded by D-17, November 30, 2026: secure input no longer stops typing, so nothing is named; a viewer still words an older machine's block and says to update it): With typing off for macOS secure input, the machine names the app most likely holding it (the window server's `kCGSSessionSecureInputPID`, which macOS does not clear when secure input goes off, so it is a hint, not proof), and the viewer says "Typing is off: macOS secure input is on at {machine}, most likely from {app} ...". Any other block carries no name. D-04 is unchanged.
- Detail AC-31: A headless fixture with the real input hook proves where keys go while controlling: to the machine as soon as control starts, still after seconds of re-rendering, not after a click outside the picture (the note says "Click the screen"), and again after one click on the picture.

PR 5 and on (keyboard and apps; owner, November 30, 2026, after a session from M5 to m1: Parallels-level Mac keyboard handling, a way to the Dock and other apps, and a banner that names the viewing device. Design: `reports/keyboard-and-apps-design.md`, ACs rewritten for D-17):

- [ ] AC-G5: PR 5 and on deliver D-17 full keyboard and click control (AC-35 superseded by D-17, accepted skip on record; lock clauses superseded by D-19), Mac shortcut capture with safe disarm, modifier/repeat/Caps Lock fidelity, Dock and Apps strip, live display hot-plug, viewer-named banner, matching docs, and security review. Met only when every detail below holds: AC-32 to AC-54.
- Detail AC-32: D-17 is recorded in this spec before any gate change ships.
- Detail AC-33: With a browser in front, a password field focused, macOS secure input on, or a system prompt up, keys and clicks reach the machine. A test in CI on macOS proves it on the helper's own decision.
- Detail AC-34 (the lock rule is superseded by D-19 (new remote-unlock increment); until that increment ships, the code does what follows): A lock is never missed: an unreadable login session, another user switched in, or the login window in front with no system prompt on screen counts as locked.
- Detail AC-35: Superseded by D-17 (it was the keep-D-04 option).
- Detail AC-36 (the lock rule is superseded by D-19 (new remote-unlock increment); until that increment ships, the code does what follows): While the machine is locked, every key-down, click and named action except `release` is blocked.
- Detail AC-37: With Accessibility on the viewing Mac and capture on, Cmd+Tab, Cmd+Shift+Tab, Cmd+`, Cmd+Space, Ctrl+Up/Down/Left/Right, Cmd+Opt+Esc, Cmd+Q, Cmd+W, Cmd+H and Cmd+M act on the machine and not on the viewing Mac.
- Detail AC-38: The capture tap disarms within 200 ms of blur, the window losing key status, Stop, End, Control+Option+Escape or a missed 1 s heartbeat, and the viewing Mac's own shortcuts then work.
- Detail AC-39: Without Accessibility on the viewing Mac, the chip says shortcuts stay on it, Cmd+Q in the viewer never quits the app there, and Option+Tab switches apps on the machine.
- Detail AC-40: After Cmd+C is released on the viewer, neither the viewer's nor the helper's held set contains KeyC within one input record.
- Detail AC-41: A modifier held for 10 s with no other input stays held on the machine.
- Detail AC-42: With Caps Lock on at the viewer, letters reach the machine in upper case; with it off, lower case.
- Detail AC-43: A held key arrives as one press followed by events with the autorepeat field set.
- Detail AC-44: Posted events keep their own flags (numeric pad, Fn) and carry left/right modifier bits.
- Detail AC-45: The new key codes are in both key tables, a test compares the tables, and a viewer never sends a new code, field or record to a machine that did not announce the feature (old and new skew tests pass).
- Detail AC-46: When the machine's input source differs from the viewing Mac's, the bar names both.
- Detail AC-47: "Dock" shows the machine's auto-hidden Dock, and its auto-hide setting is unchanged after it.
- Detail AC-48: Moving the pointer off the picture's bottom sends a move on the machine's last row; a continued push sends moves with a positive deltaY.
- Detail AC-49: The Apps strip lists the machine's regular apps with icons, updates within 1 s of a launch or quit, and a click brings the app forward or says it did not.
- Detail AC-50: Each named action runs only from the allow-list, releases every modifier it pressed, and an unknown name is ignored without ending the session.
- Detail AC-51: A display connected to the machine during a session appears in the display picker within 2 s.
- Detail AC-52: The machine's banner names the viewing machine when the link succeeds; otherwise it shows the approved name plus the claimed name; the announce outcome is logged with its failed step.
- Detail AC-53: Docs, the consent text, the viewer notes and the code comments match D-17.
- Detail AC-54: Before merge, an adversarial security review on the project's reviewer order (not Claude) finds no open blocker or major.

## Approach

**Sessions and windows (PR 1).**

- `apps/desktop/src/screenShare/ScreenViewerWindows.ts`: a service on the pattern of `ArtifactAppWindows.ts` (same sandbox, context isolation and preload; route-locked navigation; new windows go to the browser). One window per environment id, window role `screen-viewer`, bounds kept in `screen-viewer-windows.json` in the state folder. It stays out of `DesktopWindow.ts` (1,716 lines).
- `apps/desktop/src/screenShare/screenViewing.logic.ts`: the per-token view count and the "open elsewhere" lookup; `ipc/methods/screenShare.ts` exposes `openViewer`, `beginView`, `endView` and feeds computer use's refusal.
- Web: `apps/web/src/routes/screen.$environmentId.tsx` with a bare layout in `__root.tsx`; `ViewScreenButton.tsx` gains the window path and "View in this window"; the viewer body moves to `ScreenViewerRun.tsx` so the dialog and the window share it.
- Contracts: the bridge methods in `packages/contracts/src/screenShare.ts`; one role literal in `ipc.ts`.

**Picture (PR 1).** Sealed records only, so the transcript and handshake do not change (AC-08). New: `live.features` (machine to viewer), `viewport` record 20 (viewer to machine), optional frame-header `stats`. Capture asks `desktopCapturer` for the clamped size, hashes the raw bitmap before encoding, and picks quality and size from the viewer's choice. The viewer's "Low bandwidth" and stats are in `ScreenViewer.tsx`. A hidden "classic" choice (slice-1 numbers) exists only to measure before and after on one build.

**Control (PR 2).** As 1490 `plan.md` sections 5 and 7, with these choices: control is an upgrade inside a live view session (a new handshake mode would get `unsupported_mode` from an old machine), gated by the `control` feature; the helper is Swift, signed with the app and placed in `Contents/Helpers`; the grant sits beside view grants in the same sealed store with its own last-used time.

**Setup guidance (PR 3).**

- Readiness travels in the app's host status, not in the environment capabilities: those are built once per server from its platform (`ServerEnvironment.ts`) and cached by every client, while permissions change at runtime and only the app can read them (D-10).
- `apps/desktop/src/screenShare/screenShareReadiness.logic.ts` holds the tracker and the version note `screen-control-allowed.json` in the state folder, outside the sealed store, so AC-11 is untouched (D-11). `ScreenShareHost.ts` sends `readiness` with the status and hands a `setup_request` to `ipc/methods/screenShare.ts`, which shows the notification and dispatches `open-screen-share-settings` to the window.
- Server: `ScreenShareRelay.readiness()` and `askSetup()`; `ScreenShareHttp.ts` adds the two POST routes behind `personDeviceOf`.
- Web: `screenShareReadiness.logic.ts` (words and steps), `MachineScreenReadiness.tsx` on the card, the Screen Recording row in `ScreenShareSettings.tsx`, and `AppSidebarLayout.tsx` opening `/settings/machines#screen-sharing`.
- Deep links stay the old `com.apple.preference.security?Privacy_...` form already in `MacPermission.ts`. System Settings on macOS 27.2.1 still declares that legacy id and both anchors, and Chromium tests the new form only through 26. Neither is documented by Apple.

**Other systems.** Windows has no per-app permission list. The limit is UIPI and the secure desktop: `SendInput` cannot reach elevated windows or UAC prompts, so AnyDesk, RustDesk and Parsec install a service. The checklist there would be "install the SpecWithCode service on <machine>", plus "Request elevation" for the person at it. Linux on X11 has no per-app grant. On Wayland, the RemoteDesktop and ScreenCast portals show their own dialog at the machine, which a restore token can keep. The checklist there would explain that dialog, and that the login screen still needs X11. Both arrive with their target slices (1490 `plan.md` slices 6 and 7). Research section 5 has the sources.

**Later, not here.** macOS 27 has a separate "Remote Desktop" privacy entry that spares a VNC-class app the monthly Screen Recording re-confirmation. No public API reads it (research section 4). It is worth its own increment once a released macOS documents it.

Risks: the measurement depends on m1 installing the release; until then M5 can only run new viewer against old machine. A fresh scratch-data app holds another device key that m1 has not approved, so it proves windows and refusal states only. The Accessibility grant may not cover a separately signed helper; the spike decides.

## Decisions

### Asked
- D-01 and D-03: 1490, unchanged. D-04 is replaced by D-17. D-02 (a locked Mac is never shown or unlocked remotely) and every lock clause here (D-17's "only a locked Mac stops input", D-15's lock-screen cut, AC-34, AC-36) are superseded by D-19 (new remote-unlock increment): on December 18, 2026 the owner decided that an approved controlling device may see and unlock a locked Mac. That increment builds it; nothing here does.
- D-05 Control grant → separate grant; first time "Always allow control" with Touch ID at the machine, then unattended until 30 days after last use; a view grant never implies control (owner, November 28, 2026).
- D-17 D-04 removed (owner, card answer, November 30, 2026): "We must be able to do everything, even typing in the password field, so remove that rule. Go ahead and complete the job. The keyboard must be fully functional." Under control every key and click reaches the controlled Mac: browsers, web and native password fields, macOS secure input and system prompts included (clicks at a system prompt confirmed the same day). Only a locked Mac stops input (D-02). The machine's "Always allow control" dialog now says "It can type anywhere, password fields included."; grants given under the old wording keep working, with no new ask. Replaces the November 25 answers "nothing typed into any secure field" and "No typing into browsers".
- D-18 Keyboard capture on the viewing Mac (coordinator for the owner, November 30, 2026): the owner turned on Accessibility (Device Control and Data Access) for SpecWithCode on M5 and wants Parallels-level keys, so the design's first gate on T-09 is closed. This release does not wait for the capture tap: it ships the Keys menu and the Option+Tab chords, and in it Cmd+Tab and Cmd+Space typed on the viewing Mac still act there. The tap ships in the next release, after a spike under the signed app proves it stops Cmd+Tab and Cmd+Space only while the picture has key focus, disarms within 200 ms (blur, Stop, End, Control+Option+Escape, a missed heartbeat), and that a crashed or hung helper never keeps the viewing Mac's keyboard. If the tap cannot stop Cmd+Tab on macOS 27, the chords stay the path.

### Defaulted (change any before sw-do)
- D-06 One native window per machine on the desktop app; "View in this window" kept; no tabs or grid in this increment.
- D-07 Capture capped at 2,880 px long edge; "Low bandwidth" 1,280 px at quality 50.
- D-08 Faster looks at 100 ms while changing, 330 ms when still.
- D-09 Control starts inside a view session ("Request control"), not as a new handshake mode.
- D-10 Readiness goes in the app's host status and a person-device route, not in environment capabilities (static per server build).
- D-11 A stale switch cannot be detected (macOS's permission list is unreadable without Full Disk Access); the hint is a version note the app writes when it sees control allowed.
- D-12 "Ask to set up" is a notification at the machine only, once per device per 10 minutes; it never opens a pane or prompt by itself.
- D-13 No new first-run stage: sharing is off by default, so its checklist sits where it is turned on.
- D-14 Wording for macOS 27.3, which splits "Device Control and Data Access" into "System & App Protection Override" and "Accessibility" (beta 2, November 16, 2026), stays as on 27.2 until a released 27.3 is checked; recorded as a proof limit.

- D-15 PR 4 stays on the JPEG path: faster looks, numbers and the keyboard cause. A video stream (WebRTC, hardware H.264) on a direct LAN path is its own increment and review: signalling and DTLS fingerprints inside the sealed channel, the track cut before a lock-screen frame can leave (D-02), no TURN in that slice, fallback to sealed frames.
- D-16 Before and after numbers need the owner to run sessions: agents have no path to screen sharing. The receipt (AC-29) records them on the viewing machine.

- D-20 The host reads macOS permissions through `currentPermissions` in `computerUse/MacComputerUse.ts` (`ScreenControlDeps.ts`, `ipc/methods/screenShare.ts`). That lifts 1490 AC-10's "the host code imports nothing from `computerUse`" for this one reader: it reports Screen Recording and Accessibility states and sends no input (closing, December 18, 2026, from the v1.1.12 audit).
- D-21 Close-gate grouping (December 19, 2026): the 54 November 2026 criteria are grouped under five slice outcomes (`AC-G1` to `AC-G5`) for the `specweave 3.2.8` eight-AC close gate; every original `AC-01` to `AC-54` stays verbatim as a `Detail` line (`AC-35` remains an accepted skip in `ledger.jsonl`) and every task keeps its original `AC-NN` citations.

### Open
- Whether m1 installs the PR 1 release soon enough to measure after; the report says which runs were old against new.

## Review

- Reviewer: google (gemini-4-neon)
- Order: Gemini 4 Neon on Copilot Enterprise at high effort first, then Gemini 4 Neon on Antigravity. No GPT reviewer unless the owner names one. Never Grok. Never Claude for Claude-written code (project rule, December 18, 2026).
- Depth: deep
- Required: yes
- History, as the rule then was:
  - November 28, 2026: Meta Muse (`muse-wonder-full-1.0`), effort high, in narrow slices. Both Copilot accounts were at their monthly limit (Neon), GPT-6.2 Sol answered "Selected model is at capacity" three times, and GPT-6.1 Sol and GPT-6.2 Astra failed on whole-PR and sliced runs ("Bad Request", "max_output_tokens").
  - Keyboard and apps PRs (November 30, 2026): Neon was unavailable, so the reviewer fell back to GPT-6.2 Sol. #1107 (with #1103) took rounds 1 to 7 on Sol; its last ship verdict is at `96f2fea64`. Sol was flagged twice by OpenAI's cyber filter on #1103 alone, then answered "Bad Request", so #1103 was reviewed inside #1107. #1101 (GPT-6.2 Astra code) was reviewed by Claude Opus 5.5 in rounds 2 and 3, ship at `b092572e0`. #1099 got ship in round 6 at `8bd1aa9c`. The bounded loop applied: a round that found only the documented limits below, or nothing new at must-fix or high, counted as ship.
  - December 1, 2026: GPT-6.2 Sol security review of v1.1.12 (`reports/reviews/review-security-v1112-1.md`): fix first, 4 majors, 3 minors. #1189 (`b54d4ffff`) fixed the four majors (helper acks, out-of-band stop, ready banner, receive budget) and checked the capture-IPC minor.
  - December 12, 2026: Gemini 4 Neon on Antigravity, ship at `9b7f483f4` (`reports/reviews/review-gemini-4-neon-1.md`), with two updater races outside 1519's files.

### Shipped PRs (keyboard and apps)

| PR | What | Merge commit | Review |
|---|---|---|---|
| #1099 | Keys menu, Option+Tab chord, Apps strip, pacing | `daab97f1a` | `reports/reviews/review-pr1099-6*.md` |
| #1101 | Mac shortcut capture on the viewing Mac (Cmd+Tab, Cmd+Space go to the machine) | `6a453ed0e` | `reports/reviews/review-pr1101-3.md` |
| #1107 | Characters mode, Type text…, key ordering and backpressure, IME guard (carries #1103, closed) | `54046c0d9` | `reports/reviews/review-pr1107-7.md` |

### Documented limits (accepted, not findings)

- A missed ordinary key-up, and the last Command release when the window loses focus mid-shortcut.
- Network bunching can still deliver more than 120 input records per second to the host. The host passes releases of held keys and buttons past its limit, and refuses or drops the rest.
- The viewer's inbound queue has no bound.
- Not verified on a real Mac:
  - `CGEventKeyboardSetUnicodeString` into real apps and secure fields;
  - a real input method and dead keys;
  - Cmd+V into Type text;
  - an input-source change mid-session;
  - the capture tap on an installed, signed release, against a real Quartz null tap. The null-tap fixture ran 11 of 11 at `c85bb1436`.
- As characters, the Mac shortcut capture stays off: the tap sees physical keys only. Command+Tab and Command+Space then act on the viewing Mac; the Keys menu and Option+Tab still send them.
- The capture watchdog can kill a healthy helper after an Electron main-process stall of over 125 ms that follows a missed pulse. It fails safe: shortcuts stay on the viewing Mac for about 2 s, then a fresh helper starts.

### Follow-ups

- An expired first Apps request leaves the strip empty until the next request (#1099 round 6, medium).
- Run the capture watchdog's kill check on a `setImmediate` when a tick is late (#1101 round 3, low). Also move `ScreenCaptureKeyMessage` below the `ScreenShareBridge` doc comment (nit).
- Physical key-state sampling, a bound on the viewer inbound queue, crash rescue, display-switch timing, secure-input wording, the Fn key, screen saver versus lock, the size of `DesktopWindow.ts` (1,720 lines, pre-existing), and the shared left/right Shift flag.

- PR #1186 round 2: mixed side-less and sided modifier reports can leave Shift up while Left Shift is held (reconcile both keys of the family on each sided report); after an inbound overflow, payloads and an unsent "Type text…" callback stay queued behind a stalled draw (drain them synchronously).
- PR #1186 round 1: Fn advertised with a stale development helper is dropped silently (packaged builds are unaffected).

## Closing (December 18, 2026)

Re-checked against app `origin/main` `08f0d1bb1` and PR #1868 merge commit `98c0cf3104` (reviewed head `a8075446b7`, 29/29 CI checks green). What the December 1 follow-up PRs merged: #1185 (`04d9bcd5e`, v1.1.12 audit gaps in the TypeScript), #1186 (`58ebf3171`, robustness follow-ups), #1188 (`3d88ccaed`, physical key state) and #1189 (`b54d4ffff`, the four security majors).

| Item | Outcome |
|---|---|
| AC-16, AC-54 "before merge" | Met after merge, not before: #1028, #1100 and #1101 merged on Muse, Sol or Claude reviews (Review, History); the post-merge Sol review's majors were fixed in #1189 and Gemini 4 Neon returned ship at `9b7f483f4`. Recorded as a limit; a later review cannot change what ran before a merge. |
| AC-01 two windows, AC-07 before and after numbers (T-05) | Skipped (accepted): need an owner-run M5 to m1 session, D-16. `reports/picture-measurements.md` does not exist. |
| AC-17, AC-19 per-machine readiness report (T-10) | Skipped (accepted): only an approved viewer can read the route, and agents are refused by design (AC-18). |
| AC-37 real Cmd+Tab to m1, AC-47 auto-hidden Dock, signed shortcut capture (T-14) | Proof limits: code shipped in #1098 to #1188 with tests on fakes and the null-tap fixture; a real Mac session is the owner's. |
| AC-09 control spike on the signed bundle | Proof limit: the spike ran an ad hoc signed probe (`reports/control-spike.md`). |
| 1490 AC-10 `computerUse` import | Lifted by D-20. |
| D-02 and the lock clauses | Superseded by D-19 (new remote-unlock increment). |

Owner-only proofs still open, none relabeled as verified: real Touch ID for "Always allow control", the packaged Stop on a signed build, the before and after speed numbers (AC-07), and real Cmd+Tab to m1 (AC-37).

## Tasks

### T-01 Research and spec
- AC: AC-G1, AC-04 | Files: .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/research-remote-desktop-products.md | Test: manual: the report cites a source for each product row

### T-02 View count and computer-use pause
- AC: AC-G1, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenViewing.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenViewing.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenViewing.logic.test.ts

### T-03 Viewer windows
- AC: AC-G1, AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenViewerWindows.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenViewerWindows.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenViewerWindows.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/main.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/screen.$environmentId.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/projectWindow.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ViewScreenButton.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenViewerWindows.logic.test.ts

### T-04 Picture: features, viewport, faster looks, stats
- AC: AC-G1, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenSharePicture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenSharePicture.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenCapture.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenCapture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSkew.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ apps/web/src/components/screenShare/

### T-05 Docs, measurements and release proof for PR 1
- AC: AC-G1, AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/picture-measurements.md, .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/pr1-proof.md | Test: manual: screenshot of two viewer windows on M5 in the report

### T-06 Control spike
- AC: AC-G2, AC-09 | Files: .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/control-spike.md | Test: manual: the report holds the measured result under the installed signed app

### T-07 Control: grant, helper, banner, input rules
- AC: AC-G2, AC-10, AC-11, AC-12, AC-13, AC-14, AC-15, AC-16 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ apps/web/src/components/screenShare/

### T-08 Readiness and setup ask: contracts, server, app
- AC: AC-G3, AC-17, AC-18, AC-20, AC-23 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.readiness.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/noAgentPath.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareReadiness.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareReadiness.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare/ apps/desktop/src/screenShare/

### T-09 Card line, ask button, Settings checklist
- AC: AC-G3, AC-19, AC-20, AC-21, AC-22, AC-24, AC-25 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareReadiness.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/MachineScreenReadiness.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareBrowser.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/AppSidebarLayout.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-share/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-share/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/

### T-10 Research, docs and per-machine readiness report
- AC: AC-G3, AC-17, AC-19 | Files: .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/permission-setup-research.md, repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/machine-readiness.md | Test: manual: the report lists each machine's readiness from the shipped route

### T-11 Speed: looks, stats, input timing, receipt
- AC: AC-G4, AC-26, AC-27, AC-28, AC-29 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenSharePicture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenCapture.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenCapture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareReceipt.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenViewing.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerMeasure.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareBrowser.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ apps/web/src/components/screenShare/

### T-12 Keyboard: secure input holder, focus fixture, findings
- AC: AC-G4, AC-30, AC-31 | Files: repositories/anton-abyzov/specwithcode/native/screen-control/main.swift, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlHelper.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-share/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-share/verify.mjs, .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/speed-and-keyboard.md | Test: STUDIO_PLAYWRIGHT_MODULE=... node repositories/anton-abyzov/specwithcode/apps/web/tests/screen-share/verify.mjs <report-dir>

### T-13 D-17: every key and click reaches the machine, only a lock stops input
- AC: AC-G5, AC-32, AC-33, AC-34, AC-36, AC-53 | Files: .specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/spec.md, repositories/anton-abyzov/specwithcode/native/screen-control/Gate.swift, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift, repositories/anton-abyzov/specwithcode/native/screen-control/main.swift, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md | Test: cd repositories/anton-abyzov/specwithcode && bash native/screen-control/test.sh && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/

### T-14 Keyboard and apps (design tasks T-03 to T-12 and T-14 of `reports/keyboard-and-apps-design.md`)
- AC: AC-G5, AC-37, AC-38, AC-39, AC-40, AC-41, AC-42, AC-43, AC-44, AC-45, AC-46, AC-47, AC-48, AC-49, AC-50, AC-51, AC-52, AC-54 | Files: repositories/anton-abyzov/specwithcode/native/screen-control/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-share/, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ apps/web/src/components/screenShare/
