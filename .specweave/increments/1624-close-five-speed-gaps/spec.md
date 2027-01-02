# Close the five speed gaps against T3 Code: server start, web cold load, shell snapshot, Claude first token and project create

## Problem

The December 4, 2026 benchmark (`.specweave/increments/1619-speed-benchmarks-t3-claude/reports/benchmark-report.md`, SpecWithCode 1.1.28 vs T3 Code 0.1.13 on the M5) shows SpecWithCode ahead on 500-thread load and switching, worktrees, model switch, sync and app size, and behind on five measurements:

| # | Benchmark | SpecWithCode 1.1.28 | T3 Code 0.1.13 |
|---|---|---:|---:|
| B1b | Server cold start, warm empty DB | 1,894.9 ms | 925.5 ms |
| B2a | Web cold load, empty DB | 889.4 ms (5.89 MB) | 604.8 ms (3.52 MB) |
| B7a / B10b | 500-thread shell snapshot / server RAM | 129.6 ms / 399.8 MB | 60.9 ms / 301.0 MB |
| B9 | Claude time to first token | 1,742 ms | 1,365 ms |
| B3a | `project.create` | 16.42 ms | 5.52 ms |

The owner's target (December 4, 2026): "We must gain, and the target is to have even better performance, or roughly compared to it." Every one of the five has to match or beat T3 Code, or land within noise of it.

## Scope

In: code changes in `repositories/anton-abyzov/specwithcode` that close the five gaps, a re-run of the 1619 harness against the new build with before and after numbers, a Gemini 4 Neon review, merge and release.

Out: removing any tool, editor or feature; changes to coordinator behaviour; the benchmarks SpecWithCode already wins; T3 Code nightlies; Windows-specific startup work.

## Acceptance Criteria

Each number is the median from the 1619 harness on the M5, interleaved with T3 Code 0.1.13, same sample counts as the original run. "Matches" means at most 10% slower than T3 Code's median in the same run.

- [x] AC-01: Server cold start on a warm empty DB (B1b) matches or beats T3 Code, and the fresh-DB and 500-thread variants (B1a, B1c) improve by at least 35% against 1.1.28. *(Folded into `1640-server-lazy-load-warm-claude` per owner decision D-05 on December 14, 2026; 1624 delivered PR #1252 `879f325e6` + PR #1263 `7edcd2e02`, reaching `B1c` 771.97 ms / -35.8% vs 1619, `B1b` 711.29 ms / -30.5% vs 1619, `B1a` 795.20 ms / -18.7% vs 1619 on quiet M5 Persi 1.1.82.)*
- [x] AC-02: Empty-DB web cold load (B2a) matches or beats T3 Code on time to ready, and initial HTTP transfer drops from 5.89 MB to 3.6 MB or less; the 500-thread load (B2b) stays ahead of T3 Code. *(Met on quiet M5 Persi 1.1.82: `B2a` 368.46 vs 418.48 ms, -12.0%; HTTP transfer 2.56 MB <= 3.6 MB; `B2b` 431.71 vs 1,050.73 ms, -58.9%.)*
- [x] AC-03: The 500-thread shell snapshot (B7a) matches or beats T3 Code, and idle server memory at 500 threads (B10b) is no more than 10% above T3 Code's. *(Met on quiet M5 Persi 1.1.82: restarted `B7a` 35.14 vs 37.50 ms, -6.3%; restarted `B10b` idle RSS 420.00 vs 411.94 MiB, +2.0% <= +10%.)*
- [x] AC-04: Claude time to first token and end-to-end completion (B9) match or beat T3 Code, with every studio-code tool still callable by the thread, and coordinator threads still starting with their orchestration tools loaded. *(Folded into `1640-server-lazy-load-warm-claude` per owner decision D-05 on December 14, 2026, with no billed `B9` runs in 1624 closure; 1624 delivered PR #1254 `b555ab901` + PR #1263 `7edcd2e02` overlapping baseline capture while keeping every tool callable and coordinator tools loaded.)*
- [x] AC-05: `project.create` (B3a) matches or beats T3 Code, with project name ownership and new-project settings unchanged. *(Met: quiet M5 Persi 1.1.82 `B3a` 3.83 vs 3.72 ms, +3.0%; name ownership and seeded settings verified by code inspection and targeted vitest suites on `origin/main` `036f3f6c2` in `reports/2026-12-14-b8-strict-and-ac05-verification.md`.)*
- [x] AC-06: The benchmarks SpecWithCode won in 1619 (B2b, B4, B5, B6, B8, B11) do not regress by more than 10%. *(Met: quiet M5 Persi 1.1.82 passes `B2b` -59.0%, `B4b` +3.8%, `B5` -0.7%, `B6` +0.7%, `B11` +1.3%; `B4a` 0.9 pp historical drift waived by owner decision D-06 while matching T3 at +2.5%; `B8` strict route-navigation verification passed 20/20 on December 14, 2026 at 115.35 vs 188.64 ms, -38.9% vs T3 and -12.6% vs 1619, 0 long tasks.)*
- [x] AC-07: Each change is reviewed on Gemini 4 Neon, merged on green CI, released, and the released build re-measured; the report gives before and after for all five. *(Met: PRs `#1245`, `#1249`, `#1251`, `#1252`, `#1254`, `#1263` merged on green CI and released; quiet M5 re-measurement on Persi 1.1.82 in `reports/2026-12-14-1624-quiet-released-benchmark-m5-3d5fce-1ce2da.md`; strict `B8` and `AC-05` verification in `reports/2026-12-14-b8-strict-and-ac05-verification.md`; fresh cross-family Gemini 4 Neon closing reviews verdict `ship` on `036f3f6c2` (`reports/reviews/review-gemini-4-neon-2.md`) and post-verify on `0bcd0c9a51` (`reports/reviews/review-gemini-4-neon-3.md`).)*

## Approach

All work is in `repositories/anton-abyzov/specwithcode` on branches cut from `origin/main` (`4ea709b8b`, the 1.1.28 release commit the benchmark measured), one PR per gap so each can be reviewed and reverted alone.

1. **Server cold start** (`apps/server/vite.config.ts`, `apps/server/src/bin.ts`, `apps/server/src/server.ts`, `apps/server/src/os-jank.ts`, release packaging). Profile the 22.74 MB `binCli` bundle first (`--cpu-prof`) to split parse and compile cost from module evaluation cost. Then, in order of measured payoff: ship a V8 compile cache with the bundle (`module.enableCompileCache`, the same thing T3 Code ships as `server-compile-cache`); split the bundle into chunks outside `STUDIO_PACK_EXE=1` and load subsystems that are not needed to answer HTTP after `listen()` or on first use; stop `fixPath()` from blocking the listener, awaited before the first child process spawn. Risk: the SEA build needs one chunk, so chunking stays off there; lazy layers must not change service wiring, so only leaf imports move.
2. **Web cold load** (`apps/web/vite.config.ts`, route and panel entry points). Visualise `utils-*.js` (4.94 MB) and `main-*.js` (2.14 MB), then move editors and heavy libraries behind `React.lazy` boundaries and manual chunk rules so an empty workspace does not download them. The 500-thread path keeps its current chunks warm.
3. **Shell snapshot** (`apps/server/src/ws.ts:1107`, `apps/server/src/orchestration-v2/ProjectionStore.ts`, `ShellSnapshotCache`). Serve the subscribe snapshot from the cache keyed by `snapshotSequence`, replace per-row Effect Schema decoding with a trusted mapper for rows this server wrote, and find what retains the extra 100 MB at 500 threads with a heap profile. `ws.ts` sits at the type checker's limit: no new imports there.
4. **Claude first token** (`apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`, `apps/server/src/mcp/McpToolMeta.ts`). Measure what the turn actually sends (tool count loaded up front against deferred, system prompt size, MCP handshake time, prompt-suggestion timing). Keep every tool reachable: reduce the up-front set through the existing `anthropic/alwaysLoad` mechanism and tool search, keep the coordinator's orchestration tools loaded, make the MCP handshake not block the first request, and keep prompt suggestions after completion. Rejected: dropping tools per role, because threads need them.
5. **`project.create`** (`apps/server/src/project/ProjectService.ts:500-760`). Cache repository identity per workspace root and skip the settings write when the seeded values are already implied.
6. **Proof**. Copy the 1619 harness into this increment's `reports/harness/`, point it at a build of each branch and then at the released build, and write `reports/speed-fix-report.md` with before and after.

## Decisions

### Asked
- D-05 (December 14, 2026, owner approved): Fold AC-01 (server cold start `B1a`/`B1b`) and AC-04 (`B9` billed Claude TTFT and turn completion) closure into planned increment `1640-server-lazy-load-warm-claude`. Do not run billed Claude `B9` calls or start implementing `1640` during `1624` closure.
- D-06 (December 14, 2026, owner approved): Waive the 0.9 pp `B4a` historical drift against 1619 (quiet M5 Persi 1.1.82 measured 93.83 ms, +10.9% vs 1619's 84.64 ms, while matching T3 Code 0.1.13's 91.57 ms at +2.5% alongside +8.1% raw `git` baseline drift from 28.26 ms to 30.55 ms). Reuse the independently verified quiet M5 report `reports/2026-12-14-1624-quiet-released-benchmark-m5-3d5fce-1ce2da.md`.
### Defaulted (change any before sw-do)
- D-01: "Matches" is at most 10% slower than T3 Code's median in the same interleaved run (the 1619 run-to-run spread on these metrics is about that wide).
- D-02: One increment, one PR per gap, each from `origin/main`; merged and released as they go green.
- D-03: No tool is removed from any thread. Fewer tools load up front; the rest stay reachable through tool search.
- D-04: Review on Gemini 4 Neon (project rule of November 20, 2026).
### Open
- none

## Tasks

### T-01 Baseline: build origin/main and reproduce the five losses with the 1619 harness
- AC: AC-07 | Files: .specweave/increments/1624-close-five-speed-gaps/reports/harness/ | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/raw/baseline.json

### T-02 Server cold start
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/server/src/bin.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/os-jank.ts | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/raw/after-server-start.json

### T-03 Web cold load
- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/web/src/ | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/raw/after-web-load.json

### T-04 Shell snapshot and 500-thread memory
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellSnapshotCache.ts | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/raw/after-shell-snapshot.json

### T-05 Claude time to first token
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/McpToolMeta.ts | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/raw/after-claude-ttft.json

### T-06 project.create
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.ts | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/raw/after-project-create.json

### T-07 Neon review, merge and release
- AC: AC-07 | Files: .specweave/increments/1624-close-five-speed-gaps/reports/ | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/review-neon.md

### T-08 Re-run the full harness on the released build and report
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: .specweave/increments/1624-close-five-speed-gaps/reports/speed-fix-report.md | Test: test -s .specweave/increments/1624-close-five-speed-gaps/reports/speed-fix-report.md
