# Review of PR #1099, increment 1519, round 3
Verdict: ship
Risk: medium. 26 files reviewed. Five medium findings, three confirmed and two plausible. No critical, high, or low findings.
Reviewer context: fresh GPT-6.2-Sol session on Codex, reviewing work written by Claude Opus 5.5 on Claude.

Reviewed commit: `8d0c5c6417fe73305effe89b997b6760d5b965d4` on `screen-share-apps`.
Diff base: `41be25a0616a5eb7c7d728e61d6b1ccb83bb46e8` (#1098).

I checked the round 2 delta from `24fc2d109` first and separated the #1098 changes using `7527f06c1..41be25a06`. The findings below cite the reviewed commit. Under the sw-review rubric, critical and high findings block the ship verdict.

## [medium] `apps/desktop/src/screenShare/ScreenControlHelper.ts:117` Pending Dock moves survive release with no keys held

The host cancels a pending push with `control.link.post([])` when it has no keys or buttons held (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1373–1380`). The production adapter drops empty arrays. A push followed by Let go of all keys, a selected display change, or removal of the active display can still post its two delayed moves on the old display. Swift now invalidates the push on each event within a batch (`native/screen-control/main.swift:387–396`), and each delayed step rechecks the lock (`:188–196`). A Mac that remains locked refuses those steps.

Re-verified with the production adapter and a fake child process. A push wrote an input command and the following empty post wrote nothing. The green session test records the array in a fake adapter and never checks the pipe (`apps/desktop/src/screenShare/screenShareActions.session.test.ts:113–119`, `apps/desktop/src/screenShare/screenShareSession.testkit.ts:234–240`). Send a cancellation through the dedicated release path even with an empty held set. A helper test should assert that the command reaches stdin.

## [medium] `apps/web/src/components/screenShare/screenControlInput.logic.ts:363` Ending Option+Tab loses a physical Command hold

The physical Command down is swallowed during the chord. Option-up releases synthetic left Command and drops the chord (`:365–371`). When physical Command remains down, later reconciliation consumes the aggregate `metaKey` flag only to skip release. It never restores a missing Command hold (`:459–466`). The next shortcut can arrive as unmodified input.

Re-verified both physical Command sides through the actual `ControlInput` using the hook's order of reconciliation followed by key processing (`apps/web/src/components/screenShare/useScreenControlInput.ts:188–196`). In both cases the output ends in synthetic Command-up followed by a bare C even though the browser still reports Command held. The round 2 down-then-up case is fixed. Track the two physical holds separately from the synthetic hold and transfer the active hold at chord exit. Releasing focus or control should clear both kinds of hold.

## [medium] `native/screen-control/main.swift:358` The native helper still releases keys held before Option+Tab

The #1098 viewer bookkeeping carried into the new chord preserves a letter already held before synthetic Command (`apps/web/src/components/screenShare/screenControlInput.logic.ts:326–334`, `:347–350`, `:365–369`). Swift still releases every held non-modifier on either Command-up (`native/screen-control/Gate.swift:125–130`). The host's held model records only the transmitted events (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1298–1306`), so the viewer and host keep treating the pre-held key as down after Swift posted its release.

Re-verified the viewer output with KeyA held before Option+Tab. Option-up emits Tab-up and Command-up and leaves KeyA down. Re-checked Swift's recursive release path and the passing native assertion that a Command-up with KeyA in the held set returns KeyA (`native/screen-control/GateTests.swift:185–191`). The native fallback needs to distinguish keys first pressed under Command and account for the last Command release, or negotiate which peer handles the fallback.

## [medium] `native/screen-control/main.swift:524` Named actions share one lock check across multiple dispatches

Plausible lock-transition race. The helper takes one fresh lock reading at action entry. A named shortcut then makes separate HID posts for each down and up without a fresh check on the later downs (`:493–513`, `:533–535`). App activation also follows the scan of running apps and sends separate unhide and activate requests (`:548–555`). The existing ordinary key-down path reads the lock at each press (`:442–448`, `native/screen-control/Gate.swift:109–114`).

Re-verified the dispatch paths and gate tests. A Mac already locked at action entry refuses the action. The gap is a lock after the entry check, with remaining dispatches still possible. The tests cover the decision and action table but do not exercise this timing (`native/screen-control/GateTests.swift:193–205`). No live boundary crossing or remote unlock was observed. Recheck before each new press or foreground operation and still match releases to every press already posted.

## [medium] `apps/web/src/components/screenShare/screenViewer.logic.ts:549` App updates have no inbound queue limit

Plausible viewer availability issue. The new app stream can arrive without receipt pacing. The viewer caps retained app rows at 40, bounds encoded icons at 16 KiB each and screens their PNG dimensions before rendering. Those checks run after decryption. Binary arrivals enter a serial Promise queue, with each callback retaining its bytes (`apps/web/src/components/screenShare/screenShareClient.ts:144–145`, `:219–220`, `:357–370`). There is no bound on aggregate pending bytes or record count in that queue. Stop control joins the same queue (`:172–174`), so a backlog can delay it.

Re-verified the limits and queue on both sides. The relay bounds each message and its own socket send buffer (`apps/server/src/screenShare/ScreenShareRelay.ts:435–455`), which does not count bytes already delivered to the viewer's JavaScript queue. The honest host sends only one outstanding picture (`apps/desktop/src/screenShare/screenShareSession.logic.ts:931–932`), whereas the new app branch has no corresponding flow control. The queue predates this PR and a hostile host could ignore picture pacing too. No memory exhaustion was measured. Bound queued binary bytes at the viewer, closing on overflow to preserve sealed-record order.

## Authorization and round 2 closure

- View permission alone cannot run a named action or start app enumeration. First control uses the independent grant or an authenticated answer on the host. Action dispatch requires an active helper link, and app and action replies require both active control and a prior action. The stopped adapter suppresses replies. The diff adds no agent entry point. See `apps/desktop/src/screenShare/screenShareSession.logic.ts:1130–1147`, `:1171–1187`, `:1275–1280`, `:1323–1351` and `apps/desktop/src/screenShare/ScreenControlHelper.ts:174–177`.
- The round 2 duplicate-row issue is fixed in the helper, host parser and viewer before React. The icon cache follows the current list on both sides, so an app that leaves a published list can receive its icon again when it returns. The host parser reserves an ID before it checks the name, but the bundled producer emits one row per ID and always gives it a string name. See `native/screen-control/main.swift:591–609`, `apps/desktop/src/screenShare/screenShareActions.logic.ts:66–94` and `apps/web/src/components/screenShare/screenViewer.logic.ts:557–572`.
- Local Stop clears app state immediately in the reducer. An in-flight controlling status and app list do not bring it back. Known and unknown action names now share the same field checks. The fixed shortcut and system-app table accepts no viewer-supplied path, and activation uses a running regular app. See `apps/web/src/components/screenShare/screenViewer.logic.ts:510–518`, `:543–548`, `:704–710`, `apps/desktop/src/screenShare/screenShareActions.logic.ts:33–62`, `native/screen-control/Actions.swift:8–27` and `native/screen-control/main.swift:548–555`.
- This review covers the #1099 slice of 1519. It supplies no live macOS evidence for keyboard capture, shortcut delivery, or Dock behavior. The separate input source comparison (AC-46) is absent from the reviewed slice, so this report does not close that acceptance criterion.

## Checks

- Native helper compilation and gate tests passed 164 of 164. The targeted desktop and web suites passed 354 tests in 27 files. The isolated headless fixture passed 57 checks. Its build emitted Vite's large-chunk warning. [Fixture receipt](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-3/gpt-6.2-sol/receipt.json)
- Isolated checks exercised the production adapter and viewer reducer without opening a real session. [Check output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-3/gpt-6.2-sol/isolated-checks.txt)
- `git diff --check 41be25a06...8d0c5c641` passed. All 26 changed files are under 1,500 lines. The longest is `apps/desktop/src/screenShare/screenShareSession.logic.ts` at 1,487 lines. No full project verification or live screen-sharing session was run.

![Headless fixture showing the Actions bar and open apps](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-3/gpt-6.2-sol/control-apps-light.png)

## Response (merge `a65849a47`, fix `412782049`, November 30, 2026)

1. Medium (pending Dock moves survive a release with nothing held): fixed. The helper adapter now writes empty input commands; the helper bumps its push generation for every command, so the empty command drops the remaining moves. Viewer pings are no longer written to the helper, so a ping does not cut short a push. New adapter test checks the empty command reaches stdin.
2. Medium (ending Option+Tab loses a physical Command hold): fixed. Physical Command keys pressed during the chord are tracked. At Option-up a held Left Command keeps the chord's Command held; a held Right Command goes down before the chord's Command goes up, and the keys pressed under Command stay for that Command's key-up. A Command whose key-up was lost during the chord (browser flag up) is not kept. Tests cover both sides and the lost key-up.
3. Medium (helper releases keys held before Option+Tab): fixed by merging #1098's round-3 fix (`6a840686d`): the helper releases only keys first pressed under Command, once no Command is left.
4. Medium (named actions share one lock reading): fixed. A named shortcut reads the lock before each press, stops pressing on a lock and lets go only of keys that went down; it reports not done. App activation reads the lock before unhide and before activate.
5. Medium (viewer inbound queue has no bound): follow-up. The queue predates this PR, and the honest host sends one app list per change, capped at 40 rows with 16 KiB icons.

Checks: Swift gate 166 of 166, desktop and web screen-share 353 of 353, typechecks with no errors in changed files, headless fixture 57 of 57 (`/Users/anton/.specwithcode/m4/scratch/2026-11-30-screen-v112/fixture-apps-7/receipt.json`).
