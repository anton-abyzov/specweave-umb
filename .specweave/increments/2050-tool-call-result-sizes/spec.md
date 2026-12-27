# Tool call wins from agent history: smaller default results and clearer errors

## Problem

Agents in this project made 15,694 calls to the app's own tools on m4 from December 11 to 25, 2026 (Antigravity left out, its rows are mis-attributed). The results came to 48.3 MB. Three tools return far more than the caller uses:

- `studio_thread_list`: 306 calls, 9.6 MB, 31.5 KB a call, 77 calls over 40 KB, one of 200 KB. It has no byte limit and every row repeats ids the result already holds.
- `task_status`: 359 calls, 3.7 MB. In 293 of 300 results `latestTerminalSummary` is a copy of `summary`.
- `list_scheduled_tasks`: 83 calls, 3.4 MB, 40 KB a call, 33 calls over 40 KB. Whole prompts are 57% to 78% of it. On M5 one call returned 258,053 characters.

Some refusals also send agents the wrong way: a worker is told to use `studio_coordinator_message`, which refuses workers (10 of 12 failed calls came right after that text), and one message covers two different `studio_thread_record_delivery` refusals.

## Scope

In: smaller results for a calling thread from `studio_thread_list`, `task_status` and `list_scheduled_tasks`; a way to get the full data; clearer text for four refusals. Out: `studio_machine_list` (no lossless cut), Antigravity's allowed folders and its mis-attributed Read rows, the HTTP keep-alive timeout behind 177 Codex transport errors, shell commands (prompt 9).

## Acceptance Criteria

- [x] AC-01: `task_status` and `delegate_task` send a long result once: `latestTerminalSummary` is "Same as summary." when it repeats a `summary` of 200 characters or more.
- [x] AC-02: `list_scheduled_tasks` from a thread shortens prompts over 300 characters and sets `promptChars`; `scheduledTaskId` returns one task whole; `fullPrompts` with `cursor` pages whole prompts within 40,000 bytes and reaches every task once.
- [x] AC-03: `list_scheduled_tasks` from a caller that is not a thread (CLI, another machine) is unchanged: every task, whole prompts, no paging fields.
- [x] AC-04: `studio_thread_list` from a thread fits 40,000 bytes, continues with `nextCursor`, and drops only row fields the result already states; other callers get the rows whole.
- [x] AC-05: a worker refused on a linked coordinator's thread is no longer pointed to `studio_coordinator_message`; a run id that is not a run of the thread gets its own `studio_thread_record_delivery` refusal.
- [x] AC-06: the prompt size ceilings in `promptSize.test.ts` are unchanged.
- [x] AC-07: replaying the 14-day sample through the new cuts shows the before and after bytes per tool.

## Approach

Shape the result as the last step and only when `McpInvocationScope.thread` is set, so machine-to-machine and CLI callers keep today's shape. New fields are optional in the contracts, so an older peer still decodes them. The reducers are pure functions in `apps/server/src/mcp/mcpResultBudget.ts`, next to the existing 40,000 byte budget from PR #442.

Rejected: making `latestTerminalSummary` optional (an older peer decoding a relayed result would fail); adding guidance to the `chrome_evaluate` and `studio_thread_record_delivery` descriptions (it broke the prompt size ceilings, and every session would pay for text that saves about 11 calls a week).

Risk: an agent edits a routine from a prompt preview. `promptChars` and the tool description say to read the whole prompt first.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Compact results only for thread callers → yes (reversible).
- D-02 Prompt preview length → 300 characters (reversible).
### Open
- none

## Tasks

### T-01 Result cuts and tests
- AC: AC-01, AC-02, AC-03, AC-04, AC-06 | Files: apps/server/src/mcp/mcpResultBudget.ts, apps/server/src/mcp/mcpResultBudget.test.ts, apps/server/src/mcp/OrchestratorMcpService.ts, apps/server/src/mcp/OrchestratorMcpService.resultBudget.test.ts, apps/server/src/mcp/OrchestratorMcpService.activity.test.ts, apps/server/src/mcp/toolkits/orchestrator/handlers.ts, apps/server/src/mcp/toolkits/orchestrator/tools.ts, apps/server/src/mcp/toolkits/orchestrator/federatedProjectThreads.test.ts, packages/contracts/src/orchestratorMcp.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/

### T-02 Clearer refusals
- AC: AC-05 | Files: apps/server/src/mcp/workGrantAccess.ts, apps/server/src/mcp/toolkits/orchestrator/remote.ts, apps/server/src/fleet/remoteFailure.ts, apps/server/src/orchestration-v2/Orchestrator.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/ apps/server/src/fleet/ apps/server/src/orchestration-v2/Orchestrator

### T-03 Replay the sample
- AC: AC-07 | Files: .specweave/increments/2050-tool-call-result-sizes/reports/measurement.md | Test: the queries in reports/measurement.md
