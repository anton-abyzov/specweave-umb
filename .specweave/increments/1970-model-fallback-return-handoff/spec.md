# Return to the preferred model between tasks with a bounded handoff

## Problem

On December 18, 2026 a Fable-only stop skipped the next Complex entry when its usage read was 5 minutes and 1 second old. A new message could beat the background sweep back to the preferred model. The return could then replay a large cold prefix or omit a later-numbered run that had already finished. See the [December 18 investigation](../../reports/threads/2026-12-18-fable-runs-out-complex-track-9e421f-202acd.md) and increments 1579, 1609, 1664 and 1460.

## Scope

Implement the six code recommendations in the investigation for Persi. Keep the current track order, model options, provider and account settings, spending restrictions, Stop, Resolve, Review, coordinator and routine policies. No migration, live paid probes, settings screen changes or Threads panel changes.

## Acceptance Criteria

- [ ] AC-01 A stopped thread checks a stale eligible higher-ranked source once before skipping it for a lower one. Refresh failure or unavailability still allows a verified substitute. Repeated sends and sweeps share the five-minute read limit per source.
- [ ] AC-02 A new ordinary message at an idle task boundary checks the original source and uses it on verified recovery. It respects the relevant model window, reset, account change, threshold, cooldown and holds. Unknown capacity cannot cause an early return or block an available substitute.
- [ ] AC-03 Active work, queued continuations, background tasks, outstanding requests and explicit choices stay protected. An old unpicked composer value cannot undo a return. An unpicked UI launch on a substitute remembers its preferred track entry.
- [ ] AC-04 After restart, unexpired source holds, failed return backoff and successful returns still prevent a repeated move. Expired or superseded evidence cannot strand work.
- [ ] AC-05 A bounded handoff includes the goal, latest instructions, available decisions, outstanding work, changed files, completed actions and recovery references. It treats history as data, flags omissions and avoids duplicating work or disclosing private reasoning.
- [ ] AC-06 A queued request includes completed fallback work that ran ahead of it, even with a higher run number. The current request, future queued requests and rolled-back work are excluded.
- [ ] AC-07 An eligible large, cold Claude return can use a fresh native session and one bounded full brief. Warm, small, unmeasured or unsafe returns retain native continuity. Existing coordinator protections remain intact.

## Approach

Use the actual selection policy to identify stale candidates. Share a time-bounded, deduplicated usage refresh and reuse the worker's return rules at the human send boundary. Preserve explicit intent through dispatch and revalidate after asynchronous reads. Use durable records for restart recovery without changing the database schema. Keep the selection and launch changes together because they share dispatch state.

Apply the existing handoff budget to both header and history. Derive the header from recorded facts and the side-effect journal. Use executed work to select history. Only after the brief and ordering checks pass, reuse the guarded idle-restart path for large cold returns. Run focused red and green tests in a private test home with fake providers, build touched apps and use CI for the full suites.

## Decisions

### Asked

- D-01 Anton approved the December 18 recommendations on December 19, 2026.

### Defaulted

- D-02 Refresh stale usage once. Keep the freshness window at five minutes.
- D-03 Use the existing coordinator thresholds of 100,000 measured tokens and 60 minutes for cold Claude returns. If evidence is missing, prefer continuity.
- D-04 Preserve native history on disk. Use existing durable records or a bounded local store without a migration. Never change account, credit, Fast or track settings.

### Open

- None.

## Review

- Reviewer: google
- Route: Gemini 4 Neon on the project Review track
- Depth: deep
- Required: yes

## Tasks

### T-01 Respect priority, task boundaries and durable return state
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.pingPongSweep.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.launchReturn.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.continuation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitFallbackReturn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitFallbackReturn.accountChange.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitSourceHolds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitSourceHolds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecoveryState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecoveryState.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/QueueFollowsThread.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UnopenableHolds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TracksLaunch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TracksLaunch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TaskRouting.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.heldSources.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run ProviderFallbackWorker limitFallbackReturn limitSourceHolds fallbackRecovery ThreadMessageIntake TracksLaunch packages/client-runtime/src/operations/commands.test.ts

### T-02 Carry executed work and avoid a cold replay on eligible returns
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffBudget.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffBudget.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffDelivery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffLifecycle.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/coordinatorIdleRestart.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/coordinatorIdleRestart.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/handoffBrief.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/handoffBrief.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/handoffRunHistory.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/handoffRunHistory.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/startOnlyDispatch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/StartOnlyDispatch.test.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run ContextHandoff ProviderTurnStartService.test coordinatorIdleRestart handoffBrief handoffRunHistory StartOnlyDispatch

### T-03 Identify capacity skips in the lane resolver and check return freshness
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.preswitchReturn.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run modelLanes.test TracksLaunch.test ProviderFallbackWorker.preswitchReturn.test

### T-04 Exercise failed fallback recovery with live allowance windows
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.unopenable.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ProviderFallbackWorker.unopenable.test

### T-05 Keep open plan steps in the narrow history read used by a fresh session
- AC: AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/TurnStartReads.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run TurnStartReads.test ContextHandoffService.test

### T-06 Keep missed turns in order and deliver superseded handoffs once
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffDelivery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/handoffBrief.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/handoffBrief.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/testkit/ProviderSwitch.integration.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ProviderSwitch.integration.test ContextHandoff handoffBrief

### T-07 Preserve variant-only moves and exercise explicit credit requests through the real composer
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.control-reads.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/explicitCreditSend.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run Orchestrator.control-reads.test Orchestrator.preswitchOrigin.test explicitCreditSend.test

### T-08 Separate the send deadline from the shared usage read and honor expired resets
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.pingPongSweep.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.launchReturn.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitFallbackReturn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitFallbackReturn.preswitch.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ProviderFallbackWorker limitFallbackReturn fallbackRecovery

### T-09 Respect explicit draft picks, inherited options and the latest executed plan
- AC: AC-02, AC-03, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/explicitCreditSend.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/handoffBrief.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.control-reads.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run explicitCreditSend.test ContextHandoffService.test Orchestrator.control-reads.test packages/client-runtime/src/operations/commands.test.ts

### T-10 Keep a stopped thread on track while a higher-ranked usage read is pending
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.pingPongSweep.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ProviderFallbackWorker fallbackRecovery

### T-11 Keep context variants eligible and remember explicit third-model picks
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.preswitchOrigin.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.control-reads.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.launchReturn.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run Orchestrator.preswitchOrigin Orchestrator.control-reads ProviderFallbackWorker.launchReturn

### T-12 Distinguish inherited mobile outbox models from deliberate choices
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/state/thread-outbox-model.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/thread-outbox.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/use-thread-composer-state.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/use-thread-outbox-drain.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/mobile/src/state/thread-outbox.test.ts apps/mobile/src/state/use-thread-outbox-drain

### T-13 Consume a mobile pick once and preserve its intent through retries and edits
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/state/thread-outbox-model.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/thread-outbox.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/use-thread-composer-state.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/use-thread-outbox-drain.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/use-thread-outbox-drain.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/edit-pending-thread-message.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/edit-pending-thread-message.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/outbox-draft-selection.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/mobile/src/state/edit-pending-thread-message.test.ts apps/mobile/src/state/use-thread-outbox-drain apps/mobile/src/state/thread-outbox.test.ts apps/mobile/src/state/use-composer-drafts.test.ts

### T-14 Recheck completed target reads and release a cancelled caller's wait
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/fallbackRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.pingPongSweep.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ProviderFallbackWorker fallbackRecovery
