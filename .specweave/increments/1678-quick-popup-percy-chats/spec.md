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

- A global shortcut owned by the desktop main process that opens a small floating pop-up over any app, also while SpecWithCode runs without a window.
- The pop-up: one input, a target chip (Percy or Plain chat), a machine chip, dictation, attach a file or (macOS and Windows) a screenshot, send, and the reply shown in place.
- Percy as the default target.
- Settings for the shortcut, target, machine, position, size and look.
- A clear state when the shortcut could not be registered, and a menu item that opens the pop-up without it.

Out (named follow-ups, each needs its own plan):

- **Converting or moving existing chats into Percy.** That is a data migration and changes the November 19 decision; it waits for the owner (see D-02).
- Recent conversations, search and project targets inside the pop-up.
- **Double-tap of a modifier.** The existing samplers cannot tell a double tap from two quick shortcuts (Command+C then Command+V); doing it properly needs an event tap and the Input Monitoring permission on macOS. Its own plan.
- "Attach screenshot" on Linux (no way to name the window that was in front), a permanent macOS menu-bar icon, and keeping an attached-service app alive without a window.
- Overlaying a game or video in exclusive full screen on Windows, and choosing the position on Wayland, where the compositor places windows.
- A wake word or always-on listening; spoken replies.
- The phone and web clients.
- The product or assistant name. This spec says "Percy" and "Quick ask" as working labels; a parallel thread owns naming.

## Acceptance Criteria

- [ ] AC-01: With the feature on, pressing the active shortcut shows the pop-up over the frontmost app, including a macOS full-screen space and a borderless full-screen window on Windows, and while SpecWithCode is running without a window; pressing it again, Esc, or the pop-up losing focus hides it, returns keyboard focus to the app that had it, and keeps the typed draft and attachments for the next open.
- [ ] AC-02: The pop-up is a frameless, always-on-top window without a taskbar entry that leaves the macOS Dock icon as it was; on macOS, Windows and X11 it opens on the display that holds the pointer at the saved position (default: horizontally centered, upper third), clamped to a connected display's work area, within 200 ms of the key press on macOS and Windows once the app has started; it uses the system glass material on macOS and Windows 11 and an opaque themed surface elsewhere, when Glass is off, or when the system asks for reduced transparency, and follows the app's theme.
- [ ] AC-03: Enter sends the message to a new conversation of the selected target on the selected machine; the target starts as the saved default (Percy unless changed), and falls back to Plain chat, with the chip saying why, only when this window cannot open a Percy; the reply streams inside the pop-up, which grows to at most 70% of the display height, and "Open in SpecWithCode" (mod+O) opens the same conversation in the main window.
- [ ] AC-04: The machine chip names the machine that will run the conversation and defaults to this machine; for Percy it lists only machines that already have a joined Percy seat this window can open today, for Plain chat only machines this window can start a chat on today, and shows the others disabled with the reason; choosing a machine starts the new conversation there and never joins, enables or creates a seat, and moves nothing.
- [ ] AC-05: The pop-up has dictation (the composer's existing dictation and settings) and file attach by picker, drop or paste on every system, and on macOS and Windows "Attach screenshot", which captures the window that was frontmost before the pop-up opened and adds it to the pop-up's own draft; no image is captured before the user presses that button, and the remembered window is forgotten when the pop-up hides.
- [ ] AC-06: Settings has a "Quick ask" page beside Snapshot: on or off, the shortcut (a key chord or both keys of one modifier), default target, default machine, position (upper third, centered, or where it was last dragged), size (compact, regular, large) and Glass on or off; each change applies without a restart and survives one, and the page is found by Settings search.
- [ ] AC-07: When the shortcut cannot be registered (taken by another app, or a Wayland session where the portal or compositor binding was not approved), Settings says "No shortcut is active" with the reason and a Change button, and the pop-up still opens from "Quick ask" in the application menu and, where the tray is shown, the tray menu; the recorder refuses, naming the reason, a shortcut used by snapshot capture, by an installed page, by the app's menu, or on this system's reserved list, and snapshot capture and installed pages refuse the Quick ask shortcut the same way.
- [ ] AC-08: A Plain chat started from the pop-up is sent no Percy memory and no personal data, exactly as a chat started in the window; a Percy conversation started from the pop-up is a user message with the same access, memory and project-routing rules as one typed in the window on that machine; the pop-up hides when the screen locks or the machine sleeps, and is not shown while the screen is locked.

## Approach

### 1. Shortcut (desktop main)

New folder `apps/desktop/src/quickEntry/` (the snapshot module is already over the 1,500-line limit, so nothing is added there). `QuickEntryShortcut.ts` owns registration; it reuses `startMacModifierPairShortcutProcess` and `startGlobalShiftShortcutProcess` for the both-keys gesture and the Linux binding paths (`PortalCaptureShortcut.ts`, Hyprland, KDE, Niri, GNOME setup) with their availability state.

One chord on every system, the same three keys under the fingers:

| OS | Default | Why not the obvious one |
|---|---|---|
| macOS | Option+Shift+Space | Command+Space is Spotlight; Control+Space and Control+Option+Space switch the input source (the owner types in two languages); Option+Space is the launcher key of ChatGPT and Raycast and an option in Claude |
| Windows | Alt+Shift+Space | Alt+Space is the window menu, PowerToys Run and ChatGPT; Win+Space and Win+Ctrl+Space switch the input language; Ctrl+Alt is AltGr on European layouts, so Ctrl+Alt+Space fires while typing; Ctrl+Shift+Space is parameter hints in editors and 1Password |
| Linux | Alt+Shift+Space | Super+Space switches the input source on GNOME; Alt+Space is the window menu on GNOME and KRunner on KDE; Ctrl+Alt and Ctrl+Shift+Space for the Windows reasons |

The default is a plain chord, so it needs no extra permission and no helper process. There is no silent fallback chain: a second guess would grab a key the user never saw, and on Wayland every binding is a system dialog. When the chord does not register, AC-07 applies and the user picks one.

Known risk, settled in T-01 before anything else is built: Alt+Shift alone is the layout switch on Windows and on some Linux setups. The switch fires when the two keys are released with no other key pressed, so adding Space should not trigger it. T-01 proves that with Russian and English layouts on Windows 11, GNOME and KDE, and with an AltGr layout (German). If the probe fails on a system, that system's default is replaced in this table before T-03, and the owner is told which key it became.

The opt-in gesture in Settings is the one that exists for capture: both keys of one modifier. It is not offered on Wayland. Double tap is out of scope (see Scope).

A small shared registry (`apps/desktop/src/quickEntry/GlobalShortcutRegistry.ts`) holds who owns which global shortcut: capture, Quick ask, each installed page, and the application menu's accelerators. Capture (`snapShot.ts`), `ArtifactAppPowerService.ts` and Quick ask ask it before registering, which is what makes the refusals of AC-07 work in both directions. On Wayland, `PortalCaptureShortcut.ts` gains a second named action for Quick ask next to capture's; the compositor paths (Hyprland, KDE, Niri, GNOME) gain a second binding the same way.

### 2. Window (desktop main)

`QuickEntryWindow.ts`: one hidden window created after startup and reused, so opening is a `show`, not a load. Options follow the picture-in-picture precedent: `frame: false`, `alwaysOnTop`, `skipTaskbar`, `type: "panel"` on macOS so it does not activate the app, and `setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true })`; without the last option Electron turns the whole app into a UI-element process and its Dock icon disappears. Glass: `vibrancy` on macOS and `backgroundMaterial: "acrylic"` on Windows 11 (Electron 44.10.1, pinned in `apps/desktop/package.json`); Windows 10 and Linux get the opaque themed surface, and so does any system with reduced transparency on. `transparent: true` is not combined with the Windows material.

Opening never waits for anything: on the key press main calls `show` at once and, in parallel on macOS and Windows, asks `ActiveWindow.ts` for the frontmost window that is not SpecWithCode's (the macOS lookup runs `osascript` and can take over 100 ms, so it must not sit before `show`). The answer is kept only while the pop-up is visible. "Attach screenshot" captures that window with the existing native capture functions (`MacSnapShot.ts`, the Windows region capture) and hands the image to the pop-up's own draft over its own IPC channel; it does not go through `SnapShotCoordinator`, which lives in the main window and may not exist.

The pop-up hides on blur, Esc, the shortcut, `lock-screen` and `suspend` (`ElectronPowerMonitor.ts`); a lock always takes focus, so blur covers Linux sessions where `lock-screen` is not delivered. On hide, focus goes back to the previous app (macOS: the panel never activated the app; Windows: restore the foreground window recorded at open). Placement math, including clamping a saved position to a connected display and scale factor, is pure and tested in `quickEntryPlacement.ts`. On Wayland the compositor places the window; the position setting is hidden there.

"While running without a window" means: always on macOS; on Windows and Linux while the app owns its bundled service (the tray state that exists today). An app attached to a separate service still quits with its last window, as today.

### 3. Pop-up page (web)

A new route `apps/web/src/routes/quick.tsx` in the same bundle, loaded in the pop-up window. The installed-page layout is not enough (no event router, no machine connections), so `__root.tsx` gets a `QuickEntryLayout`: the event router without its initial navigation, `AutoConnectPrivateMachines`, no sidebar, and an exemption from the capture-setup redirect like the two that exist. The page mounts the existing composer with a reduced toolbar (dictation, attach, target, machine, send) and, after send, the existing message timeline in a compact layout.

Sending creates the conversation with the same commands the window uses (a new thread in the personal project for Percy; a chat in the Scratch project for Plain chat) but binds it in place: the pop-up stays on `/quick` and renders that thread, it does not navigate to the chat route. The message is an ordinary user message, so Percy's routing rule (`userAsked` must quote the user's turn) holds unchanged. "Open in SpecWithCode" is mod+O inside the pop-up; mod+Enter is left alone because it is a send binding (`composer.sendAlternate`, `composer.sendBackground`, and the mod-Enter send preference). No new server route and no new permission.

Machine eligibility (AC-04) reuses what the window already computes: for Percy, the linked seats of `apps/web/src/studio/personalAssistant.ts` that this window can open; for Plain chat, the machines the chat machine picker offers. Personal data stays behind the per-machine gate (`apps/server/src/personalData/personalDataGate.ts`); the pop-up adds no path around it.

If T-01 shows the composer and timeline cannot be mounted outside the chat shell at an acceptable cost, the fallback for version 1 is: the pop-up keeps its own plain text input with paste and drop attachments, and sending opens the conversation in the main window; inline replies and dictation then move to the next version, and AC-03 and AC-05 are amended and re-reviewed before T-05 starts.

### 4. Settings

`quickEntry` in client settings (`packages/contracts/src/settings.ts`). Its shortcut reuses the existing `SnapShotShortcut` union unchanged (a chord or a modifier pair), so no saved capture value changes meaning. The "Quick ask" page is `/settings/quick-ask`, listed beside Snapshot in `SettingsSidebarNav.tsx` and indexed in `settingsSearch.ts`; the capture recorder hook is generalized to take its owner (labels and which registration to suspend while recording) instead of being copied.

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

Risks: focus rules differ per OS (a panel that takes keyboard focus without activating the app is easy on macOS and not on Windows or GNOME), so T-01 is a spike with evidence on all three before the rest starts. Alt+Shift+Space may meet a layout switch on some setups; T-01 settles it before the shortcut work.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The pop-up's default target is Percy; Plain chat when the account has no reachable Percy. (Option B.)
- D-02: Existing chats are not converted, moved or given memory. The November 19, 2026 decision (increment 1424) stands for stored and new Plain chats. A later "Move to Percy" is a separate plan.
- D-03: One default chord, Option+Shift+Space on macOS and Alt+Shift+Space on Windows and Linux, subject to the T-01 probe; both-keys is opt-in; no silent fallback; double tap is a later plan.
- D-04: The pop-up starts a new conversation each time; continuing an earlier one from the pop-up is a follow-up.
- D-05: Glass on macOS and Windows 11 only; an opaque themed surface elsewhere.
- D-06: The feature is on by default after an update. No in-app notice in version 1; the shortcut is named in the release notes and on the Settings page.
- D-08: No permanent macOS menu-bar icon and no change to when the app quits; without a window the pop-up works wherever the app already keeps running.
- D-09: "Attach screenshot" is macOS and Windows only in version 1.
- D-07: Working labels "Quick ask" and "Percy"; the naming thread may replace both before release.
### Open
- O-01 (owner): after version 1, should "Move to Percy" follow, or should chats stay a separate lane for good?

## Review

- Reviewer: Gemini 4 Neon first (project rule, November 20, 2026).
- Round 1 (December 6, 2026): revise, 5 high and 3 medium findings, all taken; see `reports/review.md`. This text is the revision.
- This spec is reviewed before any code is written. The mockup (`reports/quick-ask-mockup.html`) and the design report are in `reports/` of this increment; the facts they rest on are repeated above so the spec stands alone.

## Tasks

### T-01 Spike: shortcut probe, window focus, glass and composer embedding
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/tests/quick-entry/check.mjs, .specweave/increments/1678-quick-popup-percy-chats/reports | Test: node apps/desktop/tests/quick-entry/check.mjs (headless Electron) plus a written probe of the default chord on macOS, Windows 11, GNOME and KDE with Russian+English and German (AltGr) layouts, and of focus return and full-screen overlay on each

### T-02 Settings contract and desktop wiring
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/settings/DesktopClientSettings.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopApp.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/settings.test.ts apps/desktop/src/settings

### T-03 Shortcut registration and the shared registry
- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryShortcut.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryShortcut.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/GlobalShortcutRegistry.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/GlobalShortcutRegistry.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/snapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/PortalCaptureShortcut.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/NiriCaptureShortcut.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/HyprlandSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/KdeSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/GnomeCaptureSetup.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppPowerService.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppPowersHost.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry apps/desktop/src/snapShot apps/desktop/src/artifactApps

### T-04 Pop-up window, placement, hide rules and menu items
- AC: AC-01, AC-02, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/quickEntryPlacement.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/quickEntryPlacement.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLifecycle.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronPowerMonitor.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry apps/desktop/src/app apps/desktop/src/window

### T-05 Pop-up page: layout, input, target, machine, send and inline reply
- AC: AC-03, AC-04, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/quick.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/quick, repositories/anton-abyzov/specwithcode/apps/web/src/studio/personalAssistant.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/quick src/routes src/i18n

### T-06 Dictation and attachments in the pop-up
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/quick, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryCapture.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryCapture.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/ActiveWindow.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry && cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/quick

### T-07 Settings page and shortcut recorder
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.quick-ask.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/QuickAskSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/QuickAskSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsSidebarNav.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/useSnapShotShortcutRecorder.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsPanels.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/settings

### T-08 Headless fixture, docs, review, merge, close
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/tests/quick-entry, repositories/anton-abyzov/specwithcode/docs/studio/quick-ask.md, .specweave/increments/1678-quick-popup-percy-chats/reports | Test: node apps/desktop/tests/quick-entry/check.mjs with screenshots in light and dark, green CI on the app pull request head, adversarial review on Gemini 4 Neon
