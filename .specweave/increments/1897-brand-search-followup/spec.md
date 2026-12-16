# persi.dev brand search follow-up: Bing index gap, demo link, IndexNow

## Problem

Anton reports persi.dev ranks low for Persi, Percy, Persy, persi dev, percy dev and persy dev. Evidence on December 16, 2026 (headless, saved under `seo-evidence-2026-12-16/` in this thread's folder):

- Bing has no persi.dev page: `site:persi.dev` returns unrelated MasterClass results, and none of 8 brand queries shows persi.dev. Bing feeds DuckDuckGo, Yahoo, Ecosia and ChatGPT search.
- A third-party web search index returned no persi.dev result for `persi.dev`, `persi dev`, `percy dev` or `persy dev`.
- Google blocked the headless check (JS wall, then traffic challenge). The last measured Google positions are from December 11: `persi.dev` 1, `persi dev` 2, `persi` outside 20.
- A crawl of all 122 sitemap URLs found every page 200, self-canonical, indexable, one h1. Brand spellings (Percy, Persy, PUR-see) are already on /about/ (increment 1788). /demo/ has one internal inbound link.

## Scope

In: a crawlable footer link to /demo/ on every page, a production deploy, one IndexNow submission of the sitemap's URLs, a report that separates measured positions from hypotheses and lists the owner steps. Out: new keyword pages, copy that repeats the spellings, repo rename, paid spend, outreach, Search Console or Bing Webmaster actions in Anton's browser.

## Acceptance Criteria

- [x] AC-01: Every page's footer links /demo/ with a label in the page's language; tests cover all seven locales.
- [x] AC-02: lint, typecheck, tests and build pass; the change merges to main and is deployed to persi.dev, where the footer link answers 200.
- [x] AC-03: IndexNow answers 200 or 202 for every URL in the live sitemap after the deploy.
- [x] AC-04: A report gives each query's measured result with date and engine, marks unmeasured ones, and lists the owner steps (Bing Webmaster import, Search Console performance) with the machine.

## Approach

Add `footer.links.demo` to the seven locale dictionaries and a Product entry in `src/components/SiteFooter.tsx`. No change to the spellings copy: more repetition would be keyword stuffing. Deploy per `DEPLOY.md` from a clean `origin/main` worktree, then `node scripts/indexnow.mjs`. Risk: footer test snapshots; the gates in `tests/` run before merge.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 No new pages for Percy or Persy → the About page already explains the spellings; doorway pages are out (coordinator brief).
- D-02 Bing verification is the owner's step → it needs Anton's Microsoft or Google sign-in.
### Open
- none

## Tasks

### T-01 Footer link to the demo
- AC: AC-01 | Files: src/components/SiteFooter.tsx, src/i18n/locales/*.ts, tests/seo.test.ts | Test: npx vitest run tests/seo.test.ts

### T-02 Gates, merge, deploy, IndexNow
- AC: AC-02, AC-03 | Files: none (deploy) | Test: npm run lint && npm run typecheck && npm test && npm run build, then curl -s https://persi.dev/ | grep -c 'href="/demo/"' and node scripts/indexnow.mjs

### T-03 Report
- AC: AC-04 | Files: .specweave/increments/1897-brand-search-followup/reports/brand-search.md | Test: the report exists and cites the evidence files
