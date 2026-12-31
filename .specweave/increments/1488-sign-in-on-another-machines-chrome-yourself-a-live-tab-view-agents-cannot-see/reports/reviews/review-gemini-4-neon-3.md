<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=2ad023cb2656eb2a177491facf73d06cfdbc7cd3 at=2026-12-29T06:55:50.450Z -->
# Review: 1488 Person-only sign-in view and crash-safe holds (PR #2218, round 3)
Verdict: fix first · risk: high · 3 files since r2 (28 total) · 3 findings (1 blocker, 2 high)
Reviewer context: new session (Gemini 4 Neon on Antigravity, read-only against 2ad023cb2656eb2a177491facf73d06cfdbc7cd3)

## Scope and verification

- **Reviewed commit**: `2ad023cb2656eb2a177491facf73d06cfdbc7cd3` (PR #2218, base `origin/main`, diff since round 2 `046211b5b0..2ad023cb26`: 3 files, +158 / -26) in `repositories/anton-abyzov/specwithcode`.
- **Verification mode**: Read-only code audit (`git diff 046211b5b0 2ad023cb26`, `git diff origin/main...2ad023cb26`, `git show 2ad023cb26:<path>`), plus live execution in Node v22.20.0 against unmodified `2ad023cb26` copies of `personHolds.ts`, `relayHello.ts`, `relayHub.ts`, `signInView.ts`, `pageScripts.ts`, and `seal.ts` exported to scratch (no repository files modified; `git status` clean).

## State of round 2 findings

1. **Session-change reconnect persists `personUnsure`/`sessionId` before `sweep()` finishes** — **Resolved** (`ran`). `relayHub.ts:598-605, 1197-1204` saves `personAside` (`above: 0`) before `sweep()` runs and deletes it only synchronously with `setAside()`. An interrupted `s1 -> s2` sweep (socket drop or service restart) still sets aside all tabs on the next connect (`visible: []`).
2. **`emitHeld("reconnected")` runs `teardown` before `sweep()` finishes; releasing closed opener leaks opener-less popups** — **Resolved** (`ran`). `personAside` (`above: held`) is written before `emitHeld` and stays in `person-holds.json` after `teardown` releases `held`, so an interrupted sweep still sets aside the opener-less popup on reconnect (`visible: [1]`).
3. **Done while away locks out tabs on Chrome restart / same-session newer tabs** — **Partially resolved** (`ran`). Clean Done-while-away (including Done followed by a service crash) now gives back all tabs in `"s1"`, `"s2"`, and sessionless reconnects (`visible: [1, held, held + 5]`). However, an interrupted `sweep()` before Done leaves stale `personAside` that still locks out tabs or the whole browser (**New Finding 3**), and Done while connected with an unreported popup triggers an infinite synchronous loop (**New Finding 1**).

## New findings

1. **[blocker]** Infinite synchronous loop between `holdPopups` and `latePopup` freezes the entire server process and hammers `fsyncSync` when `Done` runs with an unreported popup — `apps/server/src/browserExtension/relayHub.ts:1154-1159, 1171-1182`, `apps/server/src/browserExtension/signInView.ts:763-768, 776, 835-839, 939-947` (`ran`)
   - **Concrete steps**:
     1. Open a sign-in view (`mainTab = 101`).
     2. An OAuth popup (`tabId = 106`, `openerTabId: 101`) exists in Chrome without being in `personTabs` yet (e.g., opened during a brief disconnect whose `sweep()` failed or had not finished, or opened right before clicking Done before `chrome.tabs.onCreated` arrives).
     3. Person presses **Done** (`views.done(viewId)`). `end(view, "done", false)` sets `this.endedViews.set(view.id, false)` (`signInView.ts:763`) before calling `teardown()` (`:768`), while `this.orphans` does not contain `view.id` yet.
     4. `teardown()` calls `this.hub.adoptPopups(profile)` (`:776`) -> `holdPopups(profile, tabs)` (`relayHub.ts:1171-1182`).
     5. `holdPopups` sees `106` (`openerTabId: 101`), calls `holdForPerson(profile, 106, viewId, 101)` (`:1178`) -> inserts `106` into `personTabs`, writes `person-holds.json` with `fsyncSync`, and synchronously emits `{ kind: "popup", tabId: 106 }` (`:1158`).
     6. `SignInViews.heldEvent` (`signInView.ts:836-837`) sees `!view || view.ended`, calls `latePopup` (`:939-947`), sees `!orphan && closeTabs === false`, and synchronously calls `releasePersonTab(profile, 106)` (`:945`), removing `106` from `personTabs` and calling `fsyncSync` again.
     7. `holdPopups` sets `found = true` (`relayHub.ts:1179`), loops over `tabs` again, sees `!profile.personTabs.has(106)` is `true` again, and repeats forever — freezing the entire Node.js server event loop at 100% CPU while continuously writing and `fsync`ing `person-holds.json`. (Also triggered if `chrome_tabs`, `useTabAt`, or `sweep()` calls `holdPopups` during `teardown()`.)
   - **Likelihood in real use**: Medium — happens in ordinary sign-in flows whenever an OAuth popup is unreported at the moment the person clicks Done (e.g., right after an MV3 reconnect or right after a popup opens).
   - **Fix**: Track `const seen = new Set<number>()` in `holdPopups` so each tab id is processed at most once per pass, and avoid firing `latePopup` while `teardown()` is running for that `viewId` (record `endedViews` after `teardown()` or guard active teardowns).

2. **[high]** `movePersonState` mutates `personAside` and `personLost` before checking `this.personHolds.has(to)`, widening access when legacy and `instanceId` installs share a label — `apps/server/src/browserExtension/relayHub.ts:404-414, 562-564, 895-903` (`ran`)
   - **Concrete steps**:
     1. **Overwritten `personAside` (`:406-410`)**: `person-holds.json` holds both an upgraded install (`inst-B`, label `"Personal"`, `aside: { session: "s2", above: 0 }` after Chrome restarted) and a legacy install with the same store `extensionId` and default label `"Personal"` (`ext-store\0Personal`, `aside: { session: "s1", above: 100 }`). When `inst-B` connects in `"s2"` with restored sign-in tab `50`, `movePersonState("ext-store\0Personal", "inst-B")` runs lines `406-408` before the `this.personHolds.has(to)` guard on line `410`. It overwrites `inst-B`'s `above = 0` with `100` and deletes `ext-store\0Personal`'s `personAside`, then returns `false`. `inst-B`'s sweep skips tab `50`, exposing `[1, 50]` to `chrome_tabs` / `chrome_*` (violates AC-02).
     2. **Copied `personLost` (`:405`)**: After a damaged `person-holds.json`, a legacy install labeled `"Personal"` sweeps (`personLost.add("ext-store\0Personal")`). When a separate upgraded install (`inst-B`, same `extensionId` and default label `"Personal"`) connects with open sign-in tab `50`, line `405` adds `"inst-B"` to `personLost` before `"inst-B"` has ever swept, so `lost` is `false` (`:597`) and tab `50` is exposed immediately.
     3. **Legacy rename collision (`:895-903`)**: `uniqueLabel` checks `personHolds` and `savedTabStates` but not `personAside`. If disconnected legacy `"Work"` has only `personAside` (its hold was released before a crash), legacy `"Personal"` can rename to `"Work"`, consume `"Work"`'s `personAside` on reconnect, and leave real `"Work"`'s tabs `[50]` unswept.
   - **Likelihood in real use**: Low — requires two profiles sharing the same `extensionId` and label where at least one is a pre-1.0.8 install without `instanceId` (e.g., Chrome + Chrome Beta/Canary/Brave during rollout, or a legacy rename after partial recovery).
   - **Fix**: Check `this.personHolds.has(to)` (and avoid colliding with an existing `personAside` on `to`) before mutating `personLost` or `personAside`; merge `personAside` with `Math.min` instead of overwriting; do not copy `personLost` onto a distinct existing install; include `this.personAside.keys()` in `uniqueLabel`.

3. **[high]** Stale `personAside` from an interrupted `sweep()` survives `Done`, locking away tabs `> held` in the same session and every open tab in Chrome on Chrome restart or sessionless reconnect — `apps/server/src/browserExtension/relayHub.ts:598-605, 1197-1204, 1235-1238, 1245-1252` (`ran`)
   - **Concrete steps**:
     1. Open a sign-in view (`mainTab = 101`, session `"s1"`).
     2. Extension reconnects in `"s1"` (e.g., normal MV3 worker restart), setting and saving `personAside = { install: "install-1", session: "s1", above: 101 }`. On that connection, `sweep()` does not finish (`chrome.tabs.query` transiently fails with `"Tabs cannot be queried right now."`, or the socket drops before `tabs.query` answers).
     3. Person clicks **Done** (`views.done(viewId)` — triggers whether connected or disconnected). Neither `markDone()` (`:1235-1238`) nor `releasePersonTab()` (`:1245-1252`) clears `personAside`, leaving `aside: [{ install: "install-1", session: "s1", above: 101 }]` in memory and on disk.
     4. **Same session `"s1"`**: On the next `chrome_tabs` call, `connection.unswept` is still `true`; `sweep()` runs with `above = 101` and locks away open tabs `> 101` (e.g., a 2FA email tab or a popup Done released) until closed (`visibleSameSession: [1, 101]`, locking out `106`).
     5. **Chrome restart (`"s2"`) or sessionless reconnect**: Even after `personTabs` is emptied by `Done`, `owed` is still `101` (`!== undefined`), so line `599` widens `personAside` to `0` and locks away **every open tab in Chrome** (tab `1` and the signed-in tab `50`; `visibleAfterRestart: []`) until manually closed (violates AC-06).
   - **Likelihood in real use**: Low to medium — requires one transient `tabs.query` failure or short dropped reconnect while the sign-in view is open before clicking Done.
   - **Fix**: Track which view(s) owe `personAside` (or clear `personAside` when `markDone` / `releasePersonTab` leaves no non-Done view and `personLost` does not require a sweep for that install).

## Per-caller-type access check (AC-07)

No auth, RPC authorization, or stored-grant file changed between `046211b5b0` and `2ad023cb26`. Only **Finding 2** (`movePersonState` in `2ad023cb26`) widens access in a narrow dual-profile legacy+`instanceId` collision case.

| Caller type | Stopped? | What stopped it |
|---|---|---|
| **Shell on this machine** (without rewriting user files) | Yes (`read-only`) | `auth session issue` forces `clientDeviceType: "bot"`, rejected by `isOwnAppSession` (`personDevice.ts:209`), `personDeviceCandidate` (`personDevice.ts:98`), and `classifyAnswerSession`; real `desktop-bootstrap` requires main-process `desktopOwnerProof`. |
| **Worker grant (`mcp-client`)** | Yes (`read-only`) | Rejected on `/ws` upgrade (`rejectMcpClientAudience`); `coordinator` principal refused by `RpcAuthorization.ts:796, 837`, `personDevice.ts:91, 207`, and `AccessRequests.ts:276, 313`. |
| **Coordinator session** | Yes (`read-only`) | `principal.kind === "coordinator"` refused at `RpcAuthorization.ts:584, 796, 837`, `personDevice.ts:91, 207`, and `AccessRequests.ts:276, 313`. |
| **Command-line credential (`local-cli-credential`)** | Yes (`read-only`) | Rejected by `isOwnAppSession` (`subject !== "desktop-bootstrap"`, `personDevice.ts:206`), `personDeviceCandidate` (`gatedDevice === null`, `personDevice.ts:93`), and `AccessRequests.ts:276, 313`. |
| **Self-minted pairing code (`one-time-token`, `fleet-window`, `device-approval`)** | Yes (`read-only`) | Rejected by `isOwnAppSession` (`subject !== "desktop-bootstrap"`) and `personDeviceCandidate` (`gatedDevice === null`, no `jkt:` Connect device key) on `RpcAuthorization.ts:837-848` and `AccessRequests.ts:308-319`. |
| **Management key (`fleet-invitation` / coordinator)** | Yes (`read-only`) | Runs as `principal.kind === "coordinator"`, refused at `RpcAuthorization.ts:796, 837`, `personDevice.ts:91, 207`, and `AccessRequests.ts:276, 313`. |
| **MCP `chrome_*` tools & `chrome_peer` (incl. popups)** | **Partial gap (Finding 2)** (`ran`) | Steady-state holds, transitive popups, damaged `person-holds.json`, interrupted `s1 -> s2` sweeps, and `teardown`-before-`sweep` races are blocked by `personTabs`, `holdPopups`, `personAside`, and `unswept` gating in `hub.call` (`chrome_peer` routes through the same `ChromeTools`). **Bypassed** only in the dual-profile legacy+`instanceId` / legacy-rename collision cases in **Finding 2**. |

## New tests check (`signInView.test.ts:891-968`)

- The 6 new cases genuinely prove the three round 2 scenarios they target (interrupted `s1 -> s2` sweep with/without restart, `teardown` releasing closed opener before `sweep` completes, and clean Done-while-away across `"s1"`, `"s2"`, and `undefined`) using the real `filePersonHoldStore`, `BrowserRelayHub`, `ChromeTools`, and `SignInViews`.
- **What they missed**:
  - The Done tests (`:940-968`) use `tabAt(held + 5)` without `openerTabId: held` and call `views.done()` while disconnected (putting the view in `this.orphans`, where `latePopup` returns early), masking **Finding 1**.
  - None of the Done tests have an interrupted reconnect before `views.done()`, masking **Finding 3**.
  - No test exercises `movePersonState` when `to` already has `personHolds`/`personAside` or two installs share a label, masking **Finding 2**.

Nits: `relayHub.ts:583-588` deletes `personTabs` on `!same` for `personDone` views without calling `this.personDone.delete(viewId)` (minor in-memory set leak); `personHolds.ts:74` checks `typeof above !== "number"` without `Number.isInteger(above) && above >= 0`.
