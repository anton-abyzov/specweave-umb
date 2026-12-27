# Remote unlock: see a locked Mac and type its password from an approved device

Design for the successor of increment 1519. It reads code at `origin/main` `e2a6e48970` (December 18, 2026). Line numbers below are at that commit.

## 1. Decision text

**D-19 replaces D-02 (owner, December 18, 2026):** "Why block? ... be more flexible. We need to make sure that we could unlock it even if it's locked."

- A locked Mac stays reachable. A viewing device needs three things to see and type into the Mac's lock screen:
  - a live control grant (D-05);
  - this Mac's new **Can unlock** permission for that device;
  - an installed Persi viewer, meaning the desktop app or the iPhone app, not a browser tab.
- While the Mac is locked, that device's keys and clicks reach the lock screen. The device can also send its password in one sealed **Unlock** record. Either way, the owner types the login password from the device.
- The viewer shows the lock screen when macOS hands Persi a picture of it. When macOS does not, the viewer shows an "m1 is locked" panel with a password field and live status: locked, unlocking, still locked, unlocked.
- Input stays blocked in these cases:
  - another user's session is in front (fast user switching);
  - the login window before anyone logs in;
  - FileVault pre-boot;
  - a Mac in system sleep;
  - a session the helper cannot read.
- Persi never stores, logs or shows the password.
- If a session unlocked the Mac and then drops, the Mac locks again. If the person presses End, the Mac also locks again, unless they chose "Leave unlocked".
- AC-13's rule "a display already asleep is not woken" changes. Input at the lock screen, or an Unlock record, now wakes the display.
- D-17 stays: every key passes. What blocks now is the hard-block list above, not "a lock".
- Devices and machines without this release keep D-02 exactly: a placard, no picture and no input.

## 2. How it works on macOS

### The lock screen is in the user's own session

The lock screen of a logged-in user runs in that user's window server session. Apple DTS says that session "is used for all GUI work ... including screen saver unlock" ([thread 763453](https://developer.apple.com/forums/thread/763453)). A LoginWindow-session agent does not run while a logged-in user is locked. launchd ends that instance at login ([TN2083](https://developer.apple.com/library/archive/technotes/tn2083/_index.html)). A root daemon "has no business connecting to the window server" ([thread 768146](https://developer.apple.com/forums/thread/768146)).

So the process that can reach the lock screen is one in the user's Aqua session. That is the kind of process Persi already runs. The Persi helper (`native/screen-control`, spawned at `apps/desktop/src/screenShare/ScreenControlHelper.ts:56-57`) is a child of the Electron main process. It runs under the app's grants and keeps running while the Mac is locked. It exits only when stdin closes, on SIGTERM, or after 120 s with no command (`native/screen-control/main.swift:57,879-886`).

### Primary path (tier 1): no install, no admin

**Input.** The existing helper posts keys and clicks with `CGEvent.post(tap: .cghidEventTap)`, as it does today (`main.swift:197-411`). Before the first event at the lock screen, it wakes the display with `IOPMAssertionDeclareUserActivity(..., kIOPMUserActiveRemote, ...)`, at most once per second. Chromium does this before it injects input ([input_injector_mac.cc](https://chromium.googlesource.com/chromium/src/+/main/remoting/host/input_injector_mac.cc)). Then it waits until the lock screen is in front, at most 2 s.

Evidence this works:

- Keyboard Maestro and AppleScript users typed lock-screen passwords on macOS 26 after a wake and about 2 s of wait ([KM 50516](https://forum.keyboardmaestro.com/t/wake-mac-and-login/50516), [KM 51007](https://forum.keyboardmaestro.com/t/wake-screen-actions-and-passwords/51007)).
- RustDesk's Aqua agent and Splashtop's auto-login type a saved password at the lock screen ([RustDesk connection.rs](https://github.com/rustdesk/rustdesk/blob/master/src/server/connection.rs), [Splashtop](https://support-splashtopbusiness.splashtop.com/hc/en-us/articles/360038275632)).
- Secure event input blocks only reading: taps, HID seize and `GetKeys` ([TN2150](https://developer.apple.com/library/archive/technotes/tn2150/_index.html)).

The confidence is medium. The reports are anecdotal, and none is for a child of an Electron app on macOS 27.3.

**Unlock record.** The helper types the password itself. It posts key codes for the active layout and falls back to `keyboardSetUnicodeString` for one character at a time. Then it presses Return, zeroes its buffer, and polls `CGSessionCopyCurrentDictionary` for 5 s to read the result.

**Picture.** Persi keeps its current capture: `desktopCapturer`, falling back to `/usr/sbin/screencapture` (`apps/desktop/src/screenShare/ScreenCapture.ts:136-176`). It now also grabs while the Mac is locked, for a viewer that opted in. The one vendor test on macOS 26.6.2 and 27.0 got a black image, and ScreenCaptureKit found "no displays" ([dimmascreen](https://dimmascreen.com/keep-mac-awake-for-ai-agents/), medium confidence). Apple DTS expects ScreenCaptureKit to work in a GUI session but warns of "special case security restrictions" ([thread 756908](https://developer.apple.com/forums/thread/756908)).

The design therefore does not depend on the picture. A black or failed grab sends no frame and sets `lockPicture: false`, and the viewer shows the panel. Unlocking never needs the picture.

### Fallbacks, chosen by the spike in section 6

| Spike result | Mechanism | Why |
|---|---|---|
| Keys land, picture works | Tier 1, full: see and type | Least to install. Matches Apple's agent-in-session model |
| Keys land, picture black | Tier 1, blind: panel with status. Picture resumes after unlock. Follow-up: ask Apple for `com.apple.developer.persistent-content-capture` | The vendors that see a lock screen (TeamViewer, Jump, Splashtop, Parsec) hold this entitlement. Apple grants it to VNC-style apps on request ([entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com_apple_developer_persistent-content-capture)). Not proven to be what unlocks the picture |
| Keys refused from the child process | Tier 2: the helper as a per-user launchd Aqua agent (`SMAppService.agent`, plist in `Contents/Library/LaunchAgents`, no admin). It talks to the app over a local socket | The spike tests a launchd-managed Aqua instance with a temporary `~/Library/LaunchAgents` plist. This is the shape Jump Desktop and Splashtop use for the Aqua half |
| Tier 2 also refused | Hand off to Apple Screen Sharing (owner turns it on at the Mac). The viewer offers "Open in Screen Sharing" for a Mac on the same network | Apple's ScreensharingAgent imports `SCStream` and `CGEventPost` and loads in `[Aqua, LoginWindow]`, as found on macOS 27.3 |
| Login window before anyone logs in | Out of scope. It needs a root LoginWindow LaunchAgent in `/Library/LaunchAgents` with a `__CGPreLoginApp,__cgpreloginapp` section, installed by an admin, plus a root daemon for the network. `SMAppService` cannot load a LoginWindow agent ([thread 726864](https://developer.apple.com/forums/thread/726864)) | Persi's tunnel is not running before login. That makes it a separate privileged product (a later D-20 if wanted) |
| FileVault pre-boot | Not reachable by any product. Routes: `fdesetup authrestart` before a planned restart, or unlock over SSH on macOS 26+ on Apple silicon | [Apple](https://support.apple.com/guide/security/sec8447f5049/web), [Geerling](https://www.jeffgeerling.com/blog/2025/you-can-finally-manage-macs-filevault-remotely-tahoe/). Persi never asks to turn on Remote Login |

```mermaid
flowchart TD
  A[Spike on m1: lock, post 'a'] --> B{Dot appears or attempt logged?}
  B -- yes --> C{Lock-screen capture not black?}
  C -- yes --> T1[Tier 1 full: picture + keys]
  C -- no --> T1b[Tier 1 blind: panel + Unlock record; entitlement request later]
  B -- no --> D[Retry as a launchd Aqua agent]
  D -- works --> T2[Tier 2: SMAppService.agent helper]
  D -- refused --> T4[Owner decision: Apple Screen Sharing handoff]
```

## 3. What the owner allows once on each Mac

On each Mac to be unlocked (m1 first):

1. **System Settings > Privacy & Security > Screen & System Audio Recording**: Persi on. This already exists for viewing.
2. **System Settings > Privacy & Security > Device Control and Data Access** on macOS 27.0 to 27.2: Persi on. This is the posting grant the docs name today (`docs/studio/screen-sharing.md:176-181`). On 27.3, Apple DTS says PostEvent moved to **System & App Protection Override**, which asks for extra confirmation steps ([thread 857997](https://developer.apple.com/forums/thread/857997?answerId=917645022)). Use whichever of the two this Mac shows. On macOS 26 and earlier it is **Accessibility**.
3. **System Settings > Privacy & Security > Remote Desktop**: Persi on, if Persi is listed. This stops the periodic Screen Recording re-prompts on macOS 15 and later. There is no public API that reads this grant ([thread 841530](https://developer.apple.com/forums/thread/841530)).
4. **System Settings > Energy** on a desktop Mac: turn on "Prevent automatic sleeping when the display is off" and "Wake for network access". On a laptop use **System Settings > Battery > Options**. A Mac in system sleep has no Persi tunnel. Changing these is the owner's choice.
5. **In Persi on that Mac, Settings > Machines > Screen sharing**: on the approved device's row, turn on **Can unlock**. This asks for Touch ID or the Mac's password. It can be done remotely during a control session while the Mac is unlocked, because under D-17 the password prompt accepts remote keys.
6. Leave FileVault and **System Settings > Lock Screen** as they are. Before a planned restart of a FileVault Mac, the owner may run `sudo fdesetup authrestart -delayminutes -1`. FileVault protections are reduced until that restart ([fdesetup](https://keith.github.io/xcode-man-pages/fdesetup.8.html)).

## 4. Wire and code changes at origin/main

### Gating and skew rules

- **Machine side.** The machine announces `lock_screen` in `live.features` only when all three hold:
  - the helper's `ready` line says `gate: 3`;
  - this viewer's device has Can unlock and a live control grant;
  - the viewer opened through a verified machine link (`viewer.machine` set, AC-52).
- **Viewer opt-in.** The viewer opts in with `lockScreen: true` on its viewport record (type 20). `parseViewport` ignores unknown keys (`apps/desktop/src/screenShare/screenSharePicture.logic.ts:46-53`), so an old machine is unaffected.
- **While locked.** The lock travels as an optional `lockScreen` object on the `live` state, never as a new phase. An unknown phase fails an old viewer's union decode (`packages/contracts/src/screenShare.ts:862-888`).

| Pair | Result |
|---|---|
| Old viewer, new machine | Machine sends `{phase:"locked"}`, no frames and no input. Today's behaviour; an old viewer ends the session on a frame while locked (`screenViewer.logic.ts:678`) |
| New viewer, old machine | No `lock_screen` feature, so no opt-in and the placard as today |
| New host, old helper (no `gate: 3`) | Feature not announced |
| New helper, old host (`config gate:2`) | Helper blocks at every lock, as today |
| New viewer, new machine, device without Can unlock | Placard, plus the line "Turn on Can unlock at {machine} in Settings > Machines > Screen sharing" |

### File by file

**`packages/contracts/src/screenShare.ts`**

- Add `SCREEN_SHARE_FEATURES.lockScreen = "lock_screen"` (`:148-198`).
- Add an optional `lockScreen` on `live`: `{ state: "locked" | "unlocking" | "still_locked" | "paused", picture: boolean, pausedUntil?: number }`.
- Add an `unlock` record at the next free record number (record table `:106-110`). Its payload is padded to a fixed 256 bytes, and the viewer sends it only to a machine naming `lock_screen`.
- Add a `lock_screen` value to `ScreenShareTypingBlock` (`:591-604`) as a non-blocking note.
- Add audit outcomes: `unlock_tried`, `unlock_ok`, `unlock_failed`, `relocked`, `unlock_grant_added`, `unlock_grant_removed`.
- Grant schema `:1008`: no change. Can unlock lives in its own list.

**`native/screen-control/Gate.swift`**

- Split `screenBlock` (`:75-80`). It still returns `"locked"` for an unreadable session, `onConsole == false` and `loginDone == false`. It returns `"lock_screen"` for the session's own lock: lock key true, loginwindow in front, or a screen saver running.
- `gateDecision` (`:114-132`) takes `allowLockScreen`. Presses, text, moves and gesture steps pass on `"lock_screen"` only when the host sent `gate: 3` with `lockScreen: true`. Stale input is still dropped, and every event still reads the block fresh.
- `buttonsToReleaseOnLock` and `TypedCutoff.lockSeen` (`:136-203`) fire only on a transition into a refused state.

**`native/screen-control/Actions.swift`**

- `actionAllowed` (`:94-99`) refuses every named action at `"lock_screen"` except `release_keys`.

**`native/screen-control/main.swift`**

- `ready` says `gate: 3` (`:935`). `config` reads `lockScreen` (`:587-589`).
- `block(fresh:)` (`:139-163`) sends `{"t":"gate","blocked":"lock_screen"}` as a distinct value.
- New `{"t":"unlock","p":"<base64>"}` handler:
  1. Wake the display.
  2. Wait for loginwindow to be in front (at most 2 s).
  3. Type the password, then press Return.
  4. Zero the buffer.
  5. Poll for 5 s.
  6. Reply `{"t":"unlock","ok":bool}`.

  The handler runs only under an inverse gate: session readable, on console, login done, lock screen in front. A line that fails to parse is dropped without echoing it.
- Update the D-02 comments (`:12-46`).
- `postChord`, `runAction` and `tellApps` (`:645-751`) stay strict: no app list and no actions at the lock screen.

**`native/screen-control/GateTests.swift`**

- Keep every `hostGate` 2 case (`:143-262`).
- Add gate-3 cases: `"lock_screen"` passes; console false, login not done and unreadable stay `"locked"`; no action except `release_keys` runs at the lock screen; the unlock handler refuses when the lock screen is not in front.

**`apps/desktop/src/screenShare/ScreenControlHelper.ts`** and **`screenControl.logic.ts`**

- Read `gate: 3` from `ready`.
- Write `{t:"config", gate:3, lockScreen}` (`:213-218`), where `lockScreen` is true while an opted-in viewer with Can unlock controls the Mac.
- Pass `lock_screen` through `onBlocked` as non-blocking (`:40-52`, `:220-225`).
- Add `unlock(bytes): Promise<boolean>`.
- Parse the new lines in `screenControl.logic.ts:509,519,579`.

**`apps/desktop/src/screenShare/screenCapture.logic.ts`**

- `makeFrameGrabber` (`:97-122`) gains a `lockScreenView` flag.
- When the flag is on and the state is `locked`, it grabs and returns `{kind:"lock_frame"}`. When the grab is black (mean luminance under 2 of 255) or fails, it returns `{kind:"locked"}`.
- `unknown` still sends no picture.

**New `apps/desktop/src/screenShare/screenShareLock.logic.ts`**

`screenShareSession.logic.ts` is 1,729 lines, over the 1,500-line limit. This new module owns the lock logic:

- opt-in per viewer;
- the lock state machine;
- the unlock flow: rate limit of one record per 10 s, and a pause for 15 minutes after 3 consecutive failures, reset by a success;
- re-lock when a session that unlocked ends;
- the audit entries.

Today's lock branch moves out of `tick()` (`:985-1001`) and `controlBlocked()` (`:1595-1608`) into this module, so the session file ends under 1,500 lines.

**`apps/desktop/src/screenShare/screenShareSession.logic.ts`**

- An opted-in viewer gets a `live` state with `lockScreen` and `lock_frame` pictures in place of `{phase:"locked"}`.
- `input()` (`:1459`), `typed()` (`:1502-1505`) and `action()` (`:1545-1551`) consult the lock module instead of `showingLocked` alone.
- `requestControl` while locked (`:1213-1223`) works only with an existing control grant. Nobody at a lock screen can answer the person-at-machine prompt.

**`apps/desktop/src/screenShare/screenShareTyping.logic.ts`**

- `liveFeatures` (`:16-37`) adds `lock_screen` under the gating rule above.

**`apps/desktop/src/screenShare/ScreenShareStore.ts`**

- Add an optional `unlockGrants` list next to `controlGrants` (`:61`). The file stays `v: 1`; an older app drops the list, which removes unlock only.
- Removing a control grant or the device removes its unlock grant.
- An unlock grant ends 30 days after last use (`SCREEN_SHARE_GRANT_IDLE_MS`).

**`apps/desktop/src/screenShare/screenShareWindows.logic.ts`** and **`ScreenShareWindows.ts`**

- The control dialog (`:161`) gets a "Can unlock this Mac" checkbox, ticked by default. Its text: "It can also type this Mac's login password at the lock screen to unlock it. That password also opens the keychain and FileVault. Persi never keeps it."
- Grants made under the old wording get no unlock until Can unlock is turned on in Settings.
- The banner says "{device} unlocked this Mac and is controlling it", with Stop. It shows after the unlock, because app windows cannot draw over the lock screen.

**Settings**

- In the desktop renderer's Settings > Machines > Screen sharing, add the Can unlock switch per device, with Touch ID through `Electron.systemPreferences.promptTouchID` (`apps/desktop/src/ipc/methods/screenShare.ts:560`).

**`apps/web/src/components/screenShare/screenViewer.logic.ts`**

- This file is 1,148 lines; new logic goes in a new `screenViewerLock.logic.ts`.
- Add a `lockScreen` state that keeps input and the picture on (`:471-535`) and accepts frames (`:678` is skipped for it).
- `screenViewerCanAct` stays false. `canRequestControl` stays false unless a grant exists.
- Old-machine `phase.locked` paths stay unchanged.

**`apps/web/src/components/screenShare/ScreenViewer.tsx`, `ScreenViewerRun.tsx`, `screenShareClient.ts`**

- Show the picture under `lockScreen.picture`, or the panel: "m1 is locked", a password field, Unlock, and status.
- `useScreenControlInput` is enabled under `lockScreen` (`ScreenViewerRun.tsx:378`).
- The password field uses `autocomplete="off"` and `type="password"`. Its value is kept outside React state and stores, cleared on send, and never in telemetry.
- The client sends the padded `unlock` record. Type text still stops at a lock (`screenShareClient.ts:357-362`).
- The End menu gains "Leave unlocked".

**Agent-path tests**

- `apps/server/src/screenShare/noAgentPath.test.ts` and `screenShareImports.test.ts`: assert that no RPC, MCP or HTTP name contains `unlock`.

**`docs/studio/screen-sharing.md`**

- Rewrite `:96-99`, `:155-162`, `:242-256`, `:343-344` and `:378-392` for D-19.

## 5. Safeguards (must-have only)

1. **Who can unlock.** Unlock needs a live control grant, Can unlock (Touch ID at that Mac when it is turned on) and a verified machine-linked viewer. A browser tab never gets it: its code loads through Cloudflare's TLS-terminating edge (1490 threat model).
2. **Hard blocks stay.** These block all input, including Unlock: an unreadable session, another user on the console, login not done, the login window and FileVault. Named actions stay refused at the lock screen.
3. **The password lives nowhere.** It never appears in logs, telemetry, crash data, the session list, the store, helper stderr, the clipboard or viewer state. The Unlock record is one padded record, so its length does not show on the wire.
4. **Failure pause.** Three consecutive "still locked 5 s after Return" results pause Unlock and lock-screen input for that device for 15 minutes. macOS's own throttling applies on top.
5. **Re-lock.** A dropped session, a timeout or a removed device makes the helper post Ctrl+Cmd+Q (`Actions.swift:14`) before it stops. End does the same unless "Leave unlocked" was chosen.
6. **Audit.** Every attempt, success, failure, re-lock and grant change goes into the encrypted session list. Never the password's length or timing.
7. **No agent path,** and skew-safe gating as in section 4.

## 6. Spike on m1 first (no owner password needed)

Run it from a Persi thread on m1 (`studio_thread_launch` with `machine: "m1"`). Put the files in m1's scratch folder `~/.specwithcode/m1/scratch/2026-12-18-lock-spike/`. The probe is a small Swift file (`probe.swift`, built with `swiftc`) with these subcommands:

- `lock`: posts Ctrl+Cmd+Q;
- `state`: prints `CGSSessionScreenIsLocked`, the front app and `onConsole`;
- `grab <name>`: runs `CGDisplayCreateImage`, plus ScreenCaptureKit's `SCShareableContent` display count and an `SCScreenshotManager` image. It saves PNGs and prints mean luminance;
- `key <code> <hid|session|unicode>`: posts one key down and up;
- `wake`: `IOPMAssertionDeclareUserActivity`.

Ask the owner first only whether m1 may stay locked until they unlock it.

**Step 0. Facts, nothing changed.**

```
sw_vers
ioreg -n Root -d1 | grep -o '"CGSSessionScreenIsLocked"=[A-Za-z]*'
fdesetup status
sysadminctl -screenLock status
pmset -g
system_profiler SPDisplaysDataType | grep -iE "resolution|online"
```

Record which grants Persi holds on m1.

**Step 1. Baseline while unlocked.**

```
./probe grab unlocked
/usr/sbin/screencapture -x sc-unlocked.png; echo $?
```

**Step 2. Lock.**

```
./probe lock
sleep 5
./probe state
```

`./probe lock` is the same chord as Persi's lock action. It also proves posting works while unlocked. If the posting grant is missing, use `pmset displaysleepnow` instead, and only when step 0 shows an immediate screen lock. `./probe state` must show locked and `com.apple.loginwindow` in front.

**Step 3. Capture while locked.**

```
./probe grab locked
/usr/sbin/screencapture -x sc-locked.png; echo $?
```

Pass means a non-black image that differs from the baseline. Fail means black or "no displays". Electron `desktopCapturer` is inferred from the ScreenCaptureKit result, because Chromium captures through ScreenCaptureKit.

**Step 4. One harmless key.**

```
./probe wake; sleep 2
./probe key 0 hid
./probe grab dot1
```

Key code 0 is `a`. If capture works, compare the password-field area of `dot1` with `locked` to look for one dot. Then:

```
./probe key 51 hid
./probe grab dot0
```

Key code 51 is Backspace; the dot should be gone. Repeat with `session` and `unicode`.

**Step 5. Only if capture is black.** Prove delivery with one deliberate wrong attempt:

```
./probe key 7 hid
./probe key 36 hid
log show --last 2m --predicate 'process == "loginwindow" OR subsystem == "com.apple.opendirectoryd"' | grep -iE "fail|auth"
```

That posts `x` then Return, which is one failed attempt, far below macOS's lockout. Or ask the owner to look at m1's screen.

**Step 6. Only if steps 4 and 5 show nothing.** Repeat step 4 as a launchd Aqua agent. Write a temporary `~/Library/LaunchAgents/com.persi.lockspike.plist` that runs `probe key 0 hid` once, start it with `launchctl bootstrap gui/$(id -u) <plist>`, then stop it with `launchctl bootout gui/$(id -u)/com.persi.lockspike` and delete the file.

**Step 7. Leave the unlock to the owner,** at m1 or later through the built feature.

**Restore and confirm:**

- delete the spike folder;
- confirm no `com.persi.lockspike` in `launchctl print gui/$(id -u)`;
- `pmset -g assertions` shows no probe assertion;
- the probe posted a key-up for every key-down, and Backspace cleared the field;
- no settings were changed, because `sysadminctl` and `pmset` were only read.

**Spike report** goes to the increment's `reports/lock-spike-m1.md`. It records the macOS build, the grants, each capture result with its PNG, each posting result, and the chosen tier from section 2.

## 7. Tasks and acceptance criteria

**T-01 Decision record**

- AC-55: D-19 (section 1) is recorded in the spec before any gate change ships. It amends AC-13's no-wake rule and supersedes D-02 for new machine and viewer pairs.

**T-02 Spike on m1** (gates T-03 onward)

- AC-56: The report gives m1's macOS build, Persi's grants, and the capture outcome while locked (non-black yes or no) for `CGDisplayCreateImage`, ScreenCaptureKit and `screencapture`, with PNGs.
- AC-57: The report states whether a posted key reached the lock screen's password field for the HID tap, the session tap and Unicode posting. The proof is a dot diff, a logged failed attempt or the owner's look.
- AC-58: The report names the chosen tier, and the restore checklist is confirmed item by item.

**T-03 Helper gate 3**

- AC-59: Under `gate: 3` with `lockScreen: true`, key presses, text, moves, buttons and gesture steps pass at `"lock_screen"`. Under `hostGate` 2, every existing GateTests case still passes.
- AC-60: With console false, login not done or an unreadable session, every press stays refused at gate 3. Every named action except `release_keys` is refused at the lock screen.
- AC-61: The unlock handler types only when loginwindow is in front, wakes the display first, replies `ok` within 7 s, and zeroes its buffer. A malformed `unlock` line produces no stderr output that contains its bytes.
- AC-62: A new helper with an old host (`config gate:2`), and a new host with an old helper (no `gate: 3`), both keep today's block. Tests cover both.

**T-04 Picture at the lock screen**

- AC-63: With `lockScreenView` on, a locked grab that is not black is sent as a `lock_frame`. A black or failed grab sends no frame and `picture: false`. `unknown` sends nothing.
- AC-64: A viewer that did not opt in gets `{phase:"locked"}` and no frame, exactly as today. `screenShareSession.logic.test.ts:438` still passes.

**T-05 Wire, session and lock module**

- AC-65: `lock_screen` is announced only with a `gate: 3` helper, Can unlock, a live control grant and a verified machine link. Each missing condition has a test that shows the feature absent.
- AC-66: A frozen old-viewer skew test (pattern: `screenControlInput.frozenMachine.test.ts`) shows that an old viewer never receives a frame or `lockScreen` while locked. A new viewer against a frozen old machine keeps the placard.
- AC-67: Unlock records are limited to one per 10 s. Three failures pause the device for 15 minutes and show `paused` with `pausedUntil`. A success resets the count.
- AC-68: When a session that unlocked the Mac drops, times out or loses its device, the Mac locks within 3 s. End locks it unless "Leave unlocked" was chosen.
- AC-69: `screenShareSession.logic.ts` ends under 1,500 lines, and the lock logic lives in `screenShareLock.logic.ts`.

**T-06 Viewer**

- AC-70: Under `lockScreen`, the viewer draws frames or the panel, enables keys and clicks, shows a Locked badge, and keeps Actions and Type text off.
- AC-71: The password field's value never reaches React state, stores, telemetry or the clipboard, and is cleared after send. The `unlock` record is always 256 bytes.

**T-07 Grant, consent, Settings**

- AC-72: Can unlock is stored in `unlockGrants`. Turning it on needs Touch ID or the password; turning it off does not. Removing control or the device removes it, and it ends 30 days after last use. An older app opening the file loses only unlock.
- AC-73: The consent dialog and Settings use the section 4 wording. Grants made before this release have no unlock until it is turned on.

**T-08 Safeguards**

- AC-74: A marker-password test runs an unlock end to end in tests. It then searches every log, store file, audit output, helper stderr and telemetry payload, and finds the marker nowhere.
- AC-75: The audit list records tried, ok, failed, relocked and grant changes, without length or timing.
- AC-76: `noAgentPath.test.ts` and `screenShareImports.test.ts` assert that no RPC, MCP or HTTP surface names `unlock`.
- AC-77: After an unlock, the banner shows "{device} unlocked this Mac and is controlling it" within 2 s.

**T-09 Docs**

- AC-78: `docs/studio/screen-sharing.md`, the code comments in `main.swift` and `Gate.swift`, and the viewer notes match D-19. Section 3's System Settings paths are listed.

**T-10 Review and hardware proof**

- AC-79: Before merge, an adversarial security review on the project's reviewer order (not Claude) finds no open blocker or major.
- AC-80: On m1 with the release build, a scripted agent check (no password) shows lock-screen input reaching the field and the gate-3 helper blocking a fast-user-switched session. The owner's own unlock from M5 is recorded in the receipt.

## 8. Proof limits and what only the owner can check

**What only the owner can check:**

- **End-to-end unlock.** Agents have no path to screen sharing (D-16) and never hold the password, so only the owner can prove an unlock from M5 to m1. AC-80 records it.
- **Grants.** Only the owner can grant macOS permissions. On 27.3, "System & App Protection Override" needs clicks at the Mac, and `CGRequestPostEventAccess` reportedly shows no prompt ([thread 860768](https://developer.apple.com/forums/thread/860768)).
- **Entitlement.** If the picture stays black, `persistent-content-capture` needs an Apple developer request from the owner's account. Nothing shows it is enough to unlock a lock-screen picture.

**Limits of the spike:**

- The spike's probe runs as a descendant of a Persi agent thread. The shipped helper is spawned by Electron main with `env:{}`. Their TCC attribution should match but is not proven, so AC-80 retests with the real helper.
- It covers one Mac (m1, Apple silicon) and one macOS build. Intel Macs reportedly dropped login-window keys ([thread 724740](https://developer.apple.com/forums/thread/724740)), and later macOS builds may filter synthetic lock-screen input.

**Out of reach:**

- Desktop capture through Electron `desktopCapturer` while locked is not measured directly. It is inferred from the ScreenCaptureKit result.
- These stay out of reach of this design: system sleep, FileVault pre-boot, the login window before login, another user on the console, and a Persi crash after an unlock (no re-lock then).

**Residual risks:**

- A same-user process on the target can read the password in the app's memory (1490 D-15).
- Malware on an approved viewing device can capture the password as the owner types it. The device key is a software key (`apps/web/src/cloud/dpop.ts:110-140`).