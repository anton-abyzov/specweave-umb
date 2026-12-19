# Remote unlock for a locked Mac in Persi remote desktop

## Review

- Reviewer: google (gemini-4-neon)
- Depth: high
- Required: yes

Use Gemini 4 Neon on Copilot at High first, then Gemini 4 Neon on Antigravity. Keep one reviewer thread per pull request.

## Problem

A Mac that locks during a remote desktop session cannot be used from the viewing device. Today D-02 (1490) shows a "This Mac is locked" placard, sends no picture and drops every key and click, so the owner has to walk to the Mac to type its password. The owner (December 18, 2026): "Why block? ... be more flexible. We need to make sure that we could unlock it even if it's locked. Go ahead and implement this properly. You could test with an M1 machine." Then: "Create, implement, and go ahead and complete everything. Make sure to merge and release it. Don't ask me. Work autonomously and implement it properly."

Research (reports `design.md`, `critique.md`, `research-summary.md`): the lock screen of a logged-in user runs in that user's own window server session, so the existing user-session helper (`native/screen-control`) is the right process to post keys there. No root daemon and no LoginWindow agent are needed for a locked, logged-in Mac.

## Scope

In:

- seeing the lock screen when macOS gives Persi a picture of it, else an "{machine} is locked" panel with a password field and live status;
- keys at the lock screen, clicks only while a lock-screen picture is shown, and a sealed Unlock record that the helper types;
- the per-device **Can unlock** grant, its consent wording, Settings switch and Touch ID or password prompt;
- re-lock when a session that unlocked the Mac ends, with a 45 s reconnect grace;
- the failure pause, the audit entries, the no-agent-path tests, docs.

Viewers: the installed Persi desktop app only. A browser tab never gets lock-screen input or a lock-screen picture. The iPhone app comes later.

Out: FileVault pre-boot, the login window before anyone logs in, another user's session (fast user switching), a Mac in system sleep. No root daemon, no LoginWindow agent, no launchd Aqua agent, no virtual HID device without a new owner request.

## Acceptance Criteria

Each outcome requires all of its numbered checks below. The original identifiers and their task assignments remain binding. The [original verification record](./reports/verify-original.json) preserves the task coverage before grouping.

- [ ] AC-84: The signed helper works in the logged-in Mac session without a privileged service. On a locked Mac it accepts permitted input and leaves the session locked after a test that submits nothing.
- [ ] AC-85: The helper refuses input outside the active user’s session. It checks the lock and foreground app before each character and Return, then aborts and erases the record if either changes.
- [ ] AC-86: An installed viewer can request control when the host is already locked only with a verified link, both grants and a compatible helper. Older peers and viewers that do not opt in keep the locked notice without frames.
- [ ] AC-87: The desktop viewer shows a current lock-screen picture or a Locked panel. Keys work in either case. Clicks require a current picture at both ends. Browsers have no lock-screen controls.
- [ ] AC-88: The viewer sends a fixed-size sealed record, clears the field and keeps the password out of logs and storage. Each device gets one submission per 10 seconds. Three failed submissions or unsuccessful Return presses pause input for 15 minutes.
- [ ] AC-89: The owner can grant and revoke Can unlock per device. Turning it on requires local authentication. Existing control grants stay unchanged and the consent text explains the scope of access.
- [ ] AC-90: After unlock, a visible banner names the controlling device within 2 seconds. Loss of the banner or authorization triggers immediate re-lock. Ordinary disconnects allow 45 seconds to reconnect. The helper also re-locks on unexpected exit and the host checks the result.
- [ ] AC-91: Audit history records grant changes, unlock outcomes and re-lock failures without exposing password length or keystroke timing. No agent interface can request an unlock.

## Original acceptance checks

The table links each original requirement to its outcome and every task that supplies evidence. The [release evidence](./reports/release-proof-m1.md) distinguishes a direct helper check from sign-in on the paired Macs.

| Check | Outcome | Required tasks | Original requirement |
|---|---|---|---|
| AC-55 | AC-84 | T-01, T-14 | D-19 and its sub-points (below) are recorded in this spec before any gate change ships. D-19 supersedes 1490 D-02 for new machine and viewer pairs, amends AC-13's "a display already asleep is not woken" (lock-screen input and an Unlock record wake the display), and amends 1519 D-15 ("the track cut before a lock-screen frame can leave") so a future video track follows D-19's picture rule. |
| AC-56 | AC-84 | T-02 | `reports/lock-spike-m1.md` gives m1's macOS build, whether a display is online, whether Apple Screen Sharing is on (read only), the `specweave-studio db query` showing nothing drove m1's screen, both preflight values (`CGPreflightPostEventAccess`, `CGPreflightScreenCaptureAccess`) printed before every step, and the capture outcome while locked (non-black share and luminance) for `CGDisplayCreateImage`, ScreenCaptureKit and `screencapture`, with PNGs. |
| AC-57 | AC-84 | T-02 | The report states whether a posted key reached the lock screen's password field for the HID tap, the session tap and Unicode posting, with the proof (dot diff, one logged failed attempt, or "not provable"), the focus case, the ASCII-capable layout probe, and whether "Sender is prohibited from synthesizing events" was logged. A posting failure with the posting preflight false is reported as a permission result, not a lock-screen result. |
| AC-58 | AC-84 | T-02 | The report names the chosen tier, confirms the restore checklist item by item (key-up for every key-down, Escape posted at the end, no assertion left, no settings changed, no launchd step), and says m1 was left locked and how it gets unlocked. |
| AC-59 | AC-85 | T-04, T-24, T-26 | The helper's `ready` line says `gate: 3`. Under a host `config` with `gate: 3` and `lockScreen: true`, key presses, text, moves and gesture steps pass at the session's own lock screen (`"lock_screen"`: lock key true, loginwindow in front, or a screen saver running, with the session readable, on console and logged in). Button presses pass there only while the host's config also says `lockClicks: true`. Every existing `hostGate` 2 case in `GateTests.swift` still passes unchanged. |
| AC-60 | AC-85 | T-04 | At gate 3, an unreadable session, `onConsole == false` and `loginDone == false` stay `"locked"` and refuse every press, text, move, button, gesture step and Unlock. Every named action except `release_keys` is refused at `"lock_screen"`, and `apps` sends no app list there. |
| AC-61 | AC-85 | T-04, T-05, T-24 | The `unlock` handler runs only under the inverse gate (session readable, on console, logged in, `CGSSessionScreenIsLocked == true`, `com.apple.loginwindow` in front). It wakes the display first, waits at most 2 s for that state, maps characters through the ASCII-capable keyboard layout (`TISCopyCurrentASCIICapableKeyboardLayoutInputSource`) with a one-character Unicode fallback, presses Return, zeroes its buffer and replies `{"t":"unlock","ok":bool}` within 10 s, where `ok` means the lock key read false within 5 s of Return. A malformed `unlock` line is dropped and nothing it carried reaches stdout or stderr. |
| AC-62 | AC-85 | T-04, T-24 | Before every character and before Return, the handler re-reads the session and requires `screenLocked == true` with loginwindow in front. Any change (a saver dismissed by the wake, someone unlocking at the Mac, another app in front) aborts the typing at once, zeroes the buffer and replies `ok: false` with `reason: "changed"`. A GateTests case drives the change mid-password and shows no further character and no Return is posted. |
| AC-62a | AC-85 | T-04 | The unlock handler's focus step follows the spike's focus case (`reports/lock-spike-m1.md`): after the wake it posts Backspace to open and focus the collapsed password field (never Escape, which backs out to the user picker on a multi-user Mac), waits about 300 ms, clears leftover characters with further Backspaces, then types. No click is used. |
| AC-63 | AC-86 | T-04, T-05, T-17, T-30 | A new helper with an old host (`config` gate 2 or no `lockScreen`) blocks at every lock as today. A new host with an old helper (no `gate: 3` in `ready`) announces no lock-screen feature. Tests cover both. |
| AC-64 | AC-87 | T-06, T-20, T-29, T-31 | With `lockScreenView` on and the Mac locked, a grab whose share of non-black pixels passes the threshold and differs from the last unlocked baseline is sent as a `lock_frame` and sets `picture: true`. A black, failed or baseline-identical grab sends no frame and `picture: false`. The `unknown` state sends nothing. |
| AC-65 | AC-86 | T-06, T-29, T-31 | A viewer that did not opt in gets `{phase:"locked"}` and no frame, exactly as today; the existing locked tests in `screenShareSession.logic.test.ts` still pass. |
| AC-66 | AC-86 | T-03, T-07, T-16, T-17 | The machine announces `lock_screen` in `live.features` only with a `gate: 3` helper, Can unlock for this device, a live control grant and a proven machine link from the installed app (a link that succeeded, not the claimed name). It announces `lock_screen_available` when it runs this release and has a `gate: 3` helper but one of the other conditions is missing, so the viewer can say "Turn on Can unlock at {machine} in Settings > Machines > Screen sharing". Each missing condition has a test showing `lock_screen` absent. |
| AC-67 | AC-86 | T-07 | A frozen old-viewer skew test shows an old viewer never receives a frame or `lockScreen` while the Mac is locked. A new viewer against a frozen old machine keeps the placard. |
| AC-68 | AC-88 | T-07, T-32 | Unlock records are limited to one per 10 s per device. Three consecutive failures pause Unlock and lock-screen input for that device for 15 minutes and show `paused` with `pausedUntil`. A failure is an Unlock record that leaves the Mac locked, or Return pressed at the lock screen with the Mac still locked 5 s later. A success resets the count. |
| AC-69 | AC-90 | T-04, T-07, T-19, T-21, T-30, T-32, T-34 | When a session that unlocked the Mac ends by End, a dropped link, the silence timeout, the time limit or the end of control, the host waits a 45 s reconnect grace; if the same device has not come back, the Mac locks within 3 s of the grace ending. A removed device, a removed control or Can unlock grant, sharing turned off, a lost banner or the app quitting re-lock at once, with no grace. Stop pressed at the Mac and End with "Leave unlocked" do not re-lock. The helper re-locks by itself on stdin EOF, SIGTERM or its 120 s silence exit after an unlock unless told `leave_unlocked`. Through the grace the host keeps the helper alive with `keep` lines and never closes its stdin, so the helper's own re-lock never cuts the grace short; a test covers it. "A session that unlocked the Mac" is defined in D-19.10. The host reads the lock 2 s after each re-lock and records `relock_failed` when the Mac still reads unlocked. The live state carries `relock: "armed"` while this session's end would re-lock (so the viewer offers "Leave unlocked") and `relock: "failed"` after a failed re-lock. |
| AC-70 | AC-90 | T-07, T-18, T-26 | `screenShareSession.logic.ts` ends under 1,500 lines, and the lock logic lives in `screenShareLock.logic.ts`. |
| AC-71 | AC-86 | T-07, T-31 | A session that starts while the Mac is already locked honours an opt-in sent while `showingLocked`: the next tick sends `lockScreen` state, and input follows the lock-screen rules. |
| AC-71a | AC-90 | T-20, T-31, T-32 | While the helper reads the lock screen, control starts from a live control grant without the prompt and without waiting for the banner window (no window draws over the lock screen). Once the Mac reads unlocked, the banner must be up within 2 s or control ends as a lost banner and the Mac re-locks. |
| AC-72 | AC-87 | T-04, T-07, T-24, T-26, T-29, T-31 | Clicks at the lock screen are refused at the host and at the helper unless `lockScreen.picture` is true. Keys still pass. |
| AC-73 | AC-87 | T-09, T-15, T-25, T-27, T-28, T-33 | Under `lockScreen`, the desktop viewer draws frames or the panel, enables keys (clicks only with a picture), shows a Locked badge and keeps Actions and Type text off. A browser tab keeps the placard and never sends the opt-in. |
| AC-74 | AC-88 | T-03, T-05, T-09, T-15, T-25, T-28, T-33 | The password field (`type="password"`, `autocomplete="off"`) keeps its value outside React state, stores, telemetry and the clipboard and is cleared on send. The password travels as bytes (`Uint8Array`) from the viewer through the host to the helper, and every copy is filled with zeros after use. The `unlock` record is always 256 bytes: a 1-byte length, the UTF-8 password, zero padding; a password over 200 bytes is refused in the viewer with a message. |
| AC-75 | AC-89 | T-08, T-16, T-18, T-21, T-30 | Can unlock is stored per device in `unlockGrants`, next to the control grants. Turning it on needs Touch ID or the Mac's password; turning it off does not. Removing control or the device removes it, and it ends 30 days after last use. An older app opening the store loses only unlock. The spec and the docs say Can unlock adds no protection beyond the Mac's password (a remote viewer under D-17 can type the password at the prompt that turns it on). |
| AC-76 | AC-89 | T-08, T-16, T-18, T-27 | The control consent dialog shows a "Can unlock this Mac" checkbox, ticked by default, with the sentence "It can also type this Mac's login password at the lock screen to unlock it. That password also opens the keychain and FileVault. Persi never keeps it." visible next to it; a test checks the checkbox and the sentence render. Settings uses the same wording. Grants made before this release have no unlock until it is turned on. |
| AC-77 | AC-88 | T-10, T-22, T-23, T-28 | A marker-password test runs an unlock end to end in tests and finds the marker in none of these sinks: helper stderr capture, the desktop main log, the server log, the `ScreenShareStore` file, receipts, the audit list and telemetry mock payloads. |
| AC-78 | AC-91 | T-03, T-10, T-21, T-23, T-27, T-32, T-34 | The audit list records `unlock_tried`, `unlock_ok`, `unlock_failed`, `relocked`, `relock_failed`, `unlock_grant_added` and `unlock_grant_removed`, without the password's length or timing. Receipts record no key counts at the lock screen. |
| AC-79 | AC-91 | T-10 | `noAgentPath.test.ts` and `screenShareImports.test.ts` assert that no RPC, MCP or HTTP surface names `unlock`. |
| AC-80 | AC-90 | T-07, T-10, T-20 | After an unlock, the banner shows "{device} unlocked this Mac and is controlling it" within 2 s. |
| AC-81 | AC-89 | T-11 | `docs/studio/screen-sharing.md`, the comments in `main.swift` and `Gate.swift`, and the viewer notes match D-19, and list the System Settings paths the owner allows once per Mac. |
| AC-82 | AC-91 | T-12 | Before merge, a cross-family adversarial security review in the order under Review finds no open blocker or major on each pull request. |
| AC-83 | AC-84 | T-13 | After the release, on m1, the packaged helper binary run directly (not through screen sharing, D-16) shows lock-screen keys reaching the field and the gate rules holding (hard blocks, clicks without picture, per-character re-check). The owner's own unlock from M5 to m1 is recorded as the one remaining owner proof; until then it is a proof limit. A lock-screen capture through the real Electron `desktopCapturer` is checked in the packaged app if it can be run headless on m1 without driving screen sharing; otherwise it is recorded as a proof limit with that reason (the spike measures ScreenCaptureKit only). The fast-user-switched case stays in unit tests (a second account on m1 is an account change). |

## Approach

Base: `design.md` as corrected by every item of `critique.md`. Code at app `origin/main` `08f0d1bb18`.

1. **Spike first (T-02).** A probe on m1 tells whether a child of the Persi app posts keys to the lock screen and whether capture is black. Tier 1 full (keys land, picture works) or tier 1 blind (keys land, picture black) ship this design. If keys never land, stop at the spike report and ship nothing; the fallbacks (other taps and IOHIDPostEvent, a CoreHID virtual device, Karabiner VirtualHID, Apple Screen Sharing) are owner decisions.
2. **Contracts (T-03).** `SCREEN_SHARE_FEATURES.lockScreen = "lock_screen"` and `lockScreenAvailable = "lock_screen_available"`; optional `lockScreen` on `live` (`{ state: "locked" | "unlocking" | "still_locked" | "paused", picture: boolean, pausedUntil?: number }`) and a separate optional `relock: "armed" | "failed"` on `live` as required by AC-69, never a new phase; viewport record opt-in `lockScreen: true`; a new `unlock` record at the next free number, fixed 256-byte payload; no new `ScreenShareTypingBlock` literal (a viewer that opted in gets no `blocked` at the lock screen, others get `locked`); a nested `lock` event list on audit entries; `linked` on the viewer device. The cross-subsystem contract is `reports/contract.md`. New wire behaviour only behind `live.features`.
3. **Helper (T-04).** `screenBlock` splits into `"locked"` (hard blocks) and `"lock_screen"`; `gateDecision` takes the host's lock-screen permission; `buttonsToReleaseOnLock` and `TypedCutoff.lockSeen` fire only on entering a refused state; `actionAllowed` refuses at `"lock_screen"` except `release_keys`. New lines: `unlock` (bytes parsed from the raw line, never through `String`), `relock`, `leave_unlocked`, `lock_state`. Re-lock on EOF and SIGTERM after an unlock.
4. **Host (T-05 to T-08).** `ScreenControlHelper.ts` and `screenControl.logic.ts` read `gate: 3`, send `config` with `lockScreen` and `lockClicks`, write the unlock line from a `Uint8Array` and zero it. `screenCapture.logic.ts` gains `lockScreenView`. New `screenShareLock.logic.ts` owns opt-in, the lock state machine, rate limit and pause, re-lock with grace, and audit; today's lock branches move out of `tick()` and `controlBlocked()`. `ScreenShareStore.ts` gains `unlockGrants`. The consent dialog and Settings gain Can unlock.
5. **Viewer (T-09).** New `screenViewerLock.logic.ts`; `ScreenViewer.tsx`, `ScreenViewerRun.tsx`, `screenShareClient.ts` draw the picture or the panel, send the padded record, add "Leave unlocked" to End.
6. **Safeguards and docs (T-10, T-11).** Marker-password test, audit test, no-agent-path assertions, banner, docs.

Public repository: code, tests, docs and PR bodies name no machine (no m1 or M5), no personal path and no spike report text.

Risks: macOS may filter synthetic lock-screen input in a later build; capture may stay black (then the panel is the path); the Ctrl+Cmd+Q re-lock chord can be remapped (the 2 s check records `relock_failed`); a same-user process can read the password in the app's memory (1490 D-15); malware on an approved viewing device can capture the password as it is typed.

Rejected: a root daemon or LoginWindow agent (separate privileged product, out of scope); a launchd Aqua agent (no better than the child process and needs its own grants, critique 5); a new `locked` phase variant (breaks old viewers' union decode).

## Decisions

### Asked
- D-19 Remote unlock (owner, December 18, 2026): "Why block? ... be more flexible. We need to make sure that we could unlock it even if it's locked." and "Don't ask me. Work autonomously and implement it properly." A locked Mac stays reachable from an approved device.

### Defaulted (defaulted by coordinator under the owner's "don't ask me")
- D-19.1 A device that holds a live control grant and **Can unlock** sees the lock screen and can unlock it. Keys at the lock screen pass. A sealed Unlock record from the viewer's panel is the default path. Keys typed at the lock screen show the password's length and timing on the wire, which D-17 accepts; the panel is the default for that reason.
- D-19.2 Clicks at the lock screen pass only while a lock-screen picture is shown. Without a picture clicks are refused and keys still pass (a blind click can hit Switch User or Restart).
- D-19.3 Can unlock is per device and stored next to the control grants. The consent checkbox is ticked by default with the lock-screen sentence visible. Turning it on needs Touch ID or the Mac's password. It adds no protection beyond that password: under D-17 a remote viewer can type the password at that prompt, so a device in control can grant itself Can unlock.
- D-19.4 Viewers are the installed Persi desktop app only, never a browser tab (its code loads through a TLS-terminating edge, 1490 threat model). The gate is a proven machine link, not the field being present. The iPhone app comes later.
- D-19.5 Re-lock: a session that unlocked the Mac and then ends re-locks it after a 45 s reconnect grace, unless the viewer chose "Leave unlocked". Silence and helper exit re-lock too: the helper re-locks by itself on EOF or SIGTERM after an unlock. The host verifies the lock 2 s later and records `relock_failed` if the Mac still reads unlocked.
- D-19.6 Out of scope: FileVault pre-boot, the login window before login, another user's session, system sleep. No root daemon or LoginWindow agent without a new owner request. Tier 2 and the virtual-HID fallbacks are owner decisions; if tier 1 fails on m1, the work stops at the spike report.
- D-19.7 Failure pause: one Unlock record per 10 s; three consecutive failures (Unlock records or Return at the lock screen) pause Unlock and lock-screen input for that device for 15 minutes; macOS's own throttle applies on top.
- D-19.9 Review: Gemini 4 Neon on Copilot (High) first, then Gemini 4 Neon on Antigravity, one reviewer thread per pull request. Never GPT unless the owner names one, never Grok, never Claude.
- D-19.10 "A session that unlocked the Mac": an Unlock record that returned `ok`, or the lock key turning false while this session's lock-screen input was allowed (the plain-keys path). Either marks the session for re-lock and writes `unlock_ok`.
- D-19.11 The failure pause lives in memory and does not survive an app restart; macOS's own throttle covers that case.
- D-19.12 The picture needs control: a lock-screen frame is sent only while the helper's last reading is the session's own lock screen. Before control the viewer shows the panel with Request control, which a control grant answers without the prompt.
- D-19.8 The password is carried as bytes and zeroed after use; it is never stored, logged or shown; the record is padded to 256 bytes with a 200-byte maximum.

### Open
- none

## Tasks

### T-01 Record D-19 and the plan
- AC: AC-84 | Files: .specweave/increments/1958-remote-unlock-locked-mac/spec.md, .specweave/increments/1958-remote-unlock-locked-mac/reports/design.md, .specweave/increments/1958-remote-unlock-locked-mac/reports/critique.md, .specweave/increments/1958-remote-unlock-locked-mac/reports/research-summary.md | Test: grep -q "D-19.5" .specweave/increments/1958-remote-unlock-locked-mac/spec.md

### T-02 Spike on m1
- AC: AC-84 | Files: .specweave/increments/1958-remote-unlock-locked-mac/reports/lock-spike-m1.md, .specweave/increments/1958-remote-unlock-locked-mac/spec.md, .specweave/increments/1958-remote-unlock-locked-mac/reports/lock-spike-m1/ | Test: grep -qi "tier" .specweave/increments/1958-remote-unlock-locked-mac/reports/lock-spike-m1.md
**Dependencies**: T-01

### T-03 Contracts
- AC: AC-86, AC-88, AC-91 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/screenShareChannel.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/screenShare
**Dependencies**: T-02

### T-04 Helper gate 3, unlock handler, re-lock
- AC: AC-85, AC-86, AC-87, AC-90 | Files: repositories/anton-abyzov/specwithcode/native/screen-control/Gate.swift, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift, repositories/anton-abyzov/specwithcode/native/screen-control/Actions.swift, repositories/anton-abyzov/specwithcode/native/screen-control/main.swift, repositories/anton-abyzov/specwithcode/native/screen-control/Unlock.swift, repositories/anton-abyzov/specwithcode/native/screen-control/test.sh, repositories/anton-abyzov/specwithcode/scripts/lib/mac-screen-control-helper.ts | Test: cd repositories/anton-abyzov/specwithcode && bash native/screen-control/test.sh
**Dependencies**: T-03

### T-05 Host helper bridge
- AC: AC-85, AC-86, AC-88 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlHelper.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlHelper.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenControlHelper.test.ts apps/desktop/src/screenShare/screenControl.logic.test.ts
**Dependencies**: T-04

### T-06 Picture at the lock screen
- AC: AC-86, AC-87 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenCapture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenCapture.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenCapture.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenCapture.logic.test.ts
**Dependencies**: T-03

### T-07 Lock module and session wiring
- AC: AC-86, AC-87, AC-88, AC-90 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.deps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.testkit.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareTyping.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenSharePicture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareWindows.logic.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/
**Dependencies**: T-05, T-06

### T-08 Can unlock grant, consent and Settings
- AC: AC-89 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareWindows.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareWindows.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareWindows.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.tsx, repositories/anton-abyzov/specwithcode/apps/desktop/src/screen-share-preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareHttp.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenShareStore.test.ts apps/desktop/src/screenShare/screenShareWindows.logic.test.ts
**Dependencies**: T-03

### T-09 Viewer
- AC: AC-87, AC-88 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerLockPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/
**Dependencies**: T-03

### T-10 Safeguard tests
- AC: AC-88, AC-90, AC-91 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareUnlock.session.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.frozenViewer.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.frozenMachine.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/noAgentPath.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareImports.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareUnlock.session.test.ts apps/desktop/src/screenShare/screenShareLock.frozenViewer.test.ts apps/web/src/components/screenShare/screenViewerLock.frozenMachine.test.ts apps/server/src/screenShare/noAgentPath.test.ts apps/desktop/src/screenShare/screenShareImports.test.ts
**Dependencies**: T-07, T-08, T-09

### T-11 Docs
- AC: AC-89 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/native/screen-control/main.swift, repositories/anton-abyzov/specwithcode/native/screen-control/Gate.swift | Test: grep -q "Can unlock" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md
**Dependencies**: T-07

### T-12 Cross-family security review
- AC: AC-91 | Files: .specweave/increments/1958-remote-unlock-locked-mac/reports/review.md | Test: grep -qi "verdict" .specweave/increments/1958-remote-unlock-locked-mac/reports/review.md
**Dependencies**: T-10, T-11

### T-14 Record the final mechanism in project memory
- AC: AC-84 | Files: .specweave/increments/1958-remote-unlock-locked-mac/reports/memory-update.md | Test: grep -qi "tier" .specweave/increments/1958-remote-unlock-locked-mac/reports/memory-update.md
**Dependencies**: T-02

### T-13 Release proof on m1
- AC: AC-84 | Files: .specweave/increments/1958-remote-unlock-locked-mac/reports/release-proof-m1.md | Test: grep -qi "proof limit" .specweave/increments/1958-remote-unlock-locked-mac/reports/release-proof-m1.md
**Dependencies**: T-12

### T-15 Keep password entry local when control or display changes
- AC: AC-87, AC-88 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/useScreenControlInput.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/useScreenControlInput.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/useScreenControlInput.test.tsx
**Dependencies**: T-03

### T-16 Check desktop link, prompt and Settings across components
- AC: AC-86, AC-89 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareWindows.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/DeviceName.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare/ScreenShareHttp.test.ts apps/desktop/src/screenShare/ScreenShareHost.test.ts apps/desktop/src/screenShare/ScreenShareWindows.test.ts apps/web/src/components/devices/DeviceName.test.tsx
**Dependencies**: T-03

### T-17 Verify the helper version before offering lock controls
- AC: AC-86 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenControlDeps.test.ts
**Dependencies**: T-03

### T-18 Separate session state and consent from frame and control delivery
- AC: AC-89, AC-90 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSessionState.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.deps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.testkit.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareConsent.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareConsent.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareSession.logic.test.ts apps/desktop/src/screenShare/screenShareConsent.logic.test.ts
**Dependencies**: T-08

### T-19 Keep the helper responsible for re-lock through a reconnect
- AC: AC-90 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareRelock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareRelock.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareRelock.logic.test.ts
**Dependencies**: T-18

### T-20 Keep desktop pictures behind the banner when opening on a locked Mac
- AC: AC-87, AC-90 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenCapture.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSessionState.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.deps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareFrames.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareWindows.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.testkit.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenCapture.logic.test.ts apps/desktop/src/screenShare/screenShareSession.logic.test.ts apps/desktop/src/screenShare/screenShareWindows.logic.test.ts
**Dependencies**: T-18, T-06

### T-21 Keep the session history and device removal behavior from the prior release
- AC: AC-89, AC-90, AC-91 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/DeviceName.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/ScreenShareSettings.test.tsx apps/web/src/components/devices/DeviceName.test.tsx
**Dependencies**: T-08

### T-22 Check the sealed marker through both real server sockets and capture route logs
- AC: AC-88 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareHttp.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare/ScreenShareHttp.test.ts
**Dependencies**: T-07

### T-23 Protect receipt and telemetry callbacks during lock transitions
- AC: AC-88, AC-91 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerMeasure.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerMeasure.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/screenViewerMeasure.logic.test.ts apps/web/src/components/screenShare/screenShareClient.test.ts
**Dependencies**: T-09

### T-24 Check the first click after a lock transition and the result deadline
- AC: AC-85, AC-87 | Files: repositories/anton-abyzov/specwithcode/native/screen-control/Gate.swift, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift, repositories/anton-abyzov/specwithcode/native/screen-control/main.swift, repositories/anton-abyzov/specwithcode/native/screen-control/Unlock.swift | Test: cd repositories/anton-abyzov/specwithcode && bash native/screen-control/test.sh
**Dependencies**: T-04

### T-25 Use a text heading and a distinct submit event in the viewer
- AC: AC-87, AC-88 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerLockPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/retiredIcons.guard.test.ts apps/web/src/components/screenShare/screenViewerLock.logic.test.ts apps/web/src/components/screenShare/screenShareClient.test.ts
**Dependencies**: T-09

### T-26 Share the fixed names for native messages and capture results
- AC: AC-85, AC-87, AC-90 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlHelper.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenCapture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.deps.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/retiredIcons.guard.test.ts apps/desktop/src/screenShare/screenControl.logic.test.ts apps/desktop/src/screenShare/ScreenControlHelper.test.ts apps/desktop/src/screenShare/screenCapture.logic.test.ts packages/contracts/src/screenShare.unlock.test.ts
**Dependencies**: T-25

### T-27 Use the same names in the session and keep consent and audit identifiers distinct
- AC: AC-87, AC-89, AC-91 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareFrames.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSessionState.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.testkit.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareConsent.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareWindows.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareWindows.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screen-share-preload.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.frozenMachine.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/retiredIcons.guard.test.ts apps/desktop/src/screenShare/screenShareWindows.logic.test.ts apps/web/src/components/screenShare/screenViewerLock.frozenMachine.test.ts apps/web/src/components/screenShare/ScreenShareSettings.test.tsx apps/web/src/components/devices/DeviceName.test.tsx
**Dependencies**: T-26

### T-28 Keep viewer status accurate across control loss and a closed connection
- AC: AC-87, AC-88 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerLockPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/screenViewerLock.logic.test.ts apps/web/src/components/screenShare/screenShareClient.test.ts apps/web/src/components/screenShare/screenViewerMeasure.logic.test.ts apps/web/src/components/screenShare/screenViewerLock.frozenMachine.test.ts apps/web/src/retiredIcons.guard.test.ts
**Dependencies**: T-27

### T-29 Reject stale desktop captures when a viewer changes its picture size
- AC: AC-86, AC-87 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenCapture.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenCapture.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenCapture.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenCapture.test.ts apps/desktop/src/screenShare/screenCapture.logic.test.ts apps/desktop/src/screenShare/screenSharePicture.logic.test.ts
**Dependencies**: T-28

### T-30 Handle failed helper startup, unreadable grant lists and orphan verification
- AC: AC-86, AC-89, AC-90 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlHelper.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlHelper.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareRelock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareRelock.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenControlHelper.test.ts apps/desktop/src/screenShare/ScreenControlDeps.test.ts apps/desktop/src/screenShare/ScreenShareStore.test.ts apps/desktop/src/screenShare/screenShareRelock.logic.test.ts
**Dependencies**: T-29

### T-31 Discard superseded frames without ending a live session
- AC: AC-86, AC-87, AC-90 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareFrames.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareSession.logic.test.ts apps/desktop/src/screenShare/screenShareSecurity.session.test.ts apps/desktop/src/screenShare/screenShareLock.logic.test.ts apps/desktop/src/screenShare/screenShareControl.session.test.ts
**Dependencies**: T-30

### T-32 Keep late re-lock checks and audit ownership through control changes
- AC: AC-88, AC-90, AC-91 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.testkit.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareRelock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareRelock.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareLock.logic.test.ts apps/desktop/src/screenShare/screenShareRelock.logic.test.ts apps/desktop/src/screenShare/screenShareSession.logic.test.ts apps/desktop/src/screenShare/screenShareSecurity.session.test.ts apps/desktop/src/screenShare/screenShareControl.session.test.ts apps/desktop/src/screenShare/screenShareUnlock.session.test.ts
**Dependencies**: T-31

### T-33 Retain the viewer progress indicator across stale host updates
- AC: AC-87, AC-88 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/screenViewerLock.logic.test.ts apps/web/src/components/screenShare/screenShareClient.test.ts apps/web/src/retiredIcons.guard.test.ts
**Dependencies**: T-32

### T-34 Limit delayed-response test arguments to the viewer and host
- AC: AC-90, AC-91 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareLock.logic.test.ts
**Dependencies**: T-32
