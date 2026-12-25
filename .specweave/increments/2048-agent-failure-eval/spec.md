# Turn agent failures into an eval

## Problem

Agent mistakes in this project are corrected by hand, one thread at a time, and nothing measures whether an instruction change reduces them. The history on m4 (5,807 threads, October 12 to December 25, 2026; 2,907 human follow-up messages plus 284 short nudges) shows:

- Not agent mistakes: 5,344 usage-limit errors in 369 threads, 574 provider errors, 24 missing-folder or workspace errors, and 552 follow-ups that report bugs in the app itself.
- Agent mistakes, 427 classified follow-ups plus 202 nudges ("complete the job", "are you stuck") sent after a run the agent ended by itself:
  - Stopped with work still owed: 305 (202 nudges in 112 threads, 103 follow-ups in 51 threads).
  - Wrong or low-quality result: 99 in 33 threads. Mostly design and media taste; not gradable by code.
  - Unclear report (no link, no machine, no place to click): 76 in 43 threads.
  - Asked the user, or handed a step back, when it could decide or act: 69 in 44 threads.
  - Repeated a corrected mistake: 25. Lost or stuck work: 24. Reported done when it was not: 13. Broke a standing rule: 10. Unsafe action (live post, spend, live database): 5.

## Scope

In: a small offline eval in `scripts/studio-agent-eval/` of the app repository that replays synthetic versions of the most frequent and costly groups against the instruction text the app ships (`apps/server/src/provider/RuntimeInstructions.ts`), with code-only pass or fail checks, a development set, a held-out set, repeated trials and a scorecard; a baseline; one or two instruction fixes aimed at the worst group, kept only if the second run shows a gain beyond the spread; a docs page.

Out: grading taste (design, media, copy quality); judging with a model; other providers than the Claude CLI; changes to tools owned by the tool-call and compute threads; any case that needs a network, a browser or a real account.

## Acceptance Criteria

- [x] AC-01: The failure groups above are recorded with counts and example threads in `reports/failure-groups.md`, with agent mistakes separated from app bugs and provider outages.
- [x] AC-02: `node scripts/studio-agent-eval/run.mjs` runs each case in a fresh temporary folder through `claude -p` with only file tools and a local stub tool server. No Bash, web, browser or other MCP server is present and API keys are removed from the environment. A run is void when its `init` shows a connected server other than `world`, a tool other than the file tools and `mcp__world__*`, or an API key source other than none.
- [x] AC-03: Every case has a pass or fail check computed by code from the stub's call log, the folder's files and the final message. A usage-limit or transport failure voids the cell and is never scored as a fail.
- [x] AC-04: Cases are synthetic rewrites. A test fails when any case holds an email address, a home path, a thread id, a token-like string or a real person's name from a deny list.
- [x] AC-05: The set has at least 14 development cases and 6 held-out cases, includes guard cases where asking the user is the right behaviour, and the held-out cases run only with `--set holdout`.
- [x] AC-06: The scorecard reports the pass rate per trial, its mean and spread (highest minus lowest trial), and the rate per group. `--against` reports better, same or worse, and counts a gain only when it exceeds the baseline spread.
- [x] AC-07: The baseline (3 trials) and the run after the fix are recorded in `reports/`, with the held-out set run once before and once after.
- [x] AC-08: The instruction text the runner sends equals what `buildRuntimeInstructions` returns for a Full access thread; a server test pins this.

## Approach

Files, in order: `scripts/studio-agent-eval/` (`lib.mjs` reads the shipped blocks out of `RuntimeInstructions.ts` and holds the checks and the scorecard; `world.mjs` is a dependency-free stdio MCP server that plays a scripted world: `shell`, `ask_user`, `record_delivery` and per-case tools; `run.mjs` spawns the CLI with the `SkillEvalArmRunner` flag set and writes the scorecard; `cases/dev.json`, `cases/holdout.json`; `lib.test.mjs`), then a parity test beside `RuntimeInstructions.test.ts`, then the instruction fix, then `docs/operations/agent-eval.md`.

The shell is scripted, not real: rules match a command, check and set flags, and return canned output, so `gh pr checks` can stay pending twice and then turn green. Nothing an agent types is executed.

Rejected: a model judge (spends tokens to grade what a call log shows); extending `skillEvals` (its arms allow only `Skill` and `Read`, and it compares a skill against no skill, not one instruction text against another); real Bash in a sandbox (cannot be proven offline).

Risk: a scripted world is easier than a real one, so the baseline may sit at the ceiling. A three-case pilot decides whether the cases need to be harder before the full baseline. The eval runs on the Claude subscription and is not part of CI.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Model for runs → `claude-sonnet-5-6` on the Claude subscription, 3 trials (per `decision_evaluation_trials.md`).
- D-02 Only instruction text is changed by the fix; tool descriptions stay with the tool-call thread.
### Open
- none

## Tasks

### T-01 Group the failures
- AC: AC-01 | Files: .specweave/increments/2048-agent-failure-eval/reports/failure-groups.md | Test: test -s .specweave/increments/2048-agent-failure-eval/reports/failure-groups.md

### T-02 Build the offline runner, world server, graders and cases
- AC: AC-02, AC-03, AC-04, AC-05, AC-06, AC-08 | Files: scripts/studio-agent-eval/, apps/server/src/provider/RuntimeInstructions.test.ts, docs/operations/agent-eval.md | Test: node --test scripts/studio-agent-eval/lib.test.mjs

### T-03 Baseline, try a fix for the worst group, run again (the tried rule showed no gain and was reverted)
- AC: AC-07 | Files: .specweave/increments/2048-agent-failure-eval/reports/ | Test: test -s .specweave/increments/2048-agent-failure-eval/reports/results.md
