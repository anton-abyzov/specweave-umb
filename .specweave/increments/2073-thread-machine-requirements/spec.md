# 2073 Check required operating systems and programs before assigning threads

## Problem

An investigation requiring an installed desktop app landed on Linux, where the app has no release. The coordinator described the intended Mac in the brief but sent neither a machine nor needs. Persi ranked by load without checking any program. Even declared needs accepted candidates with unknown support.

## Scope

Cover Persi worker launch, local delegation and batches, remote acceptance, migration and continuation, and routine dispatch. Keep worker order, grants, provider routing, busy fallback and existing threads intact. No settings change, background scan, data migration, push, deployment or live experiment.

## Acceptance Criteria

- [ ] AC-01: A Skydive internals investigation without explicit needs skips Linux even if the only capable Mac is busy. A passing mention in unrelated documentation leaves placement unchanged.
- [ ] AC-02: A named or automatic target must meet all requested OS and program requirements. Unavailable, uninstalled, disabled and unverified programs yield machine-specific reasons. No match starts nothing.
- [ ] AC-03: Local child and batch requests check before creation. Remote launches carry needs, recheck on the receiving machine and never redirect on receipt.
- [ ] AC-04: A thread keeps its requirements through storage and handoff. A mismatch stops migration or continuation before lease acceptance or thread launch.
- [ ] AC-05: A routine checks its requirements on its runner before dispatch, including reused threads, guard checks and newly created threads.

## Approach

Extend the existing needs vocabulary and machine platform response. Ask only for relevant catalog entries on fresh capability calls. Apply hard eligibility before the existing load order. Keep requirements on the thread alongside other optional launch metadata, on the replicated checkpoint metadata and in the routine brief. Use synthetic fleets and disposable test homes.

## Decisions

### Asked

- D-01 Anton requested a local fix and tests only. No push or deployment.

### Defaulted

- D-02 Supported means the program catalog identifies a release for that OS. Installed means a regular executable file was found at a catalog location or on the service search path. Enabled means this service account can execute it, or the dedicated developer-tool readiness check succeeds. A running process, login, individual app features and privacy grants are separate. Never run arbitrary probe input.
- D-03 A missing, malformed, expired or failed required observation disqualifies even a pinned machine. Ask afresh for constrained placement and check again on receipt. Reuse no cached program inventory. No requirements means no additional probe.
- D-04 Declare needs explicitly. Infer narrow execution and installed-app requests when omitted, including the incident. Do not infer from every mention. Keep a busy qualifying worker as a last resort within its priority group.
- D-05 Extend the catalog with reviewed program identifiers and OS-specific checks. Reject unknown identifiers. This avoids exposing a remote path or command probe.

### Open

- None.

## Tasks

### T-01 Check launch candidates and persist requirements
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/machineNeeds.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/programSupport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/launchNeeds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/thisMachinePlatform.ts, repositories/anton-abyzov/specwithcode/apps/server/src/device/iosSimulatorSupport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/launchNeeds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/programSupport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.test.ts | Test: cd /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-252676fd/repositories/anton-abyzov/specwithcode && /Applications/Persi.app/Contents/Resources/cli/persi checks run --label '2073 focused tests' -- env HOME=/Users/anton/.specwithcode/m5/scratch/2026-12-26-thread-machine-requirements/home STUDIO_HOME=/Users/anton/.specwithcode/m5/scratch/2026-12-26-thread-machine-requirements/home/test GOMAXPROCS=2 RAYON_NUM_THREADS=2 nice -n 15 node node_modules/vite-plus/bin/vp test run --maxWorkers=1 apps/server/src/fleet/launchNeeds.test.ts apps/server/src/fleet/programSupport.test.ts apps/server/src/fleet/RemoteWorkers.test.ts apps/server/src/mcp/toolkits/project/remoteLaunch.test.ts apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts apps/server/src/mcp/OrchestratorMcpService.test.ts

### T-02 Recheck moves and routines on the destination
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/scheduledTask.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffMoves.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffReceiver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffMove.test.fixture.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskAdmission.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunnerReceive.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunnerWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskTransferIn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffMove.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskAdmission.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts | Test: cd /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-252676fd/repositories/anton-abyzov/specwithcode && /Applications/Persi.app/Contents/Resources/cli/persi checks run --label '2073 focused tests' -- env HOME=/Users/anton/.specwithcode/m5/scratch/2026-12-26-thread-machine-requirements/home STUDIO_HOME=/Users/anton/.specwithcode/m5/scratch/2026-12-26-thread-machine-requirements/home/test GOMAXPROCS=2 RAYON_NUM_THREADS=2 nice -n 15 node node_modules/vite-plus/bin/vp test run --maxWorkers=1 apps/server/src/handoff/handoffMove.test.ts apps/server/src/scheduledTasks/ScheduledTaskAdmission.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts
