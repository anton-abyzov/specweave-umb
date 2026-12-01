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

Pending the 1.1 release with PR #1110. Measure the first Fable advisor consult on a work thread (review threads no longer consult) with the same script and add it here.
