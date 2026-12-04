# SpecWithCode CLI controls threads, worktrees and routines

## Problem

A shell script, a CI job or an agent outside the app cannot start, message or read a SpecWithCode thread. The `specweave-studio` CLI at 1.1.28 has no verb for threads, worktree creation or routines; those powers exist only as `studio-code` MCP tools, which need an MCP client. Orca (`agent launch/send/read/wait`, `worktree create`, `automations *`), T3 Code (`t3 thread start/send/show/list`) and bb (`thread spawn/tell/show/wait`) all do this from the command line.

Evidence: `.specweave/increments/1617-t3-code-comparison-campaign/reports/orca-artifacts-cli.md` Part C ("Capability rows" and gaps 1, 4, 5) and `feature-matrix.md` line 69. The campaign cannot say "we have a better CLI" until this closes.

## Scope

In: `specweave-studio` verbs for threads (start, send, steer, list, show, wait, follow, stop), worktrees (create, list), routines (list, create, update, run, delete), a project list, a generic `mcp tools|call` that reaches every `studio-code` tool, and `agent-context` that prints the whole command and tool schema. `--json` on every new verb. A user docs page, a README section, and a short terminal recording.

Out: typed verbs for browser, desktop and device control (those tools act on the calling thread, so an outside caller is refused today; `mcp call` reports that refusal as it is). Public artifact share links, issue trackers, bots. `--json` on the older verbs. Any new server route, RPC or sign-in rule.

## Acceptance Criteria

- [ ] AC-01: `specweave-studio thread start --project <id|title|path> -m "<task>"` starts a thread through `studio_thread_launch` and prints its id and link; `--model`, `--provider`, `--effort`, `--title`, `--machine` and `--worktree <branch>` (with `--base`, `--from-origin`, `--repository`) reach the same tool; `--wait` and `--follow` keep the command attached until the run settles.
- [ ] AC-02: `thread send <thread> "<message>"` delivers through `studio_thread_send` and prints whether it started, queued or steered; `--mode queue|steer|restart` and the `thread steer` shortcut choose the delivery; a message can come from stdin.
- [ ] AC-03: `thread list` (filters: project, status, title, limit) and `thread show <thread>` (messages or activity, paged) print what `studio_thread_list` and `studio_thread_read` return, as a table or transcript, or as the tool's own JSON with `--json`.
- [ ] AC-04: `thread wait <thread...>` blocks until each thread settles or `--timeout` passes and exits 0 when settled, 2 on timeout; `thread follow <thread>` prints new messages as they arrive until the run settles; `thread stop <thread>` interrupts it.
- [ ] AC-05: `worktree create --project <p> --branch <b>` makes an app-owned worktree bound to a new thread and prints the thread id, path and branch; `worktree list` prints the app's ref inventory for a thread.
- [ ] AC-06: `routine list|create|update|run|delete` manage scheduled tasks through the schedule tools; `create` takes `--every`, `--at`, `--once`, `--manual` or `--webhook`, and a `--check` command.
- [ ] AC-07: `mcp tools` lists every tool the running app offers this caller, `mcp call <tool>` runs any of them with `key=value` pairs or `--args <json>`, and `agent-context --json` prints every CLI verb and tool with its arguments. A tool's refusal prints its code and message and exits 1.
- [ ] AC-08: Every new verb works against the running app with no setup beyond the app running, works against another machine with `--url` and `--token` (or `SPECWITHCODE_MCP_URL` and `SPECWITHCODE_MCP_TOKEN`), never opens the live database, and says plainly what to do when the app is not running.

## Approach

One transport: the CLI is an MCP client of the app's own `/mcp` endpoint (Streamable HTTP, JSON-RPC `initialize`, `tools/list`, `tools/call`). Every verb is a named mapping from flags to one existing tool's arguments, so the CLI, agents inside the app and outside agents share one path with one set of refusals and limits (`McpToolAccess`). No tool is re-implemented in the CLI.

Credential: `/mcp` admits MCP client sessions, not the local CLI credential. The CLI asks the running service for an MCP client token through the route `auth mcp-token create` already uses (`client.auth.mcpClientToken`, called with the local CLI credential over loopback after `confirmLiveServiceIdentity`), keeps it in the home's secrets folder (mode 0600, beside the local CLI credential), and reuses it until it expires or is refused, then asks again. It shows in `auth mcp-token list` and is revoked there.

Files, all in `repositories/anton-abyzov/specwithcode`:

1. `apps/server/src/cli/studioMcpClient.ts`: endpoint and token resolution (flags, env, cached token, mint), a small JSON-RPC over HTTP client that reads JSON and event-stream answers, tool result decoding (structured content, `isError`).
2. `apps/server/src/cli/toolCommand.ts`: shared flags (`--json`, `--url`, `--token`, `--access`, base dir), project and thread reference resolution, table and transcript printing, exit codes.
3. `apps/server/src/cli/thread.ts`, `routine.ts`, `mcp.ts` and additions to `worktree.ts` and `project.ts`: the verbs.
4. `apps/server/src/cli/agentContext.ts`: verb catalog plus `tools/list`.
5. Register in the root command; `docs/user/command-line.md`, `README.md`.

Tests are plain unit tests beside each file: flag-to-argument mapping per verb, the client against an in-process HTTP server that speaks the same JSON-RPC, output formatting, exit codes. Live proof is the recording, run against the installed app on a project created with `origin: "automated"` and deleted after.

Rejected: a new HTTP route per verb (a second path to keep in step with the tools); admitting the local CLI credential at `/mcp` (a sign-in rule change, and it would not work against the 1.1.28 service already running); the WebSocket RPCs the web app uses (no worktree-bound launch without re-implementing `studio_thread_launch`).

Risks: a tool that needs a thread caller refuses an outside client (stated in Scope; the error is printed). A cached token is as strong as the access it was minted with, so the file sits only where the signing key already sits.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Transport → the CLI calls `/mcp` tools, never a new route (the coordinator's brief asks to reuse the studio-code RPCs).
- D-02 Credential → an MCP client token minted through the existing route and cached 0600 in the secrets folder for 7 days; default access `full-access`, because the person at this machine's terminal already holds the local CLI credential that can mint any token. `--access` lowers it. No sign-in rule changes.
- D-03 `worktree create` → an idle thread bound to a new worktree (`studio_thread_launch` with a worktree strategy and no message), since the app's cleanup and ownership rules need every worktree to have an owning thread.
- D-04 Routine noun → `routine`, with `schedule` as an alias, matching the app's UI word.
- D-05 Exit codes → 0 done, 1 refused or failed, 2 timed out waiting.
- D-06 Browser, desktop and device verbs → out; reachable in principle through `mcp call`, refused by the server for outside callers today.
### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: yes

## Tasks

### T-01 MCP client and credential
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/studioMcpClient.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/studioMcpClient.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/studioMcpClient.test.ts

### T-02 Shared verb plumbing, generic tool call and agent context
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/toolCommand.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/toolCommand.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/mcp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/mcp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/agentContext.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/agentContext.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/toolCommand.test.ts apps/server/src/cli/mcp.test.ts apps/server/src/cli/agentContext.test.ts

### T-03 Thread verbs
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/thread.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/thread.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/thread.test.ts

### T-04 Worktree, routine and project list verbs, registered in the root command
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/worktree.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/worktreeCreate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/worktreeCreate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/routine.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/routine.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/project.ts, repositories/anton-abyzov/specwithcode/apps/server/src/binCli.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/worktreeCreate.test.ts apps/server/src/cli/routine.test.ts

### T-05 Docs and README
- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/user/command-line.md, repositories/anton-abyzov/specwithcode/README.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs

### T-06 Live run and terminal recording
- AC: AC-01, AC-02, AC-03, AC-04, AC-08 | Files: .specweave/increments/1623-cli-thread-control/reports/ | Test: test -s .specweave/increments/1623-cli-thread-control/reports/cli-demo.gif

### T-07 Neon review, PR, merge
- AC: AC-01 | Files: .specweave/increments/1623-cli-thread-control/reports/ | Test: gh pr view --repo anton-abyzov/specwithcode --json state -q .state
