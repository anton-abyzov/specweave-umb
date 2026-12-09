<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/persi-site base=42e2b4cce8a70ef97314683b2c570f5652479fe2 head=d773209ce34c1bb2d5a291712e27ce1d8ddcddbc at=2026-12-09T18:33:31.875Z -->
# Review: 1738-persi-dev-site PR #1 (persi.dev site foundation)
Verdict: fix first · risk: high · 80 files · 8 findings (1 high, 4 medium, 3 low)
Reviewer context: cross-model fresh session (Gemini 4 Neon on Gemini CLI reviewing Claude Fable 5.2; reviewed commit `d773209ce34c1bb2d5a291712e27ce1d8ddcddbc`, which adds `.gitignore` on top of `4cb26e663407dc37382ca430aed09394ed419503`)

## [high] DEPLOY.md:62-63 redirecting specwithcode.com to persi.dev breaks the documented Mac install script
`DEPLOY.md:62` says to leave `/code/get`, `/code/install.sh` and `/code/llms.txt` on `spec-weave.com`, and `DEPLOY.md:63` immediately instructs redirecting `specwithcode.com` straight to `persi.dev`. Today `https://specwithcode.com/install.sh` returns `301` to `https://spec-weave.com/code/install.sh` (`200`), and all six comparison pages (`src/content/compare/index.md:38`, `bb.md:59`, `claude-code-desktop.md:59`, `codex-app.md:59`, `orca.md:59`, `t3-code.md:71`) tell users to run `curl -fsSL https://specwithcode.com/install.sh | bash`. `persi-site` does not serve `/install.sh`, so redirecting `specwithcode.com/*` straight to `persi.dev/*` breaks that install command with HTTP 404. Two adjacent cutover hazards in `DEPLOY.md` compound this:
- `DEPLOY.md:43` says "a Bulk Redirect list handles the locales in one rule each": a single subpath-matching rule on `/code/` -> `/` would also redirect `/code/get`, `/code/install.sh` and `/code/llms.txt` to 404s on `persi.dev`, contradicting line 62.
- `DEPLOY.md:25-26` tells the operator to create the new DNS-only `A` record for `@` in step 3 before removing the proxied `A 192.0.2.1` placeholder in step 4; Cloudflare rejects mixed proxy states on `@` or splits traffic across both IPs once the redirect rule is disabled.

Fix: document an explicit exception or target for `specwithcode.com/install.sh` (keep it redirecting to `spec-weave.com/code/install.sh` or GitHub releases `install.sh`, or host it on `persi.dev` before switching `specwithcode.com`); specify exact-path rules (covering both trailing-slash and non-slash forms, or an explicit exclusion for `/code/get`, `/code/install.sh`, `/code/llms.txt`) instead of one catch-all rule per locale; and instruct editing/replacing the existing `@` and `www` DNS records in place rather than adding a second `A` record before removing the placeholder.

## [medium] src/components/PersiMark.tsx:10 duplicate SVG mask and clipPath IDs on every page
`PersiMark` hardcodes `id="persi-mark-mask"` and `id="persi-mark-clip"`. It is rendered 3 times on `/` (`Shell.tsx:19`, `Orbit.tsx:39`, `Shell.tsx:48`) and twice on every inner page, producing duplicate DOM `id`s in every built HTML file (verified in `out/index.html`, `out/download/index.html`, `out/compare/index.html`, and `out/compare/orca/index.html`). All instances resolve `url(#persi-mark-mask)` and `url(#persi-mark-clip)` against the first SVG in document order, so hiding or restyling the header mark breaks the other marks on the page.

Fix: generate unique IDs per instance with React `useId()`, matching `src/components/ProviderLogoMarks.tsx:52`.

## [medium] src/site/jsonld.ts:35,56 invalid Schema.org property on SoftwareApplication and untruthful WebSite language on untranslated locales
Line 56 sets `codeRepository: REPO_URL` on a node with `"@type": "SoftwareApplication"`, but Schema.org defines `codeRepository` only on `SoftwareSourceCode`. Line 35 sets `inLanguage: locale` on the shared `WebSite` node (`url: "https://persi.dev/"`), so untranslated `/de/`, `/ja/`, `/ko/`, `/ru/`, `/es/`, `/fr/` pages claim the site is in those languages while rendering English copy.

Fix: use `"@type": ["SoftwareApplication", "SoftwareSourceCode"]` (or remove `codeRepository`, since `Organization.sameAs` and `license` already link the repository), keep `WebSite.inLanguage` truthful for the site (e.g. `"en"`), and set `inLanguage: isTranslated("home", locale) ? locale : DEFAULT_LOCALE` on `WebPage`.

## [medium] src/components/Shell.tsx:136-150 untranslated English chrome sits under non-English html lang
Untranslated locale pages render `<html lang={locale}>` (`src/views/RootLayout.tsx:13`), and `PageFrame` adds `lang="en"` only on `<main id="content">` (`Shell.tsx:142`). Because `OVERRIDES` in `src/i18n/messages.ts:39` is empty, the skip link (`Shell.tsx:137`), `<Header>` (`Shell.tsx:140`), and `<Footer>` (`Shell.tsx:150`) are all English text inside `<html lang="ja">` / `<html lang="ru">` / `<html lang="de">`, causing screen readers to pronounce English navigation and footer text with the wrong language synthesizer (WCAG 3.1.2).

Fix: mark untranslated header/footer/skip-link text with `lang="en"` until UI messages for that locale are translated (preserving `lang={l}` on the language-switcher links).

## [medium] scripts/check-seo.mjs:53-63 untranslated locale pages pass if leaked into both index and sitemap
Lines 55-62 only check `indexable === listed.has(url)` and run the untranslated checks only inside `if (!indexable)`. If a regression marks an untranslated locale page `index, follow` and includes it in `sitemap.xml`, `check-seo.mjs` passes silently while an English page carrying the untranslated notice is indexed.

Fix: add an `else` branch for `if (!indexable)` asserting that an indexable non-English page does not contain `"This page is not translated yet"` or `<main id="content" lang="en"`. Also assert HTTP 200 on `/sitemap.xml` and `/robots.txt`, and HTTP 404 on `/en/`.

## [low] src/content/download.md:84 wrong direction and missing anchor link for Verify your download
Under `### Is the download safe?`, line 84 reads `"See Verify your download below."`, but `## Verify your download` is at line 35 (49 lines above) and is not linked (unlike line 20).

Fix: change to `"See [Verify your download](#verify-your-download) above."` (or `"See [Verify your download](#verify-your-download)."`).

## [low] src/app/global-not-found.tsx:15 duplicate conflicting robots meta tags on 404
Next.js 16 emits `<meta name="robots" content="noindex"/>` automatically for `global-not-found.tsx`, while line 15 also sets `robots: { index: false, follow: true }`. The built `out/404.html` contains both `<meta name="robots" content="noindex"/>` and `<meta name="robots" content="noindex, follow"/>`.

Fix: remove the redundant `robots` entry from `global-not-found.tsx` so only one robots meta tag is emitted.

## [low] src/site/markdown.ts:81 duplicate Table landmark labels on multi-table pages
Every Markdown table is wrapped in `<div class="table-wrap" role="region" aria-label="Table" tabindex="0">`. On pages with multiple tables (such as `src/content/compare/t3-code.md`, which has 2 tables), both landmark regions share the identical accessible name `"Table"`.

Fix: number the table regions or derive each `aria-label` from the preceding heading so landmark names are unique on the page.

## Checked and found fine
- `npm run typecheck`, `npm run lint`, `npm test` (21/21), and PR #1 GitHub Actions CI are green; `out/` static export builds cleanly with all 56 pages, 56 valid 1200x630 OG PNGs (Persi mark verified rendered, `@vercel/og` supports CJK/Cyrillic via Google Fonts fallback), `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, and `404.html`.
- Trailing slashes, `/en/` 404, security headers on `next start`, version-free `releases/latest/download/*` links (all 7 installers + both `SHA256SUMS` files verified HTTP 200), App Store / Google Play / Chrome Web Store URLs (all HTTP 200), MIT license, signing claims, Weave `weave.css` SHA-256 (`5db6bfd2...` at `3ff7f6f3`), `ProviderLogoMarks.tsx` provenance (`14bfe759`), brand rules (no "Persi Studio", gold used only for dots/borders), and commit hygiene (Anton's identity, no AI trailers) all checked out.
