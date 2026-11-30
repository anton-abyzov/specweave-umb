<!-- specweave review: reviewer=claude-opus-5-5 model=claude-opus-5-5 family=claude author=claude depth=standard repo=. base=d41b933da0698cc530afe3eeeab2abd61a19ea61 head=c85bb1436ff740be36898ca994439dcc8f1559b6 at=2026-11-30T18:53:57.771Z -->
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
| New probe B: SIGSTOPped helper, healthy main | released after 104, 104, 109, 107 and 112 ms |
| New probe C: SIGSTOPped helper plus one 110 ms main stall | released after 152, 142, 147, 255 and 155 ms |
| New probe D: SIGSTOPped helper, main busy part of every ~55 ms | busy 20 of 55 ms: 166 to 170 ms. Busy 30 of 55: 1,629 ms, then 2 of 3 runs never released within 3 s. Busy 40 of 55: 1 of 3 released (1,261 ms). Busy 55 of 56: 0 of 3 released within 3 s. See the medium finding |

The probe file was a scratch test in the export and was deleted after the run. Its output is in `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-2-out/probe.log`.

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
3. **Medium, a main stall killed a healthy helper: fixed for the stall case, but the late rule has no bound under sustained lag.** False kills dropped from 5 of 10 and 9 of 10 to 0 of 60. The restart path is checked below. The new gap is the medium finding.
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

- With a healthy main process, a SIGSTOPped helper is released in 104 to 112 ms (probe B) and 130.6 ms with the real tap.
- A single stall adds at most one tick plus the stall itself (probe C).
- Under sustained main-process lag, the pulse watchdog no longer fires at all. For a hung helper, release then depends on macOS disabling the stuck tap. The round-1 spike measured that at 1,048 ms. So the keyboard is not kept for good, but the 200 ms watchdog bound is lost.

**2 s restart and local secure input: no spin, no keyboard hold.**

- With secure input on, `renew` returns through `guard allowed() else { finish("disarmed") }` before `CGEvent.tapCreate` (`Capture.swift:73-76`), so no tap exists.
- The page gets `disarmed`, sets `retryAt` 2 s ahead (`useScreenControlInput.ts:234-237`), and the 250 ms heartbeat starts one new helper after that.
- The loop is one short-lived process every 2 to 2.25 s, with no tap and no repeated chip change (`onCapture` is `setCaptured("disarmed")` with the same value).
- `needsAccess` is delivered as its own message (`ScreenCaptureKeys.ts:50-51`), so a missing Accessibility grant does not loop.
- A missing `keysAway` or key window makes the main process return without a helper (`screenShare.ts:320`), so nothing loops either.

## [medium] apps/desktop/src/screenShare/ScreenCaptureKeys.ts:85 under sustained main-process lag the late-tick rule turns the pulse watchdog off

`late` compares each tick with the previous one only (`ScreenCaptureKeys.ts:85-86`). The pulse check is skipped on every late tick (`ScreenCaptureKeys.ts:91`). If the main process is busy enough that every 25 ms tick lands more than 50 ms after the one before, every tick is late. A hung helper is then never killed by the watchdog.

In the app this happens while the viewer stays focused and the page keeps sending heartbeats, so `deadline()` stays non-null.

Probe D reproduces it with the real `ScreenCaptureKeys` and a SIGSTOPped child. With the main thread busy 40 or 55 ms of every ~55 ms, the helper outlived 3 s in 5 of 6 runs. With a healthy main thread, release took 104 to 112 ms.

Why it is medium, not high:

- macOS still disables a tap whose callback stops answering, at about 1 s (the round-1 spike measured 1,048 ms).
- A helper whose callback still runs ends itself when its own lease runs out, under 1 s.
- So the keyboard comes back within about a second, the same bound round 1 accepted for a hung main process.
- A main process with every tick more than 50 ms apart is degraded, not healthy, and the brief's 200 ms bound is stated for a healthy one.

The cost is that the round-1 fix weakened the independent watchdog's 200 ms bound to "whatever macOS does" under load.

Fix (one line): skip at most one round per stall, for example `const late = now - this.lastTick > CAPTURE_POLL_MS * 2 && !this.graced; this.graced = late;`.

- Pulses are read in the poll phase between two ticks, so a healthy helper under sustained lag still updates `lastPulse` and is not falsely killed.
- A hung one is caught at most one tick later than now.
- Add probe D as a test: a stopped child and a main loop busy 40 of 55 ms should be released in under about 300 ms.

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

Nits: the comment at `ScreenCaptureKeys.ts:83-84` says "a stopped helper is still caught a tick later", which is true only for a single stall. `pictureFocused: lease.on` still checks nothing (`screenShare.ts:315`).
