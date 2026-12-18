# 1935 Critical Persi first-install regression

## Problem
A new coordinator reported a 401 on internal tools. Isolate the provider transport from provider sign-in.

## Scope
Internal MCP on first use and reconnection. Only isolated fixtures. Exclude account changes and live data.

## Acceptance Criteria
- [ ] AC-01: A fresh process reaches internal tools with its own credential without exposing it in arguments.
- [ ] AC-02: Missing credentials stay rejected with actionable guidance. Reconnection never replays work.

## Approach
Compare release and main. Probe the SDK with a loopback fixture. Correct the confirmed transport failure and exercise registry restart, denial and tool calls.

## Decisions
Use synthetic credentials and a local provider stub. Record device coverage separately.

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks
### T-01 Repair internal MCP transport and verify recovery
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/McpHttpServer.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/McpHttpServer.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts apps/server/src/mcp/McpHttpServer.test.ts apps/server/src/mcp/McpSessionRegistry.test.ts

### T-02 Guard every SDK URL spelling and scrubbed launch
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts

### T-03 Refuse a dead process after reconnect and surface failed initialization
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts

### T-04 Pin a compatible CLI for fresh provisioning
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provision/manifest.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provision/runner.test.ts
