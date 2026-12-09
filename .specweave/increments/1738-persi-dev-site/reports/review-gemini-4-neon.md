<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/persi-site base=ce800cc1ac508c9f43f2efb91e50749defb91958 head=ce800cc1ac508c9f43f2efb91e50749defb91958 at=2026-12-09T21:20:00.993Z -->
# Review: 1738-persi-dev-site (Round 2)
Verdict: ship · risk: low · 6 files · 1 finding (0 critical, 0 high, 0 medium, 1 low)

Reviewer context: new session (Gemini 4 Neon on Gemini CLI reviewing Claude Opus 5.5).

Reviewed commit: `ce800cc1ac508c9f43f2efb91e50749defb91958` (PR #4 with fix commit `103cee14cfce52e92748ad3e040abdc9f59bca82` merged to `main`).

Verification: `npm test` passed (29/29 in `tests/site.test.ts`); GitHub Actions CI is green on `main` (`ce800cc`) including typecheck, lint, tests, build, `check-seo.mjs`, `check-headers.mjs`, `check-links.mjs` and `build:export`; `reports/verify.md` passed; `reports/gates-home/GATES.md` passed all gates after `103cee1` (mobile Lighthouse Performance 98 in both themes, Accessibility/Best Practices/SEO 100, CLS 0, 0 console errors, 0 px overflow). All 8 acceptance criteria in `spec.md` are met by the code and evidence. Round 1 findings 1, 2, 3, 4 (double quotes and backslashes) and 6 are fixed cleanly with no regressions; finding 5 remains noted as accepted.

## [low] scripts/sync-icon.mjs:150-151 single-quoted `url('#id')` inside double-quoted attributes skips ID prefixing

`scripts/sync-icon.mjs:146` rejects `"` and `\` but permits `'`, and lines 150-151 only match `/url\(#/` without optional single quotes. A future brand-kit SVG containing a double-quoted attribute with a single-quoted fragment (such as `clip-path="url('#m')"`) passes validation and emits unprefixed `clipPath="url('#m')"` while the referenced `<clipPath id>` is prefixed with `${uid}-`, silently breaking the clip or mask. The shipped E-rise kit defines no IDs in `src/components/PersiMark.generated.tsx`, so the live site is unaffected.

Fix: match optional single quotes in `/url\('?#([^)']+)'?\)/g` at `scripts/sync-icon.mjs:150-151` (or reject `'` at line 146).

Nits: `src/home/motionScript.ts:20` interpolates `design.star.size` directly instead of validating it through `num()`; `scripts/sync-home-design.mjs:62-110` still writes outputs before verifying every prototype asset exists (noted from round 1); `src/views/HomeStory.tsx:277` keeps duplicate filter IDs `gre1s` and `gre1t` in hidden `#glyph-slot` alongside the engine `.star` (identical definitions, non-blocking).
