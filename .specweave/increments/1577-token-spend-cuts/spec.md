# Cut advisor and review token spend

## Problem

The November 2026 spend review (`.specweave/reports/threads/2026-11-30-november-2026-top-spends-money-ff7126-ce0241.md`) found that on M5 about $1,550 of $6,311 went to advisor consults started by review threads, whose own cost was $81.

Two defects compound:

- A review thread is already the independent second opinion, yet it consults the Complex-track advisor twice per run.
- A read-only Claude session (every advisor consult) is started with the tool list `Read`, `Glob`, `Grep`. With no `ToolSearch`, Claude Code cannot defer the claude.ai connector tools and sends their full definitions inline, about 600K tokens. Each consult then passes the 400K auto-compaction threshold and compacts on almost every step.

Smaller leaks: re-reviews re-read the whole change every round (1434 ran 13 rounds), the coordinator rewrites 200K to 370K tokens of cache when it wakes after an hour idle, and one thread ran 27 native subagents in a run.

## Scope

In: the five recommendations from the review, in `repositories/anton-abyzov/specwithcode`. Out: the Complex-track advisor order (owner's decision, unchanged), the 400K compaction threshold (declined before), Workflow-tool agent counts (already a guideline), m4 and m1 measurement.

## Acceptance Criteria

- [x] AC-01: A review thread (`routing.taskClass` "review", an "Adversarial review:" title, or a `delegate_task` review with `taskClass: "review"` or `role: "review"`) has its advisor off unless the thread's own Advisor choice is On: no advisor guidance, Claude's own advisor disabled, and the studio-code `advisor` tool refuses. A delegated review child is created with `advisorMode: "off"`, so its menu shows Off.
- [x] AC-02: A Claude session started with an explicit tool list (read-only sandbox, advisor consults) gets `ENABLE_CLAUDEAI_MCP_SERVERS=false`, so claude.ai connectors are not loaded; sessions with the preset tool list are unchanged.
- [x] AC-03: A review delegation for an increment with recorded reviews tells the reviewer the last reviewed commit, its verdict and report, and to review only the diff since that commit (everything if it is unreachable). The automatic adversarial review prompt says the same when records exist.
- [x] AC-04: A fourth review round (three or more distinct reviewed commits recorded for the increment, or three earlier review delegations from the thread under the same title) is refused by `delegate_task` unless the calling run was started by a person's own message; the refusal tells the agent to ask the owner. A manual review start is never refused.
- [x] AC-05: A Claude coordinator thread whose last run ended more than an hour ago (prompt cache lapsed) and whose native context is above 100K tokens starts its next run in a fresh native session with the capped thread summary handoff instead of resuming, unless the old session still has running native work.
- [x] AC-06: A Claude thread can launch at most 10 native subagents (Agent tool, forks included) per run; the 11th launch is denied with a reason, and a repeated hook call for the same tool use counts once.
- [x] AC-08: A Fable thread's native subagents run on Opus 5.5; other models' subagents run on the thread's model (owner, November 30: "use what's recommended").
- [x] AC-07: Memory notes `decision_advisor_order_complex_track`, `decision_per_thread_review_mode` and `reference_token_and_cache_economics` describe the new behaviour.

## Approach

1. AC-02 `apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts` options builder: when `tools` is a list, append `ENABLE_CLAUDEAI_MCP_SERVERS: "false"` last in `env`. `strictMcpConfig` is not added: it would also drop the person's own MCP servers, and the measured payload is only claude.ai connectors.
2. AC-01 `packages/shared/src/advisor.ts`: `effectiveThreadAdvisorMode` returns "off" for a review thread with no own choice; RuntimePolicy, `AdvisorConsult` and the web menu use it, so Claude's own advisor gets `disable`. `delegated_task.request` gains optional `advisorMode`; `OrchestratorMcpService` sets "off" for review delegations and the decider puts it on the child thread.
3. AC-03, AC-04 `apps/server/src/review/incrementReview.ts` gains `readIncrementReviewRounds`; `reviewDelegation.ts` renders the delta and the round-4 refusal; `adversarialReviewPrompt.ts` takes the last reviewed commit.
4. AC-05 new `apps/server/src/orchestration-v2/coordinatorIdleRestart.ts` decides; `ProviderTurnStartService.ts` adds it beside `sessionFull`, reusing the fresh session plus `full_thread_summary` branch. The coordinator's state is its project context and memory (sent with each turn) plus the 16K-token summary; no new state file.
5. AC-06 `ClaudeSubagentLaunchHook.ts` counts distinct Agent tool uses per thread and run and denies past 10.

Risk: the environment variable is read by Claude Code at start; a unit test cannot prove it suppresses connectors, so a headless read-only query is checked before and after.

## Decisions

### Asked
- D-06 below (owner, November 30). Otherwise none: the owner's standing rule is to take the recommended option.
### Defaulted (change any before sw-do)
- D-01 Review threads follow "advisor off" by default; a person's On on the thread still wins (reversible).
- D-02 Connectors off only for explicit tool lists, without `strictMcpConfig` (reversible).
- D-03 "Round 4 goes to the owner" means `delegate_task` refuses a fourth recorded round unless the run was started by a person's own message (an ask_user answer counts).
- D-04 Coordinator restart threshold: Claude coordinator, idle past the 1-hour cache, context above 100K tokens.
- D-05 Subagent cap: 10 Agent launches per thread per run, fixed.
- D-06 Fable threads' subagents (all types) run on Opus 5.5 rather than a per-type rule; asked and answered by the owner on November 30 ("use what's recommended").
### Open
- none

## Tasks

### T-01 Read-only Claude sessions start without claude.ai connectors
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeReadOnlyConnectors.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/ClaudeReadOnlyConnectors.test.ts

### T-02 Review threads do not consult the advisor
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/AdvisorConsult.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadAdvisorMenu.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/advisor.test.ts apps/server/src/mcp/AdvisorConsult.test.ts

### T-03 Re-reviews read only the delta; round 4 goes to the owner
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/review/incrementReview.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/adversarialReviewPrompt.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewRounds.test.ts

### T-04 Coordinator starts fresh after an hour idle
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/coordinatorIdleRestart.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/coordinatorIdleRestart.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/coordinatorIdleRestart.test.ts

### T-05 Ten native subagents per run
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.test.ts

### T-06 Memory notes and measurement
- AC: AC-07 | Files: .specweave/increments/1577-token-spend-cuts/reports/consult-tokens.md | Test: test -s .specweave/increments/1577-token-spend-cuts/reports/consult-tokens.md

### T-07 Pull request review rounds and Fable subagents (PR #1119)
- AC: AC-04, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeSubagentModel.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewRounds.test.ts apps/server/src/orchestration-v2/Adapters/ClaudeSubagentModel.test.ts

### T-08 Review round 1 fixes (PR #1134)
- AC: AC-04, AC-05, AC-06, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/coordinatorIdleRestart.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/coordinatorIdleRestart.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/messageSenderNote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/adversarialReviewPrompt.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewRounds.test.ts apps/server/src/orchestration-v2/coordinatorIdleRestart.test.ts apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.test.ts apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts
