# System-wide quick pop-up for Percy and chats

## Problem

SpecWithCode can only be asked something from inside its own window. On December 6, 2026 the owner sent two screenshots (the macOS "Type to Siri" bar and another assistant's floating quick-entry box) and wrote:

> "This must be a really beautiful, customizable pop-up in Windows, the same as with Siri. Maybe in the center of a window... Think on the hotkeys that should work on all operational systems in the most beautiful and intuitive way. By default, we might want to open the chats, I believe, or maybe even a personal assistant, and see how we could combine or evolve those chats. Usually, they are not connected to a personal agent, but probably it should also all be connected. It's like your operational system... across all your machines."

Audit of `repositories/anton-abyzov/specwithcode` at `6fcbfa6ad` (December 6, 2026):

- **No quick-entry window exists.** The only system-wide entry point is the snapshot capture (`apps/desktop/src/snapShot/DesktopSnapShot.ts`, 1,708 lines), which attaches the front window to a composer inside the app.
- **Global shortcuts exist for capture only.** `SnapShotShortcut` in `packages/contracts/src/settings.ts` is a key chord (plain Electron `globalShortcut`) or a "modifier pair": the left and right key of one modifier held together, default both Shift keys. The pair is read by a child process that samples key state every 50 ms (`MacModifierPairShortcutProcess.ts`, `GlobalShiftShortcutWorker.ts` for Windows). There is no double-tap gesture. Linux has portal, GNOME, KDE, Hyprland and Niri binding paths and an availability state for "could not register".
- **Installed pages** can register their own global shortcuts (`apps/desktop/src/artifactApps/ArtifactAppPowersHost.ts`, increment 1485).
- **The tray** appears only while the app runs with no window (`apps/desktop/src/app/DesktopLifecycle.ts`): Open, Leave This Machine, Bring Work Back, Quit.
- **No glass window exists** (no `vibrancy` or `backgroundMaterial` anywhere). The floating-panel precedent is the preview picture-in-picture window (`apps/desktop/src/preview/Manager.ts`, `type: "panel"` on macOS, `alwaysOnTop`, `skipTaskbar`).
- **Voice**: dictation in every composer, `composer.dictation.toggle` on `mod+shift+d` (increment 1261, `apps/desktop/src/voice`).
- **Chats and Percy are separate by decision.** A chat without a project lives in the machine's hidden Scratch project and is sent no memory, goal or knowledge (increment 1424, owner's Option A, November 19, 2026: a shared "Chats" space was rejected because it leaks between unrelated chats and duplicates Percy). Percy is a project of kind `personal`: one Percy per Connect account since November 24, 2026 (increment 1448), each machine joins by its own switch, memory about the person is shared, each conversation runs on the machine it started on, and Gmail, Calendar and Drive access is per machine and per source (increment 1350). Percy reaches project work only through `studio_project_route`, which needs the user's own words (`docs/studio/aide-chat-separation.md`). A new thread never defaults to Percy (`apps/web/src/hooks/useHandleNewThread.ts`).

So today the "assistant on top of the operating system" the owner describes has no door: Percy has the memory and the routing, but is three clicks inside a window, and the quickest thing to open (a plain chat) knows nothing about the person.

## Scope

In (version 1, desktop app on macOS, Windows and Linux):

- A global shortcut owned by the desktop main process that opens a small floating pop-up over any app, also while SpecWithCode has no window.
- The pop-up: one input, a target chip (Percy or Plain chat), a machine chip, dictation, attach screenshot or file, send, and the reply shown in place.
- Percy as the default target.
- Settings for the shortcut, target, machine, position, size and look.
- A clear state when no shortcut could be registered, and a tray item that always opens the pop-up.

Out (named follow-ups, each needs its own plan):

- **Converting or moving existing chats into Percy.** That is a data migration and changes the November 19 decision; it waits for the owner (see D-02).
- Recent conversations, search and project targets inside the pop-up.
- A wake word or always-on listening; spoken replies.
- The phone and web clients.
- The product or assistant name. This spec says "Percy" and "Quick ask" as working labels; a parallel thread owns naming.

## Acceptance Criteria

- [ ] AC-01: With the feature on, pressing the active shortcut shows the pop-up over the frontmost app, including a full-screen app and when SpecWithCode has no window open; pressing it again, Esc or clicking elsewhere hides it and keeps the typed draft and attachments for the next open.
- [ ] AC-02: The pop-up is a frameless, always-on-top window without a taskbar or Dock entry, placed on the display that holds the pointer at the saved position (default: horizontally centered, upper third), drawn with the system glass material on macOS and on Windows 11 and with an opaque themed surface elsewhere or when "Glass" is off; it follows the app's theme and light or dark mode and is shown within 200 ms of the key press once the app has finished starting.
- [ ] AC-03: Enter sends the message to a new conversation of the selected target on the selected machine: Percy when this account has a Percy the window can reach, otherwise Plain chat; the reply streams inside the pop-up, which grows to at most 70% of the display height, and "Open in SpecWithCode" (mod+Enter) opens the same conversation in the main window.
- [ ] AC-04: The machine chip names the machine that will run the conversation, defaults to this machine, lists only machines where the selected target can start a conversation from this window, and shows the others disabled with the reason; choosing a machine only decides where the new conversation starts and moves nothing.
- [ ] AC-05: The pop-up has dictation (the composer's existing dictation, same settings and `mod+shift+d`), "Attach screenshot" that captures the window that was frontmost before the pop-up opened, and file attach by picker, drop or paste; nothing is captured until the user presses the screenshot button.
- [ ] AC-06: Settings > General has a "Quick ask" section: on or off, the shortcut (a key chord, both keys of a modifier, or a double tap of a modifier), default target, default machine, position (centered, upper third, or where it was last dragged), size (compact, regular, large) and Glass on or off; each change applies without a restart, and the same shortcut works after the app restarts.
- [ ] AC-07: When the chosen shortcut cannot be registered, the app tries the next shortcut in that operating system's list, Settings names the one in use, and when none registers Settings says "No shortcut is active" with the reason and a Change button; the recorder refuses, with the reason named, a shortcut already used by snapshot capture, an installed page or this operating system's reserved list; the tray menu has "Quick ask" whenever the app runs.
- [ ] AC-08: A Plain chat started from the pop-up is sent no Percy memory and no personal data, exactly as a chat started in the window; a Percy conversation started from the pop-up has the same access, memory and project-routing rules as one started in the window on that machine; the pop-up is never shown over a locked screen.

## Approach

### 1. Shortcut (desktop main)

New folder `apps/desktop/src/quickEntry/` (the snapshot module is already over the 1,500-line limit, so nothing is added there). `QuickEntryShortcut.ts` owns registration and the fallback chain; it reuses `startMacModifierPairShortcutProcess` and `startGlobalShiftShortcutProcess` for the both-keys gesture and the Linux binding paths (`PortalCaptureShortcut.ts`, Hyprland, KDE, Niri, GNOME setup) with their availability state.

Default per operating system, first one that registers wins:

| OS | Default | Fallbacks | Why not the obvious one |
|---|---|---|---|
| macOS | Option+Shift+Space | Control+Shift+Space | Command+Space is Spotlight; Control+Space and Control+Option+Space switch the input source (the owner types in two languages); Option+Space is the launcher key of ChatGPT and Raycast and an option in Claude |
| Windows | Ctrl+Alt+Space | Ctrl+Shift+Space | Alt+Space is the window menu, PowerToys Run and ChatGPT; Win+Space switches the input language; Win+Alt+Space is PowerToys Command Palette; Alt+Shift alone switches the layout |
| Linux | Ctrl+Alt+Space | Ctrl+Shift+Space | Super+Space switches the input source on GNOME; Alt+Space is the window menu on GNOME and KRunner on KDE |

The defaults are plain chords so they need no extra permission and no helper process. On Wayland the chord is bound through the desktop's global-shortcuts portal or the compositor config, as capture does today; where neither exists the state of AC-07 applies.

Opt-in gestures in Settings: both keys of a modifier (exists today for capture) and a new **double tap** of one modifier (two presses within 350 ms with no other key between). The double tap extends the existing sampling child processes to a 10 ms interval while it is selected; it is offered on macOS and Windows, and on Linux only under X11. Suggested in the recorder: double-tap Command on macOS and double-tap Alt on Windows. Double-tap Option is not suggested on macOS (it is Claude's default), nor double-tap Ctrl on Windows (PowerToys "Find my mouse").

T-01 probes every default and fallback on a real macOS, Windows 11 and GNOME/KDE machine before the table is final; a default that fails the probe is replaced there, not later.

### 2. Window (desktop main)

`QuickEntryWindow.ts`: one hidden window created after startup and reused, so opening is a `show`, not a load. Options follow the picture-in-picture precedent: `frame: false`, `alwaysOnTop` at the `pop-up-menu` level, `skipTaskbar`, `type: "panel"` on macOS so it does not activate the app or leave full-screen spaces, `setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })`. Glass: `vibrancy` on macOS and `backgroundMaterial: "acrylic"` on Windows 11 (Electron 44.10.1, pinned in `apps/desktop/package.json`); Windows 10 and Linux get the opaque themed surface. `transparent: true` is not combined with the Windows material. Before `show`, main records the frontmost window through `ActiveWindow.ts` so "Attach screenshot" can capture it with the existing snapshot pipeline. Placement math is pure and tested in `quickEntryPlacement.ts`.

### 3. Pop-up page (web)

A new route `apps/web/src/routes/quick.tsx` in the same bundle, loaded in the pop-up window (precedent: `artifact-app.$installId.tsx` for a single-purpose window). It mounts the existing composer with a reduced toolbar (dictation, attach, target, machine, send) and, after send, the existing message timeline in a compact layout. Sending uses the same commands the window uses: a draft thread in the personal project for Percy, or `chat.newWithoutProject` for a Plain chat. No new server route and no new permission.

If T-01 shows the composer cannot be mounted outside the chat shell at an acceptable cost, the fallback for version 1 is: the pop-up keeps its own plain text input with paste and drop attachments, and sending opens the conversation in the main window; inline replies and dictation then move to the next version, and AC-03 and AC-05 are amended before work starts.

### 4. Settings

`quickEntry` in client settings (`packages/contracts/src/settings.ts`), with the shortcut type shared with capture: the existing `SnapShotShortcut` union gains `{ kind: "modifier-double-tap", modifier }` under a neutral name, and capture keeps decoding its saved values unchanged. The Settings section sits beside the capture shortcut in General and reuses its recorder.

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

Rejected: C (above). Rejected: a second, always-running "system agent" above Percy; it would duplicate Percy's memory and routing. Rejected: Option+Space and Alt+Space as defaults; whichever app starts first takes the key and the other silently loses it.

Risks: focus rules differ per OS (a panel that takes keyboard focus without activating the app is easy on macOS and not on Windows or GNOME), so T-01 is a spike with evidence on all three before the rest starts. Sampling at 10 ms for the double tap costs CPU; it runs only while that gesture is selected and is measured in T-03.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The pop-up's default target is Percy; Plain chat when the account has no reachable Percy. (Option B.)
- D-02: Existing chats are not converted, moved or given memory. The November 19, 2026 decision (increment 1424) stands for stored and new Plain chats. A later "Move to Percy" is a separate plan.
- D-03: Default shortcuts are the plain chords in the table; double tap and both-keys are opt-in.
- D-04: The pop-up starts a new conversation each time; continuing an earlier one from the pop-up is a follow-up.
- D-05: Glass on macOS and Windows 11 only; an opaque themed surface elsewhere.
- D-06: The feature is on by default after an update, with the shortcut shown once in a notice the first time the app starts with it.
- D-07: Working labels "Quick ask" and "Percy"; the naming thread may replace both before release.
### Open
- O-01 (owner): after version 1, should "Move to Percy" follow, or should chats stay a separate lane for good?

## Review

- Reviewer: Gemini 4 Neon first (project rule, November 20, 2026).
- This spec is reviewed before any code is written. The mockup and research are in `reports/quick-popup-design.md` of this increment; the facts they rest on are repeated above so the spec stands alone.

## Tasks

### T-01 Spike: window focus, glass and composer embedding on three systems
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/tests/quick-entry/check.mjs, .specweave/increments/1678-quick-popup-percy-chats/reports | Test: node apps/desktop/tests/quick-entry/check.mjs (headless Electron) plus a recorded probe of each default and fallback shortcut on macOS, Windows 11 and one GNOME and one KDE session

### T-02 Settings contract and shared shortcut type
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/settings/DesktopClientSettings.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/settings.test.ts apps/desktop/src/settings

### T-03 Shortcut registration, fallback chain and double tap
- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryShortcut.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryShortcut.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/ModifierDoubleTap.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/ModifierDoubleTap.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/MacModifierPairShortcutProcess.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/GlobalShiftShortcutWorker.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry apps/desktop/src/snapShot

### T-04 Pop-up window, placement and tray item
- AC: AC-01, AC-02, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/quickEntryPlacement.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/quickEntryPlacement.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLifecycle.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry apps/desktop/src/app

### T-05 Pop-up page: input, target, machine, send and inline reply
- AC: AC-03, AC-04, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/quick.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/quick, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/quick src/i18n

### T-06 Dictation and attachments in the pop-up
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/quick, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryCapture.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry/QuickEntryCapture.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/quickEntry && cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/quick

### T-07 Settings section and shortcut recorder
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/QuickAskSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/QuickAskSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.general.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/settings/QuickAskSettings.test.tsx

### T-08 Headless fixture, docs, review, merge, close
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/tests/quick-entry, repositories/anton-abyzov/specwithcode/docs/studio/quick-ask.md, .specweave/increments/1678-quick-popup-percy-chats/reports | Test: node apps/desktop/tests/quick-entry/check.mjs with screenshots in light and dark, green CI on the app pull request head, adversarial review on Gemini 4 Neon
