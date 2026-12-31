# Fix unclickable coordinator Switch model and stale coordinator model dispatch

## Problem

When a project coordinator hits a usage limit and subsequent wakes/messages pile up as held queued runs (`status: "queued"`, `queueHeld: true`), the coordinator pane gets stuck:

1. **`Switch model` is disabled (unclickable) and `Retry last message` silently no-ops.** `coordinatorProgress()` in `apps/web/src/studio/coordinatorProgress.ts` treats every `status === "queued"` run as active without excluding `queueHeld === true`. That sets `coordinatorWorking = true` even though the coordinator is failed and idle (the working line is hidden behind the failure card), which sets `switchDisabled = true` on `CoordinatorFailureCard` and passes `nativeBusy = true` to `useProjectCoordinatorRecovery` so clicking `Retry last message` returns without dispatching.
2. **Held queued runs corrupt fallback/hand-pick display state.** `coordinatorRunningModel.ts` reads `newestRun(input.runs)` including held queued runs, so a held wake arriving after a failed run clears `fallback.spent` and a held wake arriving after a manual model pick clears `handPick`. `coordinatorActivity.ts` also treats `queueHeld: true` queued runs as live.
3. **Direct sends to a coordinator thread ignore the project's updated `coordinatorModelSelection`.** On M5 (Dec 31, 2026), 4 minutes after the user switched the coordinator to Antigravity `gemini-4-neon`, a worker called `studio_thread_send` (`OrchestratorMcpService.sendToThread`). Unlike `ProjectCoordinatorService.send`, `LaunchedWorkerWake`, `CoordinatorMessageReceiver`, and `ScheduledTaskService`, `OrchestratorMcpService.sendToThread`, `studio_thread_send_attachments`, and `ProjectWorkspaceRpc.wakeForSpecweave` omitted `ProjectCoordinatorService.nextTurnModel`, so the orchestrator fell back to stale `thread.modelSelection` (`claudeAgent / claude-opus-5-6`) and failed again on the exhausted provider.

## Scope

In:
- Ignore `queueHeld === true` queued runs (and unheld queued runs paused behind a held queue or `usage_limit` stop) in `coordinatorProgress`, `coordinatorRunningModel` latest-attempt checks, `coordinatorActivity`, `ProjectWorkspaceSurface`, and `CoordinatorConversation`.
- Add `nextTurnModelSelection` support to `ThreadManagementService.sendToThread` and `OrchestrationV2ServerCommand` (`message.dispatch`), resolve `ProjectCoordinatorService.nextTurnModel` via `wakeModelPicker` in `OrchestratorMcpService.sendToThread`, `attachment/handlers.ts` (`studio_thread_send_attachments`), `ProjectWorkspaceRpc.wakeForSpecweave`, `RemoteWorkerFollower`, `TelegramChannel`, `percyLink`, and `LiveAgentAsk`, and migrate inherited queued runs when a non-continuation message releases a held/limit-blocked queue in `Orchestrator.ts`.
- Unit, DOM, server, and headless Playwright regression tests reproducing the failed-limit + held-queue state.

Out:
- Changing `decision_coordinator_fallback.md` (coordinators remain on Daily for automatic fallback and never auto-switch onto Complex-only models).
- Changing user project settings or forcing `ProjectService.update` to mutate `thread.modelSelection` directly (which would violate the documented `handPick` / fallback display invariants).

## Acceptance Criteria

- [x] AC-01: When the coordinator has a failed run and one or more held queued runs (`status: "queued"`, `queueHeld: true`), `coordinatorProgress()` returns `null`, `Switch model` in `CoordinatorFailureCard` is enabled and opens the model picker to save a new model, and `Retry last message` dispatches a retry instead of silently returning.
- [x] AC-02: Held queued runs (`status: "queued"`, `queueHeld: true`) do not clear `fallback.spent` or erase a manual `handPick` in `coordinatorRunningModel`, and are not marked `live` in `coordinatorActivity`. Non-held queued runs preserve existing behavior.
- [x] AC-03: Direct sends to a project coordinator thread (`studio_thread_send`, `studio_thread_send_attachments`, `wakeForSpecweave`, plus channel/follower/voice/live-agent sends) resolve `ProjectCoordinatorService.nextTurnModel` for new and queued turns (including `steer_active` downgrades inside the orchestrator lock and inherited queued runs released from a held/limit-blocked queue) so they run on the updated `coordinatorModelSelection` (or Daily fallback) rather than stale `thread.modelSelection`, while steering/restarting an active run keeps the active run's model and non-coordinator threads remain unaffected.
- [x] AC-04: Headless Playwright verification reproduces the failed `usage_limit` + 2 held queued messages state, proves `Switch model` opens the picker and saves a new model and `Retry last message` dispatches, and saves screenshot evidence under `.specweave/increments/2139-coordinator-switch-model-recovery/reports/`.

## Approach

1. Web run-state helpers (`coordinatorProgress.ts`, `coordinatorRunningModel.ts`, `coordinatorActivity.ts`, `ProjectWorkspaceSurface.tsx`, `CoordinatorConversation.tsx`) — filter out held queued runs and queued runs paused behind a held queue or `usage_limit` stop via `unpausedCoordinatorRuns`, matching `Orchestrator.ts` `startNextQueuedRun`.
2. Server dispatch (`packages/contracts/src/orchestrationV2.ts`, `ThreadManagementService.ts`, `Orchestrator.ts`, `OrchestratorMcpService.ts`, `attachment/handlers.ts`, `ProjectWorkspaceRpc.ts`, `LaunchedWorkerWake.ts`, `RemoteWorkerFollower.ts`, `TelegramChannel.ts`, `percyLink.ts`, `LiveAgentAsk.ts`) — add `nextTurnModelSelection` to `ThreadManagementSendInput` and `OrchestrationV2ServerCommand`, wire `wakeModelPicker` / `coordinator.nextTurnModel` into all direct coordinator send paths, and migrate inherited queued runs on held/limit-blocked queue release.
3. Unit, DOM, server, and headless Playwright tests (`coordinatorProgress.test.ts`, `coordinatorRunningModel.test.ts`, `coordinatorActivity.test.ts`, `ProjectWorkspace.lifecycle.test.tsx`, `ThreadManagementService.test.ts`, `OrchestratorMcpService.activity.test.ts`, `attachment/handlers.test.ts`, `Orchestrator.queueFollowsThread.test.ts`, `ProjectWorkspaceRpc.test.ts`, `apps/web/tests/project-workspace/*`).

## Decisions

### Asked
- none (bug fix with clear user symptom and verified root cause)
### Defaulted (change any before sw-do)
- D-01: Keep `ProjectService.update` from directly mutating `thread.modelSelection` so existing fallback/handPick display invariants stay intact, and instead ensure every send path to the coordinator resolves `ProjectCoordinatorService.nextTurnModel`.
### Open
- none

## Tasks

### T-01 Exclude held queued runs from coordinator active progress, running-model attempt, and activity checks
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorProgress.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorProgress.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorRunningModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorRunningModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.lifecycle.test.tsx] | Test: vp test run apps/web/src/studio/coordinatorProgress.test.ts apps/web/src/studio/coordinatorRunningModel.test.ts apps/web/src/components/studio/ProjectWorkspace.lifecycle.test.tsx

### T-02 Resolve coordinator nextTurnModel on direct MCP and SpecWeave wake sends without disrupting active steers
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.activity.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/attachment/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceRpc.ts] | Test: vp test run apps/server/src/orchestration-v2/ThreadManagementService.test.ts apps/server/src/mcp/OrchestratorMcpService.activity.test.ts

### T-03 Add headless Playwright recovery check and evidence for failed-limit + held-queue coordinator state
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mockData.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/recovery-check.mjs] | Test: UI_EVIDENCE_DIR=/Users/anton/Projects/github/specweave-umb/.specweave/increments/2139-coordinator-switch-model-recovery/reports node apps/web/tests/project-workspace/recovery-check.mjs

## Delivery

- **PR:** https://github.com/anton-abyzov/persi/pull/2279 (merged `ea0904836aafc7c07f55453e921e9008274ea15a`, 38/38 CI checks green)
- **Review:** Round 2 adversarial review `ship` on `ef22d9e122` (`reports/reviews/review-gemini-4-neon-2.md`, ledger-recorded `reports/reviews/review-gemini-4-neon-3.md`)
- **Browser evidence:** `reports/1440-limit-held-before.png`, `reports/1440-limit-held.png`, `reports/390-limit-held-before.png`, `reports/390-limit-held.png`, `reports/recovery-results.json`
