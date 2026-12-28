# 1875 Win first position for Persi in search

## Problem

In the December 14, 2026 Google capture, Idaho ranks first for "persi". The AI Overview also names a library index. The four-day-old app site already has a crawlable About page and 1788's entity markup. Its title leaves the type of product unclear, its seven home pages identify seven apps, and its organization lists store products in place of its own profiles.

## Scope

Audit Google, Bing, the owned network and production. Strengthen English definitions, findability, localized entity relationships, social previews and sitemap dates. Give the owner a ranked plan and measurements. No submissions, account changes, paid work, public outreach or changes to the changelog launch gate. First place and inclusion in generated answers are measured goals outside the site's control.

## Acceptance Criteria

- [ ] AC-01: Evidence compares 1788 and the current site, separating ranking, discovery and index status by source, including inaccessible measurements.
- [ ] AC-02: Visitors can read a plain definition, supported agents, a real example and download and comparison links without JavaScript. Search and social titles identify the product. Visible copy and schema use Persi.
- [ ] AC-03: All locales identify one desktop app and publisher on home, About and download. Brand profiles identify Persi. Store links identify companion apps. Visible questions match their answers in the FAQ graph.
- [ ] AC-04: Every indexable URL has a stable, supportable last modification date, canonical, language alternates and one primary heading. Crawlers can fetch the sitemap, robots, answer guide and verification files. The IndexNow dry run covers the public routes.
- [ ] AC-05: A same-settings Lighthouse comparison documents SEO, accessibility and performance with no median score regression. The strategy ranks channels, separates permissions and gives repeatable measurements and checkpoints.

## Approach

Keep the existing translated routes. Reuse the server-rendered Markdown, metadata and FAQ sources. Relate the application, pages, publisher and stores by stable identifiers. Date significant edits explicitly for static builds without Git. Run the built-site checks, compare headless lab results and recheck production. Coordinate with 1873 by leaving its routes alone.

## Decisions

### Defaulted

- Reuse the About, download and comparison URLs instead of publishing near-duplicate keyword pages.
- Use verified brand accounts. Attribute related projects as related, never as identical.
- Keep captures and measurements in ignored reports. Run IndexNow in dry-run mode until a submission is approved.

### Open

- None.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Measure search and crawlability

- AC: AC-01 | Files: [.specweave/increments/1875-persi-search-visibility/reports/baseline, .specweave/increments/1875-persi-search-visibility/reports/google-persi.png] | Test: test -s .specweave/increments/1875-persi-search-visibility/reports/baseline/audit.json

### T-02 Connect the app with its pages and profiles

- AC: AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/persi-site/src/site/config.ts, repositories/anton-abyzov/persi-site/src/site/jsonld.ts, repositories/anton-abyzov/persi-site/src/site/metadata.ts, repositories/anton-abyzov/persi-site/src/app/sitemap.ts, repositories/anton-abyzov/persi-site/src/content/about.md, repositories/anton-abyzov/persi-site/src/content/download.md, repositories/anton-abyzov/persi-site/src/views/MarkdownViews.tsx, repositories/anton-abyzov/persi-site/src/i18n/locales/en.ts, repositories/anton-abyzov/persi-site/src/home/design.json, repositories/anton-abyzov/persi-site/public/llms.txt, repositories/anton-abyzov/persi-site/tests/seo.test.ts, repositories/anton-abyzov/persi-site/scripts/check-seo.mjs] | Test: cd repositories/anton-abyzov/persi-site && BASE=http://localhost:45372 node scripts/check-seo.mjs

### T-04 Match the public release and clean visible references across translations

- AC: AC-02 | Files: [repositories/anton-abyzov/persi-site/src/site/release.ts, repositories/anton-abyzov/persi-site/src/content/home.ts, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/tests/footer.test.ts, repositories/anton-abyzov/persi-site/src/i18n/same-as-english.json, repositories/anton-abyzov/persi-site/src/content/compare, repositories/anton-abyzov/persi-site/src/content/de/about.md, repositories/anton-abyzov/persi-site/src/content/de/download.md, repositories/anton-abyzov/persi-site/src/content/de/compare, repositories/anton-abyzov/persi-site/src/content/es/about.md, repositories/anton-abyzov/persi-site/src/content/es/download.md, repositories/anton-abyzov/persi-site/src/content/es/compare, repositories/anton-abyzov/persi-site/src/content/fr/about.md, repositories/anton-abyzov/persi-site/src/content/fr/download.md, repositories/anton-abyzov/persi-site/src/content/fr/compare, repositories/anton-abyzov/persi-site/src/content/ja/about.md, repositories/anton-abyzov/persi-site/src/content/ja/download.md, repositories/anton-abyzov/persi-site/src/content/ja/compare, repositories/anton-abyzov/persi-site/src/content/ko/about.md, repositories/anton-abyzov/persi-site/src/content/ko/download.md, repositories/anton-abyzov/persi-site/src/content/ko/compare, repositories/anton-abyzov/persi-site/src/content/ru/about.md, repositories/anton-abyzov/persi-site/src/content/ru/download.md, repositories/anton-abyzov/persi-site/src/content/ru/compare] | Test: cd repositories/anton-abyzov/persi-site && BASE=http://localhost:45372 node scripts/check-links.mjs

### T-03 Compare quality, verify production and prioritize acquisition

- AC: AC-05 | Files: [.specweave/increments/1875-persi-search-visibility/reports] | Test: test -s .specweave/increments/1875-persi-search-visibility/reports/strategy.md && curl -fsS https://persi.dev/about/ | grep -q getpersi

### T-05 Include the published English demo found outside the localized route table

- AC: AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/persi-site/src/app/(en)/demo/page.tsx, repositories/anton-abyzov/persi-site/src/app/sitemap.ts, repositories/anton-abyzov/persi-site/src/site/jsonld.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/en.ts, repositories/anton-abyzov/persi-site/public/llms.txt, repositories/anton-abyzov/persi-site/tests/footer.test.ts, repositories/anton-abyzov/persi-site/scripts/check-seo.mjs] | Test: cd repositories/anton-abyzov/persi-site && BASE=http://localhost:45372 node scripts/check-seo.mjs

### T-06 Align homepage store links and check sitemap calendar dates

- AC: AC-02, AC-04 | Files: [repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/scripts/check-seo.mjs, repositories/anton-abyzov/persi-site/src/app/(en)/demo/page.tsx] | Test: cd repositories/anton-abyzov/persi-site && BASE=http://localhost:45372 node scripts/check-seo.mjs
