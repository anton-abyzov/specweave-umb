# Diagnose rejected access changes on remote Persi chats

## Problem

The owner selected Full access for a stopped m4 worker. M5 showed only a retry instruction after the destination refused it twice.

## Scope

Find the failed authorization check, preserve agent and team restrictions, and show actionable access errors. Leave the live worker, approvals and backups intact.

## Acceptance Criteria

- [x] AC-01 Trace the exact remote worker and distinguish stopped state, sender policy and server support.
- [x] AC-02 Show the server's reason when the destination rejects a change. Preserve the prior selection.
- [x] AC-03 Regress verified owner and rejected requests. Preserve the original chat.

## Approach

Compare launch and destination evidence with the signed release. Exercise remote changes with isolated fixtures.

## Decisions

Keep the existing worker and history. Do not bypass grant verification.

## Tasks

### T-01 Diagnose the refusal and preserve the reason

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.grantOrigin.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.logic.test.ts | Test: pnpm --dir apps/web test src/components/ChatView.logic.test.ts
