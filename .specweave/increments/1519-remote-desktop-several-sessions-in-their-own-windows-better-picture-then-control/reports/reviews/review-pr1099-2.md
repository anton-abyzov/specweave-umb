# Review of PR #1099, increment 1519, round 2
Verdict: fix first
Risk: high. 26 files reviewed. Six findings (1 high, 3 medium, 2 low).
Reviewer context: fresh GPT-6.2-Sol session on Codex, reviewing work written by Claude Opus 5.5 on Claude.

Reviewed commit: `24fc2d10980d791b48fd6062677ce0972478504b` (`screen-share-apps`).
Diff base: `7527f06c119ed47fb98f96145e02ded454931e7a`.

## [high] `apps/web/src/components/screenShare/ScreenViewerActions.tsx:82` Duplicate bundle IDs defeat the rendered app limit

The per-record limit accepts duplicate bundle IDs (`packages/contracts/src/screenShare.ts:388` and `:408`). The viewer forwards every decoded row to React (`apps/web/src/components/screenShare/screenViewer.logic.ts:549` and `:558`) and uses the bundle ID as the only React key. When a list update reaches keyed reconciliation, duplicate IDs can overwrite earlier entries in React's map of old children. React then loses the reference it needs to delete the earlier DOM node. The strip can retain stale buttons and their images across subsequent updates and grow beyond 40 nodes, even when each record meets every size and image limit. This can also affect a valid host with more than one running instance of an app.

Re-verified using the installed production React version (`apps/web/package.json:63`). An isolated list with two Music rows sharing a key left an obsolete Music DOM node after the model was replaced with just Notes. The production reconciler overwrites the earlier child in its map and cannot delete it. Sustained growth in the app strip is inferred from that behavior. Enforce one row per bundle ID at the sender and receiver, and test that the mounted strip stays bounded across changing lists.

## [medium] `apps/web/src/components/screenShare/screenControlInput.logic.ts:347` Physical Command can cancel the Option+Tab chord or lose its own held state

The synthetic and physical left Command share the same held-key entry (`:324–330`, `:364` and `:373–375`). While Option stays down, a physical left Command up releases the synthetic Command, but the chord marker stays set. The next Tab goes to the remote app as a plain Tab. If physical left Command stays down through Option release, the chord instead releases the physical key on the remote Mac. The merge's reconciliation also skips both Command keys while the chord is active (`:436–441`), so a lost right Command up keeps that modifier in the transmitted held state until Option is released or input is cleared.

Re-verified with the actual `ControlInput` in Node. The first sequence emitted MetaLeft up and then a bare Tab, the second emitted MetaLeft up before the next key despite the physical modifier flag still being set, and the third produced no MetaRight up when the browser reported both Command keys up. Track the synthetic hold separately and reconcile the physical keys while the chord is active.

## [medium] `native/screen-control/main.swift:194` Deferred Dock moves can override newer input

The generation advances once per input command (`:461–464`). A push and a later normal move can be in the same record. The normal move posts immediately at `:394`, then the earlier push's callbacks still pass the generation check and can move the pointer back to the edge. Likewise, a display switch or `release_keys` calls `releaseHeld` (`apps/desktop/src/screenShare/screenShareSession.logic.ts:764` and `:1336`), which sends no helper command when no key or button is held (`:1376–1381`). A pending push can then continue on the display just left.

Re-verified the viewer's adjacent-move coalescing at `apps/web/src/components/screenShare/screenControlInput.logic.ts:385–389`. An intervening key or other input keeps both moves in the batch. Re-read the native event loop and generation checks at the pinned head. Each deferred move does make a fresh lock check. Invalidate pending moves on newer pointer events within a batch and on explicit release or display change even when the held set is empty.

## [medium] `native/screen-control/main.swift:600` A reopened app loses its icon for the rest of the control session

The viewer drops the icon when an app leaves the current list (`apps/web/src/components/screenShare/screenViewer.logic.ts:549–558`). The helper remembers that bundle's icon was sent until a fresh `apps` request (`native/screen-control/main.swift:524–528` and `:565–567`), so reopening the app gives the viewer initials instead of its icon. The sender's icon ID set also grows with distinct apps encountered during one control session.

Re-verified with the actual viewer reducer using an icon-bearing list, an empty list, then the returning app without an icon. The resulting icon map was empty. Re-read the helper's subscription and send logic at the pinned head. Keep the helper's sent IDs limited to the current list and resend icons for returning IDs.

## [low] `apps/web/src/components/screenShare/screenViewer.logic.ts:539` App records still update the viewer after Stop control

The local Stop transition switches to viewing and keeps `model.actions` (`:690–695`). The app-record branch uses that property as its only admission check (`:537–549`). A delayed record from a valid host, or further records from a host that withholds the Stop acknowledgment, still pass through decoding and update the viewer's app cache while the viewer says it has stopped controlling.

Re-verified with the actual reducer. After local Stop, an incoming app record repopulated the icon map while `control.mode` stayed `viewing`. On the host, new callbacks are suppressed once control ends, but sealing already admitted app records can finish after control ends. The final send checks session identity, and the sealer preserves order, so such a record can arrive before the Stop acknowledgment (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1012–1029`, `:1347–1351` and `:1417–1426`, `packages/shared/src/screenShareChannel.ts:674–679`). Clear app state on local Stop and drop valid records that crossed the transition in flight.

## [low] `apps/desktop/src/screenShare/screenShareActions.logic.ts:43` Malformed action fields have inconsistent handling

An unknown name with an extra key is rejected (`:33–39`). A known name with an extra key still runs because the parser silently strips it (`:43–52`). Unknown names with a string `bundleId` outside the documented bundle-ID pattern are also ignored as well formed. At `apps/desktop/src/screenShare/screenShareSession.logic.ts:1325–1340` the distinction controls whether the record runs, is ignored, or ends the session with `protocol_error`.

Re-verified through the actual parser. A known Dock action with an extra Boolean field parsed as a valid Dock action. Checked the unknown branch and relay size bound separately. No viewer-supplied extra field reaches the helper. Apply the same field and bundle-ID validation before distinguishing supported and unsupported names.

## Authorization, lock and version checks

- The merge keeps feature negotiation and gate configuration together. The host reads `actions` from the helper's ready line and writes `{ t: "config", gate: 2 }` before returning the link. The native helper reads that gate on its command queue. A new viewer waits for the host's `actions` feature, and an older helper gets no named action. The host can still execute its local release-only path. `apps/desktop/src/screenShare/ScreenControlHelper.ts:161–165`, `native/screen-control/main.swift:453–469`, `apps/web/src/components/screenShare/screenViewer.logic.ts:326–330`, `apps/desktop/src/screenShare/screenShareSession.logic.ts:1333–1340`.
- No path in the diff lets a viewer that has never gained control make the host execute an action or enumerate apps. The host checks the separate control grant, waits for the helper to start and requires active control at action ingress and at helper reply dispatch. The stopped helper's stdout callbacks are suppressed. The diff introduces no agent entry point. `apps/desktop/src/screenShare/screenShareSession.logic.ts:1129–1185`, `:1263–1279` and `:1323–1351`, `apps/desktop/src/screenShare/ScreenControlHelper.ts:92–104` and `:174–177`.
- The native action entry reads the lock fresh before dispatch. App enumeration checks the lock again and deferred moves read it before posting. Activation only operates on a running regular process matched by bundle ID. Openers use fixed paths under `/System/Applications`. The async completion callbacks can report a pre-lock action after a lock transition. They do not launch another app, and the app-list refresh checks the current lock. The host does not independently recheck lock or control at the final encrypted send for replies already queued under an active grant. `native/screen-control/main.swift:188–196`, `:519–559` and `:587–606`, `native/screen-control/Actions.swift:23–28`, `apps/desktop/src/screenShare/screenShareSession.logic.ts:1012–1029` and `:1347–1351`.
- A helper queue holds at most eight pending named actions, coalesces duplicate pending `apps` requests and retains the separate release-command path. The viewer retries after an `apps` refusal followed by a live update or when control starts while the viewer already shows locked. The host refreshes displays even while locked, publishes the list on unlock, and rate-limits the refresh after a stale selection. `native/screen-control/main.swift:625–660`, `apps/web/src/components/screenShare/screenViewer.logic.ts:489–492` and `:537–547`, `apps/desktop/src/screenShare/screenShareSession.logic.ts:754–761`, `:912–914`, `:944–959` and `:1355–1372`.

## Checks

- The native helper compiled and passed 164 of 164 gate assertions. The targeted desktop and web suites passed 345 tests in 27 files. The headless fixture passed all 57 checks. The fixture build emitted Vite's large-chunk warning. [Headless fixture receipt](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-2/gpt-6.2-sol/receipt.json)
- `git diff --check 7527f06c1...24fc2d109` passed. The longest changed file is `apps/desktop/src/screenShare/screenShareSession.logic.ts` at 1,488 lines. No live screen-sharing session or full project verification was run.

![Headless fixture showing the Actions bar and apps strip](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-2/gpt-6.2-sol/control-apps-light.png)

## Response (fix commit `8d0c5c641`, November 30, 2026)

This is a merge of #1098 at `41be25a06` plus the fixes below.

1. High (duplicate bundle ids): fixed at all three hops. The helper lists one row per bundle id, the host's `parseHelperApps` keeps the first row per id (and caps at 40 after filtering), and the viewer drops repeated ids before React sees them. Tests at host and viewer.
2. Medium (physical Command inside the Option+Tab chord): fixed. While the chord holds Command, the physical Command keys are not sent, so they can neither release the chord's Command nor be released by it. Reconcile never touches Command during the chord, and Option-up ends it. Ending the chord releases only keys pressed under Command (from the #1098 fix). Test: physical Command down and up, then Tab, then Option-up.
3. Medium (deferred Dock moves override newer input): fixed. The helper bumps the push generation on every input event, not only every command. The host sends an empty input command on `release_keys`, a display change or a lock even with nothing held, which also drops pending push moves. Test for `release_keys` with nothing held.
4. Medium (a reopened app loses its icon): fixed. The helper keeps sent-icon ids only for apps in the current list, so a returning app's icon is sent again.
5. Low (app records after Stop): fixed. Local Stop drops the Actions bar and app list, and an apps or actionResult record that crossed Stop is dropped without ending the session. Test.
6. Low (malformed action fields): fixed. Every action record must have only `name` and an optional `bundleId` matching the pattern before known and unknown names are told apart. A known name with an extra key now ends the session; an unknown name with a bad bundle id is malformed. Tests.

Checks: Swift gate 164 of 164, desktop and web screen-share 354 of 354, headless fixture 57 of 57 (`/Users/anton/.specwithcode/m4/scratch/2026-11-30-screen-v112/fixture-apps-5/`). `screenShareSession.logic.ts` is 1,487 lines, and 1,491 with #1100 merged in.
