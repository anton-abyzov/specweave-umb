# Pages AI assistants can cite: Conductor, Nimbalyst, Emdash and Claude Squad comparisons, an honest roundup and two question pages on persi.dev

## Problem

On December 23, 2026 the AEO baseline (Claude Sonnet with web search, one answer per prompt) named Persi in 0 of 10 unbranded buyer questions (`~/.specwithcode/m4/evidence/aeo/report-2026-12-23.md`, rows in `.specweave/increments/1999-aeo-weekly-tracker/reports/aeo-baseline-2026-12-23.jsonl`). For "best desktop app to run several Claude Code and Codex agents in parallel" (p01), "alternatives to Conductor" (p05) and "open-source alternative to the Codex app" (p06) the answers name Conductor, Nimbalyst, Paradev, Orca, T3 Code, Emdash, Traycer and Claude Squad and cite vendor roundups. For "control Claude Code from my iPhone" (p04) they name Claude's Remote Control and Happy; for "agents on several of my own computers" (p09) they name Tailscale and dashboards. persi.dev has no page an assistant could cite for any of these: `/compare/` covers only T3 Code, Orca, bb, Claude Code desktop and the Codex app, and there is no page for the iPhone or the several-computers question. The November 22 growth strategy asked for a Conductor page and question pages; neither shipped.

## Scope

In (repository `repositories/anton-abyzov/persi-site`, English only):

1. Four comparison pages in the format and sourcing rules of `src/content/compare/orca.md`: Persi vs Conductor, Nimbalyst, Emdash, Claude Squad.
2. `/compare/` becomes a dated roundup of 12 tools (those four plus Paradev, Traycer, T3 Code, Orca, bb, Claude Code desktop, the Codex app, and Persi), one sourced line each, who each fits, with an answer-first opening and ItemList and FAQ structured data.
3. Two question pages with FAQ structured data: controlling Claude Code and Codex from an iPhone, and running coding agents on several of your own computers and following them from one place.
4. Every new URL in `llms.txt` and the sitemap, internal links from the English about and download pages and the comparison pages, IndexNow after deploy.

Out: translations of the new pages (not invented; a locale address answers a 307 to the English page, as `/jarvis/` and `/changelog/` do); changes to the five existing comparison pages' copy or their December 4 verification; the 301 from `spec-weave.com/code/compare/conductor/` (a Cloudflare list entry, named in the report); public posts, outreach, backlinks.

## Acceptance Criteria

- [ ] AC-01: `/compare/conductor/`, `/compare/nimbalyst/`, `/compare/emdash/` and `/compare/claude-squad/` each answer 200 in English with one h1, a "Last verified" date of the day the sources were read, the "Persi is our product" disclosure, an At a glance table, "Where <product> is the better pick" before "Where Persi is the better pick", and a Sources list. Every statement about the other product links to that product's own site, docs or repository, and every such link answered 200 on the verification date (saved link check).
- [ ] AC-02: `/compare/` opens with a paragraph that answers "best desktop app to run several Claude Code and Codex agents in parallel" without ranking Persi first, then shows a dated table of at least 11 tools with one sourced line and a "fits" line each, with Persi listed among them and marked as ours. The page's JSON-LD carries an ItemList whose names and order equal the table rows and a FAQPage whose questions and answers equal the visible ones.
- [ ] AC-03: `/guides/claude-code-codex-iphone/` and `/guides/coding-agents-on-several-computers/` each answer 200, open with a direct answer, name the first-party and best-known third-party options with links (Claude's Remote Control and Happy on the iPhone page; SSH or Tailscale style setups on the machines page), state what Persi needs (pairing, Connect account where the docs say so) as written in the Persi docs at tag `v1.3.27` or newer, and carry FAQPage JSON-LD equal to the visible questions.
- [ ] AC-04: Each of the 6 new URLs is in `sitemap.xml` with a `lastmod` of its publication day, is listed in `/llms.txt`, is indexable with a self canonical, has a 1200x630 social image, and is linked from at least one existing English page. `/de/<path>` for each answers a 307 to the English page and no locale URL of a new page is in the sitemap or any hreflang set. Sitemap dates of locale pages change only where their rendered page changed.
- [ ] AC-05: No new copy contains an em dash, "SpecWithCode", a retired spelling, or a claim that Persi sells or resells model usage; subscriptions are described as the user's own. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `check-seo`, `check-headers`, `check-links` and `build:export` pass in the checks copy.
- [ ] AC-06: The pull request is reviewed on the project's Review track with no open blocking finding, merged with CI green, deployed to production, and each new URL answers 200 on `https://persi.dev` with headless screenshots saved under this increment's `reports/`. `node scripts/indexnow.mjs` answers 200 or 202 after the deploy.

## Approach

Routes: `src/site/routes.ts` splits `COMPARE_SLUGS` (the five translated) from `EN_COMPARE_SLUGS` (the four new) and adds `GUIDE_SLUGS`; the new routes are in a separate `EN_ROUTES` table (as built: `ROUTES` keeps its rule that every route is translated into all 7 locales), reached through `linkFor(id, locale)`, so the sitemap, metadata and OG image come from the existing table. The locale trees never render them: `next.config.ts` adds a 307 per new path, and a `linkFor(id, locale)` helper gives the English path wherever a locale page links one. Rejected: rendering English copy under `/de/...` as `noindex` (the page frame no longer shows the "not translated" notice, and seven near-duplicate URLs per page add nothing).

Content is Markdown in `src/content/compare/<slug>.md` and `src/content/guides/<slug>.md`. FAQ: a `## Questions` section whose `### ` headings are parsed by one function used for both the visible page and the FAQPage node, so they cannot differ. Roundup: `src/content/compare/roundup.ts` holds the rows; the English index renders the table at a `<!-- roundup -->` marker and the ItemList from the same rows. Translated index files have no marker and keep their copy.

Facts: one research pass per product reads its own site, docs and repository on the verification day and returns claim, URL and quote; a second pass re-fetches every URL and confirms each quote. Vendor roundups and the AEO excerpts are leads only. Persi statements come from `docs/` at the newest released tag of `anton-abyzov/persi`. Old `spec-weave.com/code/compare/conductor/` facts are reused only when re-verified.

Checks: `scripts/lib.mjs` gets `EN_ONLY_PAGES` with their own assertions in `check-seo.mjs` (indexable, in the sitemap, 307 from `/de/`, FAQ shown as given, llms.txt lists them) and `check-links.mjs` walks them. `tests/site.test.ts` reads each comparison file's own "Last verified" date instead of one fixed date. `src/app/sitemap.ts` lets a route carry a separate date for English and for the locales.

Risks: competitors change weekly, so every page says its date and links sources; another thread has a persi-site branch (`codex/persi-web-measurement`) touching `sitemap.ts` and `llms.ts`, so rebase before merge.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 English only; locale addresses of new pages answer 307 to English (the Jarvis and changelog convention). Reversible by adding translations and moving the slug to the translated list.
- D-02 Question pages live under `/guides/`. FAQPage only, no HowTo: the site has no HowTo convention and the steps are short.
- D-03 The five existing comparison pages keep their December 4 copy; the roundup rows for those five are re-read on the roundup's date.
- D-04 Home page body is not edited (its markup is pinned to the design prototype); the new pages are linked from the English about and download pages and from every comparison page's related links.
### Open
- none

## Tasks

### T-01 Sourced facts for 11 products and for Persi at the newest tag
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/2000-citable-compare-question-pages/reports/facts.json | Test: python3 -c "import json;d=json.load(open('.specweave/increments/2000-citable-compare-question-pages/reports/facts.json'));assert len(d['products'])>=11"

### T-02 Routes, English-only handling, FAQ and roundup rendering, structured data
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/persi-site/src/site/routes.ts, repositories/anton-abyzov/persi-site/src/site/jsonld.ts, repositories/anton-abyzov/persi-site/src/site/faq.ts, repositories/anton-abyzov/persi-site/src/site/llms.ts, repositories/anton-abyzov/persi-site/src/views/routes.tsx, repositories/anton-abyzov/persi-site/src/views/MarkdownViews.tsx, repositories/anton-abyzov/persi-site/src/content/pages.ts, repositories/anton-abyzov/persi-site/src/app/sitemap.ts, repositories/anton-abyzov/persi-site/src/app/(en)/guides/[slug]/page.tsx, repositories/anton-abyzov/persi-site/src/app/(en)/compare/[slug]/page.tsx, repositories/anton-abyzov/persi-site/src/app/(pages-locale)/[locale]/compare/[slug]/page.tsx, repositories/anton-abyzov/persi-site/next.config.ts | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/citable.test.ts

### T-03 Four comparison pages
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/persi-site/src/content/compare/conductor.md, repositories/anton-abyzov/persi-site/src/content/compare/nimbalyst.md, repositories/anton-abyzov/persi-site/src/content/compare/emdash.md, repositories/anton-abyzov/persi-site/src/content/compare/claude-squad.md | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/citable.test.ts tests/site.test.ts

### T-04 Roundup on /compare/
- AC: AC-02, AC-05 | Files: repositories/anton-abyzov/persi-site/src/content/compare/index.md, repositories/anton-abyzov/persi-site/src/content/compare/roundup.ts | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/citable.test.ts

### T-05 Two question pages
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/persi-site/src/content/guides/claude-code-codex-iphone.md, repositories/anton-abyzov/persi-site/src/content/guides/coding-agents-on-several-computers.md | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/citable.test.ts

### T-06 Discovery: llms.txt, sitemap dates, internal links, check scripts
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/persi-site/src/site/llms.ts, repositories/anton-abyzov/persi-site/src/app/sitemap.ts, repositories/anton-abyzov/persi-site/src/views/MarkdownViews.tsx, repositories/anton-abyzov/persi-site/src/views/MarkdownViews.tsx, repositories/anton-abyzov/persi-site/scripts/lib.mjs, repositories/anton-abyzov/persi-site/scripts/check-seo.mjs, repositories/anton-abyzov/persi-site/scripts/check-links.mjs, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/tests/seo.test.ts, repositories/anton-abyzov/persi-site/tests/citable.test.ts, repositories/anton-abyzov/persi-site/DEPLOY.md | Test: full CI list in the checks copy (typecheck, lint, test, build, check-seo, check-headers, check-links, build:export)

### T-07 Review, merge, deploy, IndexNow, live check
- AC: AC-06 | Files: .specweave/increments/2000-citable-compare-question-pages/reports/live-check.md | Test: for u in compare/conductor compare/nimbalyst compare/emdash compare/claude-squad guides/claude-code-codex-iphone guides/coding-agents-on-several-computers; do curl -s -o /dev/null -w "%{http_code}\n" https://persi.dev/$u/; done
