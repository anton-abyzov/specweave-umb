<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=. base=73124721ad99d4db4a7c2726cc7049090db5a868 head=43641ce61f82e4aad48950bff1281fc21320233c at=2026-12-10T19:00:20.015Z -->
# Review: 1765-persi-dev-home-owner-review (PR #9 Persi wordmark kit)
Verdict: fix first · risk: medium · 28 files · 5 findings (1 high, 2 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon reviewing Claude Fable 5.2 · anton-abyzov/persi-site PR #9 · branch `brand-wordmark` · commit `43641ce61f82e4aad48950bff1281fc21320233c` vs `origin/main` `870fecd`)

## [high] src/styles/persi.css:103-118 mobile inner-page header links collide with the theme switch after widening the brand mark
Replacing `<span>Persi</span>` with `<Wordmark height={24} className="brand-word" />` (`src/components/Shell.tsx:23`) widens `.brand-word` on mobile from 47 px to 56 px because `.wv-nav__brand { font-size: 19px; }` (`src/styles/persi.css:108`) no longer scales the SVG image. Because `.wv-nav__links` has `min-width: 0` (`src/styles/weave.css:388`), the links overflow into `.wv-nav__cluster` without increasing `documentElement.scrollWidth`, so `scripts/gates.mjs` still reports `0 px` sideways overflow.

Reproduced in headless Chrome on `/download/`:
- At `390 px` (visible in the author's `shots/download-390-light.png`): `"Docs"` text reaches `x=245` touching the theme switch border at `x=245` (`-5 px` tap-box overlap, vs `+9 px` text clearance before this PR).
- At `381 px` (above `@media (max-width: 380px)` at `src/styles/persi.css:113`): `"Docs"` text (`x=245`) overlaps the theme switch (`x=236`) by `9 px` (`-14 px` tap-box overlap).
- At `345 px` (above `@media (max-width: 340px)` at `src/styles/persi.css:116`): `"Compare"` tap box (`x=204`) overlaps the theme switch (`x=200`) by `4 px`.

Fix: Scale the inner-page header wordmark down slightly under `@media (max-width: 520px)` (for example `20 px` tall, still well above the 14 px kit minimum) and raise the `.nav-mid` and `.brand-word` hide breakpoints in `src/styles/persi.css:113-118` (e.g. `410px` and `360px`) so no nav link touches or overlaps `.theme-switch`.

## [medium] src/app/global-not-found.tsx:14-17 404 document still renders plain text `<span>Persi</span>` and omits kit tab icons
`src/app/global-not-found.tsx:29-32` renders `<PersiMark ... /><span>Persi</span>` instead of `<Wordmark height={24} />`, leaving the 404 page (`/no-such-page/`) as the only page on the site without the `per/si` wordmark. In addition, `metadata` at `src/app/global-not-found.tsx:14-17` omits `icons`, so the standalone `_not-found.html` root document emits no `<link rel="icon" href="/icons/favicon.svg">`, `<link rel="apple-touch-icon">`, or `<link rel="mask-icon">`.

Fix: Render `<Wordmark height={24} />` at `src/app/global-not-found.tsx:31` and share the `icons` object from `src/site/metadata.ts:48-56` in `global-not-found.tsx`'s `metadata`.

## [medium] src/components/Wordmark.tsx:31 header brand links expose a redundant nested `img "Persi"` inside `<a aria-label="Persi home">`
Both header brand links (`src/components/Shell.tsx:21`, `src/views/HomeStory.tsx:184`) already set `aria-label={t["nav.home"]}` (`"Persi home"`), while `Wordmark` unconditionally renders `<span role="img" aria-label="Persi">`. In Chromium's accessibility tree on `/` and `/download/`, each header link exposes `link "Persi home"` containing a child `img "Persi"`, producing duplicate announcements in browse/rotor navigation and leaving an invisible `img "Persi"` inside the link at `<= 340 px` when `src/styles/persi.css:117` clips `.brand-word` to `1x1`.

Fix: Add a `decorative?: boolean` prop to `Wordmark` that renders `aria-hidden="true"` (without `role="img"` or `aria-label`) when a parent link already supplies `aria-label`, and pass it in `src/components/Shell.tsx:23` and `src/views/HomeStory.tsx:186` (or add `aria-label` to footer brand links as well).

## [low] src/components/Wordmark.tsx:28 decimal `width` attribute on `<img>` violates HTML dimension attribute rules
`Wordmark.tsx:28` computes `Math.round(height * WORDMARK_ASPECT * 100) / 100`, emitting non-integer `width` attributes (`width="60.71"`, `width="56.04"`, `width="49.03"`) on lines 33–34. HTML dimension attributes must be valid non-negative integers (WHATWG HTML §4.8.18); strict HTML validators flag decimal values and spec-compliant integer parsers truncate at `.`.

Fix: Use `Math.round(height * WORDMARK_ASPECT)` for the `width` attribute (matching `src/components/Shell.tsx:12` and `src/views/HomeStory.tsx:13`).

## [low] tests/brand.test.ts:85-90 stylesheet theme-switch test misses dark-mode hiding of the light variant and the `@media` wrapper
`tests/brand.test.ts:85-90` checks only `:root[data-theme="dark"] .persi-wordmark__dark { display: block; }` and `:root:not([data-theme="light"]) .persi-wordmark__dark { display: block; }`. Removing `.persi-wordmark__dark { display: none; }`, removing `.persi-wordmark__light { display: none; }` (causing both variants to render stacked in dark mode), or dropping the `@media (prefers-color-scheme: dark)` wrapper would still pass this test.

Fix: Assert the default `.persi-wordmark__dark { display: none; }` rule and both `.persi-wordmark__light { display: none; }` rules inside `@media (prefers-color-scheme: dark)` and `:root[data-theme="dark"]`.

## Checks verified clean
- All 9 copied kit files in `public/brand/`, `public/icons/` and `public/favicon.ico` are byte-for-byte identical (SHA-256) to `/Users/anton/.specwithcode/m4/evidence/persi-brand/wordmark-final/`.
- `public/favicon.ico` holds 16, 32 and 48 px PNGs; `public/icons/persi-tab-180.png` is opaque; `public/icons/icon-512.png` remains for JSON-LD; zero references remain to deleted icon files; zero occurrences of the long form of "SI" exist in the repo.
- Headless Chrome checks across system light, system dark, saved dark on light system, saved light on dark system, and no-JS light/dark on `/` and `/download/` show the right wordmark from `DOMContentLoaded` / first frame with `CLS = 0`. Across all 9 home beats (`data-sky="night"` through `data-sky="day"`), contrast stays WCAG AA (`per` 10.79:1–15.03:1, `/si` 4.80:1–10.15:1).
- All 56 pre-rendered OG images (7 locales × 8 routes) are 1200×630 PNGs; stress tests with long English (112 chars) and Russian, Japanese, Korean and German headlines render cleanly with no overflow.
- `scripts/sync-wordmark.mjs` and `scripts/sync-icon.mjs` fail cleanly (exit 1, no partial writes) on missing args, absent paths, non-directories and incomplete folders.
- `npm test` (43/43), `npm run typecheck`, `npm run lint` and PR #9 GitHub Actions `CI/build` pass.

Nits: `scripts/sync-icon.mjs:32-33` still copies the unused pre-wordmark `public/brand/lockup-{dark,light}.svg`; `scripts/sync-wordmark.mjs:44` does not check `ico.length >= 6` before `readUInt16LE(4)`; `src/styles/persi.css:108` (`.wv-nav__brand { font-size: 19px; }`) is now unused by the SVG wordmark; `tests/brand.test.ts:117` exercises only one OG route (`en/download.png`).
