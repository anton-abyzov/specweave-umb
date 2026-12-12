# Skip unavailable Muse accounts during routing

## Problem

A signed-in account without access can cost each new Daily thread two failed opens and about 28 seconds. A billing refusal can also stop a running turn.

## Scope

Fix automatic worker routing, Muse discovery and turn failures. Preserve configured tracks, settings and billing choices.

## Acceptance Criteria

- [ ] AC-01: New workers skip active open failures and usage holds and reconsider expired holds.
- [ ] AC-02: Accounts without a plan cannot advertise Muse subscription access. Keep eligible cold starts and API isolation.
- [ ] AC-03: Muse credit and plan refusals enter usage-limit fallback. Unrelated errors stay ordinary failures.

## Approach

Reuse heldInstances, filter the provider model list before lane selection and classify provider refusals at the adapter boundary. Verify focused tests, builds, review and required CI.

## Decisions

Keep Muse on Daily. Use the CLI account read to distinguish subscription access from a cached catalog. Keep runtime catalog checks for cold subscribed hosts.

## Tasks

### T-01 Route past unavailable Muse accounts and handle refusals
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/TaskRouting.ts, project/TaskRouting.test.ts, provider/Drivers/MuseDriver.ts, provider/Drivers/MuseDriver.account.test.ts, provider/muse/MuseAccount.ts, provider/muse/MuseAccount.test.ts, provider/muse/MuseDiscovery.ts, provider/muse/MuseDiscovery.test.ts, provider/muse/museTurnFailure.ts, provider/muse/museTurnFailure.test.ts | Test: node node_modules/vite-plus/bin/vp test run MuseDriver.account.test.ts TaskRouting.test.ts MuseDiscovery.test.ts MuseAccount.test.ts museTurnFailure.test.ts modelLanes.test.ts

### T-02 Apply review findings across worker launch paths
- AC: AC-01, AC-02, AC-03 | Files: apps/server/src/project/TaskRouting.ts, apps/server/src/project/TaskRouting.test.ts, apps/server/src/project/WorkerLaunchRoom.ts, apps/server/src/project/WorkerLaunchRoom.test.ts, apps/server/src/mcp/OrchestratorMcpService.ts, apps/server/src/review/AdversarialReviewService.ts, packages/shared/src/modelLanes.ts, packages/shared/src/taskRouting.ts, apps/server/src/provider/muse/MuseAccount.ts, apps/server/src/provider/muse/MuseAccount.test.ts, apps/server/src/provider/muse/museTurnFailure.ts, apps/server/src/provider/muse/museTurnFailure.test.ts | Test: node node_modules/vite-plus/bin/vp test run WorkerLaunchRoom.test.ts TaskRouting.test.ts taskRouting.test.ts modelLanes.test.ts MuseAccount.test.ts museTurnFailure.test.ts AdversarialReviewService.test.ts
