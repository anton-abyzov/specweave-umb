# 1929 Configurable scheduled routine routing

## Problem

On December 17, 2026 the M4 disk guard woke the same thread every time its check passed. Grok Build returned usage limits on turns 258, 259 and 261. Codex completed turn 260 between them. A routine only chose Daily when it opened a thread. Later turns could inherit a different provider or return to a saved pin, and the last run alone could hide earlier limits.

## Scope

Give routines an explicit track in Persi settings and scheduling tools. Decide at each actionable occurrence and keep the thread, occurrence id, check, grant and Stop protections. Verify the actual M4 choices without touching the live guard. Leave other threads, global tracks, sign-ins and spend settings alone.

## Acceptance Criteria

- [ ] AC-01: Daily, Complex and Lightweight selections survive create, read, edit and runner copies. A specific model remains explicit. Editing an older routine preserves its choices.
- [ ] AC-02: Each actionable occurrence resolves a fresh eligible route for new and reused threads. Ordinary unpinned work defaults to Daily. Complex uses its own order. Lightweight prefers subscription Haiku then Sonnet where available. Selection makes no model call.
- [ ] AC-03: Exhausted or held routes are skipped even after an intervening run. Unreported resets back off for a bounded time. Known resets and successful recovery restore eligibility.
- [ ] AC-04: Automatic routes respect available subscriptions, project settings, permitted accounts, team rules and configured fallback. Pins keep their identity. No unattended fallback buys tokens, including a provider-limit continuation after dispatch.
- [ ] AC-05: A quiet check makes no turn. A held or deferred occurrence avoids duplicate dispatch, side effects and repeated failure alerts. Recovery reuses the occurrence safely and respects Stop.
- [ ] AC-06: The routine editor and list distinguish tracks and pins, show the default and explain the lightweight choice. A person can save, reopen and change a track.

## Approach

Use the existing optional run-policy JSON and routine wire definitions. Check guard and admission first. Derive candidate order from the effective settings and the supported providers on the runner, then apply usage, previous limits, eligibility and existing queue gates at dispatch. Preserve stable occurrence IDs. Exercise the scheduling service and UI with synthetic guards and local providers. Keep incident evidence private.

## Decisions

### Asked
- None.

### Defaulted
- Keep a pin distinct from a saved creation snapshot. Explicit single-model project settings and existing one-time thread reminders retain their intent. Lightweight may use an eligible Daily route if its preferred subscription models are unavailable and switching is allowed.
- Defer before sending when no safe route is available. Never replay a sent prompt to compensate for an unknown outcome.

### Open
- None.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Persist the choice, resolve each fire and protect retries
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/scheduledTask.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/scheduledTask.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.routineWorkspace.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/away/AwayRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskStorage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskCopies.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskDefinitionHash.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunnerReceive.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskTransferIn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskProviderRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRouting.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskProviderRoute.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.providerGate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.providerGate.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskThreadGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskOccurrence.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.continuation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextOverflowRecoveryWorker.ts | Test: node node_modules/vite-plus/bin/vp test run packages/contracts/src/scheduledTask.test.ts apps/server/src/mcp/OrchestratorMcpService.routineWorkspace.test.ts apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts apps/server/src/scheduledTasks/ScheduledTaskProviderRoute.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.providerGate.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts apps/server/src/orchestration-v2/ProviderFallbackWorker.continuation.test.ts

### T-02 Expose routine controls and document operation
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ScheduledTasksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/RoutineTrackPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/RoutineTrackPicker.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scheduledTasksSettings.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scheduledTasksSettings.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ScheduledTaskRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/RoutineQuickForm.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutines.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutines.test.tsx, repositories/anton-abyzov/specwithcode/docs/user/routine-routing.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/RoutineTrackPicker.test.tsx apps/web/src/components/settings/scheduledTasksSettings.logic.test.ts apps/web/src/components/studio/ProjectRoutines.test.tsx
**Dependencies**: T-01


### T-03 Align the scheduling tools and translations with per-run routing
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/promptSize.test.ts apps/server/src/mcp/toolkits/orchestrator/tools.test.ts apps/web/src/i18n/i18n.test.ts apps/web/src/i18n/retiredPhrases.test.ts apps/web/src/components/settings/RoutineTrackPicker.test.tsx
**Dependencies**: T-01, T-02

### T-04 Exercise automation attribution with a ready subscription and an empty catalog
- AC: AC-02, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadLaunchService.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.providerGate.test.ts
**Dependencies**: T-01

### T-05 Enforce effective route, grant, wait and Stop policies after review
- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRouting.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskGrantGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskGrantGate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.providerGate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.providerGate.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskProviderRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskOccurrence.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunnerReceive.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskTransferIn.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ScheduledTasksSettings.tsx, repositories/anton-abyzov/specwithcode/docs/user/routine-routing.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts apps/server/src/scheduledTasks/ScheduledTaskGrantGate.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.providerGate.test.ts apps/server/src/scheduledTasks/ScheduledTaskProviderRoute.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.lifecycle.test.ts apps/server/src/scheduledTasks/ScheduledTaskTransfer.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.review.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.review2.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.provenance.test.ts
**Dependencies**: T-01
