# Persi semantic clusters, changelog schema and linkable assets

## Problem

An empirical crawl, technical SEO check, and dual-model vector embedding audit (MiniLM + BGE across all 79 live English `https://persi.dev` URLs on December 19, 2026) surfaced five concrete structural gaps that weaken crawl equity, topical cluster clarity, and linkable-page readiness for editorial outreach:

1. All 68 changelog pages (`/changelog/` plus 67 `/changelog/<slug>/` entries) emit zero JSON-LD structured data.
2. All 5 comparison pages (`/compare/{t3-code,orca,bb,claude-code-desktop,codex-app}/`) have only 1 incoming internal link (`in_main = 1`, zero peer cross-links despite 0.70 to 0.78 cosine similarity), and English `/compare/claude-code-desktop/` (28 chars) and `/compare/codex-app/` (22 chars) titles omit multi-agent desktop intent.
3. All 67 changelog entries form a disconnected island with zero `<main>` links to `/jarvis/`, `/compare/*`, `/demo/`, or `/about/`, leaving `/jarvis/` at `in_main = 1` while 8 Jarvis/voice changelog entries (up to 0.884 cosine similarity) compete on Jarvis queries without reinforcing `/jarvis/`.
4. `/about/` has `in_main = 0`, `/download/` does not link in `<main>` to `/jarvis/`, `/compare/`, or `/about/`, and HTTP 404 (`global-not-found.tsx`) links only to `/` and `/download/`.
5. `SiteFooter.tsx` renders four non-content `<h2>` group headings (`Product`, `Resources`, `Company`, `Community`) on every page.

## Scope

In: `repositories/anton-abyzov/persi-site` structured data, semantic-cluster internal links, localized peer-comparison navigation, refined English compare titles, footer heading semantics, 404 strategic links, unit tests, SEO check coverage, deployment, live verification, and IndexNow.
Out: `spec-weave.com` edits (documented for follow-up), external outreach emails/posts (owned by M4 outreach thread), paid links or manipulative SEO tactics, removal of tested `<meta name="keywords">`.

## Acceptance Criteria

- [x] AC-01: `/changelog/` emits `CollectionPage` + `BreadcrumbList` + `Organization` + `WebSite` JSON-LD, and every `/changelog/<slug>/` emits `BlogPosting` (`headline`, `description`, `datePublished`, `dateModified`, `url`, `author`, `publisher`, `keywords`, `isPartOf`) + `BreadcrumbList` + `Organization` + `WebSite` JSON-LD.
- [x] AC-02: Every `/compare/<slug>/` page across all 7 live locales renders a localized peer-comparison navigation section linking to the other 4 comparisons plus `/compare/` and `/download/` (bringing each comparison page to >= 5 contextual `<main>` incoming links), and English `claude-code-desktop` and `codex-app` titles include multi-agent desktop intent within 50 to 60 characters.
- [x] AC-03: Every `/changelog/<slug>/` renders deterministic, topic-matched "Explore in Persi" links (`relatedSiteLinks(entry)`) connecting Jarvis/voice entries to `/jarvis/`, Codex/Claude/multi-agent entries to `/compare/codex-app/`, `/compare/claude-code-desktop/`, `/compare/`, and `/demo/`, and setup/machine/app entries to `/about/` and `/download/`; `/download/` links contextually in `<main>` to `/jarvis/`, `/compare/`, and `/about/`; HTTP 404 (`global-not-found.tsx`) links to `/jarvis/`, `/compare/`, `/changelog/`, and `/about/`.
- [x] AC-04: `SiteFooter` renders group labels as `<p id="pf-..." className="pf__heading">` instead of `<h2>` while preserving `aria-labelledby` landmarks and visual layout; `npm test`, `npm run lint`, `npm run build`, `node scripts/check-seo.mjs`, cross-family review, Vercel prod deployment, live re-audit, and IndexNow all pass with zero brand-rule regressions.

## Approach

1. `src/site/jsonld.ts`, `src/views/ChangelogIndex.tsx`, `src/views/ChangelogEntry.tsx`: add `changelogIndexJsonLd()` and `changelogEntryJsonLd(entry)` and inject `<script type="application/ld+json">` on `/changelog/` and every `/changelog/<slug>/`.
2. `src/site/changelog.ts`, `src/views/ChangelogEntry.tsx`: add deterministic `relatedSiteLinks(entry)` helper returning 2 to 4 relevant internal product links per entry and render them using the existing `.cl-docs` section pattern.
3. `src/i18n/locales/{en,de,es,fr,ja,ko,ru}.ts`, `src/views/MarkdownViews.tsx`, `src/styles/persi.css`: add localized `ui["compare.more"]` heading and render peer-comparison links on every `/compare/<slug>/` page using each peer's localized heading.
4. `src/content/compare/claude-code-desktop.md`, `src/content/compare/codex-app.md`, `src/content/download.md`: refine the two short English compare titles and add natural contextual links on `/download/` to `/jarvis/`, `/compare/`, and `/about/`.
5. `src/components/SiteFooter.tsx`, `src/styles/footer.css`, `src/app/global-not-found.tsx`: change footer group headings from `<h2>` to `<p className="pf__heading">` and add strategic links (`/jarvis/`, `/compare/`, `/changelog/`, `/about/`) to the 404 page.
6. `tests/seo.test.ts`, `tests/changelog.test.ts`, `tests/footer.test.ts`, `scripts/check-seo.mjs`: update footer test selector and add automated tests and live SEO gates for all four ACs.

## Decisions

### Asked
- none (reversible implementation choices inside `persi-site`, aligned with owner's organic Persi SEO mandate).
### Defaulted (change any before sw-do)
- D-01: Keep `<meta name="keywords">` untouched because it is intentionally tested (`tests/seo.test.ts`, `tests/jarvis.test.ts`) and harmless on Google while useful on smaller engines.
- D-02: Reuse `.cl-docs` styling for changelog "Explore in Persi" links and keep compare peer links localized across all 7 live locales so `tests/locales.test.ts` stays clean.
### Open
- none

## Tasks

### T-01 Implement changelog schema, semantic cluster links, footer heading hygiene and tests
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/persi-site/src/site/jsonld.ts, repositories/anton-abyzov/persi-site/src/site/changelog.ts, repositories/anton-abyzov/persi-site/src/views/ChangelogIndex.tsx, repositories/anton-abyzov/persi-site/src/views/ChangelogEntry.tsx, repositories/anton-abyzov/persi-site/src/views/MarkdownViews.tsx, repositories/anton-abyzov/persi-site/src/components/SiteFooter.tsx, repositories/anton-abyzov/persi-site/src/styles/footer.css, repositories/anton-abyzov/persi-site/src/styles/persi.css, repositories/anton-abyzov/persi-site/src/app/global-not-found.tsx, repositories/anton-abyzov/persi-site/src/i18n/locales/en.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/de.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/es.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/fr.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/ja.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/ko.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/ru.ts, repositories/anton-abyzov/persi-site/src/content/compare/claude-code-desktop.md, repositories/anton-abyzov/persi-site/src/content/compare/codex-app.md, repositories/anton-abyzov/persi-site/src/content/download.md, repositories/anton-abyzov/persi-site/tests/seo.test.ts, repositories/anton-abyzov/persi-site/tests/changelog.test.ts, repositories/anton-abyzov/persi-site/tests/footer.test.ts, repositories/anton-abyzov/persi-site/scripts/check-seo.mjs | Test: npm test

### T-02 Verify in isolated copy, review, merge, deploy live and re-audit
- AC: AC-04 | Files: repositories/anton-abyzov/persi-site/scripts/check-seo.mjs | Test: BASE=https://persi.dev node scripts/check-seo.mjs
