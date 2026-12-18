# persi.dev search for per/si: diagnose punctuation, indexing and ranking, ship organic fixes

## Problem

Searching `per/si` on Google, Bing, DuckDuckGo, Yahoo, Brave and agent web search returns zero `persi.dev` results on December 17, 2026. Live headless Playwright captures saved in `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-95261885/seo-evidence-2026-12-17/` show why:

- **Google already crawls and indexes `persi.dev`** (`site:persi.dev` returns about 58 results; `persi.dev`, `persi dev` and `persi ai coding` rank `persi.dev` #1 on Google and DuckDuckGo Lite; `persi app` ranks Play #1 and `persi.dev` #3).
- **Punctuation tokenization:** Google and Bing treat `/` as a space even in quoted queries (`"per/si"` on Google matched Portuguese/Catalan `per si` and `persiactivewear.com`; unquoted `per/si` triggered a Google AI Overview for Latin `per se`).
- **Zero `per/si` on the home page and structured data:** The wordmark is outlined SVG `<path>` shapes with `<img alt="">` and `aria-label="Persi"`. Live HTML of `/`, `/download/`, `/compare/`, `/demo/` and `/jarvis/` contains 0 occurrences of `per/si` in all 7 locales. Only one sentence on `/about/` (`src/content/about.md:14`) shows it, and `SITE_ALTERNATE_NAMES` is `["persi.dev"]` only.
- **Entity & off-site gaps:** `SITE_SAME_AS` omits Persi's live LinkedIn (`https://www.linkedin.com/company/getpersi/`) and Threads (`https://www.threads.com/@getpersi`) profiles. Off-site, `spec-weave.com` still serves 17 indexable duplicate Persi pages (e.g. `spec-weave.com/ru/code/download/` ranks #4 on DDG for `persi ai coding`), Google's favicon service still serves `spec-weave.com`'s icon for `persi.dev`, and zero independent pages (HN, Wikidata, directories) link `persi.dev`.

## Scope

In: legitimate organic on-site fixes in `repositories/anton-abyzov/persi-site` (visible `per/si` logo caption in the shared footer across all 7 locales, `"per/si"` in `SITE_ALTERNATE_NAMES` across Organization/WebSite/SoftwareApplication JSON-LD, `per/si` in About FAQ question 2 across all 7 locales and English `/about/` meta description, live LinkedIn and Threads profiles added to `SITE_SAME_AS`, footer and all 7 About pages, sitemap `lastModified` bump, unit tests), full gates, PR #49 review and merge to `main`, production deploy to `persi.dev`, live verification, IndexNow submission, and a saved research + paid-search budget proposal report.

Out: doorway pages (`/per-si/`, `/percy/`), hidden or `sr-only` text, keyword stuffing, home title/H1 rewrite, changes to `spec-weave.com` redirects (different repo), any paid ad spend before owner approval, or signed-in owner actions in Search Console / Bing Webmaster Tools / external directories.

## Acceptance Criteria

- [ ] AC-01: `SITE_ALTERNATE_NAMES` includes `"per/si"` alongside `"persi.dev"` across Organization, WebSite and SoftwareApplication JSON-LD, and the shared footer renders a visible localized caption noting that the logo spells Persi as `per/si` on every page in all 7 locales.
- [ ] AC-02: About FAQ question 2 in all 7 locales names `per/si` alongside Persi, Percy and Persy (in both visible text and `FAQPage` JSON-LD), and the English `/about/` meta description includes `(per/si in the logo)`.
- [ ] AC-03: Persi's live LinkedIn company page and Threads profile are in `SITE_SAME_AS`, visibly linked in the shared footer and all 7 localized About pages, and `src/app/sitemap.ts` `lastModified` dates reflect the substantive update.
- [ ] AC-04: Lint, typecheck, unit tests and build pass in the checks copy; PR #49 merges to `main`, deploys to `https://persi.dev/` with live verification of `per/si` and new links, and IndexNow answers 200 or 202 for every live sitemap URL.
- [ ] AC-05: A saved report documents the measured December 17, 2026 SERPs, punctuation diagnosis, crawl/index audit, off-site entity gaps, owner steps on M5, and a separate paid-search assessment proposing a specific budget cap held pending owner approval.

## Approach

Edit `repositories/anton-abyzov/persi-site` on branch `specweave-studio/persi-search-optimization` (PR #49, clean against `origin/main`):
1. `src/site/config.ts`: add `"per/si"` to `SITE_ALTERNATE_NAMES`; add `PERSI_LINKEDIN_URL` and `PERSI_THREADS_URL` and include both in `SITE_SAME_AS`.
2. `src/components/SiteFooter.tsx` & `src/styles/footer.css`: render `<p className="pf__name">{dict.footer.logo}</p>` in the footer brand block (styled alongside `.pf__makers`) and add `LinkedIn` and `Threads` links to the `Community` group.
3. `src/i18n/locales/{en,de,es,fr,ja,ko,ru}.ts` & `src/i18n/same-as-english.json`: add `footer.logo` in all 7 locales, update About FAQ Q2 in all 7 locales to include `per/si`, and allow brand names `LinkedIn` and `Threads` where identical to English.
4. `src/content/about.md` & `src/content/{de,es,fr,ja,ko,ru}/about.md`: update English `/about/` meta description to include `(per/si in the logo)` and append LinkedIn and Threads links to the `@getpersi` line in all 7 locales.
5. `src/app/sitemap.ts`: update `lastModified` dates to `2026-12-17` for pages carrying the updated footer and structured data.
6. `tests/footer.test.ts` & `tests/seo.test.ts`: widen the old-name `alternateName` regex at `tests/footer.test.ts:162` to `/^(?:persi\b|per\/si$)/i` and add assertions covering `"per/si"` in JSON-LD, footer HTML (all 7 locales), About FAQ (all 7 locales), and the LinkedIn/Threads `sameAs` links.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Put visible `per/si` in the shared footer brand block and About FAQ rather than home H1/title → preserves pinned home hero copy (`tests/site.test.ts:313`) while making every page in all 7 locales honestly match `per/si` and satisfy Google's visible-content rule for `alternateName`.
- D-02 Hold all paid spend pending owner decision card → project standing rule requires approval before new spend; Google Ads $50/month cap (or Microsoft $20/month or $0) is proposed separately in the report.
- D-03 Keep `spec-weave.com` duplicate redirects out of this PR → `spec-weave.com` lives in `anton-abyzov/specweave` and Cloudflare Bulk Redirects; documented as highest-impact off-site follow-up.
### Open
- none

## Tasks

### T-01 On-site per/si eligibility, entity sameAs links and tests
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/persi-site/src/site/config.ts, repositories/anton-abyzov/persi-site/src/components/SiteFooter.tsx, repositories/anton-abyzov/persi-site/src/styles/footer.css, repositories/anton-abyzov/persi-site/src/i18n/locales/*.ts, repositories/anton-abyzov/persi-site/src/i18n/same-as-english.json, repositories/anton-abyzov/persi-site/src/content/about.md, repositories/anton-abyzov/persi-site/src/content/*/about.md, repositories/anton-abyzov/persi-site/src/app/sitemap.ts, repositories/anton-abyzov/persi-site/tests/footer.test.ts, repositories/anton-abyzov/persi-site/tests/seo.test.ts | Test: /Applications/Persi.app/Contents/Resources/cli/persi checks run -- npm test

### T-02 Gates, review, merge, deploy and IndexNow
- AC: AC-04 | Files: none (verification, PR #49 merge, production deploy and IndexNow) | Test: curl -s https://persi.dev/ | grep -c 'per/si' && node scripts/indexnow.mjs

### T-03 Research diagnosis and paid-search budget proposal report
- AC: AC-05 | Files: .specweave/increments/1911-persi-slash-search/reports/ | Test: report saved via studio_report_save citing measured evidence paths
