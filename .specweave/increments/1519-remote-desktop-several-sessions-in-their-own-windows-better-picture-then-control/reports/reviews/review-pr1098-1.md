# Review of SpecWithCode PR #1098, increment 1519, round 1
Verdict: fix first
Risk: high · 21 changed files · 6 findings (1 high, 3 medium, 2 low)
Reviewer context: fresh GPT-6.2-Sol session reviewing Claude Opus 5.5 work.

Reviewed `c05bd0d4882530a381d5995e50e1db6de034ee6b` on `screen-share-keys-translation`. Scope was the PR's own diff from `82fe91c3f4f8ca9dc817fda3eb5ecc71a1750d5f`, the head of stacked PR #1097.

## [high] apps/web/src/components/screenShare/useScreenControlInput.ts:73 Keepalives extend missed releases

If the viewer misses Shift-up, `heldSilently` stays true and sends an empty record every two seconds. The host resets the single five-second release timer for the entire held set each time. The same ping extends a letter with a missed key-up while a different modifier or mouse button is intentionally held. The narrower ping predicate fixes the case where a missed letter key-up is the only held input, but a stale Shift can still modify later input and a stale button can turn movement into a drag. This affects old hosts too because their parser accepts empty input records.

Re-verified with the viewer input accumulator and the host test fixture. After twelve seconds of pings, the host still tracked Shift in the first case and `KeyA` alongside a held button in the second. The helper never receives the empty records and still has its 120-second silence limit. Expire holds independently so a real button hold cannot renew an unrelated key. A missed release of the input being renewed requires evidence beyond cached down state. Keep AC-41’s ten-second intentional hold in the regression check. Supporting code: `apps/web/src/components/screenShare/screenControlInput.logic.ts:373`, `apps/desktop/src/screenShare/screenShareSession.logic.ts:1283`.

## [medium] apps/desktop/src/screenShare/screenControl.logic.ts:258 Command-up erases crash recovery before the helper releases the chord

With a prior viewer, the host receives Command-down, `KeyC`-down and then only Command-up. `HeldInput.note` deletes both keys before forwarding Command-up down the helper pipe. If the helper posted `KeyC`-down and then dies before posting the synthesized `KeyC`-up, crash recovery has no key to release. The sets can also diverge if the helper accepts `KeyC`-down separately but drops Command-down as stale and therefore rejects Command-up. The new check correctly preserves keys when Command-up is unmatched in the host's own set.

Re-verified with the host fixture's helper-exit callback after the Command-up record was forwarded. It returned to viewing and supplied no orphaned keys. The fixture verifies the missing rescue target. The resulting macOS key state follows from the helper posting order. The native gate probe confirmed that a stale Command-down and a subsequent unmatched Command-up are both rejected. Preserve rescue candidates until the helper confirms it has posted the releases. Supporting code: `apps/desktop/src/screenShare/screenShareSession.logic.ts:1275`, `apps/desktop/src/screenShare/screenShareSession.logic.ts:1365`, `native/screen-control/main.swift:324`, `native/screen-control/main.swift:410`.

## [medium] apps/desktop/src/ipc/methods/screenShare.ts:284 Subframe navigation can re-enable local Cmd+Q during control

Electron emits `did-start-navigation` for every frame. The handler discards `isMainFrame` and resets suppression even when the picture still has focus, so the viewer effect has no dependency change that would turn suppression back on. In a viewer dialog over an app window, the next Cmd+Q can reach the local quit handler. The new `keysAway` guard correctly bypasses that handler while suppression stays active.

Re-verified with the installed Electron event declaration, the shortcut controller and a fixture using the actual quit handler in direct mode. A simulated subframe navigation made a subsequent Cmd+Q invoke the local quit callback without any viewer focus change. Reset on top-level document replacement and renderer loss. Supporting code: `apps/desktop/src/screenShare/screenViewerKeys.logic.ts:41`, `apps/desktop/src/window/DesktopWindow.ts:1025`, `apps/web/src/components/screenShare/ScreenViewerRun.tsx:247`.

## [medium] apps/web/src/components/screenShare/screenControlInput.logic.ts:290 Unmatched Meta-up releases unrelated keys in the viewer

When the picture gains focus after Meta was pressed, the viewer can receive Meta-up without its Meta-down. The sweep sends synthetic key-ups for other keys still physically down, and clears them from the viewer's held set. `push` rejects the unmatched Meta-up after the sweep has already happened. The guard added to the host does not cover this path.

Re-verified with `ControlInput` using `KeyA`-down followed by unmatched Meta-up. The only emitted event was `KeyA`-up and the held set was emptied. Check that the viewer recorded the specific Meta-down before synthesizing other releases. Supporting code: `apps/web/src/components/screenShare/screenControlInput.logic.ts:301`.

## [low] apps/desktop/src/screenShare/screenViewerKeys.logic.ts:35 Shortcut listeners accumulate on the reusable app window

Normal blur or viewer close clears the set entry, but leaves both `once` listeners attached. Each focus cycle adds a new pair. When navigation fires, it leaves the accumulated renderer-crash listeners in place. The app window can stay open across many such cycles.

Re-verified with an EventEmitter fixture. Ten clean focus cycles retained ten listeners per event. Emitting navigation left all ten crash listeners attached. Remove both listeners when suppression ends and clear ownership when the contents are destroyed. Supporting code: `apps/desktop/src/screenShare/screenViewerKeys.logic.ts:46`.

## [low] apps/desktop/src/window/DesktopWindow.ts:1022 The quit integration extends a file over the 1,500-line cap

The file was already 1,716 lines on the stack base and reaches 1,720 lines at this head. `git show` and `wc -l` confirmed both counts. It is the only changed file over the cap.

## Verification

- Re-exported the full reviewed SHA to scratch and installed the frozen pnpm lockfile under Node 22. `bash native/screen-control/test.sh` compiled the helper and passed 129 of 129 gate assertions. The requested desktop, window and web test command passed 449 tests in 33 files. `git diff --check` passed. [Native output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review/native-c05bd0d488.log) · [Test output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review/screen-share-c05bd0d488.log)
- Eight offline review probes confirmed the observed behavior. The new viewer gated keys and fields for the base parser, which accepted empty keepalives. The old contract accepts arbitrary feature strings, and the new host accepted legacy chord records. The current parser rejected unknown codes, invalid optional values and more than 64 events. [Probe output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review/probes-c05bd0d488.log)
- The helper build and a native event-construction probe verified the retained numeric-pad and Fn bits on representative keys and the autorepeat field. Source and unit coverage confirmed the left/right modifier mapping, Caps Lock pair, area blur cleanup and renderer-crash reset. Physical Caps Lock behavior and Electron shortcut routing in a live session remain unverified. [Native probe output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review/native-probe-c05bd0d488.log)

## Response (fix commit `7527f06c1`, November 30, 2026)

1. High (keepalives extend missed releases): fixed on both ends. The host lets go of each letter that has had no press or repeat for 5 seconds, one by one, even while empty records keep modifiers held. The viewer lets go of any modifier or button the browser reports as up on a key, pointer or wheel event; an Option+Tab chord's Command is kept while Option is held (merged into #1099 at `24fc2d109`).
2. Medium (Command-up erases rescue): fixed. Keys pressed with Command stay as rescue targets on the host until their own release or the stale sweep.
3. Medium (subframe navigation): fixed. Only `did-navigate` (main frame, cross-document) or `render-process-gone` gives the shortcuts back.
4. Medium (unmatched Meta-up): fixed. The Command-up sweep runs only when that Command was seen going down.
5. Low (listener accumulation): fixed. Listeners are attached with `on` and removed when keys come back or a reset fires; a test toggles five times and counts zero left.
6. Low (DesktopWindow length): the file was 1,716 lines on `main` before this PR; the PR adds 4 lines (one early return). Splitting the file is out of scope here and noted as a follow-up.

Checks: desktop and web screen-share tests 322 of 322 at `7527f06c1`; after the merge into #1099, 345 of 345, Swift gate 164 of 164, headless fixture 57 of 57 (`/Users/anton/.specwithcode/m4/scratch/2026-11-30-screen-v112/fixture-apps-4/`).
