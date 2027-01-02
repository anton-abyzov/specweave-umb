# 1811 Safety check for agents’ links and payments

## Problem

A person needs to know what Persi checked before a browser action and retain control over payments.

## Scope

Local checks for named browser links, Claude Code shell and fetch calls, and browser payment actions. Reuse the existing upload and cloud action guards. No external lookup, spending, screen control changes or release request.

## Acceptance Criteria

- [ ] AC-01: Chrome and preview open and navigate report link form, including host lookalikes, credentials and HTTP, without claiming reputation or echoing credentials in the verdict.
- [ ] AC-02: Protected uploads and cloud action holds still pass their regression checks.
- [ ] AC-03: Claude Code checks explicit links and identifies installs before Bash and WebFetch across modes, denies on check failure and preserves existing restrictions.
- [ ] AC-04: A recognised checkout or unreadable page holds click, type, press and evaluate in both browser toolkits for a person. Show site, amount and payee when available and leave card entry to the person.
- [ ] AC-05: Agents and automatic answers cannot confirm payment cards. Page snapshots and card details stay out of the approval record.

## Approach

Deliver three sequential PRs. Reuse the shared URL parser, compose Claude pre-tool hooks, then use thread questions with person-only provenance for browser payments. Run focused tests and a server build per change.

## Decisions

- Defaulted to the existing destination and file controls, and explicit unknown labels for missing payment facts. Recognition cannot cover every page or runtime-generated URL.

## Review

- Reviewer: gemini (Gemini 4 Neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Report named browser links and verify existing guards
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/safety/linkForm.ts, repositories/anton-abyzov/specwithcode/apps/server/src/safety/linkForm.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/browserExtension.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/previewAutomation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/safety/linkForm.test.ts apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/mcp/toolkits/preview/handlers.test.ts apps/server/src/preview/previewEgressProxy.test.ts apps/server/src/browserExtension/chromeTools.test.ts

### T-02 Check Claude shell and fetch requests
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeSafetyHook.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeSafetyHook.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ClaudeSafetyHook.test.ts ClaudeNoShellHook.test.ts

### T-03 Hold payment actions for the person
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/paymentApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/paymentApproval.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/core.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/fakeChrome.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/McpHttpServer.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/McpHttpServer.test.ts paymentApproval.test.ts apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/mcp/toolkits/preview/handlers.test.ts apps/server/src/mcp/toolkits/core.test.ts

### T-04 Require an explicit preview tab when a session owns several tabs
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/preview/handlers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/preview/handlers.test.ts

With two owned tabs and no tab ID, reject click, type, press and evaluate before the page probe or action. Test explicit selection and the single-tab case too.

### T-05 Show the person-only hold when a remote Chrome page cannot be read
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/chrome/handlers.test.ts

Test a forwarded page error and timeout through the remote error mapping. Neither may execute the action. Keep transport, authorization and lost-tab failures distinct.
