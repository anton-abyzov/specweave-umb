# Integrations lists claude.ai account connectors and per-tool sign-in steps

## Problem

Asked by Anton on November 28, 2026, after a check of Higgsfield across machines.

1. Settings > Integrations > Servers reads only configuration files (`apps/server/src/project/connections/NativeConnectionDiscovery.ts`). Claude Code also gets servers from the claude.ai account it is signed in to, and those never appear. On one Mac `claude mcp list` prints ten lines such as `claude.ai Higgsfield: https://mcp.higgsfield.ai/mcp - ✔ Connected` and `claude.ai Stripe: https://mcp.stripe.com - ! Needs authentication`; the page shows none of them. A person sees "no Higgsfield here", adds it a second time through the guided add, and now has two.
2. Each machine's Claude Code can be signed in to a different claude.ai account, so the connectors differ per machine. Nothing in the app says which machine has which.
3. A connector that needs sign-in fails silently in a thread. The app knows nothing about it and offers no next step.
4. The "sign in once" step exists only at the end of the guided add (increment 1472). For a server that is already in the list there is nowhere to find the command, and Gemini and Copilot have no words at all.

## Scope

In: the Servers tab of Settings > Integrations (and the Project page's Connections section, which renders the same panel). A read-only group of the claude.ai account's connectors per machine with the state Claude Code reports. A "Sign in once" step on every web-address server and every connector that needs it, per tool and machine, with the exact command to copy. The decision change D-01. Phrases for all shipped locales.

Out: adding, removing or editing a connector (that is done at claude.ai). An in-app sign-in button (1402 T-02 showed neither CLI signs in without a terminal). Sign-in state for servers in configuration files, including Codex's own `Auth` column. Claude Desktop's connectors. Connectors of other vendors' accounts.

## Acceptance Criteria

- [ ] AC-01: On request, the machine's server runs `claude mcp list` there (no shell, a fixed argument list, a 30 second limit, capped output, run from a folder outside any project) and reads the lines of the form `claude.ai <name>: <address> - <status>`. Each becomes a connector with its name, its address without query string or credentials, and a state: `connected`, `needs_sign_in`, `failed` or `unknown`. Lines of any other form are ignored. The read needs the same rights as today's read of the configuration files.
- [ ] AC-02: The answer travels in a new optional key of the snapshot with a status of its own: `read`, `unavailable` (Claude Code is not installed or did not answer in time) or `signed_out` (Claude Code is not signed in to claude.ai), plus the time of the check. An older client ignores the key; an older machine omits it. The read is asked for by the page, never run on every snapshot, and an answer is reused for 60 seconds unless the person presses "Check again".
- [ ] AC-03: The Servers tab shows a group titled "From your claude.ai account (<machine>)". Each row has the connector's name, its address, and one of "Connected", "Needs sign-in", "Not responding" or "Not checked". There is no switch, no Remove and no tool tick: the group is read-only. Under the title: "Claude Code on <machine> gets these from the claude.ai account it is signed in to. Add or remove them at claude.ai > Settings > Connectors. Only Claude Code threads on <machine> use them; another machine can be signed in to another account."
- [ ] AC-04: The group says when it was checked and offers "Check again", which always runs a fresh read. While the first read runs it says "Checking <machine>…". With status `unavailable` it says "Claude Code on <machine> did not answer."; with `signed_out`, "Claude Code on <machine> is not signed in to claude.ai."; on a machine that omits the key, "Update SpecWithCode on <machine> to see its claude.ai connectors." With no connectors it says "This claude.ai account has no connectors."
- [ ] AC-05: A connector that needs sign-in shows "Sign in once" with `claude mcp login "claude.ai <name>" --no-browser`, a Copy button and "Run it in a terminal on <machine>". The name is quoted so that a name with spaces is one argument, and a name that could not be passed safely (a quote, a backslash, a control character, `$` or a backtick) shows "Sign in from Claude Code on <machine>: /mcp" in place of a command.
- [ ] AC-06: Every web-address server in the list has a "Sign in once" step in its details, one line per tool it is ticked for on that machine: Claude Code `claude mcp login <name> --no-browser`, Codex `codex mcp login <name>`, Gemini "In Gemini CLI on <machine>, type `/mcp auth <name>`", Copilot "Copilot asks you to sign in the first time a thread uses it." Tools with no known step show none. Commands have Copy. The step after a guided add shows the same lines.
- [ ] AC-07: A server from a configuration file still says "Added" and never "Connected" or "Needs sign-in". Only a claude.ai connector shows a sign-in state, and the group names its source: "As reported by Claude Code on <machine>, <time>". See D-01.
- [ ] AC-08: A server in the list whose address is also a claude.ai connector on that machine says so in one line: "Claude Code on <machine> also has this from your claude.ai account." The guided add says the same before Save when the address being added matches a connector there, with "Add anyway".
- [ ] AC-09: Nothing but the name, the cleaned address and the state leaves the machine. Tool output is never shown raw or logged.
- [ ] AC-10: All new copy has phrases in every shipped locale, and the headless layout check of 1472 T-03 passes with the new group present.
- [ ] AC-11: Released through `scripts/release/request-release.sh`; the released build on M5 shows the group with the connectors `claude mcp list` prints there.

## Approach

From the umbrella root under `repositories/anton-abyzov/specwithcode/`.

- `packages/contracts/src/nativeConnections.ts`: `NativeAccountConnector` (name, address, state as plain text so a newer machine's state still decodes), `NativeAccountConnectors` (status, checkedAt, connectors), an optional `accountConnectors` key on the snapshot, and `accountConnectors: true | "fresh"` on the read input.
- `apps/server/src/project/connections/ClaudeAccountConnectors.ts` (new): the pure line parser and the read through `ProcessRunner`, with the 60 second reuse. `NativeConnectionDiscovery.ts` calls it only when the read input asks.
- `apps/web/src/components/connections/AccountConnectors.tsx` (new) renders the group; `NativeConnectionsPanel.tsx` mounts it under the server list; `signIn.logic.ts` (new) holds the per-tool lines and the quoting rule, shared by the row details and `AddServerParts.tsx`.
- Why the CLI and not the SDK's `mcpServerStatus`: the status call needs a running agent session, which costs a model session per read and belongs to a thread. `claude mcp list` is one process, answers in about three seconds on M5, and prints the same states.
- Risks: the line format is not a contract. The parser accepts only lines that start with `claude.ai `, maps the words it knows and reports anything else as `unknown`, and a parser test holds the lines printed by Claude Code 2.1.331. `claude mcp list` health-checks every server over the network, so it runs only when the page asks.

## Decisions

### Asked
- D-01 (changes 1402's "Added, never Needs sign-in") → Anton, November 28, 2026: show connector sign-in state. The old decision stands for servers in configuration files, where SpecWithCode still cannot see sign-in state. It no longer holds for claude.ai account connectors, where Claude Code itself reports "Connected" or "Needs authentication" and the page repeats that report with its source and time. Project memory `decision_integrations_settings_tabs.md` is updated to revision 2 with this.
### Defaulted (change any before sw-do)
- D-02: read through `claude mcp list`, not the SDK's `mcpServerStatus` (reason under Approach).
- D-03: the group is read-only; managing connectors stays at claude.ai.
- D-04: Codex's own `Auth` column for file servers is left out; it would be a second revision of the "Added" decision and needs its own check of what Codex reports.
- D-05 (November 28, 2026, during T-01): the read is its own request, `mcpSignIn.accountConnectors` with capability `mcpAccountConnectors`, in `packages/contracts/src/mcpSignIn.ts`, and not an optional key on the connections snapshot as AC-02 and Approach say. Reason: `claude mcp list` contacts every server and takes seconds, and the snapshot is read often and by callers that never show the group. An older machine lacks the capability and the group says to update it there.
- D-06 (November 28, 2026): T-03 and AC-06 are superseded by increment 1557 (PR 1053, merged), which gives each web-address server a per-tool sign-in status and a Sign in action for Claude Code and Codex. T-03 is skipped, and D-04 no longer holds for those two tools.
- D-07 (November 28, 2026, review of PR 1077): the request takes the `settings:write` scope of the sign-in check, not a read scope, because `claude mcp list` contacts every server and starts the local ones. Only the scheme and host of an address leave the machine. A fresh ask made during a run gets the next run; only a read that worked is reused for a minute.
- D-08 (November 29, 2026, PR 1079): the group reads only when the person presses "Check connectors", never on page open or machine change, as project memory `decision_integrations_settings_tabs.md` requires for a check that contacts servers. PR 1077 had read on page open; AC-01's "on request" now means the person's request.
### Open
- none

## Review

- Reviewer: cross-family, by the project's reviewer order at the time of each PR (Gemini 4 Neon first, GPT-6.2 Sol second, never Grok).
- Depth: deep
- Required: yes

## Tasks

### T-01 Read claude.ai connectors on the machine
- AC: AC-01, AC-02, AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/nativeConnections.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/ | Test: parser tests over the lines Claude Code 2.1.331 prints (connected, needs authentication, failed, an unknown status, a name with spaces, an address with a query string, lines of other servers ignored); a read test with a stand-in runner for not installed, timed out, signed out and reuse within 60 seconds; a snapshot without the key still decodes

### T-02 The claude.ai group on the Servers tab
- AC: AC-03, AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ | Test: component tests for each status and each state, the older-machine line, a name that cannot be quoted, and the overlap line in the list and in the guided add

### T-03 "Sign in once" per tool and machine on existing servers
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ | Test: a table test of the line per tool for a renamed server; a component test that a program server shows no step and that the guided add's step equals the row's

### T-04 Phrases, layout check, release and the decision record
- AC: AC-10, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/, repositories/anton-abyzov/specwithcode/apps/web/tests/guided-add/ | Test: the i18n catalog tests and the headless fixture pass with the group present; `bash scripts/release/request-release.sh --by "<thread>"`, then a headless check of the released build on M5; project memory `decision_integrations_settings_tabs.md` is at revision 2

### T-05 Overlap line for a server that is also a claude.ai connector
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ | Test: component tests of the overlap line in the list and in the guided add. Split from T-02 on November 28, 2026: PR 1077 returns only the scheme and host of a connector's address (a path can carry a key), so the match is by host and needs its own wording check
