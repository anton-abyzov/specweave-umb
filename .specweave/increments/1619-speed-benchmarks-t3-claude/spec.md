# SpecWithCode vs T3 Code and Claude Code desktop speed benchmarks

## Problem

T3 Code (`github.com/pingdotgg/t3code`) leads its positioning with speed ("Performance is a feature here. We measure it, and we treat a dropped frame as a bug"), and Anthropic published a 3x speed improvement blog post for Claude Desktop / Claude Code desktop in September 2026. SpecWithCode has no reproducible, apples-to-apples benchmark suite comparing its real-world speed against T3 Code and Claude Code desktop on identical hardware and fixtures. Without honest, repeatable numbers and root-cause analysis where SpecWithCode trails, we cannot credibly showcase performance in public comparison content or prioritize the highest-impact speed fixes.

## Scope

In:
- Public research summary of speed claims, metrics, and benchmarks published by T3 Code, Anthropic (Claude Desktop / Claude Code desktop), and community benchmarks.
- Reproducible benchmark harness in `~/.specwithcode/m4/scratch/2026-12-04-speed-bench/` (copied into increment reports for permanence) covering 12 benchmarks: server cold start, web client cold load, git worktree creation (small + large repo), thread list switching, long transcript scrolling / dropped frames, composer typing latency, idle memory & CPU, 6-thread parallel load, mid-thread model switch, new thread to first token, phone/second-client sync delay, and bundle footprint.
- Isolated released-build execution on M5 Max (never touching live SpecWithCode app or `statev2.sqlite*`) comparing SpecWithCode `1.1.28`, T3 Code `0.1.13`, and Claude Desktop `7.37095.0` / Claude Code CLI where measurable (plus published Anthropic p75 figures clearly labeled).
- Code-level root-cause analysis and concrete fix proposals for every metric where SpecWithCode loses or ties within noise.
- Final benchmark report, raw JSON/CSV data, and representative chart/visual saved in `.specweave/increments/1619-speed-benchmarks-t3-claude/reports/`.

Out:
- Modifying product code in `repositories/anton-abyzov/specwithcode` or any shared checkout.
- Feature-matrix comparison (owned by the sibling worker thread).

## Acceptance Criteria

- [ ] AC-01: Public research documents T3 Code's speed claims and internal/community benchmarks, plus Claude Desktop's published performance numbers, with exact citations.
- [ ] AC-02: Reproducible harness runs isolated copies of SpecWithCode `1.1.28` and T3 Code `0.1.13` (and Claude Code CLI / Desktop where measurable) on M5 Max with alternating A/B rounds, fixed fixtures, median and p95 statistics, and zero live-database access.
- [ ] AC-03: All measurable benchmark categories execute cleanly and produce raw JSON data plus a structured report with honest, un-cherry-picked numbers and exact reproduction instructions.
- [ ] AC-04: Every benchmark where SpecWithCode trails T3 Code or Claude Code desktop includes a code-level root cause citing exact `path:line` in `repositories/anton-abyzov/specwithcode` and a concrete fix proposal.

## Approach

1. Inspect SpecWithCode `1.1.28` and T3 Code `0.1.13` HTTP/WebSocket auth, project/thread/worktree RPCs, and DOM selectors on isolated scratch servers.
2. Build a modular Node.js + `playwright-core` (headless Chromium) benchmark suite in `~/.specwithcode/m4/scratch/2026-12-04-speed-bench/bench/` with deterministic fixtures (100-file small repo, full `specwithcode` clone large repo, 60-thread seeded project with a 100-turn heavy transcript).
3. Run alternating A/B rounds on M5 Max under low system load, capturing raw per-run samples, median, p95, and environment metadata.
4. For every loss or notable gap, inspect the SpecWithCode source tree (`repositories/anton-abyzov/specwithcode`) to identify the exact code cause and write a concrete fix proposal.
5. Save the final Markdown report, raw JSON data, and harness script in `.specweave/increments/1619-speed-benchmarks-t3-claude/reports/`.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Use T3 Code `v0.1.13` (latest stable release, November 26, 2026) and SpecWithCode `1.1.28` (installed released build on M5, December 4, 2026) as the primary pair, plus Claude Desktop `7.37095.0` / Claude Code CLI where directly measurable and Anthropic's September 23, 2026 published p75 benchmarks clearly labeled as published baseline.
- D-02: Drive both SpecWithCode and T3 Code via their isolated production servers + headless Chromium (`playwright-core`) for UI metrics, and measure raw `git worktree add` alongside both apps' worktree RPCs so git overhead is separated from app overhead.
### Open
- none

## Tasks

### T-01 Research public speed claims and inspect server/UI protocols
- AC: AC-01 | Files: .specweave/increments/1619-speed-benchmarks-t3-claude/reports/benchmark-report.md | Test: test -s .specweave/increments/1619-speed-benchmarks-t3-claude/reports/benchmark-report.md

### T-02 Build reproducible benchmark harness and fixed fixtures
- AC: AC-02 | Files: .specweave/increments/1619-speed-benchmarks-t3-claude/reports/harness/run-benchmarks.mjs | Test: node --check .specweave/increments/1619-speed-benchmarks-t3-claude/reports/harness/run-benchmarks.mjs

### T-03 Run full benchmark suite on M5 Max and save raw results
- AC: AC-03 | Files: .specweave/increments/1619-speed-benchmarks-t3-claude/reports/raw-results.json | Test: jq -e '.benchmarks | length >= 10' .specweave/increments/1619-speed-benchmarks-t3-claude/reports/raw-results.json

### T-04 Diagnose every SpecWithCode loss in source code and finalize report
- AC: AC-04 | Files: .specweave/increments/1619-speed-benchmarks-t3-claude/reports/benchmark-report.md | Test: test -s .specweave/increments/1619-speed-benchmarks-t3-claude/reports/benchmark-report.md && test -s .specweave/increments/1619-speed-benchmarks-t3-claude/reports/raw-results.json

