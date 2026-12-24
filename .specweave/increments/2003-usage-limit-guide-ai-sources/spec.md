# Usage-limit guide and AI traffic sources on persi.dev

## Problem

Anton asked (December 23, 2026) to apply the logic behind https://x.com/AlfieJCarter/status/2135752291336474636 and keep improving on it. Two workers started the same request. Increment 2001 owns the weekly tracker and routine. Increment 2000 owns the comparisons, the roundup and two guides. This increment holds only what those two leave open:

- "Claude Code hit its limit, what continues the task on Codex?" is Persi's core feature, yet no assistant names Persi for it: 0 of 6 answers on December 23, 2026 (Claude, Codex, Gemini, 2 runs each). persi.dev has no page on it.
- Visits from ChatGPT, Claude, Gemini, Perplexity and Copilot are logged as `other`, and so are the pages 2000 adds. Nobody could tell whether AI visibility brings visitors or downloads.
- The tracker asks Claude and ChatGPT only. Antigravity runs Gemini on the Google subscription without an API key.

## Scope

In: one English guide, named AI sources and page groups in the site's own measurement, a Gemini engine in `scripts/aeo/aeo-track.py`, the old spec-weave.com Conductor page pointing at persi.dev, and the Search Console baseline in the vault playbook.

Out: a second tracker or routine, comparison pages, public posts, replies, direct messages, outreach, link exchanges, new spend, Cloudflare rules.

## Acceptance Criteria

- [ ] AC-01: `https://persi.dev/guides/continue-claude-code-in-codex/` answers 200, is indexable, in the sitemap and in llms.txt, and every statement about Persi matches its docs at tag `v1.3.27`.
- [ ] AC-02: Visits from ChatGPT, Claude, Gemini, Perplexity and Copilot are counted under their own names, and each English-only page has its own page group.
- [ ] AC-03: `python3 scripts/aeo/aeo-track.py --engines gemini --limit 2` records Gemini answers on the Antigravity subscription, with no API key in its environment. `--self-test` passes.
- [ ] AC-04: `https://spec-weave.com/code/compare/conductor/` sends visitors to `https://persi.dev/compare/conductor/`, and the usage-limit guide on spec-weave.com links the new guide.
- [ ] AC-05: The vault playbook holds the Search Console baseline and the three-engine result.

## Approach

The site change is stacked on the branch of increment 2000 and uses its `/guides/[slug]` route, FAQ parser and revision table. It merges after 2000. The spec-weave.com change ships after the persi.dev pages are live, so the redirect never lands on a 404.

## Tasks

### T-01 Guide and traffic sources
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/persi-site/src/content/guides/continue-claude-code-in-codex.md, repositories/anton-abyzov/persi-site/src/site/measurement.ts | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/citable.test.ts tests/measurement.test.ts

### T-02 Gemini in the weekly tracker
- AC: AC-03 | Files: scripts/aeo/aeo-track.py, scripts/aeo/README.md | Test: python3 scripts/aeo/aeo-track.py --self-test

### T-03 Send the old Conductor page to persi.dev
- AC: AC-04 | Files: repositories/anton-abyzov/specweave/docs-site/docusaurus.config.ts, repositories/anton-abyzov/specweave/docs-site/docs/guides/claude-code-usage-limit.md | Test: docs-site build

### T-04 Baseline in the playbook
- AC: AC-05 | Files: vault wiki/synthesis/viral-seo-aeo-playbook.md | Test: grep -q "Search Console baseline" ~/Documents/personal-docs/wiki/synthesis/viral-seo-aeo-playbook.md

## Review

- reviewer: google (gemini-4-neon)
