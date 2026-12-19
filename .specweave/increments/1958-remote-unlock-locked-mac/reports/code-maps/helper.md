**Helper map for 1958 (`native/screen-control`, at `08f0d1bb18`)**

**Main point:** the split can be done without changing a single existing `GateTests` case. Keep `screenBlock(_:)` returning `"locked"` for every lock-screen case at gate 2, and add the gate-3 logic beside it with defaulted parameters. I found ten hazards the spec does not cover (H1 to H10 below). The biggest are H1, H2 and H3: as specified, the helper would undo the 45 s grace, could crash before it re-locks, and could check the front app against a stale value between password characters.

### 1. Gate.swift (310 lines, Foundation only, compiled into GateTests)

**`screenBlock(_:)` at Gate.swift:75-80.** Today it returns `"locked"` unless all of these hold: the session is readable, `screenLocked == false`, on console, logged in, no saver running, and the front app is known and is not loginwindow or `com.apple.ScreenSaver.*` (`lockScreenApp`, :61-63). Otherwise it returns nil.

Change: add `func lockState(_ f: ScreenFacts) -> String?` (or give `screenBlock` a `gate: Int = 2` parameter). It returns:
- `"locked"` (hard block) when `!sessionReadable || !onConsole || !loginDone`, and also for `screenLocked == nil`. The spec does not name that case; keeping it hard is the safe choice.
- `"lock_screen"` when `screenLocked == true`, or the front app is loginwindow, or `saverRunning`, or the front app starts with `com.apple.ScreenSaver.`.
- `"locked"` for `front == nil` with the lock key false. This keeps the test at GateTests:163 true.
- nil otherwise.

`screenBlock(f)` with no gate argument must keep returning `"locked"` wherever `lockState` says `"lock_screen"`. If it does not, these gate-2 assertions break: GateTests:161, 166-168, 171-180, 187-188, 191-193, 201-202, 204, 209-218. AC-59 requires them unchanged.

**`gateDecision` at Gate.swift:114-132.** Today presses, text, steps and moves are allowed when `block(true) != "locked"`. That comparison lets legacy values such as `"browser"` pass, and the `blocks` loop at GateTests:221-227 pins it.

Change: add defaulted parameters `lockScreen: Bool = false, lockClicks: Bool = false`. When the reading is `"lock_screen"`:
- `.keyDown`, `.text`, `.gestureStep` and a plain `.move(dragging:false)` are allowed only if `lockScreen` is true.
- `.buttonDown` and `.move(dragging:true)` also need `lockClicks`.

Everything else stays as it is. Do not add `"lock_screen"` to the `blocks` array at GateTests:36, because three loops iterate it (221, 370, 392). Write new loops instead.

**`buttonsToReleaseOnLock` at Gate.swift:136-138.** Signature and tests (GateTests:233-241) stay. Only the caller changes: it must pass "refuses buttons now" and "refused buttons before", so that entering `"lock_screen"` without `lockClicks` also releases held buttons in place.

**`TypedCutoff` at Gate.swift:188-203.** No change to the struct; GateTests:435-455 stay. The caller decides when `lockSeen()` fires.

H4: "Type text…" (numbered `k`) commands are queued for the desktop. If they are allowed at `"lock_screen"`, they type into the password field. Recommendation: at `"lock_screen"`, keep refusing numbered commands, and fire `lockSeen()` on entering `"lock_screen"` as well as `"locked"`. The viewer keeps Type text off anyway (AC-73). Plain `text` events still pass.

**New pure code (Foundation only, so GateTests can compile it):**
- `unlockGateOpen(_ f: ScreenFacts) -> Bool`, the inverse gate: readable, on console, login done, `screenLocked == true`, `front == "com.apple.loginwindow"`.
- `decodeUnlockRecord(_ bytes: UnsafeRawBufferPointer, into: UnsafeMutableRawBufferPointer) -> Int?`: the fixed-length line becomes the 256-byte record. It returns the length if it is between 1 and 200, the padding is zero and the base64 is valid, else nil.
- `UnlockTyper`: a step machine with `mutating func next(_ facts: ScreenFacts) -> UnlockStep`. `UnlockStep` is `.char(i)`, `.returnKey`, `.abort("changed")` or `.done`. It calls `unlockGateOpen` before every character and before Return. This is what GateTests drives for AC-62: a facts sequence that flips mid-password, then assert no further `.char` and no `.returnKey`.
- `keyFor(scalar: UInt32, map: [UInt32: (code: UInt16, mods: UInt32)])`: a pure lookup with a stubbed map.

### 2. Actions.swift (99 lines)

- **`actionChord("lock")`** at :14 is `["ControlLeft","MetaLeft","KeyQ"]`. `screenControl.logic.test.ts:36-40` slices the table from `func actionChord` to `func actionApps`, so do not add chords in that span.
- **`actionAllowed`** at :96-99: `release_keys` always runs; anything else goes through `gateDecision(.keyDown)`. Since the new parameter defaults to false, it already refuses at `"lock_screen"`. Make that explicit anyway: `if block(true) == "lock_screen" { return false }` before the `gateDecision` call, so a later default change cannot reopen it (AC-60). GateTests:370-381 stays unchanged. Add a loop over `actionNames` asserting only `release_keys` passes at `"lock_screen"`.

### 3. main.swift (938 lines): every lock reader

- **Header comment, :12-15 and :40-46:** D-02 wording, `gate:2` and `blocked:null|"locked"` need updating to D-19, gate 3, `lock_screen` and the new lines (AC-81).
- **New globals next to `hostGate` (:111):** `lockScreenAllowed = false`, `lockClicks = false`, `unlockArmed = false` (this helper unlocked the Mac), `leaveUnlocked = false`, `unlockRun: UnlockRun?`, `lastWakeAt`.
- **`currentBlock()` at :133:** returns `screenBlock(screenFacts())`. Make it gate-aware: `hostGate >= 3 ? lockState(f) : screenBlock(f)`.
- **`block(fresh:)` at :139-163, the single choke point:**
  - :143 gives `"locked"` until `hostGate >= 2`. Keep that. `"lock_screen"` can only appear when `hostGate >= 3`, so an old host (config gate 2) still sees `"locked"` (AC-63).
  - :146-150 calls `lockSeen()` on every read that says `"locked"`. Extend the condition to `"lock_screen"` (H4).
  - :153-157 releases held buttons on entering `"locked"`. Compute "refuses buttons" as `value == "locked" || (value == "lock_screen" && !(lockScreenAllowed && lockClicks))`.
  - :158-161 emits `{"t":"gate","blocked":value}` on change. `"lock_screen"` then goes out as a distinct value. The host today maps unknown values to null (`ScreenControlHelper.ts:220-225`, `BLOCKS` at :42), so T-05 must add it there.
- **Callers of `block(fresh:)`:**

| Line | Today | Change |
|---|---|---|
| :218 `postPush` later moves | `== nil` | None. Strict at the lock screen, which is fine. |
| :482 `handleInput.allows` | `gateDecision(...)` | Pass `lockScreen: lockScreenAllowed, lockClicks: lockClicks`. Refuse every press, text and move while `unlockRun != nil` (H5). Before a press or text at `"lock_screen"`, call `wakeForLockScreen()`. |
| :509 button release point | `block(fresh:true) == "locked"` | Use "refuses buttons" (see above), so a release at the lock screen without clicks goes up at `lastPoint`. |
| :589 `config` | reads `gate` only | Also `lockScreenAllowed = hostGate >= 3 && command["lockScreen"] as? Bool == true`, `lockClicks = lockScreenAllowed && command["lockClicks"] as? Bool == true`. Absent keys mean false, so each config is a full statement. Then `block(fresh:true)`. |
| :657 `postChord` | `== nil` per press | Keep strict, but take the check as a parameter (H2). |
| :675 `runAction` | `actionAllowed` | Covered by section 2. |
| :696, :711, :713 (apps launch, activate) | `== nil` | None. |
| :884 silence timer | `block(fresh:true)` each second | None. It reports `lock_screen` transitions within 1 s. |
| :751 `tellApps` | `currentBlock() != "locked"` | Must become `currentBlock() == nil`. Once `currentBlock` can return `"lock_screen"`, this would send the app list at the lock screen and violate AC-60. |

- **`handle()` at :577-637.** `JSONSerialization.jsonObject(with: data)` at :578 makes NSString objects of every value, so the unlock record must never reach it. Add three cases:
  - `"relock"`: `releaseAll()`, then `postChord(actionChord("lock")!)`, then reply `{"t":"relock","ok":bool}`.
  - `"leave_unlocked"`: `leaveUnlocked = true`, `unlockArmed = false`.
  - `"lock_state"`: reply `{"t":"lock_state","locked":true|false|null}` from `screenFacts().screenLocked`, read without `block()`.
- **`enqueue` at :805-849** classifies lines by substring (`"t":"input"` and so on). Config, release and the three new lines are never dropped (:844). H6: a `config` with `lockScreen:false` waits behind up to 256 queued inputs, and those inputs are decided under the old `true`. Read `"lockScreen":false` at arrival, as `typing_stop` is read at :813, and set an atomic `lockScreenRevoked` flag under `queueLock`.
- **`finish()` at :784-788:** `stopping.set(); releaseAll(); exit(0)`. Callers: `drain` :854, SIGTERM :872-875, silence :882, stdin EOF :929-930. Add `if unlockArmed && !leaveUnlocked { relockNoSay() }` after `releaseAll()`. Zero and free any live unlock buffer there too.
- **Stdin reader at :900-931:**
  - It is a detached thread calling `read(0, &chunk, 16384)` into a reused `[UInt8]`.
  - Lines build in a `Data` through `append(contentsOf: chunk[...])`, which can reallocate and leave old copies in freed heap.
  - On newline, a line under `lineLimit = 128*1024` that is not empty goes to `enqueue(line)`. A longer line sets `overflow` and is dropped.
  - `line = Data()` frees the buffer without zeroing it.
  - EOF or an error sets `stopping` and dispatches `finish()`.

  Change: replace `line` with one preallocated `UnsafeMutableRawBufferPointer` of `lineLimit` bytes plus a count, so no copy is ever reallocated; build `Data` only for normal lines. At each newline, test the unlock line before `enqueue`: exact total length, and exact byte prefix `{"t":"unlock","p":"` and suffix `"}`. Base64 contains no `"`, so the match is unambiguous. If it matches:
  1. Decode the base64 by hand straight from the bytes into a `SecretBuffer` (allocate 256 bytes, `memset_s` and deallocate on every exit). Never use `String` or `JSONSerialization`. `Data(base64Encoded: Data)` also avoids `String`, but leaves a Foundation copy.
  2. `memset_s` the line buffer and the `chunk` range.
  3. Hand the buffer to main with `DispatchQueue.main.async { startUnlock(buf, at: now) }`, not through `queued`.

  A line that fails to decode is zeroed and dropped. Recommendation: still reply `{"t":"unlock","ok":false,"reason":"malformed"}` with no content, so the host's 10 s wait ends early. The words "dropped" in AC-61 allow a reply that carries nothing from the line.
- **`ready` at :934-936:** set `"gate": 3`. The host reads `(gate ?? 1) >= 2` at `ScreenControlHelper.ts:213`, so a gate-3 helper stays compatible with the old host, and that host's `config gate:2` keeps today's block.
- **SIGPIPE is ignored (:877) and SIGTERM is handled on a dispatch source (:870-876).** The host sends SIGTERM, then SIGKILL after `EXIT_MS = 1_000` (`ScreenControlHelper.ts:33,129-130`).

### 4. Unlock handler: where things go

- **State machine on main using `asyncAfter` steps, never a blocking loop (H3).**
  1. Refuse with `ok:false` if `!unlockGateOpen && !saverOrLockScreen`, with `reason: "busy"` if a run is in progress, `"stale"` if it waited more than 1 s, or `"not_lock_screen"`.
  2. `releaseAll()`, so held modifiers do not change the characters.
  3. `wakeForLockScreen()`.
  4. Poll every 50 ms, up to 2 s, until `unlockGateOpen`.
  5. One character per step, about 20 ms apart. `UnlockTyper.next(screenFacts())` decides each one, and `stopping.value` aborts.
  6. Return, which is a re-checked step like the characters.
  7. `memset_s` the buffer.
  8. Poll `screenLocked` every 100 ms for up to 5 s. If it reads false, set `unlockArmed = true`.
  9. Reply `{"t":"unlock","ok":bool,"reason"?}`. A hard 10 s timer forces `ok:false`.
- **Wake:** `import IOKit.pwr_mgt`, then `IOPMAssertionDeclareUserActivity("Persi remote input" as CFString, kIOPMUserActiveRemote, &assertionID)`, at most once a second. Call `IOPMAssertionRelease` at the end of the run and in `finish()` (AC-58: no assertion left). Put `wakeForLockScreen()` in main.swift, called from `handleInput` at `"lock_screen"` (the AC-13 amendment) and from step 3.
- **Layout:** add `asciiLayoutMap()` beside `layoutCharacters()` (:426-444), which is the template for this.
  - Call `TISCopyCurrentASCIICapableKeyboardLayoutInputSource()`, read `kTISPropertyUnicodeKeyLayoutData`, and run `UCKeyTranslate(kUCKeyActionDown)` over virtual keys 0-127 with modifier states 0, shift (`0x02`) and option (`0x08`, Carbon >> 8).
  - Keep the first hit per scalar. Do not cache it across runs.
  - TIS is main-thread only. Running everything on main covers that.
- **Characters:** decode the password with `UTF8().decode(&iterator)` over an `UnsafeBufferPointer`. This yields `Unicode.Scalar` values with no `String`. A decode error is malformed.
  - Mapped scalar: a key-down and key-up with explicit `event.flags` from the map, not `postKey` with `heldKeys`.
  - Unmapped scalar: the one-unit `keyboardSetUnicodeString` fallback from a stack tuple, like `postText` (:404-413).
- **H7, Caps Lock:** if `CGEventSource.flagsState(.hidSystemState)` contains `.maskAlphaShift`, explicit flags do not stop loginwindow from reading the real Caps Lock state. Refuse with `reason: "caps_lock"`, or let the spike settle it.
- **H8:** `postText` posts `virtualKey: 0`, which is KeyA. A secure field that reads the key code instead of the string would get `a`. AC-57's Unicode case must check this.

### 5. Re-lock and exit paths

- **How the lock chord is posted today:**
  1. `runAction("lock")` (:672) calls `actionAllowed`, then `postChord(["ControlLeft","MetaLeft","KeyQ"])` (:645-664).
  2. `chordPlan` (Actions.swift:69-86) builds up the flags.
  3. Before each own key-down, `block(fresh:true) == nil` is checked. The event is `CGEvent(keyboardEventSource:nil)` with flags `(own & ownKeyBits) | downFlags`, posted at `.cghidEventTap`.
  4. `chordReleases` lets go in reverse.
- **H1: self-relock on SIGTERM defeats the 45 s grace.** The host stops the helper with SIGTERM when a session ends, so the helper would lock at once. The host must keep the helper alive through the grace (`keep` lines; silence is 120 s, longer than 45 s), send `relock` when the grace ends, and only then stop it. Self-relock on EOF or SIGTERM is the crash failsafe. Sending `leave_unlocked` to cover the grace would leave the Mac unlocked if the host crashes.
- **H2: `say()` must not run in `finish()`.** `say()` (:113-118) calls `FileHandle.standardOutput.write`, which raises an Objective-C exception and crashes on EPIPE once the host is gone. `postChord` calls `block()`, and `block()` can call `say()`. Today `finish()` never calls `say()`. Refactor to `postChord(_ keys:, may: () -> Bool = { block(fresh: true) == nil })`. In `finish()`, pass `{ lockState(screenFacts()) == nil }` with no side effects, and do not wait for the result: SIGKILL lands after 1 s. The host's 2 s check (AC-69) covers verification.
- **H9: `unlockArmed` scope.** Set it only when this helper caused the unlock: an unlock run that returned ok, or a Return the helper posted at `"lock_screen"` followed by an unlock within 5 s. If the owner unlocks at the Mac itself, it must not re-lock on exit.
- **H10:** while an unlock run is in progress, SIGTERM's `finish()` is dispatched to main between steps. Each step must check `stopping`, zero the buffer and stop, which the asynchronous design gives.

### 6. Hazards that hit any synchronous design

- **H3:** `NSWorkspace.shared.frontmostApplication` (:125) and `runningApplications(withBundleIdentifier:)` (:126) update through main run-loop notifications. A blocking typing loop would re-read a stale front app, so AC-62's per-character check would not detect a change. `CGSessionCopyCurrentDictionary` is the only live read.
- **H5:** while an unlock run is in progress, viewer keys from `drain` would interleave with the password. Refuse presses, text and clicks while `unlockRun != nil`; releases still go.

### 7. Build and tests

- **test.sh (10 lines):**
  - Line 8 builds the helper: `swiftc -O` over `main.swift`, `Gate.swift`, `Actions.swift`, `Capture.swift`, `CaptureGate.swift`. It sets no `-target`, so it builds for this machine's macOS.
  - Line 9 builds the tests: `swiftc -parse-as-library` over `Gate.swift`, `Actions.swift`, `GateTests.swift`, `CaptureGate.swift`, all Foundation only. Then it runs `gate-tests`.
  - GateTests have no XCTest. They use `expect()` plus a `Reader` stub for the block (:18-32) and `facts()`/`session()` builders (:42-64). Nothing touches the screen.
  - A new pure `Unlock.swift` must be added to both lines. Keep TIS, IOKit and CGEvent code out of it, or line 9 needs those frameworks.
- **Release build, missed by T-04's Files:** `scripts/lib/mac-screen-control-helper.ts:44-50` lists the sources by hand and builds with `-target <cpu>-apple-macos12.0` (:22, :62). Without `Unlock.swift` in that list, the release build fails or ships without unlock. Add the script to T-04's Files.
  - The CI workflow `.github/workflows/screen-control-macos.yml` runs `test.sh` on macos-15 with a sparse checkout of `native/screen-control`. It does not build at 12.0.
  - Optional: add a `-target arm64-apple-macos12.0` build to test.sh. IOPM, TIS and `memset_s` are all older than 12.0.
- **TS tests that read the Swift sources (keep them green):**
  - `apps/desktop/src/screenShare/screenControl.logic.test.ts:25-28,79-81` reads `main.swift` between `let keyCodes` and `let modifierFlags`. Add nothing between them.
  - The same file at :30-40 and :91 reads the `actionChord` table in `Actions.swift`.
  - `apps/desktop/src/screenShare/screenShareText.logic.test.ts:26,125-128` checks `let textMaxUnits = 20` and `layoutSampleCodes` in `Gate.swift`.
- **GateTests that stay unchanged:** every case at :69-538. They need only the gate-2 default for `screenBlock` and the defaulted `gateDecision` parameters.
- **GateTests to add:**
  - `lockState` matrix: hard blocks versus `"lock_screen"`.
  - Gate 3 with and without `lockScreen` and `lockClicks`, including a drag needing `lockClicks`.
  - Actions refused at `"lock_screen"`.
  - `unlockGateOpen` cases.
  - `decodeUnlockRecord`: wrong length, length 0, length over 200, non-zero padding, bad base64.
  - `UnlockTyper` abort mid-password (AC-62).
  - `keyFor` with a stub map.
- **Capture.swift (166 lines):** the viewer-side `--capture` mode (:143-165 reads deadlines with `readLine()`). It has no lock logic and needs no change.

The host must also send the unlock line only to a gate-3 helper. An older helper would parse it through `JSONSerialization` at :578 and keep the base64 password as an NSString.