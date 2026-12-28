**Viewer map for increment 1958 (remote unlock), at app `08f0d1bb18`. Read only; nothing was edited.**

The viewer handles a lock in one way today. It flips `phase.locked = true` and treats any frame that arrives while locked as a protocol break. Under D-19 the lock arrives as an extra `lockScreen` field on `live`, so `phase.locked` stays false and every gate that checks only `!phase.locked` opens. Each one needs the new condition in section 2.

The two most serious hazards:
- **The password field must not sit inside `areaRef`.** That div's key listeners would send the password as plain key records and block typing into the field (H2).
- **No byte path exists today for the 256-byte record.** The viewer sends only JSON bodies, and the host JSON-decodes every viewer record before it reads the type (H1).

## 1. Contracts, `packages/contracts/src/screenShare.ts`

| Line | Today | Change |
|---|---|---|
| 93-141 `SCREEN_SHARE_RECORD` | Viewer to machine uses 16-24, machine to viewer 32-37 | Add `unlock: 25` (viewer to machine), sent only to a machine announcing `lock_screen`. A machine without it ends the session on an unknown record. Use frame record 33 for lock-screen frames, not a new type: the spec never defines how `lock_frame` travels. |
| 148-198 `SCREEN_SHARE_FEATURES` | Ends at `fn` | Add `lockScreen: "lock_screen"` and `lockScreenAvailable: "lock_screen_available"`. |
| new constants | none | `SCREEN_SHARE_UNLOCK_RECORD_BYTES = 256`, `SCREEN_SHARE_UNLOCK_MAX_BYTES = 200`, `SCREEN_SHARE_UNLOCK_EVERY_MS = 10_000`, `SCREEN_SHARE_UNLOCK_FAILURES = 3`, `SCREEN_SHARE_UNLOCK_PAUSE_MS = 15 * 60_000`, `SCREEN_SHARE_RELOCK_GRACE_MS = 45_000`. |
| new helpers | none | `packScreenShareUnlock(value: string): Uint8Array<ArrayBuffer> \| "empty" \| "too_long"` uses `encoder.encodeInto(value, out.subarray(1))`, so no separate copy is made. Then `out[0] = written`, and the buffer is zeroed on refusal. `readScreenShareUnlock(body): Uint8Array \| null` is for the host: length must be 256, prefix 1-200, padding all zero. It returns a subarray, so zeroing `body` also zeroes the password. |
| 598-603 `ScreenShareTypingBlock` | `secure_input`, `system_prompt`, `browser`, `locked` | Avoid adding `"lock_screen"` to the wire. An old viewer's `decodeControl` (`screenViewer.logic.ts:577`) ends the session on an unknown literal. Recommendation: at `lock_screen` the host sends no `blocked` at all (the `live.lockScreen` field says it) and keeps `"locked"` for hard blocks. If the literal is added, the host must send it only to opted-in viewers. |
| 862-889 live state | `features`, `controlBlocked`, `controlList` are optional keys; `{phase:"locked"}` at 886 | Add `lockScreen: optionalKey(Struct({ state: Schema.String, picture: Boolean, pausedUntil: optionalKey(Number) }))`. Use `String`, not `Literals`, for `state`, the same way `controlBlocked` is a string: a state added later must not end a new viewer's session. The viewer maps unknown values to `locked`. Also add `relock: optionalKey(Literal(true))` (see H6). Excess-key tolerance rests on the "A slice-1 viewer ignores it" comment at :872; I did not run a decode test (no `node_modules` in the worktree). |
| viewport body | Not a schema; host `parseViewport` reads only `width`, `height`, `picture` (`screenSharePicture.logic.ts:46-53`) | Add `lockScreen: true`. The host must extend `parseViewport`, or the opt-in is lost, including in `pendingViewport` on rate-limited records (`screenShareSession.logic.ts:789-799`). |
| 1019-1024 `ScreenShareAuditOutcome` | 4 literals | Put the 7 unlock outcomes in a new optional `unlock: Array({at, outcome})` on `ScreenShareAuditEntry` (1027-1052), not as new top-level outcomes. An older reader then ignores them, and Settings code that switches over outcomes is not broken. |
| 1147-1175 `ScreenShareViewReceipt` | `keys`, `keysBlocked{...locked}` | Add no `lock_screen` key. The viewer must not count presses at the lock screen at all (section 3). |
| 1008 `ScreenShareGrant`, 1063 `ScreenShareLocalState` | `controlGrants` optional | `unlockGrants: optionalKey(Array(ScreenShareGrant))` (T-08). |

`packages/contracts/src/screenShare.test.ts` does not exist yet; T-03 creates it. Its test path also matches `screenShareControlList.test.ts`.

**Sealing and size.** An unlock record is 1 wire byte + 9 header bytes + 256 + 16 tag = 282 bytes, far under `SCREEN_SHARE_MAX_VIEWER_RECORD_BYTES` (64 KB, :58). The record type byte is in clear text (`packages/shared/src/screenShareChannel.ts:719`), so the relay sees that an unlock was sent and when, but never its length.

## 2. Viewer logic, `screenViewer.logic.ts`

Add `readonly lockScreen: ScreenViewerLockScreen | null` to the `live` phase (:98-114), next to `locked`. `locked: true` keeps meaning the D-02 placard. Add `installedApp: boolean`, `lockOptIn: boolean` and `unlockSentAt?: number` to the model. `initialScreenViewer(now, opts?)` (:298) defaults these to false, so existing callers stay unchanged. The new helpers go in `screenViewerLock.logic.ts`: `lockScreenOf(state, model)`, `screenViewerLockInputFilter`, `screenViewerCanUnlock`, `screenViewerLockWords`. That keeps this file under 1,500 lines.

| Line | Today | Change |
|---|---|---|
| 225 `viewportKey` | `${w}x${h}:${picture}` | Add the opt-in flag. Otherwise a `lock_screen` feature that appears mid-session never re-sends. |
| 353-364 `viewportToSend` | Body `{...model.viewport}` | Add `lockScreen: true` only when `installedApp && features.includes(lock_screen)`. Omit the key otherwise, because the test at `screenViewer.logic.test.ts:422` uses `toEqual`. |
| 471-481 `case "locked"` | Sets `locked: true`, clears the picture | Keep as is, and set `lockScreen: null`. If `installedApp` and the features include `lock_screen`, re-send the opt-in once, bypassing the dedupe. This self-heals AC-71 if the host missed the opt-in. |
| 482-547 `case "live"` | `locked: false`; `sameDisplay` uses `!phase.locked` | Read `state.lockScreen` only if this viewer sent the opt-in. Without the opt-in, treat it as the placard (`locked: true`), so no frame is drawn. Entering or leaving `lockScreen`, or a change in `picture`, counts as a different display: `clear_picture` and a reset of `waitingSince`. This prevents a stale desktop frame under the lock. |
| 312-317 `screenViewerCanRequestControl` | `!locked` | Allowed under `lockScreen` (H5). |
| 377-382 `screenViewerTextReady` | `!locked` | Add `&& lockScreen === null`. That keeps Type text off and makes the input reducer strip `text` events at the lock screen (AC-73). |
| 385-389 `screenViewerCanAct` | `!locked` | Add `&& lockScreen === null`. That turns off Actions and the `apps` ask (`canAskApps` :408, `askApps` from :561). |
| 675-678 frame | `phase.kind !== "live" \|\| phase.locked` ends with `handshake` | Unchanged for `locked`. Under `lockScreen`: draw only when `picture === true`. Otherwise confirm with `frameSeen` and do not draw (do not end; a race at the edge is possible). |
| 809-846 `case "input"` | Sends when `!locked && controlling` | Under `lockScreen`: drop everything while `state` is `"unlocking"` or `"paused"`, while an unlock awaits its state, or while `control.blocked === "locked"` (hard block). Drop `button` events unless `picture`. Never send a `typing` record. |
| new `case "unlock"` | none | Event `{t:"unlock", now}`, without bytes. Allowed when live, `lockScreen` set, `state` is `locked` or `still_locked`, features include `lock_screen`, controlling (H5), and `now - unlockSentAt >= 10_000`. Effect `{t:"send_unlock"}`; set `unlockSentAt`. |
| 849-858 `end_here` | Sends `end {}` | The event gains `leaveUnlocked?: true`. The body is `{leaveUnlocked: true}` only when chosen and `lock_screen` is announced; otherwise `{}` as today (the test at :320 uses `toEqual`). |
| 875-878 tick `noPicture` | `!locked && !hasPicture` | Add `&& lockScreen === null`; otherwise the panel shows "display may be asleep". |
| 1004-1018 `screenViewerPhaseWords` | Placard words when locked | Under `locked` with `lock_screen_available`: if `installedApp`, "Turn on Can unlock at {machine} in Settings > Machines > Screen sharing"; if not, a line saying unlocking needs the installed Persi app. |
| 1080-1104 `screenViewerControlWords` | `"locked"` gives "Unlock it at the machine." | Keep for old machines. Under `lockScreen` the panel words win; a hard block gets its own words. |

## 3. Session, components and hooks

**`screenShareClient.ts`**
- :48-90 `ScreenViewerDeps`: add `installedApp?: boolean`.
- :156: pass `installedApp` to `initialScreenViewer`.
- :167-185 `start()`: at :172, read the announce result. Set `installedApp` only when it is `{outcome:"linked"}`, which matches the host's proven-link gate. A browser tab has no `announce` (`screenShareBrowser.ts:256-261`), so it never opts in.
- New `unlock(record: Uint8Array<ArrayBuffer>)`:
  - enqueue; set `private pendingUnlock`; `step({t:"unlock", now})`;
  - `run()` gets `case "send_unlock"`, which does `sealer.seal(SCREEN_SHARE_RECORD.unlock, pendingUnlock)` and sends;
  - a `finally { record.fill(0); pendingUnlock = null }` covers refusal, a null sealer or socket (:396) and the `inboundOverflow` early return (:375).
- `end(leaveUnlocked?)` at :314. `dispose()` (:319) keeps a plain end, so closing the window re-locks.
- `latchTyping` (:360-365) is fine once `screenViewerTextReady` is false under `lockScreen`.

**`ScreenViewer.tsx`**

| Line | Change |
|---|---|
| 245 `showPicture` | Becomes `live && !locked && hasPicture && (lockScreen === null \|\| lockScreen.picture)`. |
| 279-291 Badge | Shows "Locked" also under `lockScreen` (AC-73). |
| 368-376 End | A single Button today. Becomes a Menu (`../ui/menu`, as in `ScreenViewerActions.tsx:16-27`) when `phase.relock`: "End (locks {machine} again)" and "End and leave unlocked". `onEnd` becomes `(opts?: {leaveUnlocked?: boolean}) => void`. |
| 415-424 Actions, 427-437 Type text | Gate on `lockScreen === null`. `ready` at :431 already follows `screenViewerTextReady`. |
| 455-530 `areaRef` div and placard | **Do not put the panel here (H2).** Render `ScreenViewerLockPanel` as a sibling of the `areaRef` div. Over the picture, use an overlay in a wrapper, not a child of the area. Keep the old placard at 510 for `locked`. |

**New `ScreenViewerLockPanel.tsx`**
- Props: `machine`, `lockScreen`, `controlling`, `onUnlock(record)`, `onRequestControl`.
- An uncontrolled `<input type="password" autoComplete="off" ref>`.
- On submit: `const v = ref.value; ref.value = ""; packScreenShareUnlock(v)`. On `too_long`, show "Passwords over 200 bytes can't be sent". Otherwise call `onUnlock(record)`.
- Status words for locked, unlocking, still locked, paused until {time} and relock failed.
- The `pausedUntil` time is on the machine's clock, as `endsAt` is; show it as a relative time.
- A JS string can't be zeroed; this is already a stated risk.

**`ScreenViewerRun.tsx`**
- :195 and :213: no change beyond deps.
- :378 `enabled`: add `&& lockScreen?.state !== "paused" && !lockFieldFocused`, mirroring the `typeTextOpen` pattern at :320-321.
- :388-392 `send`: under `lockScreen`, do not call `measure.input`; pass `n` undefined so no press timings are kept.
- :399-402 `onKeyPress`: skip `measure.keyPressed` under `lockScreen` (AC-78). Use a `lockRef` like `blockedRef` at :205-206.
- :455 `onEnd`: pass `leaveUnlocked` through.
- Wire `onUnlock` to `sessionRef.current?.unlock`.

**`useScreenControlInput.ts`**
- :306 `key()`: has no `event.target` check (verified).
- :393 `swallowText` prevents `input` and `beforeinput` events on the area.
- :426-428 put listeners on `area`.
- Add `if (event.target !== area) return;` at the top of `key()` and `swallowText` as defence in depth.
- `onAreaBlur` (:409) releases held keys when focus moves to the field. That is what is wanted before an Unlock.

**`screenShareBrowser.ts:256-261`, `viewerVouch.logic.ts`:** no change. `window.desktopBridge` is only a self-claim. The viewer window loads `getDesktopUrl()` (`ElectronProtocol.ts:27`, the app's own origin), so the host's proven link stays the real gate.

**`screenControlInput.logic.ts`:** no change needed. The viewer reducer filters clicks.

## 4. Tests

These must stay green unchanged:
- `screenViewer.logic.test.ts`:
  - :259 "takes the picture down while the machine is locked…" (pins the frame-ends-session rule at :678 for `locked`);
  - :405 slice-1 records;
  - :422 viewport `toEqual`;
  - :511 "sends no input while the machine is locked";
  - :535/561 "Unlock it at the machine";
  - :863, :925-945 app asks while locked;
  - :1033 Type text never while locked;
  - :320 end body `{}`.
- `screenShareClient.test.ts:662` "stops the run as the Mac locks…".
- `screenViewerMeasure.logic.test.ts:75`, :101.
- `screenControlInput.frozenMachine.test.ts` (:176, :234). Its header says "Do not edit it".

These change:
- `screenShareClient.test.ts:214-224` `heard()` JSON-parses every record. Add a `heardRaw()` that returns `{type, data}` for the unlock test: exactly 256 bytes after open, a 1-byte length prefix, zero padding.
- The test must also check that the caller's buffer is all zeros after send.

New tests:
- `screenViewerLock.logic.test.ts`:
  - opt-in sent only when linked and `lock_screen` is announced;
  - a browser tab never sends it;
  - opt-in re-sent on a `locked` state;
  - frames drawn only with `picture`;
  - clicks dropped without a picture;
  - text and Type text stripped;
  - input dropped while unlocking or paused;
  - unlock limited to one per 10 s;
  - `unlock` refused without the feature;
  - `leaveUnlocked` only when chosen;
  - `lockScreen` ignored without the opt-in;
  - a new viewer against an old machine (no `lock_screen`) keeps the placard and sends neither record 25 nor the opt-in.
- The AC-67 old-viewer skew test belongs in a new desktop file with a frozen copy of the shipped viewer's state decoder and :678 rule, not in `screenControlInput.frozenMachine.test.ts`. T-07 lists the web file, and its test command (`vp test run apps/desktop/src/screenShare/`) would not run it anyway.

## 5. Hazards the spec missed

- **H1. The host reads JSON first.** `screenShareSession.logic.ts:755-757` runs `jsonBody(data)` and ends with `protocol_error` on null, before any type dispatch. The unlock record must be dispatched before `jsonBody`.
  - The sealer's `encrypt` copies the plaintext (`new Uint8Array(data)`, `packages/shared/src/screenShareChannel.ts:714`) and never zeroes it, which breaks AC-74's "every copy" rule.
  - Fix: zero that copy in a `finally`, and zero the opener's decrypted `data` on the host.
  - `packages/shared/src/screenShareChannel.ts` is in no task's Files.
  - WebCrypto's internal copies can't be zeroed; record that as a proof limit.
- **H2. The field is under the input hook.** Placed in today's placard slot, a focused password field's `keydown` bubbles to `area`. There it is sent as key records, with length and timing on the wire and counted in receipts, and `swallowText` stops the field from receiving text.
- **H3. Keys while the helper types.** Viewer keys sent during "unlocking" interleave with the password. A held Shift changes its characters. The viewer drops input then, and the helper should release held keys before typing (T-04).
- **H4. A literal breaks old viewers.** See the `ScreenShareTypingBlock` row in section 1.
- **H5. Control mode is undefined.** Input and Unlock go only while controlling, and the host refuses `requestControl` while locked (`screenShareSession.logic.ts:1213`, "unavailable"). The spec does not say whether Unlock needs controlling, or what the panel does from view mode. Recommendation: Unlock needs controlling, and the panel shows Request control first, which the host grants by the control grant while `lockScreen` is set.
- **H6. "Leave unlocked" has no signal or carrier.** The host's `end` ignores its body (`screenShareSession.logic.ts:758`), and nothing tells the viewer that this session unlocked the Mac. The spec's state list has no "unlocked". Proposal: `live.relock: true` sent to opted-in viewers, and `end {leaveUnlocked: true}`.
- **H7. One feature covers three causes.** `lock_screen_available` stands for a missing grant, a missing link or no control grant, so a single "Turn on Can unlock" line can be wrong. The viewer can tell the browser-tab case from `installedApp`.
- **H8. Receipts leak length and timing.** `keys`, `keysBlocked` and the `input` press timings (`screenViewerMeasure.logic.ts:78-91`) go to `noteView` every 2 s and to `logs/screen-share-sessions.ndjson`. They are skipped under `lockScreen`, as section 3 describes.
- **H9. The opt-in can be dropped by the host.** A rate-limited viewport is kept as `parseViewport`'s output, without the opt-in. Extend the parser and make the opt-in sticky per session.
- **i18n.** Screen-share phrases are English only (none are in `apps/web/src/i18n/phrases/de.ts`). `retiredPhrases.test.ts` scans source for banned words, so new wording must pass it.