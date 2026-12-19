# Chrome extension reconnect stability

## Problem

On M5, the SpecWithCode Browser Chrome extension (`1.0.7`) disconnects and reconnects visibly and drops agent tabs on every transient stall or MV3 service-worker restart:

1. **Tight heartbeat / single-missed-pong drop**: `apps/chrome-extension/src/background.js` uses `KEEPALIVE_MS = 20_000` (dangerously close to Chrome's 30s MV3 service worker idle limit) with `PONG_TIMEOUT_MS = 15_000`. Because `KEEPALIVE_MS > PONG_TIMEOUT_MS`, a single delayed pong during a brief M5 server stall drops the socket immediately on the next tick.
2. **Replacement storms & unjittered/unpersisted backoff**: `background.js` does not handle `CLOSE_REPLACED` (`4409`) separately from transient closes, does not jitter retry delays, and resets `retryIndex` to `0` on every MV3 service worker restart.
3. **Agent tabs and tab groups are destroyed on every reconnect or SW restart**: `background.js` runs `cleanupStaleGroups()` on every SW startup (ungrouping all `SpecWithCode` tabs), `teardown()` calls `groups.dispose()` (ungrouping all tabs) and `relay.close()` (detaching all debuggers), and `apps/server/src/browserExtension/relayHub.ts` resets `agentTabs`, `tabOwners`, and `lastTabByThread` on every `hello`.
4. **Visible churn and confusing popup UX**: Any brief drop immediately flips the toolbar badge to red `OFF` and popup to "Not connected". When a legacy profile is named `"Chrome"`, the popup shows a warning plus the full "Pairing here replaces that." form, and renaming triggers `reconnectNow()` which tears down the socket and drops all tabs.
5. **No lifecycle logging on either side**: `relayHub.ts` and `BrowserExtension.ts` emit no structured logs for connect/disconnect/replace/reject events (and `server.trace.ndjson` samples 1-in-50), and the extension keeps no reconnect history.

## Scope

In:
- MV3 service worker heartbeat, missed-pong tolerance, jittered/persisted retry backoff, `4409` handling, and transient reconnect grace window in `apps/chrome-extension/src/background.js` and `status.js`.
- Preserving agent tab groups, tab ownership, `lastTabByThread`, and (when SW stays alive) debugger attachments across transient disconnects and SW restarts in `apps/chrome-extension/src/{background.js,relayConnection.js,tabGroup.js}` and `apps/server/src/browserExtension/relayHub.ts`.
- Live in-place profile rename over WebSocket (no reconnect or tab loss), one-time inline profile naming prompt when unnamed/legacy `"Chrome"`, and collapsing the replace-pairing form when already paired in `apps/chrome-extension/src/{popup.html,popup.js,popup.css,pair.js}` and `apps/server/src/browserExtension/relayHub.ts`.
- Structured server-side lifecycle logging in `apps/server/src/browserExtension/{relayHub.ts,BrowserExtension.ts}` and bounded rolling reconnect diagnostics in `apps/chrome-extension/src/background.js`.
- Version bump to `1.0.8` + rebuilt zip and `extensionVersion.generated.ts` via `apps/chrome-extension/scripts/build.mjs`, unit tests, and headless Chromium verification.

Out:
- Changing Chrome Web Store permissions or manifest capabilities (permissions remain `["debugger", "tabs", "tabGroups", "storage", "alarms"]`).
- Uploading the rebuilt zip to Chrome Web Store (requires interactive publisher sign-in; noted as a follow-up step for the owner).
- Server event-loop freeze / `SocketReadError` root causes (owned by sibling worker).

## Acceptance Criteria

- [ ] AC-01: The MV3 service worker sends keepalive pings every 15s (inside Chrome's 30s idle window), tolerates transient stalls (requires 3 consecutive missed pongs / >= 45s silence before dropping a silent socket), handles `CLOSE_REPLACED (4409)` without rapid reconnect churn, and persists jittered retry backoff across SW restarts.
- [ ] AC-02: Transient disconnects show a brief grace window on the badge (no red `OFF` flash for quick reconnects) while the popup displays real state (`Connected`, `Reconnecting…`, `Not connected`, `Paused`, `Pairing code refused`) accurately.
- [ ] AC-03: Transient disconnects and MV3 service worker restarts keep agent tabs in the blue `SpecWithCode` tab group and preserve `agentTabs`, `tabOwners`, and `lastTabByThread` on the server; only explicit Pause, Unpair, Stop, or user tab drag-out releases/ungroups them.
- [ ] AC-04: When a paired profile has no name or legacy `"Chrome"`, the popup prompts once inline to name it, saves and updates the name in place over the live WebSocket without disconnecting or losing tabs, keeps the name permanently, and collapses the replace-pairing form while paired (unless `rejected`).
- [ ] AC-05: Both server (`relayHub.ts` / `BrowserExtension.ts`) and extension (`background.js`) record structured lifecycle/reconnect events (connect, reconnect, replace, reject, disconnect with close code, reason, and duration) without 1-in-50 sampling loss.
- [ ] AC-06: Extension `1.0.8` builds cleanly with `build.mjs` (preserving manifest permission guards), passes all extension and server `browserExtension` unit tests, and passes headless Chromium verification (`pair-page-check.mjs` + reconnect/tab-preservation check).

## Approach

1. **Server (`apps/server/src/browserExtension/relayHub.ts`, `BrowserExtension.ts`)**:
   - Add per-install persistent tab state (`profileTabState` keyed by `personKey`, bounded to 32 profiles and 1-hour TTL) holding `{ sessionId, agentTabs, lastTabByThread, tabOwners, updatedAt }` across reconnects.
   - Restore tab state ONLY when `hello.sessionId` matches `saved.sessionId` (a Chrome restart generates a new `sessionId` in `chrome.storage.session`, so personal tabs can never be confused with agent tabs). Restore ONLY the intersection of `saved.agentTabs` and `hello.agentTabs` (the extension's persisted agent tab IDs). Reply in `welcome.params` with `keptAgentTabs: number[]` and `liveRename: true`. Clear `profileTabState` on explicit `CLOSE_REASON_UNPAIRED`, `stop()`, or `stopThreadsWithPrefix()`.
   - Support `{ method: "rename", params: { label } }` over the live WebSocket: validate/clamp label (max 60 chars, `uniqueLabel` excluding the profile itself), migrate `personHolds` and `profileTabState` if the profile uses a legacy key (no `instanceId`), update `profile.label`, call `this.changed()`, emit lifecycle event, and reply `{ method: "renamed", params: { label: profile.label } }`.
   - Add `onLifecycleEvent` callback to `BrowserRelayHubOptions` and emit structured events (`connected`, `reconnected`, `replaced`, `rejected`, `renamed`, `disconnected` with `closeCode`, `closeReason`, `durationMs`, `reconnectCount`; never logging tokens); wire it in `BrowserExtension.ts` to `Effect.logInfo` / `Effect.logWarning` and pass `closeCode` + `closeReason` from `relayHandler`.
2. **Extension connection & tab preservation (`apps/chrome-extension/src/background.js`, `relayConnection.js`, `tabGroup.js`, `status.js`)**:
   - Heartbeat: `KEEPALIVE_MS = 15_000`, `MISSED_PONGS_BEFORE_DROP = 3` (drop after 3 unanswered pings = ~45s silence; reset counter on any incoming message/pong or sleep clock jump; note this exceeds the server's 30s default call timeout, which is acceptable).
   - Backoff: add ±20% jitter to `RETRY_DELAYS_MS`, persist `retryIndex` in `chrome.storage.session` (bypassed by popup open / Reconnect button). On `4409` (`CLOSE_REPLACED`) for the active socket: keep escalating backoff without resetting `retryIndex`, and after 2 `4409` closes within 2 minutes stop retrying and report `"Another copy of this profile is connected."`.
   - Grace window: on transient disconnect from `connected`, set `phase = "reconnecting"` and keep `shownPhase = "connected"` for `TRANSIENT_GRACE_MS = 5_000` (badge stays `ON` during a quick reconnect; popup shows `"Reconnecting…"`). After grace expires without reconnect, `shownPhase` becomes `"disconnected"` (red `OFF`).
   - Tab preservation: store a per-browser-session `sessionId` UUID and `agentTabIds` in `chrome.storage.session`. Always detach debuggers on disconnect (keeping 1488 sign-in holds, dialog handling, and Web Store debugger safety intact), while keeping the blue `SpecWithCode` tab group intact on transient disconnects (`groups.dispose({ ungroup: false })`). Do NOT run `cleanupStaleGroups()` on SW startup while paired & not paused; instead send `sessionId` and `agentTabs` in `hello`, adopt only `welcome.keptAgentTabs` into `AgentTabGroups`, and ungroup any remaining extension-tracked tabs not in `keptAgentTabs` (covering server restarts cleanly). Ungroup all on explicit Pause/Unpair. Also reconcile orphaned debugger attachments via `chrome.debugger.getTargets()` on SW start if needed.
   - Live rename: `case "rename"` sends `{ method: "rename", params: { label } }` over the live socket when connected AND server advertised `liveRename: true`, updating `groups.rename(finalLabel)` on `renamed`; otherwise falls back to `reconnectNow()`.
   - Diagnostics: keep bounded rolling log (max 20 entries, no tokens) in `chrome.storage.session` and expose `reconnectCount` / `recentEvents` in `status`.
3. **Popup & pairing UX (`apps/chrome-extension/src/popup.html`, `popup.js`, `popup.css`, `pair.js`)**:
   - Add `reconnecting` phase display in `popup.js` and `status.js`.
   - When paired and `state.needsName`, show a dedicated inline "Name this profile" prompt (input + `Personal`/`Work`/`Agents` chips + Save button) that calls `rename` and hides once saved.
   - When paired and named, show a compact "Rename" button for optional editing, and wrap the "Pair with another code" form inside a collapsed `<details>` (automatically open when `not_paired` or `rejected`).
4. **Build & test**:
   - Bump `apps/chrome-extension/manifest.json` and `package.json` to `1.0.8`, run `node apps/chrome-extension/scripts/build.mjs`.
   - Add focused unit tests in `apps/chrome-extension/test/background.test.js`, `apps/chrome-extension/test/extension.test.js`, and `apps/server/src/browserExtension/BrowserExtension.test.ts` (and/or `chromeTools.test.ts`).
   - Run headless Chromium verification (`pair-page-check.mjs` + reconnect/tab-preservation check with `--headless=new`).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Heartbeat interval 15s with 3 missed pongs (~45s tolerance) before dropping silent socket → balances MV3 30s idle limit with M5 stall resilience (reversible).
- D-02 Transient disconnect badge grace window 5s (`phase = "reconnecting"`, `shownPhase = "connected"` for 5s) → eliminates red `OFF` flicker on brief reconnects while popup still reports `Reconnecting…` truthfully (reversible).
- D-03 Always detach debuggers on disconnect while keeping the blue `SpecWithCode` tab group and server tab ownership across transient reconnects (gated by `sessionId` + intersection) → preserves 1488 sign-in holds, avoids missed JS dialogs and Web Store debugger exposure, and re-attaches lazily on next tool call (reversible).
### Open
- none

## Tasks

### T-01 Preserve server tab state, support live rename, and add lifecycle logging
- AC: AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/relayHub.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/BrowserExtension.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/BrowserExtension.test.ts] | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server test src/browserExtension/

### T-02 Stabilize MV3 reconnect, heartbeat, grace window, tab preservation, and live rename in extension
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/background.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/relayConnection.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/tabGroup.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/status.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/test/background.test.js] | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/chrome-extension test

### T-03 Improve popup real-state display, one-time profile naming, and collapsible re-pairing
- AC: AC-02, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/popup.html, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/popup.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/popup.css, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/pair.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/test/extension.test.js] | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/chrome-extension test

### T-04 Bump extension to 1.0.8, rebuild bundle, and verify in headless Chromium
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/chrome-extension/manifest.json, repositories/anton-abyzov/specwithcode/apps/chrome-extension/package.json, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/extensionVersion.generated.ts, repositories/anton-abyzov/specwithcode/apps/chrome-extension/scripts/pair-page-check.mjs] | Test: node repositories/anton-abyzov/specwithcode/apps/chrome-extension/scripts/build.mjs && pnpm --dir repositories/anton-abyzov/specwithcode/apps/chrome-extension test && node repositories/anton-abyzov/specwithcode/apps/chrome-extension/scripts/pair-page-check.mjs

