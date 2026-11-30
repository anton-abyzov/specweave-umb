# Copilot CLI MCP sign-in stops reopening: background checks skip remote servers, a failed sign-in stays failed until the owner retries

## Problem

Since November 28, 2026, the owner keeps finding Higgsfield's "Connect copilot-cli to the Higgsfield Plugin" consent page open on m4 and m1. Clicking Continue never works, because the page redirects to `127.0.0.1` and nothing is listening there by then.

Evidence (November 30, 2026; logs in `~/.copilot/logs` on each machine):

- SpecWithCode's "Also add on" put Higgsfield in Copilot CLI's `~/.copilot/mcp-config.json` on M5, m4 and m1 as a remote (`http`) server. Copilot has no Higgsfield sign-in on any machine: m4 and m1 have no `mcp-oauth-config` folder, and M5 has only a client registration and a leftover PKCE verifier.
- SpecWithCode starts Copilot's ACP agent for background checks:
  - M5: every 2 minutes, 690 to 720 starts a day.
  - m4: every 2 minutes, 698 on November 29.
  - m1: every 15 minutes.
- In M5's server trace (`~/.specwithcode/userdata/logs/server.trace.ndjson`), `AcpRegistryProbe.probeConfiguration` runs every 2 minutes. The trigger is `ProviderFallbackWorker` re-reading usage for limit-stopped threads: `registry.refreshInstance` clears the ACP enrichment cache, so each read spawns a fresh probe.
- Each probe process lives 0.3 to 1.2 seconds. At `session/new`, Copilot connects its configured MCP servers. Higgsfield answers 401, and Copilot opens the OAuth page in that machine's browser on its own. The app is not asked over ACP: a control run on M5 that declared URL elicitation got no request. The probe then disconnects, and Copilot logs `MCP OAuth login did not complete ... cancelled because its original requester or configuration changed`.
- Page opens counted: m4 45, m1 14, M5 5 (one of these was this increment's control run).
- With `--disable-mcp-server higgsfield`, the same short session runs `session/new` cleanly and never contacts Higgsfield (M5 test, 0 Higgsfield log lines).
- Copilot CLI 1.0.105 and 1.0.114 can sign in to a remote MCP server. It has no shell command for it (`copilot mcp` has list/get/add/remove/enable/disable only). Sign-in works in an interactive `copilot` session, either by `/mcp auth <server>` or by its automatic browser prompt, while that session stays open (`copilot help mcp`, "Authentication").
- The Claude Code and Codex sign-ins added in 1557 already stop in a failed state and only restart when the person clicks. The loop is Copilot-only.

Integrations today tells the owner only "Not checked. Sign in to this server from Copilot CLI itself.", which neither explains how nor that background checks keep opening the page.

## Scope

In:

- Background Copilot starts never touch remote MCP servers. This covers provider probes, management runtimes and sign-in checks.
- Copilot thread sessions skip a server whose Copilot sign-in already failed on this machine, until the owner clicks Try again.
- The failure is read from Copilot's own log for that session.
- The Integrations Copilot cell shows the failure with its reason, a Try again button, and the exact way to sign in.
- Tests.
- Release request.

Out:

- Making the fallback worker's usage re-read stop clearing the probe cache. That reduces the 700 spawns a day but is not needed to stop the pages. It is a follow-up.
- Signing Copilot in from inside SpecWithCode, since Copilot offers no non-interactive command.
- Gemini and OpenCode cells.

## Acceptance Criteria

- [ ] AC-01: Every background Copilot ACP start passes `--disable-mcp-server <name>` for each remote server Copilot would load, so no background start can open a sign-in page. This covers the provider probe, the management runtime and the existing-sign-in checks. A remote server is an `http` or `sse` entry, or one with a `url`, in `$COPILOT_HOME/mcp-config.json` (default `~/.copilot`), or in `.mcp.json` or `.github/mcp.json` in the start folder. A server that sends an `Authorization` header is not a remote server for this purpose. Other ACP agents' arguments are unchanged.
- [ ] AC-02: After a Copilot thread session closes, the app reads that session's Copilot log for a failed sign-in. Copilot's log is the `process-*.log` that names the ACP session id, under `$COPILOT_HOME/logs`. The log lines that count as a failure are `MCP OAuth login did not complete`, `could not start MCP OAuth login` and `MCP OAuth authorization failed`. For each failed server, the app records a failure with the server, the reason Copilot gave (bounded, single line) and the time. Records are kept per machine and per Copilot home, in the server state folder. An unreadable or unknown log records nothing.
- [ ] AC-03: A Copilot thread session started while a failure is recorded for a server passes `--disable-mcp-server <name>` for it. No session re-prompts for that server until the owner clicks Try again. A server with no record is loaded as Copilot decides, so a person who signed in through `/mcp auth` keeps the server in threads.
- [ ] AC-04: Integrations > the Copilot cell for a remote server:
  - With a failure recorded, it shows "Sign-in did not finish" with Copilot's reason and the time, and a Try again button. Try again clears the record through an owner-only RPC and does nothing else.
  - Without a record, it shows the steps: "In a terminal on <machine>: run `copilot`, then `/mcp auth <name>`. Keep it open until the browser says you are signed in."
  - No cell auto-retries.
  - The new strings exist in all eight phrase files.
- [ ] AC-05: Unit tests cover:
  - remote-server discovery, including a header-keyed server and malformed JSON;
  - the argument rewrite, including no duplicate flag and no change for non-Copilot agents;
  - log parsing for the three failure lines and an unrelated log;
  - the store's record, read and clear;
  - the probe and session spawn arguments;
  - the web cell in both states.
  The server and web test files pass through `specweave-studio checks run`.
- [ ] AC-06: The PR merges green and a release is requested with `scripts/release/request-release.sh`.

## Approach

1. New `apps/server/src/provider/acp/CopilotMcpSignInGuard.ts` (with test):
   - `copilotRemoteMcpServerNames`
   - `withDisabledMcpServers(spawn, names)`
   - `readCopilotSessionSignInFailures(copilotHome, sessionId, since)`
   - a small JSON store `copilot-mcp-sign-in.json` in the server state folder: `{ [copilotHome]: { [server]: { reason, failedAt } } }`.
   - Reuse `resolveCopilotHome` from the usage code for `$COPILOT_HOME`.
2. `AcpRegistryProbe.ts`, both the probe at about line 556 and the management runtime at about line 689, and the Copilot runtimes in `AcpRegistryAuth.ts`: for a Copilot agent (`settings.agentId === "github-copilot-cli"`, or the resolved agent id), apply `withDisabledMcpServers` with every remote name. Keep `AcpRegistryProbe.ts` under 1,500 lines.
3. `AcpRegistryAdapterV2.ts` (spawn at about line 259, including the startup-model spawn): disable recorded servers. On session close, scan the log and record failures.
4. Contracts plus `McpSignInRpc.ts` and `McpSignInStatus.ts`: Copilot rows carry the recorded failure; an owner-only `clearCopilotSignInFailure` RPC.
5. Web: `mcpSignIn.logic.ts` (the Copilot `ELSEWHERE` entry becomes the terminal steps), `McpSignIn.tsx` or the cell that renders `elsewhere` (failure plus Try again), and the eight `i18n/phrases/mcpSignIn/*.ts` files.

Rejected:

- Removing Higgsfield from Copilot's config. That is the owner's data, and the "Also add on" choice was theirs.
- Pointing `COPILOT_HOME` at an empty folder for probes. That would lose Copilot's GitHub sign-in.
- Handling the page through ACP URL elicitation. Copilot opens the browser itself and sends no request.

Risk: Copilot's log wording is not an API. If it changes, AC-02 records nothing and threads behave as before, while AC-01 still stops every background page.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Stop now (November 30, 2026, before any code): `copilot mcp disable higgsfield` on M5, m4 and m1. This writes only `disabledMcpServers` in `~/.copilot/settings.json`; undo with `copilot mcp enable higgsfield`. The app-written `mcp-config.json` is untouched. Background checks were the only driver; no routine or thread drove it.
- D-02: Background checks always skip remote MCP servers for Copilot, since they only need `session/new` to succeed.
- D-03: Try again only clears the record. Copilot has no non-interactive sign-in, so the cell names the terminal steps instead of running anything.
- D-04: Failures are keyed by machine and Copilot home, so m4's two Copilot instances with different homes do not share a record. No migration; a missing file means no failures.
### Open
- none

## Tasks

### T-01 Copilot MCP sign-in guard module
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotMcpSignInGuard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotMcpSignInGuard.test.ts | Test: specweave-studio checks run -- npx vitest run apps/server/src/provider/acp/CopilotMcpSignInGuard.test.ts

### T-02 Background Copilot starts skip remote MCP servers
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpRegistryProbe.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpRegistryProbe.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpRegistryAuth.ts | Test: specweave-studio checks run -- npx vitest run apps/server/src/provider/acp/AcpRegistryProbe.test.ts

### T-03 Thread sessions record a failed sign-in and skip that server until retried
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.test.ts | Test: specweave-studio checks run -- npx vitest run apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.test.ts

### T-04 Integrations Copilot cell: failure, Try again and the sign-in steps
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/mcpSignIn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpSignInRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpSignInStatus.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/mcpSignIn.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/mcpSignIn | Test: specweave-studio checks run -- npx vitest run apps/web/src/components/connections/McpSignIn.test.tsx apps/server/src/project/connections/McpSignInRpc.test.ts

### T-05 PR green, merge, release request
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/McpSignIn.tsx | Test: gh pr checks --repo anton-abyzov/specwithcode
