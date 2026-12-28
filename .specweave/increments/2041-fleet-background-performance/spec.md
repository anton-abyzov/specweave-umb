# 2041 Keep Persi responsive during fleet and background work

## Problem

A machine that stops answering can delay every refresh or hold up linked project sync indefinitely. Failed host reads and repeated thread serialization also compete with typing. The earlier performance review identified incorrect assumptions about process priority and two cases where a machine looks healthy despite a problem.

## Scope

Address repeated work and progress on the paths below. Measure the installed desktop separately from headless tests. Keep existing desktop rendering work in increment 2030. Machine-local launch limits, game checks and project email settings are operational work outside this public change.

## Acceptance Criteria

- [ ] AC-01: A failed background discovery probe coalesces overlapping polls and backs off briefly. A direct operation can still reconnect immediately, and a changed endpoint gets a fresh probe.
- [ ] AC-02: Automatic placement recognizes CPU saturation before the five-minute average catches up. Explicit targets still win. A failed renewal during the final week shows expiring while the valid grant continues to work.
- [ ] AC-03: If a peer stops answering linked project synchronization calls, the client exits the wait in 30 seconds and allows another pass. Long-running commands, sends and subscriptions retain their separate timing and retry rules.
- [ ] AC-04: When two copies of CORE.md have no readable common base, preserve both intact using the existing conflict-copy mechanism. Do not paste the two versions into the limited instruction field. Known-base merges still reconcile edits.
- [ ] AC-05: Repeatedly failing pull request reads back off per key, including failures beyond a missing request. Successful reads, explicit refresh, relinking and host-wide rate limits still work independently.
- [ ] AC-06: A large list with one changed immutable row reuses the unchanged rows' encoding. Saved bytes and lifecycle flushes stay compatible and a discarded list can be collected.
- [ ] AC-07: The runtime guidance prefers a connected render service before assigning local work to a busy machine. The process supervisor describes the actual limits of nice on macOS.

## Approach

Limit retries at the polling boundary so interactive actions remain available. Keep the current permission checks, user-selected worker order, and hard launch constraints. Scope deadlines to background synchronization because a timed-out mutation may have already executed. Preserve the existing memory history and storage formats. Cover the failure and recovery paths with focused tests.

## Decisions

### Asked

- D-01 Keep personal repository settings local. Do not alter authentication or force a release.

### Defaulted

- D-02 Use a bounded delay for failed discovery only. Direct work still probes.
- D-03 Preserve a conflict copy when no common instructions exist. Concatenating instructions can silently truncate a rule.
- D-04 Respect configured machine lists and narrow modes. Do not export local work, user instructions, or credentials to new destinations automatically.

### Open

- None.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Throttle failed fleet discovery
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/studioFleet.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studioFleet.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetTransport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetTransport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetDiscovery.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/studioFleet.test.ts apps/server/src/fleet/fleetTransport.test.ts apps/server/src/fleet/fleetTransport.teamRules.test.ts

### T-02 Surface load and renewal failures
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/machineLoadPolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/machineLoadPolicy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/FleetWorkerGrants.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/FleetWorkerGrants.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/machineLoadPolicy.test.ts apps/server/src/fleet/FleetWorkerGrants.test.ts apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts

### T-03 Bound background RPC waits
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/client.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/client.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/syncDeadline.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/rpc/client.test.ts

### T-04 Preserve incompatible project instructions
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemorySync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemorySync.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/linkedMemoryMerge.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/linkedMemoryMerge.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/LinkedMemorySync.test.ts apps/server/src/project/linkedMemoryMerge.test.ts apps/server/src/project/linkedMemoryThreeWay.test.ts

### T-05 Reduce repeated failed background lookups
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PullRequestSyncReactor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PullRequestSyncReactor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestSyncRetry.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestSyncRetry.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/PullRequestSyncReactor.test.ts

### T-06 Reuse encoded thread rows during large saves
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/shellEncoding.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/shellEncoding.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/connection/storage.test.ts

### T-07 Align process and rendering guidance with measured behavior
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessSupervisor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts apps/server/src/process/ProviderProcessSupervisor.test.ts

### T-08 Document the CPU load signal on the wire
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/studioFleet.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/studioFleet.test.ts apps/server/src/fleet/machineLoadPolicy.test.ts

### T-09 Preserve existing sharing when automatic renewal fails
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/personalShareDecision.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/personalShareDecision.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/fleetWorkers.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/fleetWorkers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/personalShareDecision.test.ts apps/server/src/fleet/FleetWorkerGrants.test.ts apps/web/src/studio/fleetWorkers.test.ts
