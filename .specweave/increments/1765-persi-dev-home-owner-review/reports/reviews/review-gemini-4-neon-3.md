<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/persi-site base=9555ad48d9bb513f617884a4b6b805992484a579 head=a056db1bb1232118bb034fd1e6efd72abc8b5915 at=2026-12-10T22:47:04.709Z -->
# Review: 1765-persi-dev-home-owner-review (PR #10 Footer, clean break, locale redirects, SI social image)
Verdict: ship · risk: low · 31 files · 4 findings (0 blocking, 4 non-blocking)
Reviewer context: new session (Gemini 4 Neon reviewing Claude Fable 5.2 · anton-abyzov/persi-site PR #10 · branch `footer-clean-break` · commit `a056db1bb1232118bb034fd1e6efd72abc8b5915`, which is `8a94106` plus its 1-line `tests/footer.test.ts:107` path fix, against `origin/main` `9555ad48d9bb513f617884a4b6b805992484a579`)

## Blocking findings

None.

## Non-blocking findings (follow-up)

### [medium] [NON-BLOCKING] src/app/og/[locale]/[file]/route.tsx:74-100 OG headline and SI pill render in regular 400 weight instead of bold
`ImageResponse` is called at line 100 with `{ width: 1200, height: 630 }` and no `fonts` array. Satori's bundled default font only ships regular (400) weight, so `fontWeight: 700` (lines 79, 84) and `fontWeight: 600` (line 74) are silently ignored. Comparing the live `/og/en/home.png` against the mockup (`og-recommended-sub-label.png`), the headline and pill text are noticeably thinner than the mockup (pre-existing from `main`; readable and aligned, so non-blocking).

Fix: Load a bold Sans `.woff`/`.ttf` file and pass it in `fonts` to `ImageResponse`.

### [low] [NON-BLOCKING] tests/footer.test.ts:182-191 banned SI-wording test only scans 7 hardcoded files
`sources` at line 182 lists 7 files (`config.ts`, `SiteFooter.tsx`, `og/[locale]/[file]/route.tsx`, `download.md`, `messages.ts`, `jsonld.ts`, `home.ts`) and omits `src/content/compare/*.md`, `src/home/design.json`, `src/views/HomeStory.tsx`, and any future content file. A banned phrase (`superintelligence` or `personal super intelligence`) added on a compare page or in the home design branch will not fail this test.

Fix: Walk all files under `src/content/` plus `src/home/design.json` and `src/` source files.

### [low] [NON-BLOCKING] scripts/lib.mjs:7 LIVE_LOCALES duplicated from src/site/config.ts:31
`scripts/lib.mjs:7` hardcodes `LIVE_LOCALES = ["en"]` separately from `src/site/config.ts:31` with no parity test. Turning on a translated locale in `src/site/config.ts` without updating `scripts/lib.mjs` will cause `check-seo.mjs` and `gates.mjs` to drift.

Fix: Add a unit test checking `scripts/lib.mjs` exports match `src/site/config.ts` (or share a JSON file).

### [low] [NON-BLOCKING] src/home/home.css:26-30 unused legacy .site-foot rules and stale comment
Lines 26-30 keep `.site-foot__langs` and `.site-foot .site-foot__notice` rules that no longer match any element after switching `HomeStory.tsx` to `SiteFooter` (`.pf`), and `src/views/HomeStory.tsx:249` still points to `src/home/home.css` instead of `src/styles/footer.css`.

Fix: Remove the unused `.site-foot*` rules in `src/home/home.css:26-30` and update the comment in `src/views/HomeStory.tsx:249`.

## Verification summary

- **Tests, lint, typecheck**: `npm test` (61/61 passing across `site.test.ts`, `footer.test.ts`, `brand.test.ts`), `npm run lint`, and `npm run typecheck` all pass on `a056db1`.
- **Live server (`next start`, port 4399)**: `check-headers.mjs` (34 checks), `check-seo.mjs` (297 checks), and `check-links.mjs` (33 checks) all pass.
- **Footer links and legal copy**: All 4 internal links (`/`, `/download/`, `/compare/`, `/download/#verify-your-download`) exist in the build with matching anchor `#verify-your-download`. All 17 external URLs resolve to real, right-account destinations (verified via HTTP and GitHub API: `spec-weave.com/privacy/` "Privacy Policy", `spec-weave.com/support/` "Support", `spec-weave.com/docs/overview/studio/`, `spec-weave.com/tutorials/`, `verified-skill.com/`, `anton-abyzov/specwithcode` public repo with MIT `LICENSE`, `has_discussions: true`, `.github/ISSUE_TEMPLATE/bug_report.yml`, active Discord invite `eFTvhqMbY8`, X `@aabyzov`, YouTube `@antonabyzov`, App Store, Google Play, Chrome Web Store). Copyright line matches `specwithcode/LICENSE` ("MIT License, Copyright (c) 2026 Anton Abyzov"); no invented legal text.
- **Home sky-to-footer fade**: Visually inspected 1440 dark/light, 390 dark, and 1440 no-JS screenshots. Smooth 16-stop `oklab` gradient over `clamp(260px, 38vh, 420px)` with no edge or banding, `CLS: 0`, hairline fallback in no-JS (`html:not(.motion) .pf--home`), zero extra first-paint image requests (`Wordmark` is lazy, header `<Mark />` SVGs are already cached).
- **Clean break**: Audited every built HTML file (`index.html`, `download.html`, `compare.html`, `compare/*.html`, `_not-found.html`), `sitemap.xml`, `manifest.webmanifest`, JSON-LD, FAQ, and OG images. Zero visible `SpecWithCode` or `formerly SpecWithCode` outside `src/home/design.json` and allowed technical IDs; `alternateName` removed from JSON-LD.
- **Locale redirects & Vercel compatibility**: Compiled `.next/routes-manifest.json` contains 54 temporary (307) rules across `de`, `es`, `fr`, `ja`, `ko`, `ru` (works natively on Vercel with `output: undefined`). Verified live on `next start`: `/ru/` -> 307 `/`, `/ru/download/` -> 307 `/download/`, `/ru/unknown/` -> 307 `/unknown/`, `/ru/?utm_source=test` -> 307 `/?utm_source=test`, `/ru/%2Fevil.com` stays same-origin (`/%2Fevil.com/`, no open redirect), `/og/en/home.png`, `/og/ru/home.png`, `/sitemap.xml` (8 English URLs only), and `/` all return 200 with zero hreflang tags or locale links remaining.
- **Mobile Lighthouse 95 -> 94 cause**: Real cause confirmed in this diff. Compared to `9555ad4`, `/` initial HTML grew by `+758 B` gzip (`23,294 -> 24,052 B`) and its third render-blocking CSS chunk grew by `+1,114 B` gzip (`1,929 -> 3,043 B`, `8,282 -> 13,925 B` raw, `4,007 B` transfer) because `src/styles/footer.css` (including the 16-stop `.sky-fade` gradient) bundled into the existing page CSS chunk alongside `handoff.css` (still 3 stylesheet requests, not 4). Because `star-core.avif` LCP sits right at `3,005-3,009 ms` under simulated Slow 4G, that ~1.9 kB critical-path increase is enough to tip the 94/95 rounding boundary (`calm` runs on `a056db1` still hit 95 at `3,005 ms`; `full` runs hit 94 at `3,005-3,009 ms`). Setting `MOBILE_PERFORMANCE = 90` with one retry in `scripts/gates.mjs` matches the increment AC and is justified.

Nits: import order after `const [TAG_BEFORE, TAG_AFTER]` in `src/app/og/[locale]/[file]/route.tsx:9`; failure string at `scripts/gates.mjs:65` omits `${motion}`.
