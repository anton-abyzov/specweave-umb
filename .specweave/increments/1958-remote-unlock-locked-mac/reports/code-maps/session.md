**Host session map for 1958 (lock and unlock), at app `08f0d1bb18`. Read only; no files changed.**

Five findings change the plan. Each is detailed below.
1. The 45 s grace conflicts with the helper re-locking on SIGTERM (H1).
2. A session that starts locked can never take control today (§5).
3. The 256-byte Unlock record hits the JSON decode before any type check (§9).
4. Line 987 makes AC-71 fail as written (§1).
5. Today's `device.machine` is "linked and nameable", not "linked" (§10).

The line budget (§12) works, but only by moving about 300 lines.

## 1. `tick()` lock branch, `screenShareSession.logic.ts:940-1049`

- **Today:**
  - `:942`: silence. `now - lastHeard > SCREEN_SHARE_SILENCE_MS` (2 min) ends the session with `viewer_silent`. The viewer resends `frameSeen(lastSeq)` every `SCREEN_VIEWER_HEARTBEAT_MS` (`screenViewer.logic.ts:878-888`), so a placard with no frames does not time out.
  - `:978`: `capture.grab(displayId, { viewport, previousDigest })`.
  - `:985-995`: on `locked`, the look slows. On the first lock only (`!showingLocked`) it runs `typingLocked`, `releaseHeld`, `lastDigest = null` and `sendState({phase:"locked"})`, then returns.
  - `:1001`: any non-locked grab with `showingLocked` set calls `sendLive`, which clears the flag.
  - `:1013-1046`: frame stats and the frame seal.
- **Hazard (AC-71):** `:987` keys on the boolean. An opt-in that arrives while `showingLocked` is already true never produces a new state, because the next locked grab does nothing.
- **Change:**
  - Replace `:985-1001` with `const step = this.lock.afterGrab(session, grab)`, returning `"stop" | "frame"`. The lock module compares what the viewer was told (a new `Session.lockTold: LockScreenView | "placard" | null`) with what it should be told, and sends on any difference.
  - Add `lockScreenView: boolean` to `ScreenShareLook` (`screenShareSession.deps.ts:46`). It is true only while `lock.mode(session) === "on"` and the viewer opted in.
  - Add `| { kind: "lock_frame"; ...same fields as frame }` to `ScreenShareGrab` (`deps.ts:23-43`).
  - `lock_frame` uses the frame path (`:1005-1046`), but only when the viewer opted in. Its first arrival sets `picture: true` and pushes `live.lockScreen`.
  - A `locked` grab while opted in sets `picture: false`, which needs a resend and a helper `lockClicks: false` config.
  - Keep `lastDigest = null` on every transition, both into and out of the lock.

## 2. `showingLocked` and `sendLive`

- `Session.showingLocked` (`:211`, initialised at `:472`). It is set only at `:988` and cleared only by `sendLive` (`:876`).
- **Guards that exist because `sendLive` clears it:**
  - `showDisplay` with an unknown display, `:806`;
  - `checkControl`, `:922`;
  - `checkDisplays`, `:1581`.
- **Gaps:**
  - `showDisplay` to a different, existing display, `:810-815`, calls `sendLive` while locked (pre-existing). The viewer gets `live`, `showingLocked` goes false, and until the next locked grab `input()`'s `:1459` check passes. Only the helper's own gate stops input in that window.
  - Under the spec, `requestControl :1213` and `input :1459` must also read the lock module, not the flag.
- **Change:** `sendLive(session)` builds the live state as `{ ...base, features, ...this.lock.liveExtras(session) }`.
  - `liveExtras` gives `{ lockScreen: { state, picture, pausedUntil? } }` only to an opted-in viewer while locked.
  - `sendLive` clears `showingLocked` only when the module says the Mac is unlocked.
  - For a viewer that did not opt in, keep today's `{phase:"locked"}` and the three guards. Lift them for opted-in viewers, so that a display or feature change while locked resends a live state that carries `lockScreen`.

## 3. Features: `liveFeatures`, `screenShareTyping.logic.ts:16-37`

- **Today:** `{controlAvailable, canControl}`; called from `sendLive :884`.
- **Change:** add `lockScreen: "on" | "available" | "off"`, which appends `lock_screen` or `lock_screen_available`.
- **Hazard: helper gate before control starts.** `sendLive` runs at `goLive :870`, before any helper exists. `gate: 3` arrives only in the `ready` line on `start`, and `ScreenControlDeps.status()` (`ScreenControlDeps.ts:90`) returns only `helper_missing`/`accessibility`.
  - Add a static `ScreenShareControlDeps.lockScreen?: boolean` ("the bundled helper speaks gate 3"), set from the packaged build, for the announcement.
  - Require `link.lockScreen === true` (from `ready`) at run time before any lock-screen input or Unlock.
- **Testkit:** must leave `lockScreen` absent by default, so the exact `toEqual` feature lists stay green.
- **AC-66 conditions, as `lock.mode(session)`:**
  - `deps.control?.lockScreen`;
  - `store.hasUnlockGrant(tp)` (T-08);
  - `store.hasControlGrant(tp)`, the grant itself (`liveControlGrants`, 30-day idle), not `control.mode === "on"`, or AC-71 cannot work;
  - a proven link (§10);
  - `device.kind === "connect"`.
- **Resend `sendLive` when any of these changes mid-session:**
  - a new `sessions.unlockGrantChanged(tp)` called from the T-08 IPC;
  - a control grant added in `startControl :1340`.

## 4. Opt-in: `parseViewport`, `screenSharePicture.logic.ts:46-53`

- **Today:** unknown keys are ignored; `Viewport` is `{width, height, picture}`.
- **Change:** add `lockScreen?: true` to `Viewport`. Treat `lockScreen` of any value other than `true` or absent as malformed, so it returns null and the session ends with `protocol_error`.
  - `applyViewport :930` keeps the newest viewport, so the latest one decides the opt-in.
  - The rate-limited `pendingViewport` is applied at the next tick (`:944-950`), which satisfies "next tick" in AC-71.
  - Clear `lastDigest` when the opt-in changes.

## 5. `requestControl` while locked, `:1206-1244`

- **Today:** `:1213` `if (session.showingLocked) return sendControl({mode:"viewing", reason:"unavailable"})`.
- **Hazard:** a session that starts locked can never get a helper, so it can never unlock.
- **Change:**
  - While locked, `lock.mode === "on"` and `hasControlGrant` → `startControl(session, "allowed_by_grant")`.
  - Never put up the prompt while locked: nobody at a lock screen can answer it.
  - Otherwise keep `:1213` unchanged.
- **Not verified:** `startControl :1321-1327` needs `banner.show` and `whenReady()`. `showBanner` needs `window.isVisible()` and a page `ready` within `BANNER_READY_MS` (`ScreenShareWindows.ts:184,283-287`). Whether a new banner window loads and reports ready while the lock screen covers it is unknown, and `banner.ready()` also gates `tick :972` and input `:1467`. Add this to the m1 spike: start control while locked.

## 6. Input gating

- **`input()` `:1444-1487`.**
  - Today: `:1459` drops everything when `showingLocked`.
  - Change: `const events = this.lock.filterInput(session, all)`:
    - Not locked: unchanged.
    - Locked, viewer not opted in or mode not on: drop all, exactly as today.
    - Locked and mode on: pass keys, text, moves and gestures. Drop button events unless `lockScreen.picture` (AC-72). Drop all while paused.
  - Also: an `Enter` key-down passed at the lock screen arms a 5 s `link.lockState()` check. If the Mac still reads locked, it counts as a failure (AC-68, D-19.7).
  - Keep the held-key bookkeeping (`control.held.note`) on the filtered list only.
- **`typed()` `:1502-1505`.**
  - Today: refuses on `showingLocked` or `control.blocked === "locked"`.
  - Change: keep both. "Type text…" stays refused at the lock screen (AC-73), and `typingLocked` still cuts runs.
- **`action()` `:1545-1551`.** Keep refusing while locked; `release_keys` (`:1542`) still runs, as AC-60 requires.

## 7. `controlBlocked()` `:1595-1603` and the strict literal

- **Today:** stores the helper's block and sends `controllingStateOf(control)` (`screenShareText.logic.ts:63-72`).
  - `ScreenControlHelper.ts:221` drops unknown values through `blocks.has(...)`, so a `lock_screen` from the helper becomes `null` until T-05 adds it.
- **Hazard:** `ScreenShareControlState.blocked` is `Schema.optionalKey(ScreenShareTypingBlock)`, a literal union (`contracts:623`). A viewer that did not opt in fails to decode `blocked: "lock_screen"`.
- **Change:**
  - Map `lock_screen` to `control.blocked = "locked"` for the viewer state, unless the viewer opted in, which gets `"lock_screen"`.
  - Record the raw value in `control.helperLock`.
  - Keep `typingLocked` on both values.

## 8. Session end paths and re-lock

| Path | Where | End reason |
|---|---|---|
| End record | `record :758` | `viewer_ended` (body ignored) |
| Socket closed | `closed :547` | `viewer_ended` |
| Host link lost | `disconnected :553`, from `ScreenShareHost.ts` `onClose` at about line 216 | `no_host` |
| Silence | `tick :942` | `viewer_silent` |
| Device removed or grant removed (one path) | `removeGrant :659`; `ScreenShareStore.removeGrant :328` drops grants, controlGrants and known | `grant_removed` |
| Others | `:627`, `:632`, `:640`, `:666`, `:868` | `stopped_at_machine`, `banner_lost`, `turned_off`, `app_quit`, `time_limit` |

- **H1, the main hazard:** every end goes through `end :1103` → `endControl :1670` → `link.stop()` (`:1690`, SIGTERM). The spec's own helper rule ("re-locks by itself on EOF or SIGTERM after an unlock unless told `leave_unlocked`") therefore re-locks at once, which defeats the 45 s grace. Keeping that helper alive is not possible either, because `opened :445` answers `busy` while `teardowns.size > 0`, so the reconnecting device would be turned away.
- **Workable design:**
  - Before `stop()` on a grace end (`viewer_ended`, `no_host`, `viewer_silent`), the host writes `leave_unlocked`.
  - At grace expiry, a host timer runs a new `ScreenShareControlDeps.relock(): Promise<void>`, which spawns a short helper, posts the chord and exits, and joins `teardowns`. A new `lockState(): Promise<boolean | null>` read 2 s later records `relock_failed`.
  - Immediate re-lock, with no `leave_unlocked` so the SIGTERM re-lock fires: `grant_removed`, `turned_off`, `app_quit`, `time_limit`, `stopped_at_machine`, `banner_lost`. The spec lists only some of these. Add `grant_removed` explicitly: an untrusted device gets no grace.
  - Pass the mode into `endControl(session, relock: "now" | "grace" | "leave")`. It is the only site that stops a link, apart from `helperGone :1642` and the stale-start path in `startHelper :1426`.
- **Gaps the spec does not cover:**
  - (a) The app crashes during the grace, after `leave_unlocked` was sent: the Mac stays unlocked. Record it as a risk.
  - (b) `shutdown()` with a grace pending must re-lock before the quit, and the quit must wait through `controlGone()` or `idle()`.
  - (c) The helper's 120 s idle exit after an unlock arrives as `onExit` → `helperGone :1629` → `stopControl("unavailable")`. That is not EOF or SIGTERM, so nothing re-locks. While unlocked, the host must call `link.keep()` or re-lock on `helperGone`.
  - (d) `controlEnd :822` (stop control, keep viewing) and `checkControl :915` (blocked, so control is stopped) also SIGTERM the helper. Either send `leave_unlocked` there or accept the re-lock. Decide which.
- **Placement:** all grace, pause and rate-limit state lives on `ScreenShareSessions` (inside the lock module instance), keyed by thumbprint, never on `Session`. Otherwise a reconnect resets the D-19.7 count. Keep `unlockedBy: {thumbprint, sid} | null`.
- **End record:** read `{ leaveUnlocked: true }` from the body at `:758`. An old machine ignores the field.
- **Test that must stay green unchanged:** `screenShareSession.logic.test.ts:524` "Stop, a lost banner, ... each end it" asserts an immediate close, banner down and `busy` false. Grace must neither delay the close nor hold `busy` when nothing was unlocked.

## 9. Record decode: where an unlock record lands, `record() :755-830`

- **Hazard:** `:756-757` run `jsonBody(data)` before any type check, so a 256-byte binary record ends the session with `protocol_error`.
- **Change:** insert before `:756`:
  ```ts
  if (type === SCREEN_SHARE_RECORD.unlock) return this.lock.unlockRecord(session, data);
  ```
- **Record number:** viewer-to-machine records use 16-24 (`contracts:93-140`), so the next free one is **25**.
- **`unlockRecord` checks, in order:**
  - live, `controlAvailable`, `lock_screen` announced in this session, else `protocol_error`;
  - `data.length === 256` and `data[0] <= 200`, else `protocol_error`;
  - mode on, `control.mode === "on"`, `link.unlock`, not paused, at most one per 10 s per device; if any fails, drop it, zero the bytes and resend `lockScreen`.
- **Then:**
  - Copy `data.subarray(1, 1 + len)` into a fresh `Uint8Array`, `data.fill(0)`, then call `link.unlock(copy)` (T-05 zeroes the copy).
  - Set `lockScreen.state = "unlocking"`. Audit `unlock_tried`.
  - On `ok`: audit `unlock_ok`, set `unlockedBy`, reset the failure count, and re-show the banner with a new `unlocked: true` on `ScreenShareBannerView` (`deps.ts:70`) for AC-80.
  - On not ok: audit `unlock_failed` and set `still_locked`. The third failure sets `paused` with `pausedUntil = now + 15 min`.
- **Not verified:** whether `opener.open` returns `data` as a view onto a buffer it keeps elsewhere.

## 10. `viewer.machine`: proven link vs claimed name

- The server reads `device.linkedMachine` from the approved list (`personDevice.ts:136`). That link is written by `CONNECT_MACHINE_LINK_PATH` only after a window vouch: an ES256 statement signed with the fleet key of the viewer's machine, saying "the window holding key W is mine" (`windowVouch.ts:1-13`), which only that machine's own app can request (`isOwnApp`). A browser tab has its own DPoP key and no vouch.
- `ScreenShareHttp.ts:237-238,374` then sends `machine` only when `machineOf` finds a name. A linked device with no nickname or fleet label arrives with no `machine` (logged `"unresolved"` at `:385`).
- `deviceOf` (`ScreenShareHost.ts:69-90`) whitelists fields.
- **The claimed name:** `claimedLabel`, used only for the banner (`bannerClaimOf`, `screenShareViewerName.logic.ts:90`).
- **Change:**
  - Add `linked: Schema.optionalKey(Schema.Literal(true))` to `ScreenShareViewerDevice` (`contracts:708`). Set it in `ScreenShareHttp` when `linked !== undefined`, and keep it in `deviceOf`.
  - Gate on `device.linked === true && device.kind === "connect"`.
  - Update the comments at `contracts:694` and `windowVouch.ts:12` ("approves nothing"), which D-19.4 now contradicts.
- **Not verified:** whether a stored link ever expires. None was seen; the vouch's own 300 s TTL applies only at link time.
- **Reconnect of the same device:** `opened()` gets the server-attested thumbprint, and `proof :711` binds it through `acceptScreenShareProof(attestedThumbprint)`. Cancel the grace (and move `unlockedBy.sid`) only in `goLive :853`, after proof, never at `opened()`. Host-link retries back off to 30 s or 60 s (`HOST_RETRY_MS`, `HOST_REFUSED_RETRY_MS`), so a reconnect after `no_host` can miss a 45 s grace.

## 11. Receipts and audit

- **Receipts:** the host session builds none. `keysBlocked` is counted on the viewer (`screenViewerMeasure.logic.ts:78-81`), and the host only seeds `{}` (`ipc/methods/screenShare.ts:223`). AC-78's receipt part is T-09 work: no `keyPressed` while `lockScreen` is shown.
- **Audit:** `audit() :1703` rewrites the whole entry for a session id (`recordAudit` replaces by id, `ScreenShareStore.ts:400`). `parseAudit :116` keeps unknown keys.
  - Do not add `unlock_*` to `ScreenShareAuditOutcome`. An older renderer would fail to decode it.
  - Add a nested `lock: optionalKey(Array(Struct({ event: Literals([...7]), at })))` and a new `appendLockEvent(sid, event)` that spreads the previous entry. `relocked` and `relock_failed` arrive after the session ended, so they must append, not rebuild.
  - `unlock_grant_added` and `unlock_grant_removed` have no session, so they need their own entry id. Its shape is open for T-03, because the schema requires `mode: "view"` and an `outcome`.

## 12. Line budget (AC-70): 1,729 → under 1,500

| Block | Lines out | To |
|---|---|---|
| `ControlMode`, `Control`, `Phase`, `Session` types `:151-255` | 105 | `screenShareSession.deps.ts` (types only, already re-exported) |
| Session literal in `opened :455-498` → `newSession(...)` | 40 | `screenShareSession.deps.ts` |
| `controlAudit`, `auditLive`, `audit` `:1171-1194`, `:1703-1728` | 50 | `screenShareLock.logic.ts`, as `sessionAudit(store, now)` helpers next to `appendLockEvent` |
| Frame header and stats `:1013-1046` | 30 | `screenShareTyping.logic.ts` or the lock module, as `frameRecordOf` |
| Lock branch `:985-1001`, `controlBlocked` and `typingLocked` `:1595-1608` | 30 | `screenShareLock.logic.ts` |
| `STRIKES`, `INBOX_*` docs `:261-294` | 25 | stay exported via re-export |
| **Out** | **about 280** | |
| **New wiring in** (hooks in tick, record, requestControl, input, end, endControl, sendLive, goLive) | **about 45 to 60** | |

- **Result:** about 1,490 to 1,505. Close the margin by moving `checkControl :895-928` (34 lines) or `startHelper :1394-1442` (49 lines), the latter only with the 1519 barrier tests green.
- **Files:** every destination must be in T-07's Files list. `screenSharePicture.logic.ts` is not; add it if the frame helper goes there.
- **Imports that must keep resolving from `screenShareSession.logic.ts`:** `AUTHENTICATE_PAUSE_MS`, `AUTHENTICATE_TRIES`, `INBOX_*`, `ScreenShareViewerAdmission` and the deps re-exports (`:124-131`). The tests import them from there.
- **`screenShareLock.logic.ts`:** a class `HostLock(deps)`, owned by `ScreenShareSessions`, with:
  - `mode`, `liveExtras`, `afterGrab`, `filterInput`, `unlockRecord`;
  - `onHelperBlock`, `onEnded(session, reason, leaveUnlocked)`, `onLive(session)`;
  - `grantChanged`, `shutdown()`;
  - a per-thumbprint `Map<tp, { fails, pausedUntil, lastUnlockAt }>`, `unlockedBy` and the grace timer.

## 13. Tests

- **Stay green unchanged:**
  - `screenShareSession.logic.test.ts`:
    - `:438` "while the Mac is locked sends a placard state...", for AC-65;
    - `:896` "slice-1 viewer";
    - `:921` "announces its features" (`["viewport"]`);
    - `:524` end paths;
    - `:558` silence.
  - `screenShareControl.session.test.ts`:
    - `:41-131` exact `toEqual` feature lists;
    - `:415` drops input while locked;
    - `:438` `{mode:"controlling", blocked:"locked", text:true}`.
  - `screenShareActions.session.test.ts:89`, `:108`, `:207`.
  - `screenShareText.session.test.ts:64`, `:~92` (blocked `locked` plus input source).
  - `screenShareTyping.session.test.ts:73-120`.
  - `screenShareViewerName.session.test.ts:140` (AC-52 claim), `:219` ("a machine's name allows nothing", still true for view and control).
- **Testkit additions (`screenShareSession.testkit.ts`):**
  - `makeDevice(label, { linked, machine })`;
  - `tellBytes(type, Uint8Array)`, because `tell` at about line 443 JSON-encodes;
  - `control.lockScreen` (default absent) and `helperGate`;
  - `link.unlock`, `relock`, `leaveUnlocked`, `lockState` fakes;
  - a `lock_frame` grab;
  - a store with `unlockGrants`.
- **New, per AC:** one test per missing AC-66 condition, the old-viewer skew test (AC-67), the opt-in while `showingLocked` test (AC-71), clicks dropped without a picture (AC-72), rate limit and pause across a reconnect (AC-68), and grace versus reconnect versus `leaveUnlocked` (AC-69).
- **Hazard for AC-79:** `apps/server/src/screenShare/noAgentPath.test.ts:25` already contains the word "unlock" in a comment ("nothing a scope could unlock"). A naive grep assertion would fail on it.