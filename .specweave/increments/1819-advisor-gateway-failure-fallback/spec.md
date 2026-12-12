# Advisor gateway failure fallback

## Problem

An Antigravity consult returned an HTTP 502 stream diagnostic as completed advice. The caller accepted a gateway failure without trying an eligible source.

## Scope

Handle the observed Antigravity gateway diagnostic in brief Advisor calls. Keep usage-limit recovery, ordinary agents, model settings, grant and billing policy unchanged.

## Acceptance Criteria

- [ ] AC-01: A gateway-only 502 response continues the same Advisor child on the next eligible configured provider. The caller receives one answer.
- [ ] AC-02: When no eligible source remains, the consult fails once without delivering the diagnostic as advice or creating a usage-limit hold.
- [ ] AC-03: Valid replies explaining or quoting HTTP 502 remain answers. Stops, exclusions, grant restrictions and spending limits still apply.

## Approach

Recognize the complete provider diagnostic at the ACP terminal boundary. Carry a specific provider failure code into the guarded Advisor continuation. Verify via a local HTTP error fixture, ACP transport and persisted child events.

## Decisions

Keep gateway failures scoped to this consult. Do not send paid requests or change provider settings.

## Tasks

### T-01 Handle gateway errors in Advisor calls
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorGateway.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.limitReply.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/SubagentProjection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpReply.testkit.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.limitReply.test.ts apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts apps/server/src/mcp/AdvisorConsult.test.ts

### T-02 Cover proxy variations and skip pending subscriptions before dispatch
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorGateway.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.limitReply.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/SubagentProjection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpReply.testkit.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.limitReply.test.ts apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts apps/server/src/mcp/AdvisorConsult.test.ts
