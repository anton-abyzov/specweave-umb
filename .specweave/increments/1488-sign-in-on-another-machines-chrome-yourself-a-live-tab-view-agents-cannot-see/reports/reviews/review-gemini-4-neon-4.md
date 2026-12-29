<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=66effc9862b90ddca8a7e522c10313a5b1320583 at=2026-12-29T07:13:47.048Z -->
# Review: 1488 Person-only sign-in view and crash-safe holds (PR #2218, round 4)
Verdict: ship · risk: low · 3 files since r3 (28 total) · 1 finding (1 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, read-only against `66effc9862b90ddca8a7e522c10313a5b1320583`)

## Scope and verification

- **Reviewed commit**: `66effc9862b90ddca8a7e522c10313a5b1320583` (PR #2218, base `origin/main`, diff since round 3 `2ad023cb26..66effc9862`: 3 files, +139 / -48) in `repositories/anton-abyzov/specwithcode`.
- **Verification mode**: Read-only code audit (`git diff 2ad023cb26 66effc9862`, `git diff origin/main...66effc9862`, `git show 66effc9862:<path>`), plus live execution in Node v22.20.0 against unmodified `66effc9862` (and `2ad023cb26` baseline) copies of `personHolds.ts`, `relayHello.ts`, `relayHub.ts`, `signInView.ts`, `pageScripts.ts`, and `seal.ts` exported to scratch (no repository files modified; `git status` clean).
- **Access vs `origin/main`**: Strictly narrower across the PR (`isPersonHere` gates sign-in RPCs and sign-in card Allow; holds and pending clean-up survive reconnects and restarts; mobile clients disable Allow on sign-in cards). No stored grant changes.

## State of round 3 findings

1. **Infinite synchronous loop on Done with an unreported popup** - **Resolved** (`ran`). `popupsOf` (`apps/server/src/browserExtension/personHolds.ts:157-168`) computes the full transitive popup closure once up front (handling reverse-ordered chains, duplicates, and `openerTabId` cycles), and `holdPopups` (`apps/server/src/browserExtension/relayHub.ts:1179-1183`) holds each tab once. Both `Done` and `Cancel` with unreported popup chains `702 -> 701 -> held` finish cleanly (`[1, 101, 701, 702]` open and visible on Done; `[1]` on Cancel).
2. **Two profiles sharing a label (`movePersonState`, `personLost`, `uniqueLabel`)** - **Resolved for all reported cases** (`ran`), with one residual low edge case below (**New Finding 1**). `movePersonState` (`relayHub.ts:413-431`) checks `this.personHolds.has(to) || this.personAside.has(to)` before mutating state and no longer copies `personLost`. `handleRename` (`relayHub.ts:852`) carries `personLost` over only on a rename of the connected legacy profile itself. `uniqueLabel` (`relayHub.ts:907-910`) includes `this.personAside`.
3. **Stale `personAside` surviving Done** - **Resolved** (`ran`). `personAside` is keyed per `(install, viewId)` (`relayHub.ts:337, 407-410`), and `markDone` (`relayHub.ts:1239-1244`) deletes only that view's entry. Verified live across interrupted reconnect drop + Done (`"s1"` and `"s2"`), transient `tabs.query` failure while connected + Done, in-flight `sweep()` racing with Done, Done + service restart + reconnect (`"s2"`), two simultaneous views where Done on `v1` keeps `v2`'s pending clean-up, and damaged `person-holds.json` (`lost`) where Done preserves the `""` lost-holds sweep.

## New findings

1. **[low]** `movePersonState` does not check `this.personLost?.has(to)`, so after a damaged `person-holds.json` an upgraded profile with no active holds or `aside` can steal a legacy profile's hold when both share an `extensionId` and label - `apps/server/src/browserExtension/relayHub.ts:413-417` (`ran`)
   - **Concrete steps**:
     1. `person-holds.json` contains `{ holds: [{ install: "ext-Personal\u0000Personal", session: "s1", tabId: 101, viewId: "v-legacy" }], lost: ["install-1", "ext-Personal\u0000Personal"] }`.
     2. Service restarts. `"install-1"` connects in `"s2"` (tabs `[1, 50]`) before the legacy profile.
     3. `this.personHolds.has("install-1")` and `this.personAside.has("install-1")` are both `false` (even though `this.personLost.has("install-1")` proves `"install-1"` is an existing separate install), so `movePersonState` moves the legacy profile's hold `101` onto `"install-1"`.
     4. `"install-1"` sees `!same` and locks out all of its own tabs (`visible: []`), while the legacy profile reconnecting in `"s1"` has `lost === false` and exposes tab `101` (`visible: [1, 101]`).
   - **Likelihood in real use**: Very low. Needs a chain of 5 rare failures: (1) an earlier damaged `person-holds.json` (`personLost` active), (2) a pre-1.0.8 legacy profile and an upgraded profile sharing the same `extensionId` and label both already swept, (3) the legacy profile opens a sign-in tab while the upgraded profile has no holds or `aside`, (4) the server restarts while both are disconnected, and (5) the upgraded profile reconnects first.
   - **Fix**: Add `|| this.personLost?.has(to)` to the guard at `relayHub.ts:417`.

## Per-caller-type access check (AC-07)

No auth, RPC authorization, or stored-grant file changed since round 3; all checks were re-verified at `66effc9862`.

| Caller type | Stopped? | What stopped it |
|---|---|---|
| **Shell on this machine** (without rewriting user files) | Yes (`read-only`) | `auth session issue` forces `clientDeviceType: "bot"`, rejected by `isOwnAppSession` (`personDevice.ts:209`), `personDeviceCandidate`, and `isPersonHere` (`personDevice.ts:173-183`); real `desktop-bootstrap` requires main-process `desktopOwnerProof`. |
| **Worker grant (`mcp-client`)** | Yes (`read-only`) | Rejected on `/ws` upgrade (`rejectMcpClientAudience`); `coordinator` principal refused at `RpcAuthorization.ts:637, 837`, `personDevice.ts:173-183, 207`, and `AccessRequests.ts:310-319`. |
| **Coordinator session** | Yes (`read-only`) | `principal.kind === "coordinator"` refused at `RpcAuthorization.ts:637, 837`, `personDevice.ts:173-183, 207`, and `AccessRequests.ts:310-319`. |
| **Command-line credential (`local-cli-credential`)** | Yes (`read-only`) | Rejected by `isOwnAppSession` (`subject !== "desktop-bootstrap"`, `personDevice.ts:206`), `personDeviceOf` (`gatedDevice === null`), and `AccessRequests.ts:310-319`. |
| **Self-minted pairing code (`one-time-token`, `fleet-window`, `device-approval`)** | Yes (`read-only`) | Rejected by `isOwnAppSession` and `personDeviceOf` (no `jkt:` approved Connect device key) at `RpcAuthorization.ts:837-848` and `AccessRequests.ts:310-319`. |
| **Management key (`fleet-invitation` / coordinator)** | Yes (`read-only`) | Runs as `principal.kind === "coordinator"`, refused at `RpcAuthorization.ts:637, 837`, `personDevice.ts:173-183, 207`, and `AccessRequests.ts:310-319`. |
| **MCP `chrome_*` tools & `chrome_peer` (incl. popups)** | Yes (`ran`) | Held tabs, transitive popups (`popupsOf`), damaged-file sweeps, interrupted sweeps, and `teardown` races are gated by `personTabs`, `holdPopups`, `personAside`, and `unswept` in `hub.call` (`chrome_peer` routes through the same `ChromeTools`). Only the 5-step low-likelihood `personLost` collision in Finding 1 bypasses it. |

## New tests check (`signInView.test.ts:970-1032`)

- The 6 new tests genuinely exercise the real `filePersonHoldStore`, `BrowserRelayHub`, `ChromeTools`, and `SignInViews` for Done/Cancel with reverse-ordered unreported popups (`:970-981`), interrupted `sweep()` + Done in `"s1"` and `"s2"` (`:983-1010`), and dual-profile label collisions for `aside` and `lost` (`:1015-1032`). Baseline runs against `2ad023cb26` confirmed the `aside` (`[1, 50]` leaked), `lost` (`[1, 50]` leaked), and interrupted-sweep Done (`[]` locked out) failures reproduce there.
- Minor coverage gaps (verified live in scratch and passing): no dedicated test covers `uniqueLabel` checking `personAside` on legacy rename (`relayHub.ts:907`) or Done while connected after a transient `tabs.query` failure.

Nits: `relayHub.ts:592-597` deletes `personTabs` on `!same` for `personDone` views without calling `this.personDone.delete(viewId)`; `personHolds.ts:76` checks `typeof above !== "number"` without `Number.isInteger(above) && above >= 0`; `signInView.ts:776-780` and `:948-956` both send `chrome.tabs.remove` on an unreported popup during `Cancel` (harmless because tab IDs are not reused in-session and both treat `No tab with id` as closed).
