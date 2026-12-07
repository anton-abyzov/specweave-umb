# Claude prompt caching and advisor token savings

## Problem

Post-December 1 M5 Claude telemetry (10,711 API calls, 356.68M weighted input-equivalent tokens over ~2.5 days, after increments 1577 and 1601) shows three concrete, non-regressive prompt-cache leaks concentrated on Claude Fable 5.2 and long-context Opus 5.5 threads:

1. **Read-only Claude sessions (including advisor consults) cannot defer MCP tools**: `CLAUDE_READ_ONLY_ALLOWED_TOOLS` (`["Read", "Glob", "Grep"]`) omits `ToolSearch`. While increment 1577 turned off `claude.ai` connectors (`ENABLE_CLAUDEAI_MCP_SERVERS=false`), Claude Code still cannot defer `mcp__studio-code__*` tools without `ToolSearch`. Measured across 27 post-Dec 1 `advisor_consult` sessions: every request sends 179 eager `mcp__studio-code__*` tool definitions (~280 KB) instead of ~1–5 eager tools (~14 KB) as on normal worker/user threads, inflating consult startup context by ~65–75K tokens per consult.
2. **Ephemeral advisor consults pay the 1-hour cache write surcharge (2.0×) instead of 5-minute (1.25×)**: `makeClaudeQueryOptions` applies `CLAUDE_CODE_PROMPT_CACHE_TTL=1h` to every thread, including ephemeral `purpose === "advisor"` consults whose turns finish back-to-back in seconds and never sit idle for 5–60 minutes. Post-Dec 1 `advisor_consult` sessions wrote 2.03M 1-hour cache tokens (4.07M weighted), wasting 0.75× = 1.53M weighted input-eq on Fable over 2.5 days.
3. **Mid-session advisor route flips bust warm 200K+ prompt caches**: When a Claude thread's context crosses `builtInContextLimit` (200K tokens), `resolveClaudeSessionAdvisor` immediately switches the route from `"built-in"` to `"studio"` on the next turn, restarting the CLI process and dropping the `advisor` tool from the API tool list—invalidating the warm 1-hour prompt cache. Post-Dec 1 M5 telemetry recorded 23 warm (`<60m` gap) `-advisor` flips writing 4.64M cold cache tokens (~8.82M net extra weighted input-eq), and **0** `mcp__studio-code__advisor` calls occurred afterward before compaction or cache expiry. Another 5 warm `+advisor` flips invalidated warm caches in the reverse direction.

## Scope

In:
- Add `"ToolSearch"` to `CLAUDE_READ_ONLY_ALLOWED_TOOLS` while keeping `ENABLE_CLAUDEAI_MCP_SERVERS=false` so read-only sessions and advisor consults defer `mcp__studio-code__*` tools without widening write/mutation access.
- Support an explicit TTL parameter (`"1h" | "5m"`) in `withMainThreadPromptCache` and a `claudePromptCacheTtlMs` helper in `ClaudePromptCache.ts`; pass `"5m"` for ephemeral `purpose === "advisor"` threads while keeping `"1h"` for all other threads (and honoring explicit user/env overrides).
- Add a cache-warm latch (`preserveWarmRoute`) to `resolveClaudeSessionAdvisor` and track per-native-session prompt cache activity in `ClaudeAdapterV2` so a warm session keeps its active `"built-in"` / `"studio"` route until its prompt cache expires (or the native session changes, or the advisor is explicitly disabled/cleared).

Out:
- Changing Claude's 400K auto-compact threshold (increment 1601).
- Changing Fable native subagent model routing (`claude-opus-5-5`, increment 1577).
- Changing Complex-track advisor order or removing Claude's built-in advisor (`decision_advisor_order_complex_track.md` D-01; disabling built-in advisor in favor of Studio-only consults remains an explicit owner decision).
- Cross-provider or Codex prompt caching changes.

## Acceptance Criteria

- [ ] AC-01: `CLAUDE_READ_ONLY_ALLOWED_TOOLS` includes `"ToolSearch"` alongside `"Read"`, `"Glob"`, `"Grep"`, keeping read-only sandboxes free of write/edit/bash tools and keeping `ENABLE_CLAUDEAI_MCP_SERVERS="false"` on explicit tool lists.
- [ ] AC-02: `makeClaudeQueryOptions` sets `CLAUDE_CODE_PROMPT_CACHE_TTL="5m"` for `promptCacheTtl: "5m"` (used when `appThread.purpose === "advisor"`) and keeps `"1h"` for regular threads, while preserving any explicit cache TTL variable already set in the environment.
- [ ] AC-03: `resolveClaudeSessionAdvisor` with `preserveWarmRoute: true` keeps `previousRoute` across `builtInContextLimit` crossings (both `built-in -> studio` and `studio -> built-in`) while still applying explicit `{ kind: "disable" }`, `undefined`, or advisor model updates immediately; `ClaudeAdapterV2` passes `preserveWarmRoute: true` while the native session's prompt cache is within its effective TTL and switches routes once the cache TTL has elapsed (or when prompt caching is disabled).
- [ ] AC-04: Focused unit tests covering AC-01 through AC-03 plus existing Claude adapter, prompt-cache, and context-handoff test suites pass, `bash scripts/studio-verify/typecheck-gate.sh --package apps/server` passes with 0 new diagnostics, and modified files pass `vp fmt --check` with 0 new `vp lint` errors.

## Approach

1. `repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`:
   - Update `CLAUDE_READ_ONLY_ALLOWED_TOOLS` to `["Read", "Glob", "Grep", "ToolSearch"] as const` and keep `claudeAiConnectorEnvironment` (`ENABLE_CLAUDEAI_MCP_SERVERS: "false"`).
   - Add `promptCacheTtl?: Exclude<ClaudePromptCacheTtl, "off">` to `makeClaudeQueryOptions` and pass `turnInput.appThread.purpose === "advisor" ? "5m" : "1h"` from `openQuery` (including it in `queryPolicyKey`).
   - Key `advisorRoutes` by `nativeThreadId` alongside a new `lastPromptCacheActivityMs = new Map<string, number>()` updated on non-replayed top-level `assistant` frames with `usage`.
   - In `openQuery`, compute the effective cache TTL (`claudePromptCacheTtlMs(claudeMainThreadPromptCacheTtl(...))`) and pass `preserveWarmRoute` to `resolveClaudeSessionAdvisor` when `nowMs - lastCacheActivityMs < cacheTtlMs`.
2. `repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudePromptCache.ts`:
   - Export `CLAUDE_PROMPT_CACHE_1H_TTL_MS`, `CLAUDE_PROMPT_CACHE_5M_TTL_MS`, and `claudePromptCacheTtlMs(ttl)`.
   - Add optional `ttl: Exclude<ClaudePromptCacheTtl, "off"> = "1h"` parameter to `withMainThreadPromptCache`.
3. `repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.ts`:
   - Add optional `preserveWarmRoute?: boolean` to `resolveClaudeSessionAdvisor`.
4. Tests:
   - `ClaudePromptCache.test.ts`: test `"5m"` TTL argument, env override precedence, and `claudePromptCacheTtlMs`.
   - `claudeModelOptions.test.ts`: test `preserveWarmRoute` keeping `built-in` above limit, keeping `studio` below limit, switching when `false`, and still honoring `disable`, `undefined`, and model changes.
   - `ClaudeAdapterV2.test.ts` and `ClaudeReadOnlyConnectors.test.ts`: verify `"ToolSearch"` in read-only tools, `"5m"` TTL on advisor-purpose threads vs `"1h"` on normal threads, and advisor route staying latched while cache is warm then switching after TTL elapses (`TestClock.adjust`).

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Keep Claude's built-in advisor enabled below 200K (`decision_advisor_order_complex_track.md`) rather than routing all advisor calls through Studio consults — reversible; full removal of built-in advisor is surfaced as an owner option in the audit report.
- D-02: Key `advisorRoutes` and `lastPromptCacheActivityMs` by `nativeThreadId` rather than `threadId` so fresh/rotated native sessions evaluate context size cleanly without inheriting a prior session's route.
- D-03: Preserve the warm route in both directions (`built-in` above limit and `studio` below limit after compaction) while within the effective prompt cache TTL, since post-compaction immediate `+advisor` flips also rewrite a warm ~50–70K cache.

### Open
- none

## Tasks

### T-01 Enable ToolSearch in read-only Claude sessions
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeReadOnlyConnectors.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run apps/server/src/orchestration-v2/Adapters/ClaudeReadOnlyConnectors.test.ts`

### T-02 Use 5-minute prompt cache TTL for ephemeral advisor consult threads
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudePromptCache.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudePromptCache.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run apps/server/src/provider/ClaudePromptCache.test.ts`

### T-03 Latch Claude advisor route while prompt cache is warm
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffBudget.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffBudget.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run apps/server/src/claudeModelOptions.test.ts apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts apps/server/src/orchestration-v2/ContextHandoffBudget.test.ts`

### T-04 Verify suite, adversarial review, PR, and release
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudePromptCache.ts, repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffBudget.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts] | Test: `bash repositories/anton-abyzov/specwithcode/scripts/studio-verify/typecheck-gate.sh --package apps/server`

