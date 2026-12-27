# Weekly AEO tracker: what AI assistants say about Persi, SpecWeave and Verified Skill

## Problem

Developers now ask ChatGPT, Claude and Gemini which tool to use, and those answers send our best-converting visitors (EasyChamp: ChatGPT referrals converted at 9.5% against 2.1% for Google paid, wiki `concepts/ai-referral-acquisition.md`). We measure crawlability (`scripts/webmaster-audit.py`), sitemaps and IndexNow, but nothing records whether an assistant names Persi, SpecWeave or Verified Skill when asked a buyer question, which competitors it names instead, or which pages it cites. So no one can say whether a page we ship moves AI answers. Anton asked on December 23, 2026 to apply the AEO loop from https://x.com/AlfieJCarter/status/2135752291336474636 (find the questions, find where AI names competitors, write the pages that get cited, track the prompts weekly, build a prioritised action plan) and to keep improving it.

## Scope

In: a prompt set for the three products, a script that asks each prompt to the assistants we can reach on subscriptions (Claude via `claude -p`, ChatGPT via `codex exec` when its quota allows), scores each answer (named us, named which competitors, cited which URLs), appends results to a JSONL history and writes a dated Markdown report with the week-over-week change and a gap list; a first baseline run; a weekly routine. Out: per-token API keys (billing rule), Gemini until it can run on the Antigravity subscription without an API key, page writing and backlink outreach (the weekly report proposes them; shipping goes through normal increments and approval), any public post, reply or DM.

## Acceptance Criteria

- [x] AC-01: `scripts/aeo/prompts.tsv` holds at least 24 buyer prompts across Persi, SpecWeave and Verified Skill, each with a product, an intent and the competitor names to watch.
- [x] AC-02: `python3 scripts/aeo/aeo-track.py --engines claude --limit 2 --out <dir>` asks the prompts, writes one JSONL row per prompt and engine (engine, model, prompt id, mentioned products, competitors named, cited URLs, our URLs cited, answer excerpt) and a dated Markdown report with a share-of-voice table and a gap list; an engine that fails or is out of quota is recorded as unavailable, never as "not mentioned". `--self-test` scores fixed sample answers without calling any engine and exits 0.
- [x] AC-03: A baseline run over the full prompt set on every reachable engine is saved under this increment's `reports/`, with the measured share of voice per product and the top gaps.
- [x] AC-04: A weekly routine runs the tracker, compares with the last run and writes a prioritised action plan; it is prepare-only (no post, reply, DM, outreach or spend).

## Approach

`scripts/aeo/aeo-track.py` (stdlib only): reads `prompts.tsv`, runs engines through subprocess with a per-call timeout and a small worker pool, scores answers with case-insensitive whole-word matching on product aliases and domains, extracts URLs, appends to `~/.specwithcode/m4/evidence/aeo/history.jsonl` (default `--out`), writes `report-YYYY-MM-DD.md`. Claude runs as `claude -p --model sonnet` with only WebSearch/WebFetch allowed, from an empty temp folder so no project instructions bias the answer. ChatGPT runs as `codex exec --ephemeral -s read-only` with live web search on GPT-6.3 Astra in Fast mode (the only allowed OpenAI model). Rejected: per-token APIs (billing rule), scraping chatgpt.com (fragile, sign-in), third-party AEO SaaS (spend). Risk: assistants answer differently each run, so the report shows counts over the prompt set, not single answers.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Engines: Claude (Sonnet, subscription) and ChatGPT (GPT-6.3 Astra Fast, ChatGPT subscription through Codex); Gemini skipped until a subscription path exists without an API key.
- D-02 Cadence: weekly, Monday 09:00 Eastern, prepare-only.
### Open
- none

## Tasks

### T-01 Prompt set and tracker script
- AC: AC-01, AC-02 | Files: scripts/aeo/prompts.tsv, scripts/aeo/aeo-track.py, scripts/aeo/README.md | Test: python3 scripts/aeo/aeo-track.py --self-test

### T-02 Baseline run
- AC: AC-03 | Files: .specweave/increments/2001-aeo-weekly-tracker/reports/aeo-baseline-2026-12-23.md | Test: test -s .specweave/increments/2001-aeo-weekly-tracker/reports/aeo-baseline-2026-12-23.md

### T-03 Weekly routine
- AC: AC-04 | Files: scripts/aeo/README.md | Test: grep -q "Weekly routine" scripts/aeo/README.md
