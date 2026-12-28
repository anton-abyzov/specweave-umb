# Finish the speed gaps: load server parts on first use, keep a Claude process warm, report a turn done before its checkpoint

## Problem

Increment 1624 closed two of the five speed gaps against T3 Code 0.1.13 and narrowed three (`.specweave/increments/1624-close-five-speed-gaps/reports/speed-fix-report.md`, SpecWithCode 1.1.29 on the M5). What is left needs changes too wide for a quick fix:

| Measure | SpecWithCode | T3 Code | Ratio | Cause |
|---|---:|---:|---:|---|
| Server cold start, warm DB (B1b) | 693 ms | 563 ms | 1.23x | The 23 MB server bundle is loaded and wired in full before the port answers. |
| Claude first token (B9) | 1,273 ms | 1,074 ms | 1.19x | Every turn pays the Claude process start and a larger MCP handshake. |
| Claude turn total (B9) | 1,450 ms | 1,109 ms | 1.31x | A finished turn stays `waiting` until its checkpoint is saved: about 170 ms on a quiet machine, 750 ms under load. |

The owner's target (December 4, 2026) is to match or beat T3 Code on each.

The third row was first planned as a small change in 1624 and moved here after reading the code. A run reports `completed` only from the checkpoint capture (`apps/server/src/orchestration-v2/CheckpointCaptureService.ts`). If the run reported `completed` at the provider's terminal event and the capture then added the checkpoint, every turn would write two `completed` run events. 36 server modules react to `run.updated`, among them the Telegram channel, the launched-worker wake, finish actions, the pull-request reactors and delegated-task delivery. Each would fire twice, some before the checkpoint exists.

## Scope

In: server parts loaded on first use, one warm Claude process per recently used thread, a turn that reads as finished before its checkpoint is saved, and a re-run of the 1624 harness on the released build.

Out: removing any tool or feature; changes to what a coordinator thread loads; the web bundle (handled in 1624); other providers' start time; a faster checkpoint capture in Git.

## Acceptance Criteria

Medians from the 1624 harness copies on the M5, interleaved with T3 Code 0.1.13, machine load under 10. "Matches" means at most 10% slower in the same run.

- [ ] AC-01: Server cold start on a warm empty DB (B1b) matches or beats T3 Code and fresh-DB cold start (B1a) improves by at least 35% against 1.1.28 (folded from 1624 AC-01 per December 14, 2026 owner decision D-06), and the first use of each provider and each deferred service still works, proven by a test that starts a turn on every built-in provider adapter after a cold start.
- [ ] AC-02: Claude time to first token (B9) on a thread used in the last 10 minutes matches or beats T3 Code, with every studio-code tool still callable and coordinator threads still starting with their orchestration tools.
- [ ] AC-03: A warm Claude process is never reused across a changed sign-in, model, permission mode, working folder or MCP tool set, and is stopped after its idle limit and on thread archive, delete, hand-off and server stop.
- [ ] AC-04: Idle server memory with 20 recently used Claude threads grows by no more than 10% over the same build with warm processes off, or the number kept warm is capped so that it does.
- [ ] AC-05: Claude turn total (B9) matches or beats T3 Code, and each turn still produces exactly one finished signal to every consumer: one Telegram message, one coordinator wake, one finish action, one delegated-task delivery.
- [ ] AC-06: Rollback, turn diffs, queued messages sent in the moment after a turn ends, service updates and restart recovery behave as before, each covered by an existing or new test.
- [ ] AC-07: The benchmarks SpecWithCode wins (B2b, B4, B5, B6, B7a, B8, B10b, B11) do not regress by more than 10%.
- [ ] AC-08: Each change is reviewed by another model family, merged on green CI, released, and the released build re-measured, with before and after in the report.

## Approach

All work is in `repositories/anton-abyzov/specwithcode`, one PR per part.

1. **Load on first use** (`apps/server/src/server.ts`, `apps/server/src/bin.ts`, provider adapter registration, `apps/server/vite.config.ts`). Profile the cold start with `--cpu-prof` and rank modules by evaluation time. Move provider adapters and rarely used services (office editors, device streaming, remote desktop, release tooling) behind accessors that import on first call, the way the Cursor SDK already loads (`cursorSdk()`, 1624 PR #1252). Effect layers that only a deferred service needs are built inside that accessor. `server.ts` and `ws.ts` take no new imports. Risk: a first use that fails late instead of at start; each deferred part gets a start-up self-check that runs after the port answers and logs a failure.
2. **Warm Claude process** (`apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`, the Claude session runtime). After a turn ends, keep the thread's process and MCP session for an idle limit (default 10 minutes, capped count, least recently used out first). The next turn reuses it only when a key of sign-in, model, permission mode, working folder and MCP tool set is unchanged. The existing replacement of idle processes on a sign-in change (#724) stays the authority. Behind a server setting, on by default once AC-03 and AC-04 hold.
3. **Finished before the checkpoint** (`RunExecutionService.ts`, `CheckpointCaptureService.ts`, `packages/contracts`). Do not move `completed`. Add a field on the `waiting` run (`turnFinishedAt`) written with the terminal events, and have the web client, the mobile client and the harness treat a `waiting` run with that field as finished for display: spinner off, composer free, a message sent then is queued as it is today. Server consumers keep reacting to the single `completed`. Rejected: `completed` first with a second event for the checkpoint, for the double-firing reason in Problem.
4. **Proof**. Re-run the 1624 harness copies on a build of each branch and on the released build; the harness reads `turnFinishedAt` for turn total and reports the old `completed` time beside it.

## Decisions

### Asked
- D-06 (December 14, 2026, owner approved): Remaining closure of increment `1624-close-five-speed-gaps` AC-01 (server cold start `B1a`/`B1b`; quiet M5 Persi 1.1.82 measured `B1b` 711.29 vs T3 573.36 ms at +24.1% and `B1a` 795.20 vs 1619's 978.13 ms at -18.7%) and AC-04 (`B9` billed Claude TTFT and turn completion) is folded into this increment (`1640`). Remain planned until scheduled.
### Defaulted (change any before sw-do)
- D-01: "Matches" is at most 10% slower than T3 Code's median in the same interleaved run, as in 1624.
- D-02: Warm processes: 10 minutes idle, at most 8 per machine. Both are settings.
- D-03: A turn reads as finished from `turnFinishedAt`; `completed` keeps meaning "checkpoint saved".
- D-04: No tool is removed and nothing a coordinator loads at start changes.
- D-05: Review by the app's reviewer pick from another model family.
### Open
- none

## Tasks

### T-01 Profile the cold start and rank what can load on first use
- AC: AC-01 | Files: .specweave/increments/1640-server-lazy-load-warm-claude/reports/ | Test: test -s .specweave/increments/1640-server-lazy-load-warm-claude/reports/cold-start-profile.md

### T-02 Load provider adapters and rarely used services on first use
- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/ | Test: test -s .specweave/increments/1640-server-lazy-load-warm-claude/reports/raw/after-server-start.json

### T-03 Keep one Claude process warm per recently used thread
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ | Test: test -s .specweave/increments/1640-server-lazy-load-warm-claude/reports/raw/after-claude-ttft.json

### T-04 Mark a turn finished before its checkpoint is saved
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RunExecutionService.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/, repositories/anton-abyzov/specwithcode/apps/web/src/ | Test: test -s .specweave/increments/1640-server-lazy-load-warm-claude/reports/raw/after-claude-total.json

### T-05 Review, merge, release and re-measure on the released build
- AC: AC-07, AC-08 | Files: .specweave/increments/1640-server-lazy-load-warm-claude/reports/speed-report.md | Test: test -s .specweave/increments/1640-server-lazy-load-warm-claude/reports/speed-report.md
