<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=../../../.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave base=5b026c8a391faa1d315a7c5b16211bc5ae5d0be1 head=f339e1f2ad613be22631243a0e5b59adf1e84cb2 at=2026-12-08T22:53:50.251Z -->
# Review: 1725 Persi changelog pages (PR #2363, Round 2)
Verdict: fix first · risk: medium · 16 files · 1 finding (1 high)
Reviewer context: cross-model fresh session (Gemini 4 Neon on Gemini CLI reviewing Claude Opus 5.5)
Reviewed commit: `f339e1f2ad613be22631243a0e5b59adf1e84cb2` (`cw/1725-persi-changelog`, PR #2363 against `develop`, diff `d22b09b4b..f339e1f2a`)

## Evidence
- `cd /Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave/docs-site && npx vitest run src/components/Changelog`: 2 test files, 20 passed.
- `npx vitest run src/data/__tests__/englishOnlyPaths.test.ts`: 1 test file, 2 passed.
- `node scripts/changelog/draft-entries.mjs --repo /Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode --check`: printed `0 new draft(s) waiting; 0 bullet(s) not yet in a Latest release.` and exited `1`; `gh api --paginate` reads all 435 releases down to `v1.0.92`.
- Direct inspection of `docs-site/build/code/changelog/index.html` (built December 8, 2026 at 17:44 from `f339e1f2a` alongside `docs-site/build/de/`): zero `<link rel="alternate" hreflang="...">` tags, but 8 navbar `LocaleDropdown` links (`<a class="dropdown__link" href="/de/code/changelog/">` through `/zh-CN/code/changelog/`) whose target pages do not exist (`docs-site/build/de/code/changelog/index.html` is absent).
- PR #2363 CI on `f339e1f2a`: Supply-chain scan and Test & Validate passed; Documentation Build (run `48179733896`) was still in progress at review time.

## Round 1 resolution check
1. **Resolved** — `docs-site/scripts/changelog/draft-entries.mjs:50-53,57-65,81-94`: full release pagination via `gh api --paginate`, default `from = since ?? newestCaptured` cutoff, and `captured.add(hash)` inside the draft loop.
2. **Resolved** — `docs-site/plugins/changelog-pages/index.js:103-105` and `docs-site/scripts/verify-seo.mjs:87-118`: `CHANGELOG_INCLUDE_DRAFTS=1` throws when `CI` is set; `verify-seo.mjs` verifies exact parity between `changelog/entries/` (`status: approved`), built entry links, built entry subdirectories, and `rss.xml`, asserts `searchIndexes.length > 0` without `/code/changelog`, checks `sitemap.xml`, and checks every `<a href>` on every sitemap page.
3. **Partially resolved (1 high finding remains below)** — `docs-site/src/data/englishOnlyPaths.ts:9` now suppresses invalid `hreflang` alternates via `SiteMetadata/index.tsx:85`, but the navbar `LocaleDropdown` still emits 8 broken `/<locale>/code/changelog/` links that 404.
4. **Resolved** — `docs-site/plugins/changelog-pages/markdown.js:10-32`, `docs-site/plugins/changelog-pages/entries.js:22`, and `changelog.test.ts:84-88`: protocol-relative `//host` URLs are rejected, links are tokenized before bold formatting, and `href` values are escaped once.
5. **Resolved** — `docs-site/scripts/changelog/lib.mjs:109-120`, `generator.test.ts:46-54`, and the 4 named draft entries (`agents-can-tap-type-and-scroll-on-your-iphone.md`, `devices-settings-say-what-to-do-next.md`, `easier-targets-in-settings-integrations.md`, `optional-full-disk-access-for-agents-on-a-mac.md`): `platforms` values match their source bullets.
6. **Resolved** — `docs-site/package.json:39` and `docs-site/package-lock.json:18`: `gray-matter` (`^4.0.3`) is declared directly.

## [high] `docs-site/plugins/changelog-pages/index.js:122` and `docs-site/docusaurus.config.ts:409` navbar `LocaleDropdown` still emits 8 broken `/<locale>/code/changelog/` links (404s) and will fail `verify-seo.mjs:74` at launch
Adding `(second === 'changelog')` in `docs-site/src/data/englishOnlyPaths.ts:9` removed the 8 invalid `hreflang` `<link rel="alternate">` tags from `<head>`, but did not fix the navbar language switcher (`docusaurus.config.ts:409`, `{type: 'localeDropdown', position: 'right'}`). The unswizzled `LocaleDropdownNavbarItem` calls `useAlternatePageUtils().createUrl({locale})` for all 9 configured locales regardless of `isEnglishOnlyPath`, while `docs-site/plugins/changelog-pages/index.js:122` returns early (`if (!isDefaultLocale) return;`) and builds no `/<locale>/code/changelog/` routes.

Verified directly against the `en` + `de` build of `f339e1f2a` in `docs-site/build/code/changelog/index.html`: the navbar renders 8 broken links (`<a class="dropdown__link" href="/de/code/changelog/">Deutsch</a>`, `/es/code/changelog/`, `/fr/code/changelog/`, `/ja/code/changelog/`, `/ko/code/changelog/`, `/pt-BR/code/changelog/`, `/ru/code/changelog/`, `/zh-CN/code/changelog/`), and `docs-site/build/de/code/changelog/index.html` does not exist even though `docs-site/build/de/code/` is present (`compare/`, `download/`, `pricing/`).

Impact:
- Clicking any of the 8 non-English languages in the navbar on `/code/changelog/` or `/code/changelog/<slug>/` navigates to a 404.
- Following the launch checklist in `docs-site/changelog/README.md:13-18` (putting `/code/changelog/` into `sitemap.xml`) will immediately break CI at `docs-site/scripts/verify-seo.mjs:74` (`Broken internal link: https://spec-weave.com/code/changelog/ -> https://spec-weave.com/de/code/changelog/`).
- `docs-site/src/data/englishOnlyPaths.ts:19-20` (`/${locale}/code/changelog` and `/${locale}/code/changelog/**`) is dead code while `plugins/changelog-pages/index.js:122` skips non-default locales.

Fix (choose one):
- **Option A (keeps zero `/<locale>/code/changelog/` files, matching AC-04 "in English only"):** wrap or swizzle `LocaleDropdownNavbarItem` so that on `/code/changelog` and `/code/changelog/**` each non-default locale points to `/<locale>/code/` instead of `/<locale>/code/changelog/`, and assert in `verify-seo.mjs` that `/code/changelog/` contains no broken `/<locale>/code/changelog/` links.
- **Option B (match `plugins/tutorial-pages` and `englishOnlyPaths.ts`):** build English-canonicalized `/<locale>/code/changelog/` pages in `contentLoaded` (keeping `postBuild` default-locale-only for `rss.xml`, with `noindex` on every page), update `docusaurus.config.ts:207` `ignoreFiles` to match locale-prefixed `/code/changelog` paths as well, and verify translated search indices in `verify-seo.mjs`.

Nits: `docs-site/scripts/changelog/lib.mjs:117` checks case-sensitive `\bon Android\b` (misses sentence-initial `"On Android"`) and lines `114-115` let `macOnly` drop `windows`/`linux` when a bullet names both `macOS` and `Windows`; `docs-site/scripts/changelog/draft-entries.mjs:59` still reads `_`-prefixed `.md` files in `entries/` (a template with non-ISO `date: YYYY-MM-DD` would poison `newestCaptured`).

Verdict: fix
