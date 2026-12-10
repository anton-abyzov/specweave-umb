<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/persi-site base=42e2b4cce8a70ef97314683b2c570f5652479fe2 head=bee4307d9f42acb7afd139586f28e5257141c18e at=2026-12-09T18:42:42.042Z -->
# Review: 1738-persi-dev-site PR #1 (round 2)
Verdict: ship · risk: low · 10 files · 2 findings (0 critical, 0 high, 0 medium, 2 low)
Reviewer context: cross-model fresh session (Gemini 4 Neon on Gemini CLI reviewing Claude Fable 5.2; round 2 diff `d773209ce34c1bb2d5a291712e27ce1d8ddcddbc..bee4307d9f42acb7afd139586f28e5257141c18e` in `repositories/anton-abyzov/persi-site`)

## [low] src/site/markdown.ts:69,89 double-escaped HTML entities in table region aria-label
`heading()` sets `lastHeading = html.replace(/<[^>]+>/g, "")` from `this.parser.parseInline(tokens)`, which already encodes quotes and ampersands as HTML entities (for example `&quot;` for `## What "finishes the job" means` in `src/content/compare/index.md:18`). Line 89 then passes `label` through `escapeAttr()`, double-escaping `&` into `&amp;` and emitting `aria-label="What &amp;quot;finishes the job&amp;quot; means: table"` in all 7 built `/compare/` pages (verified in `.next/server/app/compare.html` and the 6 locale copies), so screen readers announce literal `&quot;`.

Fix: decode HTML entities (`&quot;`, `&#39;`, `&lt;`, `&gt;`, `&amp;`) before storing `lastHeading` (or extract plain text from `tokens`) so `escapeAttr()` escapes the attribute value once.

## [low] src/components/Shell.tsx:147 untranslated notice inherits lang="en" once locale messages exist
Inside `<main id="content" lang={translated ? undefined : "en"}>` (line 145), the notice renders `<p className="shell notice" role="note" lang={chromeLang(locale)}>` (line 147). Today `OVERRIDES` in `src/i18n/messages.ts:39` is empty so `chromeLang(locale)` returns `"en"` and the rendered HTML is accurate, but once a locale adds translated UI strings in `OVERRIDES` while a page body is still untranslated, `chromeLang(locale)` returns `undefined` and the translated notice will inherit `lang="en"` from `<main>` instead of `locale`.

Fix: pass `lang={chromeLang(locale) ?? locale}` on the `<p className="shell notice">` element.

## Checked and found fine
- All 8 round 1 findings are fixed and verified against code and built `.next/server/app/` HTML: `DEPLOY.md` now uses exact-path Bulk Redirect entries (112 entries with and without trailing slash), keeps `/code/install.sh`, `/code/get` and `/code/llms.txt` off the redirect list, documents the `/install.sh` rule above the catch-all with a `curl` test, and edits `@` and `www` DNS records in place; `PersiMark` uses `useId()` with zero duplicate IDs across all 58 built HTML files; `jsonld.ts` replaces `codeRepository` with `sameAs: [REPO_URL]` and keeps `WebSite`/`WebPage` `inLanguage` truthful; `Shell.tsx` marks English chrome `lang="en"` on non-English locales while preserving language-switcher `lang`; `scripts/check-seo.mjs` checks sitemap/robots HTTP 200, `/en/` HTTP 404, single 404 robots meta, and the `else` branch for indexable non-English pages; `download.md:84` links `#verify-your-download` above; `global-not-found.tsx` emits a single `noindex` robots meta; and `compare/t3-code.html` table regions are uniquely named.
- Commit `bee4307d9f42acb7afd139586f28e5257141c18e` uses Anton's Git identity with no AI trailers, and PR #1 CI (run `48375694980`) is green across `typecheck`, `lint`, `test`, `build`, `check-seo.mjs`, `check-headers.mjs`, `check-links.mjs`, and `build:export`.
