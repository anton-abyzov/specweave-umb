# Route substantial coordinator requests to reusable topic threads

## Problem

The personal coordinator wrote a full RLHF tutorial with diagrams beside an unrelated open topic. The general knowledge exception has no limit and provider instructions explicitly allow relaying results.

## Scope

Personal and project coordinator turns, topic ownership, delegation and completion. Keep existing project authorization, worker placement and Stop controls.

## Acceptance Criteria

- [x] AC-01: A detailed RLHF explanation with visuals and substantial work route to a matching worker or a new one. Simple answers and decisions stay local.
- [x] AC-02: Follow-ups retain the right owner, duplicate starts are guarded and unrelated, stopped or foreign threads never receive automatic work.
- [x] AC-03: Workers retain results. Coordinator acknowledgements and completion events allow only a short link or silence except genuine user actions.

## Approach

Classify current turns before provider dispatch, reconcile role instructions and check ownership at delegation. Exercise routing, wake and boundary cases with focused server tests.

## Decisions

Use existing dispatch tools for authority and machine checks.

## Tasks

### T-01 Route substantial work and follow-ups
- AC: AC-01, AC-02 | Files: apps/server/src/orchestration-v2/ProviderTurnStartService.ts, apps/server/src/project/coordinatorRouting.ts, apps/server/src/mcp/OrchestratorMcpService.ts, apps/server/src/mcp/topicLaunch.ts, apps/server/src/mcp/OrchestratorMcpService.test.ts, apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts, apps/server/src/mcp/toolkits/project/handlers.test.ts, apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts, apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts, apps/server/src/mcp/toolkits/project/remoteLaunch.test.ts, apps/server/src/mcp/toolkits/project/handlers.ts, apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, apps/server/src/project/coordinatorRouting.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/coordinatorRouting.test.ts

### T-02 Align role and completion rules
- AC: AC-03 | Files: apps/server/src/project/ProjectWorkspaceService.ts, apps/server/src/provider/StudioOrchestrationInstructions.ts, apps/server/src/orchestration-v2/DelegatedCompletionText.ts, apps/server/src/provider/StudioOrchestrationInstructions.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/StudioOrchestrationInstructions.test.ts
