<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=046211b5b049f31465bab332d451355f78190739 at=2026-12-29T06:35:42.311Z -->
# Review: 1488 Person-only sign-in view and crash-safe holds (PR #2218, round 2)
Verdict: fix first · risk: high · 12 files since r1 (28 total) · 3 findings (3 high)
Reviewer context: new session (Gemini 4 Neon on Antigravity, read-only against 046211b5b049f31465bab332d451355f78190739)

## Scope and verification

- **Reviewed commit**: `046211b5b049f31465bab332d451355f78190739` (PR #2218, base `origin/main`, diff since round 1 `f04b22d3c8..046211b5b0`: 12 files, +706 / -276) in `repositories/anton-abyzov/specwithcode`.
- **Verification mode**: Read-only code audit (`git diff f04b22d3c8 046211b5b0`, `git diff origin/main...046211b5b0`, `git show 046211b5b0:<path>`), plus live execution of all 3 new findings in Node v22.20.0 against unmodified `046211b5b0` copies of `personHolds.ts`, `relayHello.ts`, `relayHub.ts`, `signInView.ts`, `pageScripts.ts`, and `seal.ts` exported to scratch (no repository files modified; `persi checks` gate was busy with 3 queued runs so full vitest suites were not run here).

## State of round 1 findings

1. **Corrupt or unreadable `person-holds.json` fails open** — **Resolved** (`read-only`). `apps/server/src/browserExtension/personHolds.ts:66-94` treats only `ENOENT` as empty, validates every hold entry, fsyncs before rename, and `relayHub.ts:355-360, 642-646, 1168-1205` sets aside all open tabs once per profile across restarts and delayed multi-profile connects via persisted `lost`.
2. **Unsaved, disconnect-window, or chained OAuth popups escape recovery** — **Partially resolved; 2 new high races** (`ran`). Transitive `holdPopups` (`relayHub.ts:1145-1156`), in-memory retention on failed `saveHolds()` (`relayHub.ts:1128-1129`), and `teardown` calling `adoptPopups` (`signInView.ts:776`) close the original gaps. However, `emitHeld("reconnected")` starts `teardown` before `sweep()` finishes (**Finding 2**), and a session-change connect mutates/persists `personUnsure` and `personSessions` before `sweep()` completes (**Finding 1**).
3. **Missing `sessionId` on non-restart reconnect treated as `sure = true`** — **Resolved** (`read-only`). `relayHub.ts:569` requires `chromeSession !== null && heldIn === chromeSession` regardless of `restored`.
4. **Passkey notice stuck on `replaceState`, SPA race, detach/reconnect** — **Resolved** (`read-only`). `signInView.ts:587-588, 859-870, 903-936, 973-982` tracks `mainFrames` and `url`, increments `navigations` and clears `passkey` on `Page.frameNavigated`, `Page.navigatedWithinDocument`, `detached`, and `reconnected`.
5. **Concurrent `chrome_sign_in_needed` hangs 4 min on failed card / last-moment Allow expiry** — **Resolved** (`read-only`). `signInRequests.ts:166-190` wakes all waiters with `"card_failed"` and extends `request.timer` by at least 60 s (`ALLOWED_GRACE_MS`); `signInTool.ts:109-133` wraps the full `showCard` effect with `onError` and surfaces `"card_failed"` immediately to waiting callers.

## New findings

1. **[high]** Session-change reconnect persists `personUnsure` and the new `sessionId` before `sweep()` finishes; an interrupted sweep leaks the restored sign-in tab — `apps/server/src/browserExtension/relayHub.ts:568-573, 642-646, 1168-1183` (`ran`)
   - In `receive()`, when a profile reconnects in a new Chrome session (`s1 -> s2`) or without `sessionId`, lines `570-573` immediately add every `proven` tab to `personUnsure`, overwrite `this.personSessions` with `"s2"`, and call `this.saveHolds()` before `sweep()` (line `646`) receives `chrome.tabs.query`.
   - **Failure steps** (reproduced in Node against `046211b5b0`):
     1. Open a sign-in view holding `tabId = 100` in session `"s1"`.
     2. Service restarts (or extension disconnects). Chrome restarts (`sessionId: "s2"`), restoring the sign-in tab under a lower id (`tabId = 50`).
     3. Extension connects with `"s2"`. `receive()` marks `100` `unsure`, sets `personSessions` to `"s2"`, writes `person-holds.json`, sets `connection.unswept = -Infinity`, and sends `chrome.tabs.query`.
     4. Before `chrome.tabs.query` answers, the socket closes (network blip, MV3 worker restart, `CLOSE_REPLACED` duplicate socket, or server restart).
     5. Extension reconnects with `"s2"` and open tabs `[1, 50]`. Because `100` is already in `personUnsure` and `personSessions` is already `"s2"`, `proven` is `[]` and `same` is `true`, so `connection.unswept` becomes `+Infinity`. `sweep()` sets aside nothing, `teardown()` sees `100` is not in `{1, 50}` and releases `100`, and `chrome_tabs` / `chrome_*` immediately expose `[1, 50]` (including the restored sign-in tab `50`; violates AC-02).
   - **Fix**: Defer mutating `personUnsure`, updating `personSessions`, and saving holds on a session change until `sweep()` receives `chrome.tabs.query` and finishes `setAside()` (the same pattern already used for `this.personLost?.add(profile.personKey)` at `relayHub.ts:1172`).

2. **[high]** `emitHeld("reconnected")` runs `teardown` before `sweep()` finishes; releasing a closed opener before an interrupted sweep leaks opener-less popups — `apps/server/src/browserExtension/relayHub.ts:630-646`, `apps/server/src/browserExtension/signInView.ts:772-822` (`ran`)
   - `receive()` emits `reconnected` at `relayHub.ts:630-637` before setting `connection.unswept` and launching `sweep()` at `relayHub.ts:642-646`. `SignInViews.heldEvent` immediately starts `finishOrphan` -> `teardown` (issuing `chrome.tabs.query` #1), while `sweep()` issues `chrome.tabs.query` #2 in parallel.
   - **Failure steps** (reproduced in Node against `046211b5b0`):
     1. Open a sign-in view holding `tabId = 100` in session `"s1"`.
     2. While the service is down (or extension is disconnected), `100` opens OAuth popup `105` and `100` closes, leaving `105` open with no `openerTabId` (`105 > 100`).
     3. Extension reconnects (`sessionId: "s1"`, tabs `[1, 105]`). `teardown()` runs `chrome.tabs.query` #1, sees `105` has no opener, removes `100` (`No tab with id`), and calls `releasePersonTab(profile, 100)`, deleting `100` from `personTabs` and writing `{"holds":[]}` to `person-holds.json`.
     4. `sweep()`'s `chrome.tabs.query` #2 fails (or the socket disconnects / restarts before query #2 resolves), and the extension reconnects.
     5. Because `personTabs` is now empty on disk and in memory, `connection.unswept` stays `null`, `sweep()` never runs, and `chrome_tabs` / `chrome_*` immediately expose `[1, 105]` (the OAuth popup; violates AC-02 and AC-08).
   - **Fix**: Wait for `sweep()` to complete (and persist any `setAside` tabs) before emitting `reconnected` events that trigger `teardown()` / `backAgain()` and `releasePersonTab()`.

3. **[high]** Pressing Done while disconnected locks out the signed-in tab and every open tab in Chrome on Chrome restart (or missing `sessionId`), and locks out newer tabs on same-session reconnect — `apps/server/src/browserExtension/relayHub.ts:568-573, 642-646`, `apps/server/src/browserExtension/signInView.ts:782-786` (`ran`)
   - `relayHub.ts:568` computes `proven` from all non-unsure entries in `personTabs` without excluding views already marked Done (`this.personDone.has(viewId)`). And `signInView.ts:782-786` refuses to release any `personUnsure` tab while it is still open even when `closeTabs === false` (Done).
   - **Failure steps** (reproduced in Node against `046211b5b0`):
     1. Open a sign-in view holding `tabId = 100` in session `"s1"`. Extension disconnects.
     2. Person presses **Done** (`views.done(viewId)` calls `hub.markDone(viewId)` and signals `"done"` to `chrome_sign_in_needed`).
     3. **Variant A (Chrome restart `"s1" -> "s2"` or extension without `sessionId`)**: On reconnect with tabs `[1, 100]`, `100` is included in `proven`, marked `personUnsure`, and sets `connection.unswept = -Infinity`. `sweep()` sets aside every open tab in Chrome (`1` becomes `aside-*`), and `teardown()` refuses to release `100` because `personUnsure.has(100)` and `open.has(100)`. `chrome_tabs` returns `[]`; every existing tab in Chrome (including the signed-in tab) is locked out until manually closed (violates AC-06).
     4. **Variant B (same session `"s1"`, with another open tab `105 > 100`, such as a 2FA email tab or a popup released by `teardown` before `sweep`)**: `proven` includes `100`, setting `connection.unswept = 100`. `sweep()` sets aside `105` as `aside-*` (`personUnsure`) until closed, even though the sign-in already ended with Done.
   - **Fix**: Exclude `this.personDone.has(viewId)` holds from `proven` (so Done views do not trigger `personUnsure` or `setAside` sweeps), and on `!same` session release `personDone` holds directly (Chrome already dropped all debugger sessions when it restarted).

## Per-caller-type access check (AC-07)

No auth or stored-grant file changed between `f04b22d3c8` and `046211b5b0`, and nothing in `046211b5b0` widens access.

| Caller type | Stopped? | What stopped it |
|---|---|---|
| **Shell on this machine** (without rewriting user files) | Yes (`read-only`) | `auth session issue` forces `clientDeviceType: "bot"`, refused by `isOwnAppSession` (`personDevice.ts:209`), `personDeviceCandidate` (`personDevice.ts:98`), and `classifyAnswerSession`; real `desktop-bootstrap` requires main-process `desktopOwnerProof`. |
| **Worker grant (`mcp-client`)** | Yes (`read-only`) | Rejected on `/ws` upgrade (`rejectMcpClientAudience`); `coordinator` principal refused by `RpcAuthorization.ts:796, 837`, `personDevice.ts:91, 207`, and `AccessRequests.ts:276, 313`. |
| **Coordinator session** | Yes (`read-only`) | `principal.kind === "coordinator"` refused at `RpcAuthorization.ts:584, 796, 837`, `personDevice.ts:91, 207`, and `AccessRequests.ts:276, 313`. |
| **Command-line credential (`local-cli-credential`)** | Yes (`read-only`) | Rejected by `isOwnAppSession` (`subject !== "desktop-bootstrap"`, `personDevice.ts:206`), `personDeviceCandidate` (`gatedDevice === null`, `personDevice.ts:93`), and `AccessRequests.ts:276, 313`. |
| **Self-minted pairing code (`one-time-token`, `fleet-window`, `device-approval`)** | Yes (`read-only`) | Rejected by `isOwnAppSession` (`subject !== "desktop-bootstrap"`) and `personDeviceCandidate` (`gatedDevice === null`, no `jkt:` Connect device key) on both `RpcAuthorization.ts:837-848` and `AccessRequests.ts:308-319`. |
| **Management key (`fleet-invitation` / coordinator)** | Yes (`read-only`) | Runs as `principal.kind === "coordinator"`, refused at `RpcAuthorization.ts:796, 837`, `personDevice.ts:91, 207`, and `AccessRequests.ts:276, 313`. |
| **MCP `chrome_*` tools & `chrome_peer` (incl. popups)** | **Partial gap (Findings 1 & 2)** (`ran`) | Steady-state held tabs, transitive popups, damaged `person-holds.json`, and uninterrupted sweeps are blocked by `personTabs`, `holdPopups`, and `unswept` gating in `hub.call`. **Bypassed** when a session-change sweep is interrupted before `chrome.tabs.query` answers (Finding 1) or when `teardown` releases a closed opener before an interrupted same-session sweep completes (Finding 2). |

## Test review (`signInView.test.ts`, `signInRequests.test.ts`, `signInTool.test.ts`)

- The new tests exercise the real `filePersonHoldStore`, `BrowserRelayHub`, `ChromeTools`, `SignInViews`, `SignInRequests`, and `signInNeeded` paths (not mocked subjects) and genuinely cover damaged-file recovery (including 2 profiles across restarts), transitive popups, failed `tabs.query` retry, passkey `replaceState`/detach/race clearing, `ALLOWED_GRACE_MS`, and concurrent `cardFailed`.
- **Coverage gaps that masked the 3 findings above**:
  - `signInView.test.ts:881-889` (`s1 -> s2`) lets the first `s2` sweep complete before reconnecting, missing **Finding 1**.
  - `signInView.test.ts:898-920` keeps `held` open in `chain(held)` and never interrupts `sweep()` after `teardown` releases `held`, missing **Finding 2**.
  - `signInView.test.ts:856-866` (`Done` while disconnected) only reconnects in the same session `"s1"` with `[tabAt(held)]` and no tabs `> held`, missing **Finding 3** (both `s1 -> s2` / sessionless lockout and `s1` with `tabId > held`).

Nits: `personHolds.ts:80` coerces `saved.lost` entries with `String` instead of rejecting non-string entries; `signInView.ts:948-956` (`latePopup`) does not call `keepOrphan` if `chrome.tabs.remove` fails on a late popup (fails closed, but relies on user close or restart).
