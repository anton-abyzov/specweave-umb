# Review: 1519 T-09 capture Mac shortcuts on the viewing Mac (PR #1101, round 2)
Verdict: ship · risk: medium · 7 files changed since round 1 · 2 findings (0 critical, 0 high, 1 medium, 1 low)
Reviewer context: new session, Claude Opus 5.5 (`claude-opus-5-5`), cross-family for GPT-6.2 Astra code

Reviewed commit `c85bb1436ff740be36898ca994439dcc8f1559b6` on `screen-share-capture-tap`, base `screen-share-apps`. Round 1 read `d1e54c828`. I read the fix diff `git diff d1e54c828 c85bb1436` (7 files, +80 −3) first, then re-read the whole capture slice. Every `path:line` below is at `c85bb1436`.

The code was exported with `git archive` to `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-2/`, and logs went to `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-2-out/`. The worker checkout was only fetched, never checked out or edited. No screen sharing session was opened, and no keyboard event was tapped. The only native tap is the fixture's null-event tap (`native/screen-control/tests/main.swift:22-24`).

## Evidence (all run in the export on M5, November 30, 2026)

| Check | Result |
|---|---|
| `bash native/screen-control/test.sh` | gate tests: 172 of 172 passed |
| `vp test run apps/desktop/src/screenShare apps/web/src/components/screenShare` | 29 files, 366 tests passed. Portable watchdog: blur 2.6 ms, stop 4.1 ms, end 3.4 ms, heartbeat expiry 17.2 ms, SIGSTOP 149.9 ms, SIGKILL 3.6 ms |
| Watchdog fixture with the real Quartz null-event tap (`SCREEN_CAPTURE_NULL_FIXTURE` built from `tests/main.swift`, `Capture.swift`, `CaptureGate.swift`) | 11 of 11 passed. blur 2.9 ms, stop 2.5 ms, end 2.4 ms, heartbeat expiry 18.6 ms, SIGSTOP inside the tap callback 130.6 ms, SIGKILL 2.3 ms, Control+Option+Escape 33.8 ms (the new key-down guard lets the fixture's fresh press through) |
| `tsc --noEmit` in `apps/web` and `apps/desktop` | both exit 0, no errors (desktop prints 3 suggestions in unchanged files) |
| Headless fixture: `vp build --config apps/web/tests/screen-share/vite.config.ts`, then `verify.mjs` | exit 0, 57 checks, `"headless": true`. Screenshots are in `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-2-out/fixture/` |
| Round-1 stall probe re-run (real `ScreenCaptureKeys`, healthy child, main thread blocked after `armed`, 10 runs each) | healthy helper killed: 60 ms 0, 90 ms 0, 110 ms 0, 150 ms 0, 250 ms 0, 500 ms 0. At `d1e54c828` it was 110 ms 5 of 10 and 150 ms 9 of 10 |
| Round-1 stall probe, more stall shapes (10 runs each) | two 150 ms stalls back to back, three 130 ms stalls back to back, and the main thread busy 55 of 56 ms for 1 s: 0 of 10 healthy helpers killed in each |
| Probe B: SIGSTOPped helper, healthy main | 15 runs: released after 104 to 138 ms, none over 200 ms |
| Probe C: SIGSTOPped helper plus one 110 ms main stall (timed from the stop, stall included) | 30 runs: median 146 ms, max 295 ms, 4 of 30 over 200 ms |
| Probe D: SIGSTOPped helper, main busy part of every ~55 ms | busy 20 of 55: 166 to 170 ms. Busy 30 of 55: 1 of 3 released (1,629 ms). Busy 40 of 55: 6 of 8 released after 1,047 to 1,261 ms, 2 never within 3 s. Release came only when a tick happened to land on time. Busy 55 of 56: 0 of 8 released within 3 s. See the medium finding |
| OS fallback, real null tap (`SCREEN_CAPTURE_NULL_FIXTURE` capture child stopped inside its callback, `--observe` pinging) | main idle: tagged nulls flow again after 129 to 152 ms (watchdog kill). Main busy 55 of 56 ms: they flow again after 1,125, 1,129 and 1,140 ms, with the helper still alive. That is macOS disabling the stuck tap |
| Round-1 delivery-order probes re-run | `needsAccess` then exit: 150 of 150 delivered as `needsAccess`. `armed`, then 40 ms later `escape`, `disarmed` and exit (the helper's real shape): 400 of 400 delivered `escape` before `disarmed`. All lines at once, then exit: 393 of 400. The other 7 lost every line to the exit and delivered a bare `disarmed`, including `armed` |
| Suggested-fix variants, tested in scratch copies of the watchdog only | see the medium finding |

The probes were scratch tests in the export and were deleted after the runs. Their output is in `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-2-out/probe.log`, `probe2.log`, `probe3.log` and `probe4.log`.

## Round 1 findings, re-verified

1. **Medium, Option+Tab while captured: fixed.**
   - `chordKey` returns early while `captured` is set (`apps/web/src/components/screenShare/screenControlInput.logic.ts:366`).
   - The hook sets the flag from `armed` (`useScreenControlInput.ts:230`) and clears it in `stopCapture` (`useScreenControlInput.ts:209`).
   - The `armed` path calls `letGo()` first (`useScreenControlInput.ts:227`), and `releaseAll` clears any half-done chord (`screenControlInput.logic.ts:510-511`). A chord that started on the DOM path therefore cannot outlive the switch.
   - The new test covers both directions (`screenControlInput.logic.test.ts:254-275`).
2. **Medium, "control is live" was page-only: narrowed as described.**
   - The main gate now also needs `viewerMenuShortcuts.keysAway(id)` (`apps/desktop/src/ipc/methods/screenShare.ts:313`). It is set only through `SCREEN_SHARE_KEYS_TO_MACHINE_CHANNEL`, which the page calls when `wantsControl` (`ScreenViewerRun.tsx:270-289`). It is cleared on the reset events (`screenViewerKeys.logic.ts:41-55`).
   - If that call fails (`shortcuts === "failed"`), the main process refuses quietly: no helper, no `disarmed` and no retry loop.
   - The remaining gap is page-side, as recorded. No new evidence.
3. **Medium, a main stall killed a healthy helper: fixed for the stall case, but the late rule has no bound on consecutive late ticks.** False kills dropped from 5 of 10 and 9 of 10 to 0 of 110 across every stall shape tried. The restart path is checked below. The new gap is the medium finding.
4. **Medium, the Control+Option+K bounce: fixed.**
   - Escape and the K toggle act only when `type == .keyDown` and autorepeat is 0. A key-up or a repeat is swallowed and returns nil (`native/screen-control/Capture.swift:45-50`).
   - The key-up of the K press that armed capture therefore no longer toggles it off.
   - After a toggle or escape, the tap is disabled, so the later key-up reaches the DOM path. There it acts only on key-down (`useScreenControlInput.ts:244-259`).
5. **Low, a tap reset let go of held modifiers: fixed for left-side modifiers.** The helper re-sends them after `reset` (`Capture.swift:32-38`), but only as left-side codes (the low finding).

## Owner safety proofs at `c85bb1436`

**1. Capture only while focused: holds.**

The page still decides control, picture focus and the setting (`ScreenViewerRun.tsx:296`, `useScreenControlInput.ts:182-183, 196`). The main process now also requires the window's shortcuts to be aside (`screenShare.ts:313`), besides key window, held view and a heartbeat under 1 s. The helper requires SpecWithCode in front, no secure input and a live lease (`CaptureGate.swift:4-6`).

The new 2 s restart goes through `startCapture`, which checks `sendShortcuts` and `pictureFocused()` again (`useScreenControlInput.ts:184-189, 195-199`). So the restart cannot arm an unfocused picture.

**2. Disarm within 200 ms on blur, Stop, End, Control+Option+Escape or a missed heartbeat: holds.**

- Fixture times are 2.3 to 33.8 ms for every trigger except SIGSTOP (130.6 ms real tap, 149.9 ms portable).
- The `until === null` check is outside the late exemption (`ScreenCaptureKeys.ts:89-93`), so a missed heartbeat still ends the helper on the next tick, late or not.
- Blur still kills from `win.once("blur")` (`screenShare.ts:342-343`).
- Stop, End and Escape blur the area, which sets `retryAt` back to infinity (`useScreenControlInput.ts:206`). The restart never undoes them.
- A `disarmed` from the old helper that arrives after `stopCapture` is dropped by the origin check (`useScreenControlInput.ts:213`).

**3. A crashed or hung helper never keeps M5's keyboard: holds when the main process is healthy, with one regression under sustained lag (medium finding).**

- With a healthy main process, a SIGSTOPped helper is released in 104 to 138 ms (probe B, 15 runs) and 130.6 ms with the real tap.
- After one 110 ms main stall, release took a median of 146 ms and up to 295 ms, and 4 of 30 runs went over 200 ms (probe C). The main process was not healthy for 110 ms of that window. The tail comes from the same rule as the medium finding: jitter after the stall can make the next tick late too, and that tick also skips the check.
- Under sustained main-process lag, the pulse watchdog no longer fires. For a hung helper, release then depends on macOS disabling the stuck tap, measured here at 1,125 to 1,140 ms with the real null tap. So the keyboard is not kept for good, but the 200 ms watchdog bound is lost.

**2 s restart and local secure input: no spin, no keyboard hold.**

- With secure input on, `renew` returns through `guard allowed() else { finish("disarmed") }` before `CGEvent.tapCreate` (`Capture.swift:73-76`), so no tap exists.
- The page gets `disarmed`, sets `retryAt` 2 s ahead (`useScreenControlInput.ts:234-237`), and the 250 ms heartbeat starts one new helper after that.
- The loop is one short-lived process every 2 to 2.25 s, with no tap and no repeated chip change (`onCapture` is `setCaptured("disarmed")` with the same value).
- `needsAccess` is delivered as its own message (`ScreenCaptureKeys.ts:50-51`), so a missing Accessibility grant does not loop. A helper can exit before its first line is read: 7 of 400 runs in the all-lines-then-exit probe, where `exit` stops the reader at `ScreenCaptureKeys.ts:30` and drops the pending lines. The page then sees a bare `disarmed` and tries once more after 2 s, and the next helper reports `needsAccess`. That case is bounded.
- A missing `keysAway` or key window makes the main process return without a helper (`screenShare.ts:320`), so nothing loops either.

## [medium] apps/desktop/src/screenShare/ScreenCaptureKeys.ts:85 the late-tick rule has no bound, so under sustained main-process lag the pulse watchdog never fires

`late` compares each tick with the previous one only (`ScreenCaptureKeys.ts:85-86`), and the pulse check is skipped on every late tick (`ScreenCaptureKeys.ts:91`). If every 25 ms tick lands more than 50 ms after the one before, every tick is late and a hung helper is never killed by the watchdog. In the app this happens while the viewer stays focused and the page keeps sending heartbeats, so `deadline()` stays non-null and nothing else ends the helper.

Evidence, with the real `ScreenCaptureKeys`:

- A SIGSTOPped child with the main thread busy 55 of 56 ms was never released within 3 s, 0 of 8 runs (probe D).
- With the real null-event tap stopped inside its callback and the same load, events flowed again only after 1,125 to 1,140 ms, when macOS disabled the stuck tap. The helper stayed alive.
- The same rule produces probe C's tail: one 110 ms stall, then a second late tick from jitter, gave up to 295 ms, with 4 of 30 runs over 200 ms.

Why it is medium, not high:

- The keyboard still comes back in about 1.1 s, through macOS's own tap timeout. A helper whose callback still runs ends itself when its lease runs out, under 1 s.
- That is the same bound round 1 accepted for a hung main process.
- A main process whose ticks are all more than 50 ms apart is degraded, not healthy. With a healthy main process, release stays at 104 to 138 ms.

The cost is that the round-1 fix turned the independent watchdog's 200 ms bound into "whatever macOS does" whenever the main process is under load.

Fix: bound the exemption without bringing back false kills. I tested two variants in scratch copies of the watchdog, never in the PR code:

| Variant | Healthy helper killed (5 stall shapes × 10 runs) | Hung, healthy main | Hung, one 110 ms stall | Hung, busy 40 of 55 | Hung, busy 55 of 56 |
|---|---|---|---|---|---|
| PR as is | 0 of 50 | max 138 ms | max 295 ms, 4 of 30 over 200 | 1,047 ms to never (2 of 8 not within 3 s) | never within 3 s |
| At most one late skip in a row (`late && !graced`) | **14 of 50** (two 150 ms stalls 3 of 10, three 130 ms stalls 10 of 10, sustained 1 of 10) | max 146 ms | max 198 ms | max 308 ms | max 508 ms |
| Count unanswered rounds: kill when 2 ticks in a row saw no pulse since the previous write, and the last pulse is over 125 ms old | 0 of 50 | max 152 ms | max 318 ms, 8 of 30 over 200 | max 173 ms | max 438 ms |

- The one-line "one skip" rule is wrong, because back-to-back stalls kill healthy helpers.
- The unanswered-rounds rule kept 0 false kills and bounded the sustained case under 450 ms. It works because pulses only answer writes, and a tick's answer is always read in the poll phase before the next tick.
- The author should choose the design. Whatever lands, add probe D (a stopped child, main busy 40 to 55 of every 55 ms) and the back-to-back stall shapes as tests.

## [low] native/screen-control/Capture.swift:34 the reset re-sends right-side modifiers as left-side keys, so they stay held on m1 (plausible)

After a `tapDisabledByTimeout` reset, the helper re-sends held modifiers from a left-only list with generic masks (`Capture.swift:34-37`).

Here is the failure. Someone holding Right Shift (or Right Option or Right Command) across the reset gets `ShiftLeft` down on m1. Their later release arrives as `ShiftRight` up, because `modifierFlags` is side-aware (`native/screen-control/main.swift:80-89`), and `Capture.swift:61` reads it. `ControlInput.key` keeps the two codes apart (`screenControlInput.logic.ts:315-345`), so `ShiftLeft` is never released. The viewer's held-key pings then keep it down on m1 until the next blur or `letGo`.

I did not reproduce this, because it needs a real tap timeout.

Fix: walk the side-aware table, `for (code, flag) in modifierFlags where held.rawValue & flag.rawValue == flag.rawValue`. `flagsState(.hidSystemState)` carries the device bits 0x02 and 0x04 used there.

## Also checked, no finding

- **Restart after a watchdog kill.** A helper that hangs every time it starts would be restarted every ~2.2 s, and each start could hold keys for up to ~150 ms before the kill. This needs a reproducible helper hang, and no such path is known. Noted, not raised.
- **`lastTick` updates from `captureReady`.** `ScreenCaptureKeys.ts:45` calls `tick()` off schedule. This only resets the reference and does no harm.
- **Fixture still drives the guarded path.** `tests/main.swift:32-34` hands `handle` a fresh `.keyDown` whose autorepeat is 0, so the escape fixture still exercises the act branch.
- **Hook test.** It moves to fake timers and restores real ones in `finally` (`useScreenControlInput.test.tsx:11, 92`). The 2 s restart is asserted by a new focus id after 2.3 s.
- **Files under 1,500 lines.** All changed files are well under the limit.

The two round-1 lows (the in-window chip and the secure-input wording) remain follow-ups, as agreed.

## Left for the owner's live check on M5

Unchanged from round 1, plus three items:

1. Press and hold Control+Option+K to turn capture on. It stays on.
2. Hold Right Command, then cause a tap reset. This is rare and hard to force. Skip it if it cannot be forced.
3. With a password field focused in another app, keep the picture focused for 10 s. Activity Monitor shows at most one short-lived `studio-screen-control` at a time, and Command+Tab stays on M5.

Nits:

- The comment at `ScreenCaptureKeys.ts:83-84` says "a stopped helper is still caught a tick later", which is true only when one late tick stands alone.
- Ending on the child's `close` instead of `exit` (`ScreenCaptureKeys.ts:30`) would let the last lines drain first.
- `pictureFocused: lease.on` still checks nothing (`screenShare.ts:315`).

## Response (fix `bfe81eb1f`, November 30, 2026)

1. Medium (the late-tick rule skips without limit): fixed with the rule this review tested. The pure `captureWatchdogTick` counts a round unanswered when no pulse arrived since the previous lease line, and kills after two unanswered rounds in a row once the last pulse is over 125 ms old; startup keeps its three seconds. The late-tick skip is gone. Unit tests cover a stopped helper on time (killed within 200 ms), a healthy helper through back-to-back stalls, a healthy helper whose one answer is read only after a late tick, and a stopped helper with every tick late (killed within 450 ms).
2. Low (a reset re-sends right-side modifiers as left): fixed. `heldModifierCodes` reads the side bits of the event flags; a family flag without a side bit still goes as its left key. Five Swift gate cases.

Checks: Swift gate 177 of 177, desktop and web screen-share 371 of 371, desktop typecheck with no errors in changed files.
