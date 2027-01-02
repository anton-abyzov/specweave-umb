# 2154 Harden thread credentials and Connect access

## Problem
The owner approved remediation of five findings in the December 8, 2026 Persi security review. A thread, external client or webhook must act only with the authority the owner granted it. Owners need to see which credentials and routines change during rollout.

## Scope
Thread CLI authentication, static MCP credentials, routine execution, provider process isolation, MCP audit records and launch accounting. Preserve coordinator delegation, linked-machine launches, phone, Watch and Chrome extension workflows.

## Acceptance Criteria
- [ ] AC-01 Each thread receives a distinct CLI credential bounded by its server-resolved project and current mode. The CLI never silently mints full access.
- [ ] AC-02 Connect refuses above-auto static tokens without valid proof of possession. External callers cannot schedule shell checks. Trusted internal routines retain their existing access checks.
- [ ] AC-03 Static credentials enforce a project allowlist and explicit fleet permission, disabled by default. An owner sees narrowed or revoked credentials and can reissue each in one action.
- [ ] AC-04 All webhook entry points identify supplied text as untrusted and cap execution at auto, including existing routines. The owner can see each affected routine.
- [ ] AC-05 Every provider and descendant shell, including Codex, is denied access to the secrets directory. Each MCP call produces a durable redacted audit record. Concurrent launches respect the authenticated token’s budget.
- [ ] AC-06 Existing owner workflows pass regression checks. After required CI and independent reviews, verify the urgent release on M5 and a second linked machine using benign token calls and remote launches.

## Approach
Implement in the order below. Use server-derived identity, transport and grants at execution boundaries. Test denials using inert fixtures and verify allowed controls alongside them. Review the installed behavior with positive smoke checks. Record affected routine names and token notices without logging credentials.

## Decisions
Preserve per-machine device approval and the one-way machine join with a remembered access ceiling. Routine sync retains a single writer on the epoch holder. Card provenance comes from the answering machine. Signed-in owners control remote threads directly while agents remain grant-scoped. Apply token restrictions to their actual credential class. Prefer existing persistence without a schema migration.

## Review
High risk. Gemini 4 Neon on Copilot, with Gemini CLI on Startup Credits as fallback, plus independent Claude Opus 5.5. Up to four rounds. Record the Opus verdict with specweave review --record.

## Tasks

### T-01 Thread CLI credentials
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/studioMcpClient.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/studioMcpClient.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/ | Test: cd repositories/anton-abyzov/specwithcode/apps/server && bun run test -- studioMcpClient

### T-02 Connect proof and outside shell-check refusal
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/auth/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/, repositories/anton-abyzov/specwithcode/packages/contracts/src/auth.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && bun run test -- OrchestratorMcpService

### T-03 Static token scope and owner reissue
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/auth/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/, repositories/anton-abyzov/specwithcode/packages/contracts/src/auth.ts, repositories/anton-abyzov/specwithcode/apps/web/src/ | Test: cd repositories/anton-abyzov/specwithcode/apps/server && bun run test -- EnvironmentAuth

### T-04 Webhook authority and affected routines
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/, repositories/anton-abyzov/specwithcode/apps/web/src/ | Test: cd repositories/anton-abyzov/specwithcode/apps/server && bun run test -- webhook

### T-05 Provider isolation, per-call audit and launch budgets
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ | Test: cd repositories/anton-abyzov/specwithcode/apps/server && bun run test -- AgentProtectedPaths

### T-06 Complete thread project enforcement and shared-provider CLI coverage before T-02
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/, repositories/anton-abyzov/specwithcode/apps/server/src/provider/, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/ | Test: cd repositories/anton-abyzov/specwithcode/apps/server && bun run test -- studioMcpClient
- Give Cursor and OpenCode 2 shells a per-thread capability without sharing identity between concurrent threads. Scope CLI calls to their thread project at server dispatch, including reads, delegated operations and explicit target overrides. Preserve the coordinator's authorized native workflows. Cover simultaneous MCP sessions, scoped workspace commands and changes to thread permissions with inert functional tests.
