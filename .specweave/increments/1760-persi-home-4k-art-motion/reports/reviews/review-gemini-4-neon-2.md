<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/persi-site base=267bd4849a5db85e54eae05cfcea9133f5ae2b44 head=7bfb96d222518ce4e5496082891cbbcf7b2dda06 at=2026-12-10T16:49:34.288Z -->
# Review: 1760 persi.dev home: 4K scene art and visible motion (round 2)
Verdict: ship · risk: low · 11 files changed since round 1 · 1 finding (0 critical, 0 high, 0 medium, 1 low)
Reviewer context: cross-model fresh session (Gemini 4 Neon on Gemini CLI reviewing Claude Fable 5.2, PR #8 `anton-abyzov/persi-site`, round 2 diff `567b659df1f492eca1b4021dc0789c8af0e87a51..7bfb96d222518ce4e5496082891cbbcf7b2dda06`)

## Round 1 findings verification

1. `[critical]` `src/home/start.ts:24` mobile 800 px star failing `image-size-responsive` — **closed**. `public/home/assets/layers/hero/star-core-800.{avif,webp}`, `STAR_SMALL`, `starSrcSet`, `STAR_SIZES`, `SMALL_STAR`, and the `innerWidth < 760` branch are removed. All six home Lighthouse runs in `reports/gates/lighthouse-home-*.json` now pass `image-size-responsive` (`score: 1`, `items: []`), with Best Practices 100 and mobile Performance 95.
2. `[high]` preload/srcset vs runtime width mismatch causing double star downloads and desktop LCP regression — **closed**. `src/views/HomeRootLayout.tsx:33`, `src/views/HomeStory.tsx:228`, and `src/home/start.ts:22` all reference `star-core.avif` (1600x1600, 97,741 bytes). `lighthouse-home-desktop-light.json` confirms a single star request, `lcp-discovery-insight` score `1` on SSR `div.star > picture > img`, and desktop LCP `0.6 s` (Performance 100).
3. `[high]` `scripts/gates.mjs` vacuous `image-size-responsive` and pre-CSS `promptAtFirstPaint` checks — **closed**. Line 57 explicitly fails `/` on `image-size-responsive` (verified `weight: 1` in Lighthouse 13 `best-practices`); line 418 includes `${r.motion}` on gap lines; lines 255-260 require `starRequests.length === 1` after the engine removes `[data-first]`; lines 262-263 assert `promptDisplay === "none"` when motion is allowed; lines 338-342 and 396 combine `calm-os` captured at `document.body` with `display === "flex"` once CSS loads.
4. `[medium]` `src/home/start.ts:24,88` phone star stuck at 800 px after rotation — **closed** by removing the 800 px split.
5. `[medium]` `scripts/sync-home-design.mjs` writes before art validation and symlink copy — **closed**. Lines 32-33, 105-106, 119, 146 queue all four `src/home/*` writes via `later()` and flush them at line 179 only after lines 165-177 validate every file in the art folder; line 200 uses `cpSync(from, to, { dereference: true })`.

## [low] README.md:50 stale documentation still describes the removed 800 px star copy and `srcset`
`README.md:50` states: `A star wider than 1600 px is scaled to 1600 px, and an 800 px copy is written, which the first frame and its preload offer through `srcset`.` Commit `7bfb96d` deleted the 800 px copy and `srcset` across `scripts/sync-home-design.mjs`, `src/views/HomeRootLayout.tsx`, `src/views/HomeStory.tsx`, and `tests/site.test.ts:347-354`. No code or asset references to the 800 px copy remain, so this is a doc-only mismatch.
Fix: update `README.md:50` to match `scripts/sync-home-design.mjs:10` (a star wider than 1600 px is scaled to 1600 px and served as one file).

## Checks verified

- `npm test` (vitest): 34 passed (1 file, 198 ms)
- `npm run lint` (eslint): clean
- `npm run typecheck` (`tsc --noEmit`): clean
- `reports/gates/GATES.md` & `reports/gates/lighthouse-home-*.json`: all gates pass, zero `image-size-responsive` failures, single `star-core.avif` fetch per home load, mobile Performance 95, desktop Performance 100.

Nits: `scripts/gates.mjs:53-55,59` omit `${motion}` on the score-threshold failure strings (lines 52, 57, and 418 include it); `scripts/sync-home-design.mjs:197` checks only `metadata().width > STAR_MAX` rather than `Math.max(width, height)`.
