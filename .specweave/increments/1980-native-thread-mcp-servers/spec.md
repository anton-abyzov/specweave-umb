# 1980 Persi threads load the user's MCP servers on Antigravity, Cursor and Gemini

## Problem

An MCP server can be present on the machine and absent in a Persi thread. The Antigravity profile is isolated, Cursor replaces its workspace MCP configuration on send, and Gemini can hide tools in untrusted folders. Integrations gives no explanation for a Copilot server disabled outside Persi.

## Scope

Load existing machine-local configurations for chat and explain tool availability in both Integrations flows. Preserve isolation, explicit trust choices, per-machine permissions and increment 1569. Coordinate shared UI with 1637 and rebase before integration. No global trust edits, credential changes, provider installs or manual release.

## Acceptance Criteria

- [ ] AC-01: Antigravity chat keeps studio-code and includes valid user stdio and HTTP servers on start and reactivation. The config directory wins over the legacy directory by name, including disabled entries. Malformed declarations cannot take down chat.
- [ ] AC-02: Each Antigravity instance can turn off “Load my Antigravity MCP servers”. It defaults on. Probes and text generation retain their private profiles and do not inherit these servers.
- [ ] AC-03: Cursor uses its user and project MCP servers alongside the current studio-code session on successive turns.
- [ ] AC-04: Gemini CLI receives process-scoped workspace trust for owner-added project roots only. Unrelated agents, explicit denials and other folders keep their existing trust behavior.
- [ ] AC-05: The library lists both Antigravity sources once per name. New declarations target the current file. Edits protect legacy entries, other names and backups.
- [ ] AC-06: Guided add and the server list distinguish Copilot-disabled declarations and offer Enable on the correct machine. Both explain Gemini folder trust without assuming an unknown folder is trusted or untrusted.

## Approach

Verify the installed CLIs and SDK against the adapters. Carry the Antigravity declarations at the chat runtime boundary, including ACP activation overrides. Check credential lifetime before removing Cursor send overrides. Derive Gemini eligibility from the project binding and actual working folder. Extend existing discovery and guarded edit flows and reuse 1637 sign-in surfaces. Run focused tests, web and server builds and headless UI checks. Check for Higgsfield tools through both live adapters on M5 without generating media.

## Decisions

### Defaulted

- D-01 A disabled current entry masks the legacy name. The private Antigravity profile is never populated with a copy of user config.
- D-02 Scope trust to the Gemini child only. Preserve an explicit refusal. Explain the CLI's separate trust behavior when there is no project context.

### Open

- None.

## Review

- Reviewer: google (gemini-4-neon)
- Route: Copilot (High), then Antigravity if unavailable
- Depth: deep
- Required: yes

## Tasks

### T-01 Preserve native MCP servers in chat

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/, repositories/anton-abyzov/specwithcode/apps/server/src/provider/, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.test.ts | Test: node node_modules/vite-plus/bin/vp test run AntigravityAdapterV2.test CursorAdapterV2.test AcpRegistryAdapterV2.test AntigravityTextGeneration.test

### T-02 Show and manage effective declarations

- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectConnectionService.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/nativeConnections.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/, .specweave/increments/1980-native-thread-mcp-servers/reports/ | Test: node node_modules/vite-plus/bin/vp test run NativeConnectionDiscovery.test NativeConnectionApply.test NativeConnectionEdit.test NativeConnectionsPanel.test AddServerFlow.test McpSignIn.test

### T-03 Document native session and trust behavior

- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/docs/connections-library.md | Test: git diff --check

### T-04 Verify Gemini trust boundaries

- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiWorkspaceTrust.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.test.ts | Test: node node_modules/vite-plus/bin/vp test run AcpRegistryAdapterV2.test

### T-05 Use the server JSON codecs for MCP declarations and Copilot previews

- AC: AC-01, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AntigravityMcpServers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/NativeConnectionDiscovery.ts | Test: node node_modules/vite-plus/bin/vp test run AntigravityAdapterV2.test NativeConnectionApply.test NativeConnectionDiscovery.test

### T-06 Restrict implicit workspace trust and protect disabled declarations

- AC: AC-01, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/NativeConnectionManage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/NativeConnectionApply.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/NativeConnectionDiscovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AntigravityMcpServers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts | Test: node node_modules/vite-plus/bin/vp test run RuntimePolicy.test NativeConnectionApply.test AntigravityAdapterV2.test AcpRegistryAdapterV2.test

### T-07 Keep translated provider fields visible to the phrase guard and outline Cancel

- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/i18n.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ServerAvailability.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts quietLabelledButtons.guard.test NativeConnectionsPanel.test AddServerFlow.test ProviderSettingsForm.test
