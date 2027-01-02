# 1961 Show MCP sign-in on the server list

## Problem

A configured web server such as Higgsfield looks ready in the default MCP connections list. The list offers Turn off and Remove. Only the comparison view shows whether each tool can use the server or needs sign-in.

## Scope

Expose the existing on-demand sign-in checks, per-tool states and approval flow in the main server list. Link existing catalog entries to their controls. Preserve credentials, the server protocol, permissions, manual setup and the comparison view.

## Acceptance Criteria

- [ ] AC-01: Without changing views, a user can check a web server, see the results beside the correct tools and complete the existing sign-in flow for a tool that needs it.
- [ ] AC-02: The list distinguishes unchecked entries from confirmed connections. Checks are opt-in, limited to the chosen server and respect the machine and permissions. Disabled, invalid and local command entries offer no sign-in.
- [ ] AC-03: An existing catalog entry leads to the corresponding server even under another filter. Turn off and Remove still use the normal change preview. A missing server still offers Add.

## Approach

Share the sign-in hook and results across the list and matrix. Limit a row check to its configured remote tools. Keep the in-progress card visible through filtering and invalidate stale status when configuration changes. Exercise the default list with mixed tool results and check it headlessly at desktop and narrow widths.

## Decisions

### Asked
- None.

### Defaulted
- Check on demand because Claude Code may contact a remote service. Leave authentication and storage to each tool.
- Keep the existing multi-tool management actions and the comparison view.

### Open
- None.

## Tasks

### T-01 Make server sign-in visible and actionable in the list
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ServerList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/mcpSignIn.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/AddServerFlow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/AddServerFlow.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/McpSignIn.test.tsx apps/web/src/components/connections/NativeConnectionsPanel.test.tsx apps/web/src/components/connections/AddServerFlow.test.tsx apps/web/src/components/connections/serverRows.test.ts apps/web/src/components/connections/ConnectionMatrix.test.tsx

### T-02 Document the server list and its checks
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/docs/connections-library.md, repositories/anton-abyzov/specwithcode/docs/user/using-the-app.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/NativeConnectionsPanel.test.tsx

### T-03 Hide pending approval when settings access is lost and clarify scan limits
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/McpSignIn.test.tsx

### T-04 Update the server list help in every supported language
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts

### T-05 Use the displayed declaration to decide which tools can sign in
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/mcpSignIn.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/serverRows.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/serverRows.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/McpSignIn.test.tsx apps/web/src/components/connections/serverRows.test.ts

### T-06 Label mixed local and web connections by tool
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ServerList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/NativeConnectionsPanel.test.tsx

### T-07 Keep cached connections out of sign-in while discovery is disabled
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/NativeConnectionsPanel.test.tsx apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx

### T-08 Reveal the approval card after a sign-in click in either view
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.test.tsx, repositories/anton-abyzov/specwithcode/docs/connections-library.md | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/McpSignIn.test.tsx

### T-09 Highlight each new approval link and make the server list the direct way to sign in
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ServerList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn/zh.ts, repositories/anton-abyzov/specwithcode/docs/connections-library.md | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/web/src/components/connections/McpSignIn.test.tsx apps/web/src/components/connections/NativeConnectionsPanel.test.tsx apps/web/src/i18n/i18n.test.ts
