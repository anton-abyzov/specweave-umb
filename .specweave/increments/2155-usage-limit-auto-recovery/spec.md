# 2155 Resume a thread stopped by a usage limit once its provider has room

## Problem

A fresh read can show room on the same Codex pool but an automatic arm stays unknown. Repeated checks of the first few threads leave others waiting indefinitely.

## Scope

Recover on the same subscription, handle early refills across restarts, pace starts, preserve queues and report the wait accurately. Leave first wakes, provider switch settings and Grok missing resets alone. Real subscription recovery needs post-release evidence from an actual stop. No forced release.

## Acceptance Criteria

- [ ] AC-01: A thread stopped by a usage limit resumes by itself once its provider has room. Fresh same-pool Codex permission starts exactly one turn before or after the stored reset.
- [ ] AC-02: Changed identities, uncertain legacy bindings, person stops and failed admission cannot authorize a plain resume. A stale bind can recover with proof that the account predates the stop.
- [ ] AC-03: Every due thread gets checked and starts on one instance are spaced. A rolled window can recover after a restart.
- [ ] AC-04: Queued messages follow the successful recovery turn. Children and completed turns carry no stale recovery and unknown observations give a reason.
- [ ] AC-05: Automatic waits stay out of Needs you, the card explains ask and the guide matches the checks.
- [ ] AC-06: Queued runs blocked by a usage limit alone do not defer updates. Runnable work still does.

## Approach

Carry server-bound identity and spent window evidence in the existing recovery projection. Keep the native admission check per thread, sort checks oldest first and share the instance spacing gate. Test the real orchestrator transition and queue drain. Check the card and both update readers with synthetic data. Build web and server. Request independent Review track review and merge on green required CI.

## Decisions

### Defaulted

- Oldest first instead of a shared permission. Admission depends on each thread's workspace.
- Keep the scheduled recovery sweep as the source of fresh permission. A ledger entry alone cannot authorize a run.

### Open

- None.

## Tasks

### T-01 Recover safely and release the queue
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitAvailability.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/usageLimitRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/SubagentProjection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/SubagentProjection.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.earlyRoom.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.derived.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/usageLimitRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/usageLimitRecovery.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/runtimeLayer.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.testkit.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2LimitRecovery.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run UsageLimitRecoveryWorker usageLimitRecovery.test SubagentProjection.test && node node_modules/vite-plus/bin/vp test run runtimeLayer.test -t "guards native permission recovery"

### T-02 Explain automatic waits
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/en.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/zh.ts, repositories/anton-abyzov/specwithcode/docs/user/usage.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run projectAttention.test UsageLimitRecoveryBanner.test

### T-03 Distinguish blocked queues from work
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update_read.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-read-speed.py, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.interactive.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.staleWaits.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.closedQuestions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdateParity.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ServiceUpdatePreparation.test ServiceUpdateParity.test
