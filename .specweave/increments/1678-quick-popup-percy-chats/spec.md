# System-wide quick pop-up for Percy and chats

## Problem

SpecWithCode can only be asked something from inside its own window. On December 6, 2026 the owner sent two screenshots (the macOS "Type to Siri" bar and another assistant's floating quick-entry box) and wrote:

> "This must be a really beautiful, customizable pop-up in Windows, the same as with Siri. Maybe in the center of a window... Think on the hotkeys that should work on all operational systems in the most beautiful and intuitive way. By default, we might want to open the chats, I believe, or maybe even a personal assistant, and see how we could combine or evolve those chats. Usually, they are not connected to a personal agent, but probably it should also all be connected. It's like your operational system... across all your machines."

Audit of `repositories/anton-abyzov/specwithcode` at `6fcbfa6ad` (December 6, 2026):

- **No quick-entry window exists.** The only system-wide entry point is the snapshot capture (`apps/desktop/src/snapShot/DesktopSnapShot.ts`, 1,708 lines), which attaches the front window to a composer inside the app.
- **Global shortcuts exist for capture only.** `SnapShotShortcut` in `packages/contracts/src/settings.ts` is a key chord (plain Electron `globalShortcut`) or a "modifier pair": the left and right key of one modifier held together, default both Shift keys. The pair is read by a child process that samples key state every 50 ms (`MacModifierPairShortcutProcess.ts`, `GlobalShiftShortcutWorker.ts` for Windows). There is no double-tap gesture, and the samplers see modifier state only, never other keys. On Linux, capture binds through the Wayland global-shortcuts portal (an interactive system dialog, one hard-coded action in `PortalCaptureShortcut.ts`) or a compositor config (GNOME, KDE, Hyprland, Niri), with an availability state for "could not register"; `activeWindow("linux")` returns nothing (`ActiveWindow.ts`).
- **Installed pages** can register their own global shortcuts (`apps/desktop/src/artifactApps/ArtifactAppPowersHost.ts`, increment 1485).
- **The tray** exists only on Windows and Linux, and only while the app runs with no window and owns its bundled service (`apps/desktop/src/app/DesktopLifecycle.ts`): Open, Leave This Machine, Bring Work Back, Quit. macOS has no tray icon; the app outlives its last window there. An app attached to a separately running service quits with its last window on Windows and Linux.
- **No glass window exists** (no `vibrancy` or `backgroundMaterial` anywhere). The floating-panel precedent is the preview picture-in-picture window (`apps/desktop/src/preview/Manager.ts`, `type: "panel"` on macOS, `alwaysOnTop` at the `floating` level, `skipTaskbar`, and `setVisibleOnAllWorkspaces` with `skipTransformProcessType: true` so the app keeps its Dock icon).
- **Voice**: dictation in every composer, `composer.dictation.toggle` on `mod+shift+d` (increment 1261, `apps/desktop/src/voice`).
- **Capture settings** have their own page, `/settings/snap-shot` (`apps/web/src/routes/settings.snap-shot.tsx`), with a recorder written for capture only (`useSnapShotShortcutRecorder.tsx`).
- **Single-purpose windows** (`/artifact-app/...`) get a layout in `apps/web/src/routes/__root.tsx` without the event router or the machine connections, so they receive no live replies; the root route also redirects a window to capture setup when that is pending.
- **Chats and Percy are separate by decision.** A chat without a project lives in the machine's hidden Scratch project and is sent no memory, goal or knowledge (increment 1424, owner's Option A, November 19, 2026: a shared "Chats" space was rejected because it leaks between unrelated chats and duplicates Percy). Percy is a project of kind `personal`: one Percy per Connect account since November 24, 2026 (increment 1448), each machine joins by its own switch, memory about the person is shared, each conversation runs on the machine it started on, and Gmail, Calendar and Drive access is per machine and per source (increment 1350). Percy reaches project work only through `studio_project_route`, which needs the user's own words (`docs/studio/aide-chat-separation.md`). A new thread never defaults to Percy (`apps/web/src/hooks/useHandleNewThread.ts`, `defaultNewThreadProjectRef.ts`).

So today the "assistant on top of the operating system" the owner describes has no door: Percy has the memory and the routing, but is three clicks inside a window, and the quickest thing to open (a plain chat) knows nothing about the person.

## Scope

In (version 1, desktop app on macOS, Windows and Linux):

- A global shortcut (one key chord) owned by the desktop main process, on macOS, Windows and Linux under X11, that opens a small floating pop-up over any app, also while SpecWithCode runs without a window.
- The pop-up: one input, a target chip (Percy or Plain chat), a machine chip, dictation, attach a file or a pasted image, send, and the reply shown in place.
- Percy as the default target.
- Settings for the shortcut, target, machine, position, size and look.
- A clear state when the shortcut could not be registered, and a menu item that opens the pop-up without it.

Out (named follow-ups, each needs its own plan):

- **Converting or moving existing chats into Percy.** That is a data migration and changes the November 19 decision; it waits for the owner (see D-02).
- Recent conversations, search and project targets inside the pop-up.
- **Double-tap of a modifier.** The existing samplers cannot tell a double tap from two quick shortcuts (Command+C then Command+V); doing it properly needs an event tap and the Input Monitoring permission on macOS. Its own plan.
- **"Attach screenshot" of the app behind the pop-up.** Naming the window that was in front races with showing the pop-up on Windows, has no answer on Linux, and needs the Screen Recording permission flow on macOS. Its own plan, next after this one; until then a screenshot is pasted or dropped in.
- **A global shortcut on Wayland.** Each compositor binds differently (a portal dialog, or config edits for Hyprland and Niri) and today's code binds one action, only while capture is on. Its own plan; on Wayland the pop-up opens from the menu.
- The both-keys gesture for Quick ask (capture keeps it).
- A permanent macOS menu-bar icon, and keeping an attached-service app alive without a window.
- Overlaying a game or video in exclusive full screen on Windows, and choosing the position on Wayland, where the compositor places windows.
- A wake word or always-on listening; spoken replies.
- The phone and web clients.
- The product or assistant name. This spec says "Percy" and "Quick ask" as working labels; a parallel thread owns naming.

## Acceptance Criteria

- [ ] AC-01: With the feature on, pressing the active shortcut shows the pop-up over the frontmost app, including a macOS full-screen space and a borderless full-screen window on Windows, and while SpecWithCode is running without a window; pressing it again, Esc, or the pop-up losing focus hides it, returns keyboard focus to the app that had it, and keeps the typed draft and attachments for the next open. The hidden pop-up window never counts as an open window: on Windows and Linux, closing the last real window still quits an app attached to a separate service and still shows the tray for an app that owns its service, exactly as before this change.
- [ ] AC-02: The pop-up is a frameless, always-on-top window without a taskbar entry that leaves the macOS Dock icon as it was; on macOS, Windows and X11 it opens on the display that holds the pointer at the saved position (default: horizontally centered, upper third), clamped to a connected display's work area, within 200 ms of the key press on macOS and Windows once the app has started; it uses the system glass material on macOS and Windows 11 and an opaque themed surface elsewhere, when Glass is off, or when the system asks for reduced transparency, and follows the app's theme.
- [ ] AC-03: Enter sends the message to a new conversation of the selected target on the selected machine; the target starts as the saved default (Percy unless changed), and falls back to Plain chat, with the chip saying why, only when this window cannot open a Percy; the reply streams inside the pop-up, which grows to at most 70% of the display height, and the "Open in SpecWithCode" button opens the same conversation in the main window.
- [ ] AC-04: The machine chip names the machine that will run the conversation and defaults to this machine; for Percy it lists only machines that already have a joined Percy seat this window can open today, for Plain chat only machines this window can start a chat on today, and shows the others disabled with the reason; choosing a machine starts the new conversation there and never joins, enables or creates a seat, and moves nothing.
- [ ] AC-05: The pop-up has dictation (the composer's existing dictation and settings) and attaches files and images by picker, drop or paste; the app captures nothing of the screen for the pop-up.
- [ ] AC-06: Settings has a "Quick ask" page beside Snapshot, with Snapshot's scope (this device): on or off, the shortcut, default target, default machine, position (upper third, centered, or where it was last dragged), size (compact, regular, large) and Glass on or off; each change applies without a restart and survives one, and the page is found by Settings search.
- [ ] AC-07: When the shortcut is not active (taken by another app, or a Wayland session), Settings says "No shortcut is active" with the reason and, except on Wayland, a Change button, and the pop-up still opens from "Quick ask" in the application menu and, where the tray is shown, the tray menu; the recorder refuses, naming the reason, a chord used by snapshot capture, by an installed page, by the app's menu, or on this system's reserved list, and snapshot capture and installed pages refuse the Quick ask chord the same way.
- [ ] AC-08: A Plain chat started from the pop-up is sent no Percy memory and no personal data, exactly as a chat started in the window; a Percy conversation started from the pop-up is a user message with the same access, memory and project-routing rules as one typed in the window on that machine; the pop-up hides when the screen locks or the machine sleeps, and is not shown while the screen is locked.

## Approach

### 1. Shortcut (desktop main)

New folder `apps/desktop/src/quickEntry/`. `DesktopSnapShot.ts` (1,708 lines, over the limit) gains nothing and shrinks: its `globalShortcut` register, unregister, probe and suppress code moves into the registry below. `QuickEntryShortcut.ts` registers one chord with Electron's `globalShortcut` on macOS, Windows and X11. On Wayland it registers nothing and reports "not available on Wayland yet".

| OS | Default | Next candidate | Why not the obvious one |
|---|---|---|---|
| macOS | Option+Shift+Space | Control+Option+Shift+Space | Command+Space is Spotlight; Control+Space and Control+Option+Space switch the input source (the owner types in two languages); Option+Space is the launcher key of ChatGPT and Raycast and an option in Claude |
| Windows | Alt+Shift+Space | Ctrl+Alt+Shift+Space | Alt+Space is the window menu, PowerToys Run and ChatGPT; Win+Space and Win+Ctrl+Space switch the input language; Ctrl+Alt is AltGr on European layouts, so Ctrl+Alt+Space fires while typing; Ctrl+Shift+Space is parameter hints in editors and 1Password |
| Linux (X11) | Alt+Shift+Space | Super+Alt+Space | Super+Space switches the input source on GNOME; Alt+Space is the window menu on GNOME and KRunner on KDE; Ctrl+Alt and Ctrl+Shift+Space for the Windows reasons |

The shipped default per system is the first candidate in its row that passes the T-01 probe; the code holds exactly one default per system and there is no fallback at run time. A second guess at run time would grab a key the user never saw. When the chord does not register, AC-07 applies and the user picks one.

The probe exists because Alt+Shift is itself a layout switch: on Windows it fires when the two keys are released with nothing else pressed, and under XKB's `grp:alt_shift_toggle` it fires on press, which would switch the layout on every open. T-01 passes a candidate only if, with Russian+English and German (AltGr) layouts, pressing it switches no layout, types no character and triggers no system action: on macOS, on Windows 11 (Alt+Shift left as the layout switch), and on GNOME and KDE under X11 with `grp:alt_shift_toggle` set. The result is written into this table before T-03 starts.

T-01 probe results (December 6, 2026; details in `reports/t01-chord-probe.md`). The shipped defaults are the first candidates in every row.

| System | Candidate | Fires | Layout kept | No character typed | How it was measured |
|---|---|---|---|---|---|
| macOS 27 | Option+Shift+Space | yes | yes | not measured apart from the input source | Real key events on a Mac with English and Russian input sources; Control+Space and Control+Option+Space are the system's input-source keys there |
| macOS 27 | Control+Option+Shift+Space | yes | yes | not measured apart from the input source | Same |
| Windows Server 2025 (Windows 11 kernel) | Alt+Shift+Space | yes | yes (0409 stays) | yes | `RegisterHotKey` plus `SendInput` on a CI runner with English, Russian and German; control: Alt+Shift alone switches 0409 to 0419 |
| Windows | Shift first, then Alt, then Space | yes | yes | yes | Same |
| Windows | Ctrl+Alt+Shift+Space | yes | yes | yes | Same |
| Linux X11 | Alt+Shift+Space, Super+Alt+Space, Ctrl+Alt+Shift+Space | yes | not measured | not measured | Passive grab under Xvfb with XTEST keys and each of four `grp:` options. The server never loaded the second layout, so the control never switched and "layout kept" proves nothing |

Open after T-01: on X11 with `grp:alt_shift_toggle` the layout may still switch when the chord is pressed, because XKB acts on the modifier press before the grab sees Space. GNOME and KDE sessions, German AltGr typing on a real keyboard, the return of focus and the overlay on a full-screen app were not measured on Windows or Linux: no such desktop was available to this increment. A user who meets the switch picks another chord in Settings (AC-07).

A shared registry (`GlobalShortcutRegistry.ts`) becomes the only caller of Electron's `globalShortcut` for app-owned chords. Each owner (`"snap-shot"`, `"quick-ask"`, one per installed page) registers and unregisters through it, and the application menu's accelerators are listed in it as taken. A check names the owner that holds a chord and never refuses an owner its own chord. Capture's registration at `DesktopSnapShot.ts` (the `register` and probe calls and `setShortcutSuppressed`) and `ArtifactAppPowersHost.ts` call the registry; `snapShotShortcutSystemConflict` in `snapShot.ts` stays a pure function and reads the one reserved list per system, which moves to the registry module from `ArtifactAppPowers.ts` (`RESERVED_ACCELERATORS`), so installed pages, capture and Quick ask refuse the same keys.

While a shortcut is being recorded on either settings page, the registry unregisters every app-owned chord with the operating system and keeps the ownership entries (`setRecordingSuppressed`), then registers them again when recording stops, the page blurs or the window closes. Otherwise the system would swallow the key press and fire the other feature instead of letting the recorder refuse it; today's capture suppression only sets a flag. That flag stays for capture's both-keys gesture, which is not a system registration, so it is also ignored while recording. Capture's both-keys gesture is not a chord and cannot collide with one; capture's Wayland bindings are not tracked, and Quick ask binds nothing there.

### 2. Window (desktop main)

`QuickEntryWindow.ts`: one hidden window created after startup and reused, so opening is a `show`, not a load. Options follow the picture-in-picture precedent: `frame: false`, `alwaysOnTop`, `skipTaskbar`, `type: "panel"` on macOS so it does not activate the app, and `setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true })`; without the last option Electron turns the whole app into a UI-element process and its Dock icon disappears. Glass: `vibrancy` on macOS and `backgroundMaterial: "acrylic"` on Windows 11 (Electron 44.10.1, pinned in `apps/desktop/package.json`); Windows 10 and Linux get the opaque themed surface, and so does any system with reduced transparency on. `transparent: true` is not combined with the Windows material.

A hidden window is still a window to Electron, so `window-all-closed` would never fire again and the quit and tray rules in `DesktopLifecycle.ts` would stop working on Windows and Linux. The pop-up therefore gets its own role in `ElectronWindow.ts` (as the main and project windows have), is left out of `appWindows`, still receives the client-settings change broadcast (`apps/desktop/src/ipc/methods/clientSettings.ts` sends it to app windows only today), and the lifecycle applies its existing rule when the last app window closes: an attached-service app destroys the pop-up window and quits; an app that owns its service shows the tray and keeps the pop-up (AC-01).

The pop-up hides on blur, Esc, the shortcut, `lock-screen` and `suspend` (`ElectronPowerMonitor.ts`); a lock always takes focus, so blur covers Linux sessions where `lock-screen` is not delivered. On hide, focus goes back to the previous app (macOS: the panel never activated the app; Windows: the foreground window handle read in the key handler before `show`, a single synchronous call). Placement math, including clamping a saved position to a connected display and scale factor, is pure and tested in `quickEntryPlacement.ts`. On Wayland the compositor places the window; the position setting is hidden there.

"While running without a window" means: always on macOS; on Windows and Linux while the app owns its bundled service (the tray state that exists today).

### 3. Pop-up page (web)

A new route `apps/web/src/routes/quick.tsx` in the same bundle, loaded in the pop-up window. The installed-page layout is not enough (no event router, no machine connections), so `__root.tsx` gets a `QuickEntryLayout`: the event router without its initial navigation, `AutoConnectPrivateMachines`, no sidebar, and an exemption from the capture-setup redirect like the two that exist. The page mounts the existing composer with a reduced toolbar (dictation, attach, target, machine, send) and, after send, the existing message timeline in a compact layout.

Sending creates the conversation with the same commands the window uses (a new thread in the personal project for Percy; a chat in the Scratch project for Plain chat) but binds it in place: the pop-up stays on `/quick` and renders that thread, it does not navigate to the chat route. The message is an ordinary user message, so Percy's routing rule (`userAsked` must quote the user's turn) holds unchanged. "Open in SpecWithCode" is a button reachable by Tab, with no shortcut of its own in version 1: mod+Enter is a send binding, and mod+O, mod+Shift+O and mod+Alt+O are taken (`packages/shared/src/keybindings.ts`). No new server route and no new permission.

Machine eligibility (AC-04) reuses what the window already computes: for Percy, the linked seats of `apps/web/src/studio/personalAssistant.ts` that this window can open; for Plain chat, the machines the chat machine picker offers. Personal data stays behind the per-machine gate (`apps/server/src/personalData/personalDataGate.ts`); the pop-up adds no path around it.

As built (amended after T-01): the composer and timeline are deeply tied to the chat routes, so the pop-up does not bind a thread on `/quick`. The window carries its own role (`--studio-window-role=quick-ask`), `__root.tsx` renders `QuickAskLayout` for it (bar with target, machine, New and "Open in SpecWithCode", no sidebar), `/quick` resolves the target and navigates inside the pop-up to the existing draft and thread routes, and the app's own `ChatView` renders there with its header and machine pickers hidden by `quickAsk.css`. Dictation, attachments, the model picker and the timeline are therefore the same code as in the main window, and the fallback below was not needed. The window is created on first open, not at startup (first open measured at 154 ms, AC-02), is registered with the page-window role, and on Windows and Linux is destroyed when it is the last window left so the existing `window-all-closed` rule runs unchanged. Focus return relies on the panel type on macOS and on the system's own rule when a window hides on Windows and Linux; no foreground handle is stored.

If T-01 shows the composer and timeline cannot be mounted outside the chat shell at an acceptable cost, the fallback for version 1 is: the pop-up keeps its own plain text input with paste and drop attachments, and sending opens the conversation in the main window; inline replies and dictation then move to the next version, and AC-03 and AC-05 are amended and re-reviewed before T-05 starts.

### 4. Settings

`quickEntry` in client settings (`packages/contracts/src/settings.ts`). Its shortcut is the existing key-chord type (`SnapShotKeyChord`); nothing about capture's saved values changes. The page is `/settings/quick-ask`: its own component (nothing is added to the 3,973-line `SettingsPanels.tsx`), listed beside Snapshot in `SettingsSidebarNav.tsx`, indexed in `settingsSearch.ts`, and given Snapshot's scope in `settingsPageScope.ts` and `SettingsScopeSentence.tsx`. The capture recorder hook takes its owner as a parameter (its labels) and is used by both pages, and on both pages calls the registry's recording suppression, so a chord held by the other feature reaches the recorder and is refused by name.

### 5. How chats and Percy come together (recommended: option B)

| | A. Keep them apart | **B. Percy is the front door (recommended)** | C. Every chat becomes a Percy topic |
|---|---|---|---|
| Pop-up default | a Plain chat | Percy | Percy |
| Memory a pop-up conversation uses | none | the person memory, shared across joined machines | the person memory, for every chat |
| Gmail, Calendar, Drive | never | as granted on the chosen machine, per source (unchanged) | reachable from every chat on a machine that granted it |
| Between machines | nothing moves | nothing moves; the chip picks where a new conversation starts | chats would need to merge across machines |
| Existing chats | unchanged | unchanged; Plain chat stays as the no-memory lane | migrated into Percy |
| Cost | the door opens on an assistant that does not know you | none beyond this increment | a data migration, and it reverses the November 19 decision |

**B, because** it gives the owner's "one agent on top of all my machines" using what is already built: Percy has the shared memory, the per-machine seats and the routing into projects, so the pop-up only has to make Percy the first thing reached. Percy answers directly, or passes project work to that project's coordinator with the existing route. A Plain chat stays one click away in the target chip and keeps its November 19 meaning: no memory, no personal data, its own folder. That makes it the private lane, not a second assistant. Nothing about a stored chat changes, so there is no migration and no new leak between unrelated chats, which was the reason a shared Chats space was rejected.

The step after this increment, if the owner wants chats and Percy closer still: "Move to Percy" on a chat, an explicit action like today's "Move to project", so a conversation joins Percy only when the person says so.

Rejected: C (above). Rejected: a second, always-running "system agent" above Percy; it would duplicate Percy's memory and routing. Rejected: Option+Space and Alt+Space as defaults; whichever app starts first takes the key and the other silently loses it. Rejected: Ctrl+Alt+Space and a Ctrl+Shift+Space fallback (first draft of this spec): AltGr and editor conflicts, found in review.

Risks: focus rules differ per OS (a panel that takes keyboard focus without activating the app is easy on macOS and not on Windows or GNOME), so T-01 is a spike with evidence on all three before the rest starts. Alt+Shift+Space may meet a layout switch on some setups; T-01 settles it, with a named next candidate, before the shortcut work.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The pop-up's default target is Percy; Plain chat when the account has no reachable Percy. (Option B.)
- D-02: Existing chats are not converted, moved or given memory. The November 19, 2026 decision (increment 1424) stands for stored and new Plain chats. A later "Move to Percy" is a separate plan.
- D-03: One default chord per system, Option+Shift+Space on macOS and Alt+Shift+Space on Windows and Linux, replaced by the named next candidate if it fails the T-01 probe; no fallback at run time; chord only (no both-keys, no double tap) in version 1.
- D-04: The pop-up starts a new conversation each time; continuing an earlier one from the pop-up is a follow-up.
- D-05: Glass on macOS and Windows 11 only; an opaque themed surface elsewhere.
- D-06: The feature is on by default after an update. No in-app notice in version 1; the shortcut is named in the release notes and on the Settings page.
- D-08: No permanent macOS menu-bar icon and no change to when the app quits; without a window the pop-up works wherever the app already keeps running.
- D-09: No "Attach screenshot" and no Wayland shortcut in version 1; each is its own follow-up plan (owner asked for screenshot attach, so it is the first follow-up).
- D-10: "Open in SpecWithCode" is a button without a shortcut.
- D-07: Working labels "Quick ask" and "Percy"; the naming thread may replace both before release.
### Open
- O-01 (owner): after version 1, should "Move to Percy" follow, or should chats stay a separate lane for good?

## Review

- Reviewer: Gemini 4 Neon first (project rule, November 20, 2026).
- Round 1 (December 6, 2026): revise, 5 high and 3 medium findings, all taken; see `reports/review.md`. Round 2 (December 6, 2026): revise, 4 high and 4 medium, all taken, mostly by cutting scope (screenshot attach, Wayland shortcut, both-keys); see `reports/reviews/review-gemini-4-neon-2.md`. Round 3: revise, 2 high (the registry must own capture's registration, and recording must unregister every app chord) and 1 medium, all taken; see `reports/reviews/review-gemini-4-neon-4.md`. This text is the third revision. Round 4: ship, no open findings; see `reports/reviews/review-gemini-4-neon-5.md`.
- This spec is reviewed before any code is written. The mockup (`reports/quick-ask-mockup.html`) and the design report are in `reports/` of this increment; the facts they rest on are repeated above so the spec stands alone.

## Tasks

### T-01 Spike: shortcut probe, window focus, glass and composer embedding
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/tests/quick-entry/check.mjs, .specweave/increments/1678-quick-popup-percy-chats/spec.md, .specweave/increments/1678-quick-popup-percy-chats/reports | Test: node apps/desktop/tests/quick-entry/check.mjs (headless Electron) plus a written probe, by the pass rule in Approach 1, of each candidate chord on macOS, Windows 11 and GNOME and KDE under X11, and of focus return and full-screen overlay on each

### T-02 Settings contract and desktop wiring
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/settings/DesktopClientSettings.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/DesktopIpc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/clientSettings.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopApp.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/settings.test.ts apps/desktop/src/settings

### T-03 Shortcut registration and the shared registry
- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryShortcut.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryShortcut.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/GlobalShortcutRegistry.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/GlobalShortcutRegistry.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/snapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/snapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppPowers.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppPowerService.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppPowersHost.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry apps/desktop/src/snapShot apps/desktop/src/artifactApps

### T-04 Pop-up window, placement, hide rules, lifecycle and menu items
- AC: AC-01, AC-02, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/quickEntryPlacement.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/quickEntryPlacement.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLifecycle.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronPowerMonitor.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry apps/desktop/src/app apps/desktop/src/window apps/desktop/src/electron

### T-05 Pop-up page: layout, input, target, machine, send and inline reply
- AC: AC-03, AC-04, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/quick.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/quick, repositories/anton-abyzov/specwithcode/apps/web/src/studio/personalAssistant.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/quick src/routes src/i18n

### T-06 Dictation and attachments in the pop-up
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/quick | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/quick

### T-07 Settings page and shortcut recorder
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.quick-ask.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/QuickAskSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/QuickAskSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsSidebarNav.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsPageScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsScopeSentence.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/useSnapShotShortcutRecorder.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SnapShotSettings.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/settings

### T-08 Headless fixture, docs, review, merge, close
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/tests/quick-entry, repositories/anton-abyzov/specwithcode/docs/studio/quick-ask.md, .specweave/increments/1678-quick-popup-percy-chats/reports | Test: node apps/desktop/tests/quick-entry/check.mjs with screenshots in light and dark, green CI on the app pull request head, adversarial review on Gemini 4 Neon
