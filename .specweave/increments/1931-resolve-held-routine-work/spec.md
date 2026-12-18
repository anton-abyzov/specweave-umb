# Resolve failed threads with held routine work

## Problem

Two Resolve calls on December 17, 2026 at 11:44:51 and 11:44:58 p.m. EST reached M4. Both failed because a queued message had not started. The open thread showed no error beside Resolve. The disk guard had a Gemini turn behind a Grok Build limit. The queued work did not start until after a manual Astra continuation.

## Scope

Fix explicit Resolve in the desktop and web project header and thread list, the destination server's queue policy and feedback. Verify local and paired machines using synthetic data. Preserve the schedule, model choices, pending decisions, Stop holds and automatic settlement policy. Increment 1929 owns model routing. No live cleanup, device actions or provider calls.

## Acceptance Criteria

- [ ] AC-01: An authorized person may resolve a failed or limited thread with a held queue on its own machine, locally or remotely. Resolve creates no turn, credit action or provider inference. A run in progress, runnable queue or blocking request still prevents settlement.
- [ ] AC-02: Preserve queued messages, identities, order and holds across duplicate clicks, reload, undo and reopen. A later scheduled delivery cannot reopen a parked queue, duplicate a guard or replay old work. Fresh work without a held queue follows the existing schedule. Automation cannot claim the human exception.
- [ ] AC-03: Resolve shows an inline reason at the point of use for a running turn, missing access, a disconnected or old host, or a refused command. No automatic Stop or navigation on failure. An accepted command refreshes the correct host and reflects persisted status.
- [ ] AC-04: Record the click timeline, actual limited account, queued and manual selections, authorization checks, server and client tests, and a headless capture. State the live verification limits.

## Approach

Use destination session provenance for explicit settlement. In the existing serialized settle command, recognize the same limit hold as queue drain and retain the queue with the existing durable hold. Guard late deliveries. Reuse the machine-specific access gate. Keep the selected thread visible until a positive command result and show errors beside the control. Verify the destination policy, storage, replay and both host scopes independently.

## Decisions

### Asked

- D-01 Anton requested deterministic Resolve without inference, no silent refusal and no lost or repeated work.

### Defaulted

- D-02 Preserve held work for an explicit continuation. Resolve does not cancel it or arm retries. An overlapping scheduled occurrence stays blocked while the hold remains. Reopening alone does not send work.

### Open

- none

## Tasks

### T-01 Preserve held work on destination settlement
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.earlyRoomResume.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/HeldQueueRelease.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RestartQueueHold.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts apps/server/src/orchestration-v2/Orchestrator.earlyRoomResume.test.ts apps/server/src/orchestration-v2/HeldQueueRelease.test.ts apps/server/src/auth/RpcAuthorization.test.ts

### T-02 Show authoritative Resolve feedback on local and remote threads
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.remoteResolve.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.test-fixtures.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useThreadActions.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useThreadActions.permissions.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectThreadResolution.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectThreadResolution.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useThreadResolveAccess.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadResolveAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/threadResolveBlocker.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/threadResolveBlocker.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadCommands.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadCommands.test.ts, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectWorkspace.remoteResolve.test.tsx apps/web/src/components/studio/ProjectWorkspace.test.tsx apps/web/src/components/studio/shell/ProjectThreadHeader.test.tsx apps/web/src/components/studio/shell/ThreadsPane.test.tsx apps/web/src/hooks/useThreadActions.permissions.test.ts apps/web/src/studio/projectThreadResolution.test.ts apps/web/src/studio/threadResolveAccess.test.ts apps/web/src/lib/threadResolveBlocker.test.ts packages/client-runtime/src/state/threadCommands.test.ts
**Dependencies**: T-01


### T-03 Keep automatic recovery and maintenance from releasing resolved work
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.earlyRoomResume.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/runtimeLayer.queueRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/providerFallbackPolicyTestHelpers.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectThreadResolution.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.remoteResolve.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.earlyRoomResume.test.ts apps/server/src/orchestration-v2/runtimeLayer.queueRecovery.test.ts apps/server/src/orchestration-v2/ProviderFallbackWorker.test.ts apps/web/src/components/studio/ProjectWorkspace.remoteResolve.test.tsx
**Dependencies**: T-02

### T-04 Preserve Resolve holds during context recovery and delayed automatic resumes
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/HeldQueueRelease.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextOverflowRecoveryWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextOverflowRecoveryWorker.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/HeldQueueRelease.test.ts apps/server/src/orchestration-v2/ContextOverflowRecoveryWorker.test.ts apps/server/src/orchestration-v2/Orchestrator.earlyRoomResume.test.ts apps/server/src/orchestration-v2/runtimeLayer.queueRecovery.test.ts apps/server/src/orchestration-v2/RestartContinuation.test.ts --maxWorkers=3
**Dependencies**: T-03
