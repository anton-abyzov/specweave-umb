**Helper bridge and capture map for increment 1958 (app at `08f0d1bb18`)**

All paths below are relative to `/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/`. Line numbers are at this checkout. Nothing was edited.

## 1. Helper lifetime today

- **One helper per control attempt.** `startControl` (`screenShareSession.logic.ts:1296`) calls `startHelper` (`:1394`), which calls `deps.control.start` (`:1406`). `ScreenControlDeps.ts:114-135` then runs `startScreenControlHelper` and reserves `liveControlGate.reserveController()` (`:118`). That reservation is released only when `link.stop()` settles (`:126`).
- **No helper while the picture is locked.** `requestControl` refuses while `showingLocked` (`:1213`), and `input()` drops records while `showingLocked` (`:1459`). So when a session starts on a locked Mac, no helper exists, and nothing can tell the host whether the helper is gate 3. This affects AC-66 and AC-71.
- **The helper ends** in one of these ways:
  - `link.stop()`, called from `endControl` (`:1690`) on every session end (`:1113`) and every `stopControl` (`:1653`);
  - the helper's own 120 s idle exit (`main.swift:57,882`), which is exit 0. The host reads it as `unexpected` (`ScreenControlHelper.ts:248`), then `onExit` → `helperGone` → `stopControl("unavailable")`;
  - a crash, which triggers the fresh-helper rescue.
- **Idle hazard.** The host sends `keep` only while something is held (`screenShareSession.logic.ts:1473`). A viewer who unlocks and then just watches loses the helper after 120 s.
- **Barrier.** Every `teardown(link.stop())` joins `teardowns`. `opened()` returns `busy` while `teardowns.size > 0` (`:444`), and `startControl` refuses (`:1301,:1330`). Update-quit waits on `controlGone()` (`screenShareUpdateQuit.ts:46`).
- **Reservation counting.** `reserveController` (`window/liveControlGate.ts:132`) refuses only when an overlay is active or `held` is set. It does count remote controllers, so a second remote helper can be reserved while the first lives. Only the session barrier stops two at once. While any reservation is held, `begin()` refuses Live Control and Ask Persi (`:89`).

## 2. `ScreenControlHelper.ts`

| Where | Today | Change |
|---|---|---|
| `:42` `BLOCKS = {"locked"}`; `:47` `OLDER_HELPER_BLOCKS` | Filters gate values | Add `BLOCKS_3 = {"locked","lock_screen"}`, chosen at `:213` when `gate >= 3`. |
| `:56-57` `defaultSpawn`, `env:{}` | stdio pipes; stderr drained and dropped at `:194` | Keep. AC-77's "helper stderr capture" sink is empty today. Pin that with a test that the host never reads stderr. |
| `:59-75` input | `onBlocked`, `onExit`, `onApps`, ... | Add `onGate?: (value: "locked" \| "lock_screen" \| null) => void`, `onLockState?: (s: {screenLocked: boolean}) => void` and `onUnlockedHere?: () => void`. |
| `:108-115` `write` | `child.stdin.write(JSON.stringify(cmd)+"\n")`, strings only; silent no-op once `stopped` | Add `writeBytes(buf: Buffer, done: () => void)` that calls `child.stdin.write(buf, done)`. |
| `:119-134` `stop` | `stdin.end()` plus SIGTERM at once; SIGKILL after `EXIT_MS` = 1 s | Unchanged, but see section 6: under AC-69, `stop()` after an unlock now re-locks immediately. |
| `:206-219` ready | `blocks` from `gate`; sets `actions`, `text`, `acks`; writes `{t:"config",gate:2}` once | Store `gate = message.gate ?? 1`. Expose `get lockScreen() { return gate >= 3 }` on the link. Gate below 3: write exactly `{t:"config",gate:2}` (test `:168` needs it byte-identical). Gate 3: write `{t:"config",gate:3,lockScreen:false,lockClicks:false}`. |
| `:220-225` gate line | `blocked` not in `blocks` becomes `null` | **Hazard:** a gate-3 `"lock_screen"` would reach the session as `null` ("unblocked"), and `ScreenShareTypingBlock` (contracts `screenShare.ts:598`) has no such literal. Call `onGate(raw)` with the raw value. Call `onBlocked(raw === "lock_screen" ? "locked" : …)` so the wire `blocked` field stays in the old union, and `control.blocked === "locked"` keeps refusing Type text (`:1505`) and actions (`:1547`), as AC-60 and AC-73 want. |
| `:142-193` link | `post`, `keep`, `stopTyping`, `release`, `action`, `stop` | Add the methods listed after this table. |
| `:245-279` exit | A non-clean exit with something held starts `releaseWithFreshHelper` | An abnormal exit after `unlockedHere` (crash or SIGKILL) gets no self re-lock. Report it through a new `exitedUnlocked: boolean` on `onExit(info)`, so the lock module calls `relockWithFreshHelper`. |
| `:288-314` `releaseWithFreshHelper` | The rescue pattern | Add `relockWithFreshHelper(path, spawn?) : Promise<boolean>`: start (`rescue:false`), call `link.relock()`, then `stop()`. Run it under `liveControlGate.withAgent` like `releaseOrphaned` (`ScreenControlDeps.ts:142`). |

New link methods:

- `configure({lockScreen, lockClicks, relockOnExit})`: re-sends `config`. Only on a gate-3 helper; a no-op otherwise.
- `unlock(record: Uint8Array): Promise<{ok: boolean; reason?: UnlockReason}>`: see section 7.
- `relock(): Promise<boolean>`: writes `{t:"relock"}` and waits up to 1 s for `{t:"relocked"}`.
- `leaveUnlocked(): Promise<boolean>`: writes `{t:"leave_unlocked"}` and waits up to `RELEASE_MS` (500 ms) for `{t:"left_unlocked"}`. On a timeout it resolves false, and the SIGTERM re-lock still happens. That fails toward locked, which is the safe direction.
- `get unlockedHere()`.

**Config is written once today.** `lockScreen` and `lockClicks` change mid-session when the opt-in or the picture flips, so `configure` is required. `config` lines are queued in order behind input (`main.swift:587`) and are never dropped. A click queued before `lockClicks:false` would be judged under the old config, so AC-72's host-side click filter is the real guard.

## 3. `screenControl.logic.ts`

- **`parseHelperLine` (`:506-582`).** `ready.gate` is already parsed (`:544`) and needs no change. Add these union members, each with strict shape checks:
  - `{t:"unlock"; ok: boolean; reason?: "changed" | "not_locked" | "timeout" | "malformed" | "refused"}`. Drop unknown `reason` strings and never echo one.
  - `{t:"relocked"; ok: boolean}`
  - `{t:"left_unlocked"}`
  - `{t:"lock_state"; screenLocked: boolean; loginwindowFront: boolean}`
  - `{t:"unlocked_here"}`: the helper saw lock_screen → unlocked after it posted Return there. This covers a key-path unlock, which AC-69 also has to re-lock.
- **`ScreenControlLink` (`:444-493`).** Add the members from section 2. `ScreenControlStart` stays unchanged.
- **`HelperRescue` (`:358-441`).** An unlock line posts keys whose names the host must not know.
  - Add `rescueState.unlock()`. Its touched set should be `ShiftLeft`, `ShiftRight`, `AltLeft`, `Enter`, `TEXT_EVENT_KEY` and, simplest, every non-modifier key in `CONTROL_KEY_CODES`. `rescueBatches` already splits more than 64 keys.
  - Alternatively, the helper posts every character as an atomic down+up and the rescue names only Shift, Option, Enter and `KeyA`.
  - Add `relock: ["ControlLeft","MetaLeft","KeyQ"]` to the rescue targets. It is the same chord as `ACTION_CHORD_KEYS.lock` (`:334`).
  - Number the line `a` like other pressing lines.
- **`HelperEvent` and `toHelperEvents`.** No change. The host's AC-72 click filter should drop `button` events in `input()` before `toHelperEvents` while at lock_screen with `picture:false`. That sits in session code next to `screenShareSession.logic.ts:1465`.

## 4. `ScreenControlDeps.ts`

- **`start` (`:114`).** The `liveControlGate.active` check and the reservation stay unchanged.
- **Gate probe.** Add `helperGate(): Promise<number>`, cached per helper path and mtime. It spawns the helper, reads `ready.gate`, then ends stdin. It needs no reservation: before any `config`, the helper refuses all input (`hostGate = 1`, `main.swift:143`). AC-66's `lock_screen` and `lock_screen_available` need this answer before any control exists.
- **Lock reader.** Add `lockState(): "unlocked" | "locked" | "unknown"`, delegating to the capture's lock watch. It is used for the 2 s check after a re-lock when no helper is left.
- **`relockOrphaned()`.** Wraps `relockWithFreshHelper` like `releaseOrphaned` (`:142`).

## 5. Capture: `screenCapture.logic.ts` and `ScreenCapture.ts`

- **`makeLockWatch` (`:58-78`).** Event OR `getSystemIdleState`. Chromium's idle "locked" includes a running screen saver. It cannot tell a lock screen from a hard lock (another user on the console, login not done). `lockedByEvent` stays set until `unlock-screen` arrives.
  - Keep it as is, since test `:45` pins it.
  - Do not use it alone to allow a `lock_frame`. The session passes `look.lockScreen = true` only while the helper's last gate value was `"lock_screen"` (from `onGate` or `lock_state`). A hard `"locked"` never gets a picture.
- **`makeFrameGrabber` (`:101-138`).** Today `lockState() !== "unlocked"` before or after the grab returns `{kind:"locked"}`. The change:
  - Add `lockScreen?: true` to `ScreenShareLook` (`screenShareSession.deps.ts:46`).
  - State `"unknown"` returns `{kind:"locked"}` before `still()` is called, whatever the flag (AC-64).
  - `"locked"` with `look.lockScreen` calls `still(displayId, {...look, lockScreen:true})`, then re-reads the state. It must still be `"locked"` after the grab; any change returns `{kind:"locked"}`.
  - A still that is `null`, empty, `SAME_PICTURE` while baseline-identical, or under the black threshold returns `{kind:"locked", picture:false}`.
  - `SAME_PICTURE` against the previous lock frame returns new `{kind:"lock_same"}`.
  - Otherwise return new `{kind:"lock_frame", jpeg, width, height, digest, pointer?, ...timings}`.
  - Track the last unlocked frame's digest in a grabber closure `baseline: Map<displayId, digest>`, set on every `frame` result.
  - With the flag off there must be exactly two `lockState()` calls, as today. Tests `:91` and `:99` count them through `states.shift()`.
  - A failed grab while locked must return `locked`, never `none`. `none` never sets `showingLocked` (`screenShareSession.logic.ts:996`).
- **Add to the union** in `screenShareSession.deps.ts:24-43`: `lock_frame`, `lock_same`, and `picture?: false` on `locked`.
- **Session hazard.** `screenShareSession.logic.ts:1001`: any grab that is not `locked` or `none` while `showingLocked` calls `sendLive`, which means "unlocked" to the viewer. `lock_frame` and `lock_same` must be handled before that line, or the viewer drops out of the lock state on every lock frame.
- **Black check.** Put it in `toStill` (`ScreenCapture.ts:49-86`) after `sized.toBitmap()` (`:61`), and keep the pure function in the logic file: `nonBlackShare(bgra: Uint8Array, width, height, step = 8): number`, counting `max(B,G,R) > 16` over sampled pixels. Add `nonBlack?: number` to `Still` (`:80`) and compute it only when `look.lockScreen`. Judge it in the grabber with `LOCK_FRAME_MIN_NON_BLACK = 0.02`. That is the share-based check critique 18 asks for, not mean luminance.
- **Baseline weakness.** The digest is `${w}x${h}:sha1(bitmap)` (`:61`), so it is exact and depends on size. A stale desktop frame resized after a viewport change gets a different digest. Accept that and document it. It only prevents resending a cached unlocked picture.
- **Capturer hang.** A lock-time `desktopCapturer` timeout sets `capturerHung = true` (`:127`), which leaves the session on `screencapture` until `keepAwake(true)`. After unlock, the session then keeps the slow path. Reset `capturerHung` on the lock→unlocked edge, or do not set it while locked.
- **Lifetime.** `makeScreenCapture` lives for the whole process (`ipc/methods/screenShare.ts:530`), so its lock watch is available for the re-lock check after a session ends.
- **`keepAwake(false)`** at session end (`:1121`) lifts prevent-display-sleep during the grace. That does no harm.

## 6. Keeping the helper alive through the 45 s grace

Today's end path breaks AC-69 in two ways:

1. `endControl` calls `link.stop()`, which sends SIGTERM. With AC-69's self re-lock, the Mac locks at once and there is no grace.
2. `leaveUnlocked` written just before `stop()` can be lost. The SIGTERM handler sets `stopping`, and `drain()` exits once `stopping` is set (`main.swift:854`), so queued lines are skipped.

Proposed design (lock module in `screenShareLock.logic.ts`, hooks in `endControl`):

- **At `endControl`,** when `lock.unlockedBy === session` and `!leaveUnlocked`:
  - call `link.release(held)`;
  - do not `teardown(link.stop())`; call `lock.adopt(link, thumbprint)`. The adopted helper stays out of `teardowns`: a barrier entry would make the same device's reconnect get `busy` at `:444`;
  - still call `controlled(false)`.

  The banner then hides because `barrier()` resolves. Optionally show a "locks in 45 s" banner. The reservation stays held, so Live Control and Ask Persi stay refused until the re-lock. That is intended.
- **Keep the helper awake.** Write `keep` at adoption and every 30 s during the grace. Also write `keep` every 30 s while control is on and the Mac reads locked or unlocked-by-this-session. That closes the 120 s idle gap from section 1.
- **When the grace ends:** call `link.relock()`, then `link.stop()`, then `after(2000)` → `deps.lockState()`. Record `relocked` or `relock_failed`.
- **If the adopted helper is already gone** (`onExit` with `exitedUnlocked`), call `relockOrphaned()`. Callbacks bound with `mine()` die with the old attempt, so `adopt` must re-wire `onExit` itself. Add a re-bind hook on the link, or have the lock module wrap `deps.control.start` events.
- **Same device back within the grace:**
  1. `await kept.leaveUnlocked()`, then `kept.stop()`, joined to the barrier;
  2. start the new helper normally;
  3. send `configure({..., relockOnExit:true})`, so the successor takes over the EOF/SIGTERM re-lock duty.

  This is why `relockOnExit` is in `config`: the helper's "after an unlock" state otherwise dies with the first process.
- **Other device during the grace:** its control start races the kept helper only through the barrier. Refuse control (`unavailable`) until the re-lock is done.
- **End with "Leave unlocked":** `await link.leaveUnlocked()` before `stop()`.
- **Removed device or removed grant:** it cannot come back, so re-lock at once rather than after 45 s. This conflicts with the spec's wording; flag it to the coordinator.
- **Quitting during the grace:** the kept helper is not in `teardowns`, so update-quit does not wait for it. The app exits, the helper gets EOF and re-locks itself. That fails safe.

## 7. Writing the unlock line

- **Line format.** The newline-split reader and `enqueue`'s substring scans (`main.swift:798-801`) rule out raw bytes, because a 0x0A byte splits the line. Use fixed-length ASCII: `{"t":"unlock","h":"` (19 bytes) + 512 lowercase hex characters (the 256-byte record) + `"}\n`, 534 bytes in total. Hex contains none of the sniffed substrings. The helper can match the prefix and length on raw `Data` before `JSONSerialization` (T-04).
- **Host steps:**
  1. Validate `record.length === 256 && 1 <= record[0] && record[0] <= 200`.
  2. `const line = Buffer.alloc(534)`. Fill the prefix and suffix from constants and the hex from a byte→nibble table, with no `toString("hex")` or base64, which would create JS strings.
  3. `record.fill(0)`.
  4. `child.stdin.write(line, () => line.fill(0))`.
- **Zero in the callback.** Node does not copy a Buffer chunk. It is held in the writable queue or a libuv write request until it is flushed, so `fill(0)` right after `write()` could zero bytes not yet sent.
- **No `stdin.end()` callback** may run between those steps. If `stopped`, zero both buffers and resolve `{ok:false}`.
- **Reply.** Wait up to 11 s (the helper's 10 s plus margin) for `{t:"unlock"}`. Allow only one request outstanding; the 10 s rate limit already ensures that.
- **Cross-subsystem hazard.** `record()` runs `jsonBody(data)` on every sealed record before it looks at the type (`screenShareSession.logic.ts:756`). The binary unlock record must be dispatched before that line, or it ends as `protocol_error` or a decoded JS string.
- **Test fake.** `fakeHelper` in `ScreenControlHelper.test.ts:42-58` sets utf8 and calls `JSON.parse` on each line. The hex line parses there, so the fake records `{t:"unlock",h:…}`. The AC-77 marker search should look for both the plain marker and its hex form.

## 8. `ScreenCaptureKeys.ts`

This is the viewer-side `--capture` tap. It needs no change. Its lease needs `pictureFocused` (`ipc/methods/screenShare.ts:344`), and the native `captureAllowed` refuses under secure input (`CaptureGate.swift:5`). The viewer's panel must drop the lease when its password field takes focus (T-09).

## 9. Tests

**Must stay green unchanged:**

- `ScreenControlHelper.test.ts`:
  - `:168` "passes on only a lock" (exact `{t:"config",gate:2}` and gate-2 filtering);
  - `:186` older helper blocks;
  - `:205`, `:225`, `:243` (keep);
  - the rescue suites `:259-:525`;
  - `:546` "SIGTERM goes at once" (the plain `stop()` stays out of band);
  - `:573`, `:630`, `:706`, `:735`.
- `screenControl.logic.test.ts:285` "reads only the helper's own replies". New members are additive.
- `screenCapture.logic.test.ts`:
  - `:45` lock watch;
  - `:91` "no picture while locked or unknown" and `:99` "throws away a picture when the Mac locked". Both need the flag off by default and exactly two `lockState()` calls;
  - `:107`, `:124`.
- `ScreenControlDeps.test.ts:95,:132` (reservation held until exit).
- Session tests:
  - `screenShareSession.logic.test.ts:438` (placard; AC-65);
  - `screenShareControl.session.test.ts:415,:438`;
  - `screenShareText.session.test.ts:64`;
  - `screenShareActions.session.test.ts:89,:108`.

**Need edits, additive only:**

- The fake link in `screenShareSession.testkit.ts:287-293` needs `configure`, `unlock`, `relock`, `leaveUnlocked` and `lockScreen`.
- `fakeHelper` needs a `gate: 3` path and replies for `unlock`, `relocked` and `left_unlocked`.

**New tests:**

- **Gate line:** a gate-3 `"lock_screen"` reaches `onGate` and arrives at `onBlocked` as `"locked"`; a gate-2 helper still gets the exact config (AC-63).
- **Config:** `configure` writes nothing to a gate-2 helper.
- **Unlock line:** it is 534 bytes; the record and the line are zero after the write callback; nothing goes out after `stop`.
- **Leave unlocked:** it is acknowledged before SIGTERM.
- **Crash after unlock:** `exitedUnlocked` leads to `relockWithFreshHelper`.
- **Grabber:**
  - `lock_frame` and `lock_same`;
  - black, null or baseline grab → `locked`, `picture:false`;
  - a failed grab while locked → `locked`, never `none`;
  - `unknown` takes no `still()` call even with the flag.
- **`nonBlackShare`** thresholds.
- **`helperGate`** probe caching.

## 10. Other hazards the spec misses

- **Saver without a password.** Electron and the helper both count a running saver as locked. The unlock handler's inverse gate needs `CGSSessionScreenIsLocked == true`, so an Unlock on a saver that needs no password replies `not_locked`. AC-68 must not count that as a failure.
- **Hard locks get no picture.** `lock_frame` must follow the helper's `"lock_screen"` reading. `makeLockWatch` alone would send a picture during fast user switching.
- **Unlock via plain keys.** A password typed as keys plus Return never passes through the Unlock handler. Without the helper's `unlocked_here` line, neither AC-69's re-lock nor AC-68's "Return, still locked 5 s later" count can see it.
- **Front app nil.** `screenBlock` treats a nil `frontmostApplication` as locked (`Gate.swift:77`). If loginwindow briefly has no front app, the gate-3 split must not put that case under hard `"locked"`, or keys flicker off (T-04).