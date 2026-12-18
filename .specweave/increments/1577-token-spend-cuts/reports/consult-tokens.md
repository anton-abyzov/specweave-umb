# 1577: advisor consult tokens, before and after

Measured on M5, November 30, 2026. Token counts are from Claude Code transcripts (`usage` per request, deduplicated by message id). Input side means input plus cache writes plus cache reads.

## Before: a real advisor consult with the connector payload

`~/.claude/projects/-Users-anton--specwithcode-worktrees-specweave-umb-mcp-elicitation-claude-forms/2fc8e3ab-2f70-4844-ab3b-f2072f94789d.jsonl` (Fable advisor on a review thread, November 26).

| | Tokens |
|---|---|
| Requests | 5 |
| Context per request | 131,072, then 731,415, 720,178, 725,270, 725,984 |
| Cache written | 2,588,569 |
| Cache read | 445,340 |
| Input side total | 3,033,919 |
| Output | 4,610 |

## Controlled probe: the same read-only session with and without the switch

Headless `claude -p` from a scratch folder, Haiku, tools `Read,Glob,Grep`, permission mode `dontAsk`, one Grep and one Read. Only `ENABLE_CLAUDEAI_MCP_SERVERS` differs. Raw output: `~/.specwithcode/m5/scratch/2026-11-30-token-spend/probe/before.jsonl` and `after.jsonl`.

| | Before (connectors on) | After (`ENABLE_CLAUDEAI_MCP_SERVERS=false`) |
|---|---|---|
| First request context | 6,494 | 6,494 |
| Second request context (after the first tool call) | 423,239 | 6,832 |
| Cache written, whole run | 420,682 | 338 |
| Input side total | 429,737 | 13,330 |

The second request carries the deferred connector definitions only when connectors are on. With them off, the run stays at its first request's size.

## After: a real advisor consult on the shipped build

**Result: one advisor consult went from about 862,000 to 899,000 tokens down to 280,000. That is 68% to 69% less.**

This compares consults that sent two requests to the model. The "before" numbers come from four consults, the "after" number from one.

| Two-request consult | Before (4 consults) | After (1 consult) | Drop |
|---|---|---|---|
| Total tokens sent in | 861,923 to 898,558 | 279,954 | 68% to 69% |
| Size of the second request | 732,304 to 762,408 | 140,444 | 81% to 82% |
| Tokens written to the cache | 633,125 to 755,095 | 140,442 | 78% to 81% |
| Tokens read from the cache | 111,335 to 228,794 | 139,508 | No clear change |

The first request was about the same size before (126,881 to 136,150) and after (139,510). Before, the second request grew by about 600,000 tokens. After, it grew by 934.

The after consult ran on December 2, 2026 at 10:26 AM EST on M5, with SpecWithCode 1.1.17, Claude Code 2.1.333 and `claude-fable-5-2`. Its brief was 50,304 characters. No connector tools appear in its transcript: `~/.claude/projects/-Users-anton--specwithcode-worktrees-specweave-umb-token-spend-cuts/fdfb7d33-add9-4abf-a480-3e916e8060ce.jsonl`.

### All 55 consults before the change

These are all the Fable consults on M5 from November 26 to 30. Every one went past 400,000 tokens in a single request.

| | Lowest | Middle | Highest |
|---|---|---|---|
| Requests | 2 | 3 | 5 |
| Total tokens sent in | 861,923 | 1,644,047 | 3,128,021 |
| First request | 126,675 | 131,321 | 736,105 |
| Second request | 720,282 | 740,525 | 766,123 |

## Why it dropped

The extra tokens were tool descriptions from claude.ai connectors (Gmail, Drive and others). PR #1110 turns those connectors off for advisor sessions.

A test on December 2 shows this directly. Same account, same task, Haiku model, and only the switch changed:

| Claude Code | Connectors on: size of each request | Connectors off: size of each request |
|---|---|---|
| 2.1.332 | 6,510, then 161,380, then 279,517 | 6,510, then 6,866 |
| 2.1.333 | 6,510, then 161,380, then 279,468 | 6,510, then 6,866 |

The Claude Code version makes no difference. The switch does.

### The Claude account also matters

Connectors belong to the signed-in Claude account, so an account with few connectors never had the problem.

| Date | Account | Fix installed | Consults that grew past 400,000 |
|---|---|---|---|
| November 26 to 30 | `0d759728`, many connectors | No | 55 of 55 |
| December 1 | `1ae55f97`, only Claude Docs seen | No | 0 of 25 |
| December 2 | `f4797a8e`, 11 connectors | Yes | 0 of 1 |

The problem stopped on December 1, before the fix was installed. The account change is the likely reason, but that was not tested. Only the December 2 row is credited to the fix.

## Review threads no longer consult

| Time (EST) | Consults | From review threads |
|---|---|---|
| Before: November 30, 6:01 PM to December 1, 9:35 AM | 83 (58 on Codex, 25 on Fable) | 79 |
| After: December 1, 10:35 AM to December 2, 10:26 AM | 1 (this measurement, from a work thread) | 0 |

All 30 review threads created in the second period had the advisor off. The fixed build reached M5 between 9:26 AM and 10:35 AM on December 1.

## Limits

- There is only one after consult. Its thread, brief and account differ from the before ones.
- Token counts are not money. A token written to the cache costs more than one read from it.
- A consult still starts near 140,000 tokens, which the fix does not reduce.

Raw test output: `~/.specwithcode/m5/scratch/2026-11-30-token-spend/probe-2026-12-02/`. Script and data: `~/.specwithcode/m5/scratch/2026-11-30-token-spend/consults/`.
