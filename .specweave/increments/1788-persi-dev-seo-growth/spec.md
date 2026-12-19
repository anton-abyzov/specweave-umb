# persi.dev SEO: indexing, structured data, brand terms, backlinks and launch listings

## Problem

persi.dev went live on December 10, 2026. On December 11 Google had 5 of its 8 pages indexed and ranked it first for "persi.dev" and "persi dot dev" and second for "persi dev", but it was not in the top 20 for "persi", "persi app", "persi ai", "persy", "percy" or "per super intelligence". The site had no page that states the name, its pronunciation or the spellings people type; its structured data named only the GitHub repository in `sameAs`; there was no `llms.txt`, no IndexNow and no Bing Webmaster Tools property; and none of the owner's other sites linked to it. Three of the five indexed titles still read "formerly SpecWithCode" from an earlier build.

## Scope

In: a diagnosis with a keyword baseline; SEO files of `repositories/anton-abyzov/persi-site` (metadata, structured data, sitemap, robots, a new About page, llms.txt, IndexNow); links to persi.dev from the owner's own repositories through PRs; snippets for properties outside these repositories; a plan and drafts for launch and directory listings.

Out: home page sections, cards and CSS (owned by the persi.dev home thread); any public post or submission (drafts only, the owner approves each); paid links or link exchanges; redirects from spec-weave.com/code (stage 2 in `DEPLOY.md`); translations.

## Acceptance Criteria

- [ ] AC-01: A report records, for each target keyword, the Google position on December 11, 2026, and the Search Console state (verification, sitemap, indexed pages) and Bing Webmaster Tools state.
- [ ] AC-02: persi.dev serves `/about/` with the name, the pronunciation and the spellings Percy and Persy in visible copy, listed in the sitemap, with `AboutPage` and `FAQPage` structured data whose questions equal the ones shown.
- [ ] AC-03: The home page's `Organization`, `WebSite` and `SoftwareApplication` carry `alternateName` and at least four `sameAs` addresses, each linked from a visible page; no copy contains the old name, "superintelligence" or "personal super intelligence".
- [ ] AC-04: persi.dev serves `/llms.txt` and the IndexNow key file, and `scripts/indexnow.mjs` submits the sitemap's URLs; the submission after deploy answers 200 or 202.
- [ ] AC-05: Each of the owner's repositories where a link fits has a PR that adds a followed link to https://persi.dev/, reviewed and merged with CI green; the report lists every placement.
- [ ] AC-06: The report gives the exact snippet and location for every property outside these repositories (EasyChamp, profiles, store listings).
- [ ] AC-07: The report holds a ranked plan of legitimate listings with ready drafts; nothing is submitted.

## Approach

Diagnose in the owner's signed-in Chrome (Search Console, Bing) and by reading the live pages. Change only SEO files in a scratch worktree of `origin/main` on branch `seo-1788`; the About page reuses the Markdown page frame and keeps its questions in one list that feeds both the page and the structured data. One agent per sibling repository adds links on its own branch. Research agents draft the listings. Risks: the name collides with a PERSI retirement system, a habit tracker named Persi and BrowserStack's Percy, so the bare words "persi" and "percy" will not be won by on-page work; the plan says so.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The visible name line is "Persi, pronounced PUR-see ... often typed as Percy or Persy"; no expansion of "Per" is written, because the site's brand rule allows only the two words "super intelligence" (home thread, December 11, 2026).
- D-02 Misspellings appear only in visible copy and in the FAQ built from it, not in `alternateName`.
- D-03 Bing Webmaster Tools needs the owner to sign in; IndexNow covers Bing until then.
### Open
- none

## Tasks

### T-01 Diagnose and record the baseline
- AC: AC-01 | Files: [.specweave/increments/1788-persi-dev-seo-growth/reports/seo-report.md] | Test: grep -c "persi dot dev" .specweave/increments/1788-persi-dev-seo-growth/reports/seo-report.md

### T-02 About page, entity schema, robots, llms.txt and IndexNow in persi-site
- AC: AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/persi-site/src/site/jsonld.ts, repositories/anton-abyzov/persi-site/src/site/config.ts, repositories/anton-abyzov/persi-site/src/site/routes.ts, repositories/anton-abyzov/persi-site/src/site/metadata.ts, repositories/anton-abyzov/persi-site/src/app/robots.ts, repositories/anton-abyzov/persi-site/src/content/about.md, repositories/anton-abyzov/persi-site/src/content/about.ts, repositories/anton-abyzov/persi-site/src/views/MarkdownViews.tsx, repositories/anton-abyzov/persi-site/src/views/routes.tsx, repositories/anton-abyzov/persi-site/public/llms.txt, repositories/anton-abyzov/persi-site/scripts/indexnow.mjs, repositories/anton-abyzov/persi-site/tests/seo.test.ts] | Test: curl -s https://persi.dev/about/ | grep -c "PUR-see"

### T-03 Deploy, submit to IndexNow and request indexing
- AC: AC-04 | Files: [repositories/anton-abyzov/persi-site/DEPLOY.md] | Test: curl -s -o /dev/null -w "%{http_code}" https://persi.dev/llms.txt

### T-04 Links from the owner's repositories
- AC: AC-05 | Files: [repositories/anton-abyzov/specweave, repositories/anton-abyzov/vskill, repositories/anton-abyzov/vskill-platform, repositories/anton-abyzov/specwithcode/README.md] | Test: curl -s https://spec-weave.com/ | grep -c "persi.dev"

### T-05 Snippets for outside properties, listing plan and drafts
- AC: AC-06, AC-07 | Files: [.specweave/increments/1788-persi-dev-seo-growth/reports/seo-report.md] | Test: grep -c "Product Hunt" .specweave/increments/1788-persi-dev-seo-growth/reports/seo-report.md
