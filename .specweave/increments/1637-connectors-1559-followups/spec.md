# Per-tool sign-in, connector overlap, phrases and release moved out of 1559

## Problem

Increment 1559 declared more acceptance criteria than the 8-AC closure cap allows, so on December 4, 2026 (Board triage, owner's direction that over-strict criteria should be resolved, not left open) the criteria it could not prove at close moved here. AC-06 and AC-08 were never delivered (their tasks T-03 and T-05 were skipped as good enough on December 4, 2026); the latest review on file (GPT-6.x Sol, PR 1077) said fix first.

## Scope

In: the 4 criteria below, moved from [1559](../1559-integrations-lists-claudeai-account-connectors-and-per-tool-sign-in-steps/spec.md). Out: 1559's own kept criteria (closed there).

## Acceptance Criteria

- [ ] AC-01: Every web-address server in the list has a "Sign in once" step in its details, one line per tool it is ticked for on that machine: Claude Code `claude mcp login <name> --no-browser`, Codex `codex mcp login <name>`, Gemini "In Gemini CLI on <machine>, type `/mcp auth <name>`", Copilot "Copilot asks you to sign in the first time a thread uses it." Tools with no known step show none. Commands have Copy. The step after a guided add shows the same lines. (was 1559 AC-06)
- [ ] AC-02: A server in the list whose address is also a claude.ai connector on that machine says so in one line: "Claude Code on <machine> also has this from your claude.ai account." The guided add says the same before Save when the address being added matches a connector there, with "Add anyway". (was 1559 AC-08)
- [ ] AC-03: All new copy has phrases in every shipped locale, and the headless layout check of 1472 T-03 passes with the new group present. (was 1559 AC-10)
- [ ] AC-04: Released through `scripts/release/request-release.sh`; the released build on M5 shows the group with the connectors `claude mcp list` prints there. (was 1559 AC-11)

## Approach

Re-run each criterion's original check from 1559 on current main, fix what fails, then one cross-family review (Gemini 4 Neon, GPT-6.2 Sol fallback) before closing.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The December 19, 2026 assignment supersedes the older scheduling and reviewer notes. Let the scheduled release run. Use Gemini 4 Neon on Copilot (High), then Gemini 4 Neon on Antigravity.
- D-02 Keep 1559’s explicit **Check connectors** action because it contacts the machine’s servers. Share the result with the list and review for that machine only. A guided add offers a check per destination during review. Missing permission or an older machine cannot trigger a check.
- D-03 Match the normalized origin and path with an opaque identifier local to the server process. Ignore the trailing slash, credentials, query and fragment. This distinguishes different endpoints on one host while keeping paths out of connector responses and configuration snapshots.
- D-04 Preserve 1569’s Copilot retry controls and 1961’s in-app actions. The new details show the first-use prompt and the same instructions as a guided add.
- D-05 The application removed the 1472 fixture in 1744. Run the last version from Git history against the current components in scratch. Use a private home and sanitized replay of M5’s live list for the installed version check.
### Open
- none

## Tasks

### T-01 Re-prove the delivered criteria on current main
- AC: AC-03, AC-04 | Files: .specweave/increments/1637-connectors-1559-followups/reports/ | Test: each criterion's check from 1559 passes on current main (code through `specweave-studio checks run`, reports by reading them against their public links)

### T-02 Finish the criteria 1559 never delivered
- AC: AC-01, AC-02 | Files: .specweave/increments/1637-connectors-1559-followups/reports/ | Test: the check named in each criterion, run on current main

### T-03 Implement per-tool sign-in details and private connector matching
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/nativeConnections.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/mcpSignIn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: run the connection and catalog tests, including renamed and mixed-tool rows, safe command copying, machine isolation and address overlap in the list and add review. Build web and server.

### T-04 Document the two checks and the per-tool instructions
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/docs/connections-library.md, repositories/anton-abyzov/specwithcode/docs/user/using-the-app.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: run the documented MCP server check and compare the labels and machine scope with the rendered UI.

### T-05 Account for the server-only HMAC import in the Effect typecheck
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/McpEndpoint.ts | Test: run connector discovery, account and add tests, check the import against the existing MCP HMAC pattern and require the CI typecheck to pass without expanding its baseline.
