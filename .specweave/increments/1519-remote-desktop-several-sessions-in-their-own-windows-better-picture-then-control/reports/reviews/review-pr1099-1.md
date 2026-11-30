# Review of SpecWithCode PR #1099 for increment 1519, round 1
Verdict: fix first

GPT-6.2-Sol on Codex reviewed Claude Opus 5.5's changes at `20b27f2d925c47ec755a5723efdafef8ca797629`. The scope was the 25-file diff from the stacked base `c05bd0d4882530a381d5995e50e1db6de034ee6b`. Findings total 0 critical, 1 high, 4 medium and 3 low.

## [high] apps/web/src/components/screenShare/screenViewer.logic.ts:508 accepts and retains unbounded app icon data

An authenticated host can exhaust viewer resources through the new app-list path. The viewer schema accepts any array length and any string lengths (`packages/contracts/src/screenShare.ts:380` and `:394`). Every update copies the full icon cache and adds new entries at `screenViewer.logic.ts:509–513`. Entries survive after the corresponding apps disappear, and the viewer mounts a button per entry in the latest list. It also hands each icon to the image decoder at `apps/web/src/components/screenShare/ScreenViewerActions.tsx:78–98` without checking its decoded dimensions. The CSS controls the displayed size.

Re-verified both boundaries. The genuine helper path limits app count and encoded icon size at `apps/desktop/src/screenShare/screenShareActions.logic.ts:44–62`, and Swift produces 32 px images. The relay's per-message ceiling at `apps/server/src/screenShare/ScreenShareRelay.ts:435–448` cannot bound cumulative viewer memory or decoded image size. `actionResult` replaces one prior result, so it has a per-record string limit gap. The viewer clears the icon cache when it receives the end-of-control state at `screenViewer.logic.ts:488–490`. This resource growth occurs during a single control period. Apply receiver-side limits before decoding and rendering, including count, identifiers, names, encoded bytes and decoded dimensions. Bound the cache by entry count and bytes, and test that those limits hold when the app list changes.

## [medium] apps/desktop/src/screenShare/screenShareSession.logic.ts:904 skips display recovery while the lock placard is active

If the selected display is removed while the placard is active, unlocking leaves the viewer on the placard. The host skips display discovery at line 904 and keeps requesting the removed display. Capture returns `none` for that display, which takes the early return at lines 945–950. The viewer can recover by manually selecting a remaining display or reconnecting. A related race occurs if the viewer clicks an unplugged display while the refreshed list is in flight. The host has already replaced the list at line 1345 and ends the session at lines 749–751.

Re-verified the missing-display returns in both capture backends at `apps/desktop/src/screenShare/ScreenCapture.ts:112–113` and `:142–150`, their mapping to `none` at `apps/desktop/src/screenShare/screenCapture.logic.ts:114–124`, and the display picker at `apps/web/src/components/screenShare/ScreenViewer.tsx:307–321`. The hot-plug test at `apps/desktop/src/screenShare/screenShareActions.session.test.ts:130` covers only unlocked removal. Refresh the internal display selection while locked, keep the placard until capture confirms unlock, and handle requests for a just-removed display by returning the current display state.

## [medium] native/screen-control/main.swift:187 posts delayed pointer motion without rechecking the lock

An edge push schedules two more HID moves. Those callbacks check for shutdown and held buttons, then post using the original coordinates. A lock transition between moves leaves the remaining motion eligible to post at the lock screen. A newer move or an explicit release while control continues also leaves those callbacks eligible to move the pointer back to a stale position.

Re-verified that the original input passes its gate at `native/screen-control/main.swift:379–384` and that `postMove` posts directly at line 179. The callbacks at lines 187–189 have no lock or freshness check, and the release handler at lines 456–467 does not cancel them. This establishes that the helper attempts to post the moves during the transition. Observable cursor motion on a locked Mac was unverified. Recheck the lock with a fresh read before each delayed post and cancel pending pushes on newer motion or release.

## [medium] native/screen-control/main.swift:615 lets named actions bypass the helper's input queue cap

The helper caps queued `input` lines and reserves additional room for releases. Named actions enter the same FIFO outside that cap. If AppKit work stalls the main queue, actions continue to accumulate on the pipe reader. Later actions eventually expire and still occupy the queue until drained. Held-key releases can wait behind that work.

Re-verified the host's shared input rate check at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1315–1321`, the helper's input-only cap and unconditional action enqueue at `native/screen-control/main.swift:615–627`, and the FIFO removal and late stale check at lines 635–646. The rate check slows arrivals, and the actual backlog under an AppKit stall remains plausible. Apply a hard cap to queued actions, coalesce repeated app-list requests, and reserve room and precedence for release commands.

## [medium] apps/web/src/components/screenShare/screenViewer.logic.ts:493 can leave the Actions bar or app list empty after a lock during control startup

The viewer subscribes only when it handles a controlling-state record. If the first controlling state arrives while the placard is active, it skips creating the bar and sending the apps request. If the first request was sent just before the lock, the host or helper can refuse it while the viewer still marks the subscription as initialized. A later live state clears the locked flag without subscribing or retrying.

Re-verified `screenViewer.logic.ts:372–430` and `:487–507`, the host early return at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1317–1321`, and the helper gate before `appsWanted` at `native/screen-control/main.swift:504–513`. The host begins control after an asynchronous helper start at `screenShareSession.logic.ts:1244–1270`, and unlock only produces another controlling-state message when the helper's control block state changes. The skipped-request case can therefore depend on unlock record ordering. A refused first request has no retry under either ordering. Start or retry the subscription when the viewer becomes live and unlocked with control, and track initialization separately from receipt of the first app list.

## [low] native/screen-control/main.swift:523 and :533 report success without confirming the intended app operation

The running-app lookup limits the selected URL to a regular app observed running. The subsequent `NSWorkspace.openApplication` may launch it again if it quits between lookup and the open operation. The result checks the frontmost bundle identifier, so it cannot distinguish the original process from a replacement. The fixed Mission Control and Apps paths come from `native/screen-control/Actions.swift:23–28` and carry no viewer input. The helper reports success as soon as it requests either launch, even when the asynchronous launch fails.

Re-verified the system app launch and immediate success at `native/screen-control/main.swift:519–524` and the running-app lookup, launch and delayed check at lines 526–539. A real quit during that window was unverified. Report the outcome from the system app launch completion. Activate the selected running instance, report failure when it terminates and compare the original PID when determining success.

## [low] apps/desktop/src/screenShare/screenShareSession.logic.ts:1310 ends the session on an unknown action name

The keyboard and apps design, AC-50, calls for ignoring an unknown name. The PR instead puts unknown names and malformed payloads on the same `protocol_error` path, as described in the review brief. A future action added under the same feature flag can end a session with this host.

Re-verified the allow-list check at `apps/desktop/src/screenShare/screenShareActions.logic.ts:27–39` and the explicit session-close assertion at `apps/desktop/src/screenShare/screenShareActions.session.test.ts:100–108`. Reconcile AC-50 with the chosen rule. Ignore well-formed unknown names as specified, or use a new feature revision for additions and document the strict rule.

## [low] apps/desktop/src/screenShare/screenShareSession.logic.ts:828 advertises actions with an older helper

The announcement depends on the presence of control dependencies. The host accepts the stacked base's helper because it reports the same `gate: 2` readiness and the control link has no action-capability check. In a development checkout retaining that helper binary, ordinary input works while the viewer receives neither an app list nor action outcomes.

Re-verified the separate development binary path at `apps/desktop/src/screenShare/ScreenControlDeps.ts:26–34`, the host's readiness branch at `apps/desktop/src/screenShare/ScreenControlHelper.ts:148–158`, and the base helper's command switch and ready event at `native/screen-control/main.swift:424–443` and `:565` in `c05bd0d48`. The normal packaged helper ships with its matching host. For mixed builds, negotiate actions with the helper or require a rebuild before advertising the feature.

## Checks

- The native helper built and passed 164 of 164 gate assertions. The desktop and web screen-share suites passed 334 tests across 27 files. The headless browser fixture passed 57 checks, including standard Option+Tab release and the app strip. Evidence is in [receipt.json](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review/receipt.json).
- The sealed action path reaches the helper only with control on and a live link. Apps and action results require control on and a previously accepted action. The separate control grant remains in `apps/desktop/src/screenShare/screenShareSession.logic.ts:1120–1156`. The diff adds no agent entry point or changes to server routing. An old viewer sends no action, and a new viewer requires the host's `actions` feature before it sends one.
- Normal Option release sends MetaLeft up at `apps/web/src/components/screenShare/screenControlInput.logic.ts:323–329`. Blur, page hiding and hook cleanup release held input at `apps/web/src/components/screenShare/useScreenControlInput.ts:180–190` and `:205–225`. Host and native cleanup cover control teardown. No stuck Command was found on those paths. The queued-release concern is covered above.
- `git diff --check` passed. The longest changed file is `apps/desktop/src/screenShare/screenShareSession.logic.ts` at 1,468 lines. No live screen-sharing session was opened.

![Headless fixture showing the Actions bar and app strip](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review/control-apps-light.png)


## Response (fix commit `bed863983`, November 30, 2026)

1. High: fixed. The contract bounds an apps record (at most 40 apps, bundle id pattern, names at most 80, icons at most 16 KB of base64); a record past that ends the session. The viewer keeps icons only for apps in the current list and only PNGs whose header says at most 64 px a side, checked before any decode. Tests cover a 4000 px header, a non-PNG, a quit app's icon and 41 apps.
2. Medium (display while locked): fixed. Displays are rechecked while locked; the list goes out with the picture on unlock. A pick of a display just removed resends the list (rate-limited) instead of ending the session. Tested.
3. Medium (delayed push moves): fixed. Every command bumps a generation; a push's later moves are dropped when it changed, and each reads the lock fresh.
4. Medium (action queue): fixed. At most 8 actions wait; a second `apps` request is not queued. Releases keep their own room. Smoke run: 12 `apps` requests gave 2 replies.
5. Medium (apps after a lock at control start): fixed. The viewer tracks `asked`, asks when it can act (control record or a live state), and asks again after an `apps` refusal. Tested both orderings.
6. Low (launch results): fixed. Mission Control and Apps report from the launch completion; `activate` never launches, only unhides and activates that running process, and reports by process id.
7. Low (unknown names): fixed per AC-50. A well-formed unknown name with only `name` and `bundleId` is ignored; anything else malformed still ends the session.
8. Low (older helper): fixed. The helper's ready line says `actions: true`; without it the host answers every action with `ok: false`.

Checks: Swift 164 of 164, desktop and web 471 tests, headless fixture 57 of 57 (`/Users/anton/.specwithcode/m4/scratch/2026-11-30-screen-v112/fixture-apps-3/`).
