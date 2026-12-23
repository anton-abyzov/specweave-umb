# AEO tracker

Asks AI assistants the questions our buyers ask, and records whether the answer names Persi, SpecWeave or Verified Skill, which competitors it names instead, and which pages it cites. Built on December 23, 2026 (increment 1999) from the weekly AEO loop in https://x.com/AlfieJCarter/status/2135752291336474636 and the measurement design of connie.ai (8 unbranded and 2 branded questions per product, re-measured every Monday).

```bash
python3 scripts/aeo/aeo-track.py --self-test            # scoring checks, calls nothing
python3 scripts/aeo/aeo-track.py                        # all prompts, Claude, ChatGPT and Gemini
python3 scripts/aeo/aeo-track.py --engines claude --only persi
python3 scripts/aeo/aeo-track.py --report-only          # rebuild the last report
```

- Prompts: `scripts/aeo/prompts.tsv` (id, product, intent, prompt, competitors to watch). Add a prompt when a new question shows up in Search Console, replies or support; never edit an existing prompt's wording, or its history stops being comparable. Retire one by deleting its row.
- Output: `~/.specwithcode/m4/evidence/aeo/history.jsonl` (one line per prompt, engine and run) and `report-YYYY-MM-DD.md` (share of voice, change since the last run, gaps, most-cited sources, brand answers).
- Engines run on subscriptions only. Claude: `claude -p --model sonnet` with WebSearch and WebFetch, from an empty folder with `--setting-sources project --strict-mcp-config`, so no user instructions reach it. ChatGPT: `codex exec` on GPT-6.3 Astra in Fast mode with live web search. Gemini: `agy -p` (Antigravity on the Google account sign-in) on Gemini 4 Neon; never switch Antigravity to Agent Platform or an API key, because both bill per token. Its sources are often `vertexaisearch.cloud.google.com` redirects, which do not show the cited site. An engine out of quota is reported as unavailable, never as a miss.
- A prompt whose own text names the product (brand prompts, "Persi vs T3 Code") is not counted in share of voice or most-cited sources; read it for accuracy and for whether our page is cited. Comparison prompts that do not name us count.
- Engines are CLI proxies (`claude -p`, `codex exec`, `agy -p`) with web search, not the consumer ChatGPT or Claude apps; treat results as a directional signal. History keeps each full answer (`answer`) so it can be re-scored.
- One sample per prompt: a change of 1 or 2 prompts between runs is noise. Trust a trend over several weeks.

## Weekly routine

A Persi routine, "Weekly AEO tracker and action plan", runs every Monday at 09:00 Eastern in its own thread. It is prepare-only. Each run:

1. Runs the tracker on every engine with quota.
2. Compares with the previous report: share of voice per product and engine, new gaps, lost wins, newly cited sources.
3. Writes a prioritised action plan into the report, at most five items, each tied to a gap: a page to write or fix (persi.dev compare and question pages, spec-weave.com docs, verified-skill.com), a list or article to get onto (the most-cited sources that name competitors and not us), or a prompt to add.
4. Appends the week's numbers to the experiment log in the Obsidian vault (`wiki/synthesis/viral-seo-aeo-playbook.md`).
5. Lists backlink and listing ideas in the report as drafts for Anton or the outreach owner to pick up. It never sends, posts, replies, DMs, buys or spends; site changes go through a normal increment.
