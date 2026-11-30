# Review of PR #1099, increment 1519, round 4
Verdict: ship

Risk: medium. 27 files reviewed. Four medium findings. Zero critical, high or low findings.
Reviewer context: fresh GPT-6.2-Sol session on Codex reviewing work written by Claude Opus 5.5 on Claude.

Reviewed `4127820494a26010cdd02d2fc1a3d978d6c7f983` (`screen-share-apps`), stacked on `6a840686d8df0564f1f1537539d5f97e8c4f657e` (#1098). Read `8d0c5c641..412782049` against the upstream delta `41be25a06..6a840686d`, then reviewed `6a840686d...412782049`. Citations refer to the reviewed commit.

## [medium] `apps/web/src/components/screenShare/screenControlInput.logic.ts:397` Option-up can omit the Command release used to commit the app switch

Press Option+Tab, press and hold left Command, then release Option. The viewer sends no event at Option-up, so the target gets no Command release to commit the app switch before the next shortcut. With right Command held, the viewer sends right Command-down before left Command-up. The helper forms flags from keys it still holds, so both events keep the Command flag (`native/screen-control/main.swift:147`, `:365`). The docs promise that Option-up picks the app and that a physical Command hold is preserved (`docs/studio/screen-sharing.md:209`). At chord entry with both Option keys down, the translation also releases only the selected Option (`apps/web/src/components/screenShare/screenControlInput.logic.ts:375`, `:382`). The translated Tab then carries Option as well as Command.

Re-verified through the exported `ControlInput` in the hook’s reconciliation order (`apps/web/src/components/screenShare/useScreenControlInput.ts:190`). Left Command takeover emitted an empty Option-up sequence. Right takeover emitted right down then left up. Holding both Options sent Tab-down with right Option and left Command still held. The event sequences are confirmed. The resulting WindowServer switcher behavior was not observed live. Give the target distinct transitions to commit the switch and restore the physical modifier state. [Probe output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/review-probes.log)

## [medium] `apps/desktop/src/screenShare/screenShareSession.logic.ts:1302` Held-key pings keep the session alive but let the helper time out

The viewer sends an empty record every two seconds while a silent key or button is held (`apps/web/src/components/screenShare/useScreenControlInput.ts:79`, `apps/web/src/components/screenShare/screenControlInput.logic.ts:72`). The host renews its held-state timeout but skips sending the empty record to the helper. The native watchdog still exits and releases the key about two minutes after the last pipe command (`native/screen-control/main.swift:46`, `:470`, `:722`). At that point the viewer falls back to viewing even though the held input was still live. The adapter already skipped empty records before this PR. The new host check retains that behavior after the adapter starts using empty commands to cancel Dock pushes. This is the same watchdog issue independently reported in #1098 round 4.

Re-verified with 122 seconds of virtual time through the real host session. The host accepted every ping, made no release and forwarded only Shift-down. Delivering the helper exit callback returned the viewer to `viewing` with `unavailable` (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1405`). The bundled helper’s watchdog was verified in source. A heartbeat command that renews the watchdog without invalidating a Dock push would let the two mechanisms coexist. [Probe output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/review-probes.log)

## [medium] `native/screen-control/main.swift:525` A named shortcut posts an up for a key the viewer still holds

The host accepts named actions while control is active and does not require the held set to be empty (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1329`). A left Command-down followed by the Spotlight action makes the helper post another left Command-down, then a left Command-up with the Command flag clear. The helper’s ordinary held-key set still says left Command is down, so the following ordinary key gets a Command flag. The action has sent conflicting key state to the target.

Re-verified with the exported Swift `postKey` and `postChord` functions using an event recorder in place of macOS event posting. The recorder saw the duplicate Command-down, the action’s Command-up and a later C-down with Command set. The probe exercised the accepted input/action ordering directly. Canvas blur normally sends releases before a toolbar click (`apps/web/src/components/screenShare/useScreenControlInput.ts:208`). Preserve already-held keys across the named action at the helper boundary. [Probe output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/native-probe.log)

## [medium] `native/screen-control/main.swift:559` System-app launches can reach AppKit after a lock

Mission Control and Apps use the lock reading from action entry (`native/screen-control/main.swift:542`), then resolve a system path before requesting launch (`:554`). If the Mac locks after the entry reading, the helper still calls `openApplication`. Named shortcut presses, unhide and activate now recheck at their own dispatch sites (`:518`, `:572`, `:574`). This branch is the remaining gap in the round-three lock finding.

Re-verified by running the exported Swift `runAction` with AppKit calls replaced by stubs. A lock introduced during path lookup left the initial reading as the sole check and recorded a Mission Control open request. The dispatch gap is confirmed. AppKit’s behavior on a real locked Mac remains unverified. Read the lock again immediately before `openApplication`. [Probe output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/native-probe.log)

## Round-three dispositions

- An empty release reaches the production adapter as a separate input command (`apps/desktop/src/screenShare/ScreenControlHelper.ts:118`). Swift advances the push generation when it handles that command and delayed moves check that generation before posting (`native/screen-control/main.swift:477`, `:196`).
- Physical Command survives chord exit on either side. The viewer clears an unreported Command-up when the aggregate flag clears. Its wire output still lacks a complete release for app selection when Command survives, as described above.
- A key held before the chord survives its end in both models. A simulated lock between synthetic Command-down and Tab-down dropped the Tab press, released the synthetic Command, preserved the pre-held KeyA and left the next plain Tab unmodified. See `apps/web/src/components/screenShare/screenControlInput.logic.ts:329`, `native/screen-control/main.swift:370` and `native/screen-control/Gate.swift:129`. [Viewer probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/review-probes.log) · [Swift probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/native-probe.log)
- A named shortcut that locks between presses now releases the action’s posted downs and reports failure. The Swift recorder confirmed a Command-down followed by Command-up, with no Space event. The overlapping held-key case still produces a duplicate down and an early up, as described above. The fresh lock checks before unhide and activate are in place.
- The unbounded viewer inbound queue is still a follow-up. Binary callbacks retain the record in the serial Promise chain, and Stop joins that chain (`apps/web/src/components/screenShare/screenShareClient.ts:145`, `:173`, `:219`). That queue predates this PR. The updated helper only sends changed app lists and the lists are bounded. No memory exhaustion was measured.

## Authorization and coverage

The action is still carried on the sealed channel. The host requires the independent control flow and an active helper before dispatch (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1130`, `:1171`, `:1319`). The new action paths use a fixed shortcut or system path, or a bundle ID resolved against running regular apps (`native/screen-control/Actions.swift:7`, `:23`, `native/screen-control/main.swift:565`). The slice adds no agent entry point or capture gate change. The input-source comparison from AC-46 is outside the reviewed slice.

- Exact-head export passed 353 focused desktop and web tests in 27 files, 166 Swift gate checks and eight no-agent-path checks. [Desktop and web](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/focused.log) · [Swift](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/swift.log) · [No agent path](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/no-agent-path.log)
- The headless fixture passed 57 checks. Vite emitted a large-chunk warning. [Fixture receipt](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/fixture/receipt.json) · [Build log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/fixture-build.log)
- Both diffs passed `git diff --check`. All 27 files in the PR slice are under 1,500 lines. The longest is `apps/desktop/src/screenShare/screenShareSession.logic.ts` at 1,483 lines.
- The checks used an archive of the reviewed commit with copied dependencies. Live macOS shortcut delivery, actual Dock behavior and full-increment verification were outside this run. No live screen-sharing session or native event injection was used.

![Headless fixture showing the Keys bar and open apps](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-4/fixture/control-apps-light.png)

## Response (`871b6b35a` merge, fix `550adf447`, November 30, 2026)

1. Option-up omits the commit: fixed. Option-up always sends the chord's Command-up, which picks the app, then sends a held physical Command down again. Option+Tab with both Options held lets go of both, so Tab goes under Command alone. Tests cover both Command sides and both Options.
2. Pings let the helper time out: fixed by the #1098 merge. A ping writes `{"t":"keep"}`, which renews the idle deadline and leaves an edge push alone. None is written with nothing held, and at most one waits in the helper queue.
3. A named shortcut posts an up for a key the viewer holds: fixed. A key of the shortcut that the helper already holds is neither pressed again nor let go, and its flag stays on every event of the shortcut.
4. System-app launch after a lock: fixed. The lock is read again right before `openApplication`.

Also from #1098 round 5, fixed here: a Windows or Linux viewer sends one Caps Lock tap per change (only the down edge counts). Keep lines are coalesced in the helper queue, so they never take room that a release needs.

Checks: Swift gate 166 of 166, desktop and web screen-share 357 of 357, typechecks with no errors in changed files, headless fixture 57 of 57 (`/Users/anton/.specwithcode/m4/scratch/2026-11-30-screen-v112/fixture-apps-9/receipt.json`).
