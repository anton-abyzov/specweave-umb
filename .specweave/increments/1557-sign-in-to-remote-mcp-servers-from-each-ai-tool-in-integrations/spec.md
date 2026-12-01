# Sign in to remote MCP servers from each AI tool in Integrations

## Problem

SpecWithCode writes a remote MCP server (for example Higgsfield, `https://mcp.higgsfield.ai/mcp`) into each AI tool's own config, but it never checks or starts that tool's sign-in. The matrix says "Declared and turned on in that tool's config file. Sign-in is not checked." (`repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ConnectionMatrix.tsx:149`). On November 28, 2026 Higgsfield was added to every tool on four machines and none of them could call it until each tool signed in by hand in a terminal (report `.specweave/reports/threads/2026-11-28-ai-influencer-route-and-higgsfield-mcp-in-specwithcode.md`, thread "Higgsfield MCP across machines"). "Try in SpecWithCode" only works for Claude today, through the claude.ai connector.

## Scope

In: per machine and per tool, an on-demand sign-in check for web-address (HTTP or SSE) servers in Settings > Integrations > MCP servers > "Compare by AI tool"; a "Sign in" action that runs the tool's own MCP sign-in on that machine for Claude Code and Codex; an exact instruction for tools with no sign-in command. Tokens stay in each tool's own store; the app never reads, stores or prints them.

Out: a sign-in held by SpecWithCode and shared by every tool (an auth change that needs the owner's approval); the add flow, catalog and "Also add on" (1402); claude.ai connectors in the matrix (1402); a `specwithcode://` add link.

## Verified tool behaviour (M5, November 28, 2026)

Checked in a private test home (`CODEX_HOME` and `CLAUDE_CONFIG_DIR` under scratch), never the live config. Codex read its keyring for the new server's state; nothing was written to it.

| Tool | Read sign-in | Start sign-in |
|---|---|---|
| Codex 0.156.1 | `codex mcp list --json` gives `auth_status`: `o_auth` when a sign-in is stored, `not_logged_in` for a fresh server, `unsupported` for stdio; `bearer_token` exists in Codex's source | `codex mcp login <name> --no-browser` prints the authorize link, then "Callback URL (input hidden):" and waits; it works with pipes |
| Claude Code 2.1.331 | `claude mcp get <name>` prints "Status: ! Needs authentication" or "✔ Connected" and checks only that server | `claude mcp login <name> --no-browser` refuses without a terminal ("this isn't an interactive terminal"); in a PTY it prints the link as a terminal hyperlink, "Waiting for authorization…" and "Or paste the redirect URL here:" |
| Gemini CLI 0.70.0 | `gemini mcp list` shows "Disconnected" or, in an untrusted folder, "Disabled": not a sign-in state | no login subcommand; `/mcp auth <name>` inside Gemini CLI (vendor docs, not run) |
| Copilot CLI 1.0.114 | `copilot mcp get` shows no sign-in state | no login subcommand; it asks when the server is first used (fleet thread, not verified here) |
| OpenCode | not installed on M5 | `opencode mcp auth <name>` (vendor docs, not run) |

Both login commands redirect to `localhost`/`127.0.0.1` on the machine that runs them and also accept the pasted redirect address, so a person on another device can finish by pasting the address their browser shows.

## Acceptance Criteria

- [ ] AC-01: In "Compare by AI tool", a "Check sign-in" button runs the check on the selected machine. Each Claude Code and Codex cell of a web-address server then shows "Signed in" (Codex) or "Connected" (Claude Code), "Sign-in needed", "No sign-in needed", "Uses a key", "Could not check" or "Not reported" under the existing mark, with a tooltip, and the bar shows the check time.
- [ ] AC-02: Gemini CLI, Copilot CLI, OpenCode and other tool cells of a web-address server show "Not checked" with the tool's own instruction (`/mcp auth <name>` in Gemini CLI, `opencode mcp auth <name>`, Copilot asks on first use) and a Copy button where it is a command. Nothing is run for them.
- [ ] AC-03: A Claude Code or Codex cell that says "Sign-in needed" (or "Could not check") offers "Sign in". It runs `claude mcp login <name> --no-browser` (in a PTY) or `codex mcp login <name> --no-browser` on that machine with no browser opened there, and shows the authorize link in full with its domain highlighted. The link opens in this device's browser only on "Open link".
- [ ] AC-04: The sign-in card accepts the address the browser shows after approving. Only an `http://localhost`, `127.0.0.1` or `[::1]` address with `code` and `state` is sent to the command; anything else is refused with a reason. The pasted address and the command's output never appear in state, results, errors, logs or telemetry.
- [ ] AC-05: When the command ends, the server checks that one server again; the card says "Signed in" only if the tool now reports it, otherwise it shows a short scrubbed reason. Cancel stops the command. One sign-in runs per machine; a second window sees the same card. A sign-in stops after 10 minutes.
- [ ] AC-06: A server whose name team rules refuse cannot be signed in to; the refusal is shown. The probe and sign-in need the machine's settings-write grant (as gh sign-in does); without it, and on a machine whose SpecWithCode predates this, the matrix stays as today with one line saying why.
- [ ] AC-07: Tests: Codex `auth_status` mapping, Claude `mcp get` status parsing, link parsing from both tools' recorded output (with the OSC 8 hyperlink), callback validation, the flow's start/paste/exit/verify/cancel/timeout, server refusal for team rules and scope, and the matrix cell states and gating.

## Approach

- Contracts: new `packages/contracts/src/mcpSignIn.ts` (schemas, five RPCs `mcpSignIn.check|start|status|submit|cancel`), its own `WsMcpSignInRpcGroup` (TypeScript depth limit), `AuthSettingsWriteScope` in `clientRpcPermissions.ts`, aggregate in `RpcInstrumentation.ts`, capability `mcpSignIn` in `environment.ts`.
- Server: `apps/server/src/project/connections/McpSignInStatus.ts` (run and parse `codex mcp list --json`, `claude mcp get`), `McpSignInFlow.ts` (PTY flow modelled on `sourceControl/GitHubSignIn.ts`), `McpSignInRpc.ts` (handlers, team rules, the provider binary paths from server settings and the server's own environment, the same one the matrix's config read uses). Registered beside `ProjectConnectionRpc.layerNativeApplyHandlers`.
- Web: `apps/web/src/components/connections/McpSignIn.tsx` (check bar, cell chip, sign-in card) and `mcpSignIn.logic.ts`; `ConnectionMatrix.tsx` gets two optional slots (above the table, inside each cell); `NativeConnectionsPanel.tsx` passes them. Phrases in `apps/web/src/i18n/phrases/mcpSignIn/`.
- Rejected: one SpecWithCode-held OAuth client for every tool (auth change, owner approval; it would also spend every tool's credits from one sign-in). Running `gemini` or `copilot` headless to trigger sign-in (no command exists). Reading token files to infer state (the app never reads tokens).
- Risk: CLI output wording can change; parsers find the link by shape, unknown output becomes "Could not check", never "Signed in".
- This reverses part of 1402 AC-19 ("never 'Needs sign-in'") for Claude Code and Codex, whose state can now be read. 1402 keeps the "Sign in once" step for the add flow. Update `decision_integrations_settings_tabs.md` when this ships.

## Decisions

### Asked
- D-01 Per-tool sign-in first, no shared SpecWithCode-held sign-in → chosen by the coordinator under the owner's "use recommended options" rule (November 28, 2026); a shared sign-in waits for the owner.
### Defaulted (change any before sw-do)
- D-02 The check runs only on "Check sign-in", never inside the config read, because `claude mcp get` contacts the server (reversible).
- D-03 Grant: settings write on that machine, as gh sign-in uses (reversible).
- D-04 Codex `o_auth` reads as "Signed in": Codex holds a sign-in; whether it is still accepted shows on first use.
### Open
- none

## Proof limits

- No agent can approve an OAuth page, so a full sign-in to Higgsfield from the app is not exercised here; the owner's first click-through is the end-to-end proof.
- Gemini's `/mcp auth` is present in Gemini CLI 0.70.0 on M5; OpenCode's `opencode mcp auth` comes from vendor docs (not installed on M5). Copilot CLI 1.0.114 ships as a compiled binary with no readable MCP sign-in command, so the app only says to sign in from Copilot CLI itself.
- Windows: commands go through `resolveSpawnCommand`, so `.cmd` shims run, but no Windows machine ran the PTY sign-in.
- Provider instances with their own home folder (`CODEX_HOME`, `CLAUDE_CONFIG_DIR`) keep their own MCP sign-ins; the check and sign-in use the server's default environment, the one the matrix reads.

## Follow-ups

- Open (not a blocker): no real OAuth sign-in has been approved end to end yet. The owner's first click-through from Settings > Integrations, for example signing in to Higgsfield, is the proof.

## Tasks

### T-01 Contracts and RPC wiring
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/mcpSignIn.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/clientRpcPermissions.test.ts packages/contracts/src/rpc.test.ts`

### T-02 Status probe
- AC: AC-01, AC-02, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpSignInStatus.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpSignInStatus.test.ts | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/connections/McpSignInStatus.test.ts`

### T-03 Sign-in flow and handlers
- AC: AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpSignInFlow.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpSignInFlow.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpSignInRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectConnectionRpc.ts | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/connections/McpSignInFlow.test.ts`

### T-04 Matrix states and sign-in card
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/mcpSignIn.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ConnectionMatrix.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/mcpSignIn.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/, repositories/anton-abyzov/specwithcode/apps/web/tests/connections-library/ | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/connections/ src/i18n/i18n.test.ts`
