<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=../../../.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave base=5b026c8a391faa1d315a7c5b16211bc5ae5d0be1 head=fdbf803f9640d3e0e4e61a505f1b5fcf77b1f695 at=2026-12-08T22:59:48.553Z -->
# Review: 1725 Persi changelog pages (PR #2363, Round 3)
Verdict: ship · risk: low · 2 files · 0 findings
Reviewer context: cross-model fresh session (Gemini 4 Neon on Gemini CLI reviewing Claude Opus 5.5)
Reviewed commit: `fdbf803f9640d3e0e4e61a505f1b5fcf77b1f695` (`cw/1725-persi-changelog`, PR #2363 against `develop`, diff `f339e1f2a..fdbf803f9`)

## Evidence
- `git diff f339e1f2ad613be22631243a0e5b59adf1e84cb2..fdbf803f9640d3e0e4e61a505f1b5fcf77b1f695` in `/Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave`: 2 files changed (`docs-site/docusaurus.config.ts:207`, `docs-site/plugins/changelog-pages/index.js:121-123`).
- `cd /Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave/docs-site && npx vitest run src/components/Changelog src/data/__tests__/englishOnlyPaths.test.ts`: 3 test files, 22 passed.
- Direct inspection of the `en` + `de` build artifacts on disk (`docs-site/build/code/changelog/index.html`, `docs-site/build/de/code/changelog/index.html`, built December 8, 2026 at 17:55):
  - `build/de/code/changelog/index.html` exists with `<html lang="en">`, single `<link rel="canonical" href="https://spec-weave.com/code/changelog/">`, single `<meta property="og:url" content="https://spec-weave.com/code/changelog/">`, `<meta name="robots" content="noindex, follow">`, zero `hreflang` `<link rel="alternate">` tags, and RSS links pointing to `/code/changelog/rss.xml`.
  - Zero broken `en` or `de` internal links on either `build/code/changelog/index.html` or `build/de/code/changelog/index.html`.
  - `build/code/changelog/rss.xml` exists; no duplicate `build/de/code/changelog/rss.xml` is written (`postBuild` keeps `if (!isDefaultLocale) return;`).
  - Zero `/code/changelog` entries in `build/sitemap.xml`, `build/de/sitemap.xml`, `build/search-index.json`, or `build/de/search-index.json` (the 33 `changelog` matches in the search indexes are all the pre-existing `/docs/reference/changelog/` page).
- Verified `node_modules/@easyops-cn/docusaurus-search-local/dist/server/server/utils/processDocInfos.js:48,57-64` and `micromatch` against `/(^|\/)code\/changelog(\/|$)/` and `englishOnlySitemapPatterns`: matches both unprefixed (`code/changelog`, `code/changelog/<slug>`) and locale-prefixed (`de/code/changelog`, `pt-BR/code/changelog/<slug>`, `zh-CN/code/changelog/<slug>`) routes without matching `/docs/reference/changelog/` or `/code/changelog-other`.
- PR #2363 CI on `fdbf803f9`: `smoke`, `unit`, `e2e`, `results`, `windows-commit-hints`, `npm audit signatures`, and `Payload scan` passed; `Build Documentation` (full 9-locale build + `verify-seo`, run `48181500027`) was still in progress at review time and remains a required merge gate.

## Round 2 resolution check
- **Resolved** — `docs-site/plugins/changelog-pages/index.js:121-123` and `docs-site/docusaurus.config.ts:207`: removing the `!isDefaultLocale` early return in `contentLoaded` builds `/<locale>/code/changelog/` and `/<locale>/code/changelog/<slug>/` for every locale (matching `plugins/tutorial-pages/index.js:82-92` and `/code/compare/`), eliminating the navbar language-switcher 404s while keeping canonical URLs pointed at `/code/changelog/`, `noindex, follow` active, `rss.xml` default-locale-only, translated sitemaps clear, and both default and locale search indexes clear via `/(^|\/)code\/changelog(\/|$)/`.

## Findings
None.

Nits: `docs-site/scripts/verify-seo.mjs:104-109` only checks the root `build/sitemap.xml` and `build/search-index*.json` rather than translated `build/<locale>/` artifacts; `docs-site/src/data/__tests__/englishOnlyPaths.test.ts:10,16-24` does not yet assert `/code/changelog/` or `/ru/code/changelog/`.

Verdict: ship
