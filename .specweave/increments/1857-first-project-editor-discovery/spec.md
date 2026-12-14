# Open the first project without waiting for installed editors

## Problem

On a loaded Mac the local server had accepted the socket, but the client could not use it until the configuration arrived. On three signed desktop launches the server spent 1.99 to 2.01 seconds searching for installed editors immediately before the project list request. In a controlled two-second search, the current production server took 2.42 seconds to send its first configuration. Reconnecting with a cached editor list took 7 ms. See [the measurements](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1855-responsive-local-navigation/reports/editor-discovery.md) in parent 1855.

## Scope

Limit the delay that editor and file manager discovery can add to the first streamed configuration. Keep editor capability reporting accurate. Preserve one-shot configuration, service timeouts for other fields, subscription compatibility and settings. No changes to editor selection, installation, permissions or protocol. The desktop release comparison and the continuing threefold goal remain with 1855.

## Acceptance Criteria

- [ ] AC-01: With editor discovery or the reveal probe parked, the stream can send settings within 100 ms of simulated time spent in these probes. The one-shot configuration still waits for the normal result and respects its existing timeout.
- [ ] AC-02: Cached and fast editor results remain in the initial snapshot. A slow editor list or reveal capability arrives through the existing stream without reverting newer settings, losing the preferred editor or starting a second concurrent editor scan.
- [ ] AC-03: In interleaved isolated production server runs with a two-second editor stall, median first configuration is at least three times faster and the same local project list finishes earlier. Report effect on the real search, cached reconnects and one-shot callers separately.

## Approach

Use the subscription's existing ability to publish editor results after its first snapshot. Give each editor probe a short initial wait, retaining any results already known. Leave the underlying shared scan in the service scope. Do not shorten discovery for callers that have no later updates. Check the real RPC path, including settings and provider output. Keep launch and interactive timings in the parent separate from this WebSocket measurement.

## Decisions

### Asked
- none
### Defaulted
- Allow each streamed editor probe 40 ms to catch a fast or cached result. Editor actions can appear a moment after the project list on slower hosts.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Bound the initial editor wait without changing one-shot requests
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/ws.test.ts apps/server/src/process/externalLauncher.test.ts

Exercise the first response, late results, cache, service scope and file manager probe with a test clock. Build the server. Keep remote open target and endpoint probes on their existing budgets.

### T-02 Verify first configuration and project load with production bundles
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1857-first-project-editor-discovery/reports/connection.md, .specweave/increments/1857-first-project-editor-discovery/reports/connection.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1857-first-project-editor-discovery/reports/connection.json'))"

Use a private server, authenticated loopback socket and returning profile. Compare the same dataset between builds in both orders. Confirm the full streamed editor result, cached reconnect, one-shot response, project list content and proof limits. Reuse the signed baseline in parent 1855.

### T-03 Preserve live rules and share editor probes across connections
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/externalLauncher.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/externalLauncher.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/ws.test.ts apps/server/src/process/externalLauncher.test.ts

Reproduce the first review's dropped and restored team rules on late snapshots and the repeated Windows and WSL reveal probes. Preserve current rules including a clear, share reveal checks in the service scope with expiry and cache misses, allow editor work to overlap other initialization, and include results already complete at first delivery. Protect one-shot timeouts and verify no extra scans or duplicate snapshots on reconnect. Keep legitimate empty results and client preferences intact.

### T-04 Repeat the connection comparison on the corrected server
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1857-first-project-editor-discovery/reports/recheck.md, .specweave/increments/1857-first-project-editor-discovery/reports/recheck.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1857-first-project-editor-discovery/reports/recheck.json'))"

Compare the updated server against the same baseline with the controlled and real scans, cached connections, a one-shot request and parity checks. Include the review findings and their verification. Report all measurement boundaries and costs.
