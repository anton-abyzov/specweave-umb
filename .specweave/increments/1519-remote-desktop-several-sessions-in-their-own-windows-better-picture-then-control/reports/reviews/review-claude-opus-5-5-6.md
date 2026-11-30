<!-- specweave review: reviewer=claude-opus-5-5 model=claude-opus-5-5 family=claude author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=c8231fddeedf4b7be27602834c66c399c3e4139a head=b092572e06f9f111a3a1ce3a81be83ab479aba74 at=2026-11-30T20:53:06.923Z -->
# Review: 1519 T-09 capture Mac shortcuts on the viewing Mac (PR #1101, round 3)
Verdict: ship · risk: medium · 21 files · 1 finding (0 critical, 0 high, 0 medium, 1 low)
Reviewer context: new session, Claude Opus 5.5 (`claude-opus-5-5`). Most of the code is GPT-6.2 Astra's, so that part is a cross-family review. The round-2 fixes in `bfe81eb1f` are Claude's, so for that commit this is a same-family review.

Reviewed commit `b092572e06f9f111a3a1ce3a81be83ab479aba74` on `screen-share-capture-tap`, base `main` at `daab97f1a` (#1099 squashed). Slice `git diff origin/main...b092572e0`, 21 files, +1,025 −18. Every `path:line` below is at `b092572e0`.

The code was exported with `git archive` to `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-3/src/`, with its own offline `pnpm install`. Logs are in `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1101-review-3/out/`. The worker checkout was only fetched and read. No screen-sharing session was opened, no event tap was started and no keyboard event was posted. The probe children are Node scripts that never touch input. Under the no-tap rule I did not re-run the real Quartz null-tap fixture (`SCREEN_CAPTURE_NULL_FIXTURE`) this round; its 11 of 11 is round 2's, at `c85bb1436`.

## Evidence (all run in the export on M5, November 30, 2026)

| Check | Result |
|---|---|
| `bash native/screen-control/test.sh` | gate tests: 177 of 177 passed (`out/swift.log`) |
| `vp test run apps/desktop/src/screenShare apps/web/src/components/screenShare` | 30 files, 381 tests passed. Portable watchdog: SIGSTOP 139.1 ms, SIGKILL 2.6 ms (`out/vitest.log`) |
| `tsc --noEmit` in `apps/desktop` and `apps/web` | both exit 0. Desktop prints 3 suggestions in unchanged files (`out/tsc-desktop.log`, `out/tsc-web.log`) |
| Headless fixture: `vp build --config apps/web/tests/screen-share/vite.config.ts`, then `verify.mjs` | exit 0, 57 checks, `"headless": true`, 24 screenshots in `out/fixture/` (`out/fixture.log`) |
| Merge check | see "Merge" below: the slice is patch-identical to the slice against #1099's final head |
| Watchdog probe (real `ScreenCaptureKeys`, fake child), 10 cases | all ran, see the table below (`out/probe3.log`, source `probe/probe3.test.ts`) |
| Logic trace of the low finding | `out/trace.log`, source `probe/trace.mts` |
| PR state at review time | head `b092572e0`, `MERGEABLE`. Screen control helper (macos-15), typecheck, Scripts, gitleaks, attribution and native fingerprint checks passed. The server, web and packages gates and the install-and-launch jobs were still running |

## Round 2 findings, re-verified

1. **Medium, the late-tick rule had no bound: fixed.**
   - The late-tick skip is gone. `tick` now calls the pure `captureWatchdogTick` on every tick, late or not (`apps/desktop/src/screenShare/ScreenCaptureKeys.ts:86-94`).
   - A round counts as unanswered when no pulse was read since the previous lease line (`screenCaptureKeys.logic.ts:33-34`). A kill needs 2 unanswered rounds in a row and a pulse over 125 ms old (`screenCaptureKeys.logic.ts:36`). Startup keeps its 3 s (`screenCaptureKeys.logic.ts:32`).
   - The rule rests on Node's loop order: a tick runs in the timers phase and the child's answer is read in the poll phase after it. After a stall, the first tick can therefore miss at most one answer. That is what keeps healthy helpers alive.
   - Unit tests cover the stopped, stalled, every-tick-late and startup cases (`screenCaptureKeys.logic.test.ts:50-91`).
   - Round 2's probe D now passes on the real class: a SIGSTOPped helper under a main process busy 40 of 55 ms or 55 of 56 ms is killed within 110 to 168 ms (P2b below). In round 2 that took 1,047 ms or more, or never happened.
2. **Low, right-side modifiers re-sent as left: fixed.**
   - `heldModifierCodes` maps each family flag to its side bits (`native/screen-control/CaptureGate.swift:10-25`). The bits are Shift 0x02/0x04, Control 0x01/0x2000, Option 0x20/0x40 and Command 0x08/0x10. They match the helper's own `modifierFlags` table (`native/screen-control/main.swift`, the `modifierFlags` constant).
   - The reset loop uses it (`native/screen-control/Capture.swift:33-36`).
   - The viewer accepts all four right-side codes (`packages/contracts/src/screenShare.ts:249-256`, read through `isControlKey`), so they are not dropped as unsent.
   - Five gate cases pin the mapping (`native/screen-control/GateTests.swift:75-79`).
   - Whether `flagsState(.hidSystemState)` carries the side bits on real hardware stays the owner's live check. It needs a real tap timeout.

## Merge

- `git show --remerge-diff b769974f8` lists one hand resolution, in one file: `useScreenControlInput.ts` keeps both imports, `isMacPlatform` from #1099 and `randomUUID` from this PR. Nothing else was resolved by hand.
- The PR's sorted `+`/`-` lines over the 21 files are identical before the #1099 merge (`git diff 871b6b35a bfe81eb1f`, round 2's slice plus the fix) and after it (`git diff 8bd1aa9c b769974f8`). This covers the test files I did not re-open this round (`native/screen-control/tests/main.swift`, `useScreenControlInput.test.tsx`).
- `git diff 8bd1aa9c b769974f8` (the PR after merging #1099's final head) is byte-identical to `git diff daab97f1a b092572e0 -- <21 files>` (the PR against `main`). `cmp` reports no difference.
- `main`'s copy of all 21 files equals `8bd1aa9c`'s (`git diff 8bd1aa9c daab97f1a -- <21 files>` is empty). The merge of `main` changed none of the 21 files (`git diff --quiet b769974f8 b092572e0 -- <21 files>`).
- `b092572e0` differs from `origin/main` only in the 21 files.
- Since round 2's base `871b6b35a`, #1099 added three things that meet the capture path. I checked each against it:
  - **The other-Option chord set (`chordAlt`).** `releaseAll` clears it (`screenControlInput.logic.ts:535`), and `chordKey` returns early while captured (`screenControlInput.logic.ts:378`). The armed path calls `letGo()` before `setCaptured(true)` (`useScreenControlInput.ts:228-231`). So a chord cannot outlive the switch, as in round 2.
  - **`capsEachEdge`.** On a Mac every Caps Lock edge is one lock change. The tap sends each change as a down (`Capture.swift:58`). `ControlInput.key` turns each down into one tap whatever `capsEachEdge` says (`screenControlInput.logic.ts:334-339`). The two paths agree.
  - **Helper changes (`git diff 871b6b35a 8bd1aa9c -- native/screen-control/main.swift`).** #1099 changed `postChord` so a named shortcut leaves keys the viewer holds alone, read the lock again before an app launch, and let at most one keep line wait in the queue. None of these is on the plain `key` path that captured keys take. A captured Command down, Tab, Command up arrives as three ordinary key lines, the same as from the page. One interaction is an improvement: `postChord` now reads `heldKeys`, so a named action fired while a captured Command is held keeps that Command down.

No regression from either merge.

## Watchdog probe (real `ScreenCaptureKeys`, fake child)

The fake child is a Node script. Depending on the mode, it answers each lease line with a pulse, goes "mute", answers late or never sends `captureReady`. In mute mode it stays alive and keeps reading stdin but stops pulsing, which is the shape of a helper whose run loop is stuck in a tap callback. Times are measured from the first unanswered lease line, so the last pulse was about 25 ms earlier.

| Case | Runs | Result |
|---|---|---|
| P1 mute child, healthy main | 20 | killed after 100 to 125 ms, all under 200 |
| P2 mute child, main busy 40 of every 55 ms | 8 | 110 to 111 ms |
| P2 mute child, main busy 55 of every 56 ms | 8 | 112 to 113 ms |
| P2b SIGSTOPped child, busy 40 of 55 | 8 | 110 to 166 ms |
| P2b SIGSTOPped child, busy 55 of 56 | 8 | 112 to 168 ms |
| P3 healthy idle child (no keys) for 3 s, 5 with a healthy main and 5 with the main busy 55 of 56 | 10 | killed 0 |
| P4 child never sends `captureReady`, so no lease line is ever written | 3 | kept until 3,015 to 3,017 ms after spawn (the startup bound), never earlier |
| P5 healthy child answering every line 30 ms late, plus one 200 ms main stall | 20 | killed 0 |
| P6 healthy child answering 30 ms late, no stall, 3 s | 5 | killed 0 |
| P7 logic only: ready, no writes, 60 s of ticks with a pulse from time 0 | 1 | never killed: with no write, no round counts as unanswered |

The kill bound holds under every load tried, and a helper that is not asked anything is never counted against. The steady late answers in P5 and P6 never trip it because every 25 ms window still receives one pulse. The one shape that does trip it is the low finding.

## Owner safety proofs at `b092572e0`

The PR's own lines in the 21 files are identical to round 2's slice plus `bfe81eb1f` (see Merge). Proofs 1 and 2 therefore stand as written in round 2, with the same `path:line` content (line numbers in `ScreenCaptureKeys.ts` moved with the rewrite).

**3. A crashed or hung helper never keeps M5's keyboard: now holds under main-process load too.** The pulse watchdog fires in 100 to 168 ms with a healthy or sustained-busy main process (P1, P2, P2b). Round 2 lost that bound under sustained lag. A hung main process is still covered by the helper's own lease, under 1 s, as accepted in round 1.

## [low] apps/desktop/src/screenShare/ScreenCaptureKeys.ts:86 a child hiccup just before a main stall kills a healthy helper (plausible)

Here is the failure. One answer from the helper is not read before the next tick. The cause can be a short hiccup in the child or a scheduler delay over 25 ms. That tick counts the round unanswered (`unanswered: 1`, `screenCaptureKeys.logic.ts:34`) and writes again. If the Electron main process then stalls for over 125 ms before its next poll phase, the first tick after the stall runs before the pending pulses are read. It counts a second unanswered round, finds the last read pulse over 125 ms old and kills the healthy helper (`screenCaptureKeys.logic.ts:36`).

Logic trace with the shipped function (`out/trace.log`):

- tick at 25, pulse last read at −24, previous write at 0: `{ kill: false, unanswered: 1 }`;
- tick at 230, after a 26→230 stall with the answers to 0 and 25 unread in the pipe: `{ kill: true, unanswered: 2 }`.

I did not reproduce it with real processes. P5 (an answer 30 ms late on every line, then one 200 ms stall) killed 0 of 20, because steady late answers still land one per window. The finding needs a one-off gap followed by a stall inside the same 25 ms, and both are most likely under system-wide load.

Why it is low:

- The safe direction holds: the keyboard is released, never kept.
- The page gets `disarmed`, keys fall back to the in-page path (Command+Tab stays on M5), and a fresh helper starts after 2 s while the picture keeps focus (`useScreenControlInput.ts:234-237`).
- At round 2's head `c85bb1436` this sequence was exempt through the late-tick skip. That rule could hold the keyboard without limit, so this is the accepted price of bounding it. It is not a reason to go back.

Possible fix, if it ever shows up: when a tick is late (over 50 ms since the previous one), evaluate the kill in a `setImmediate` instead of inline. The check phase runs after the poll phase in the same loop turn, so pending pulses are read first. A sustained-lag main process still reaches the check promptly, so the bound is kept. No change needed before merge.

## Also checked, no finding

- **`captureReady` calls `tick()` off schedule** (`ScreenCaptureKeys.ts:43-47`). With `lastWrite` null the round counts as answered and the first lease goes out at once. No double count.
- **A stale pulse read after a newer write** counts for the newer write. That delays a kill by at most one round (one stale answer can exist). P1 and P2 stay inside 200 ms with it.
- **Key lines do not feed the watchdog.** Only `pulse` sets `lastPulse` (`ScreenCaptureKeys.ts:48-50`). The helper pulses only from `renew` on its main queue (`Capture.swift:83`). A helper stuck in its tap callback can neither pulse nor be kept alive by its own key traffic.
- **The reset re-sends modifiers after `letGo`.** The page lets go of everything on `reset` (`useScreenControlInput.ts:228`), and the helper's re-sent downs follow on the same stream, so side-aware codes now land as fresh presses.
- **Files under 1,500 lines.** The largest changed file is `packages/contracts/src/screenShare.ts`, at 1,082 lines.
- Round 1's two lows (the in-window chip and the secure-input wording) remain follow-ups, as agreed. Round 2's remaining nits (`exit` rather than `close`, and `pictureFocused: lease.on`) are unchanged and not new.

## Left for the owner's live check on M5

Unchanged from round 2:

1. Hold Control+Option+K to turn capture on. It stays on.
2. Hold Right Command or Right Shift across a tap reset, then let go. It is released on m1. This is rare and hard to force, so skip it if it cannot be forced.
3. With a password field focused in another app, keep the picture focused for 10 s. Activity Monitor shows at most one short-lived `studio-screen-control` at a time.

Nits: the new `ScreenCaptureKeyMessage` type sits between the `ScreenShareBridge` doc comment and its interface, so that comment now documents the message type (`packages/contracts/src/screenShare.ts:1034-1039`).
