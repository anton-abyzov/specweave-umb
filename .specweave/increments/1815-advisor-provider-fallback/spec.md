# Advisor provider fallback

## Problem

Two successive Advisor calls showed a Grok usage limit. A failed child can be archived before the worker sweep notices its limit.

## Scope

Handle usage limits in Persi brief consults. Keep normal worker routing and user settings unchanged.

## Acceptance Criteria

- [ ] AC-01: When an advisor hits a usage limit, the next eligible configured source can answer the same consult once, under the original wait and consult budget.
- [ ] AC-02: Later consults skip held sources until expiry. Selection respects order, exclusions, grants, billing and the caller model.
- [ ] AC-03: With no eligible alternative the consult ends once. Stops and unrelated failures do not trigger another attempt.

## Approach

Continue the same read-only child before publishing its terminal result. Share the advisor resolver and source holds across initial and later picks. Exercise the event path with a replay fixture.

## Decisions

Use the provider reset when given and the existing limit backoff otherwise.

## Tasks

### T-01 Route exhausted advisor calls
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/AdvisorConsult.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/AdvisorConsult.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts apps/server/src/mcp/AdvisorConsult.test.ts packages/shared/src/advisor.test.ts

### T-02 Address advisor review findings
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/AdvisorConsult.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/AdvisorConsult.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts apps/server/src/mcp/AdvisorConsult.test.ts packages/shared/src/advisor.test.ts
