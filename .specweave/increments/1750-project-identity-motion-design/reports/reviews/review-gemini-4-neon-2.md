<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=397959ae6cb8cd360a3b5368fad88a76db984acc head=823f9acbbd19227c9e16dcd6bc49dbeb8e166137 at=2026-12-27T17:54:37.738Z -->
# Review: 1750 Project identity icons (Phase 1, round 2)
Verdict: fix first · risk: medium · 4 files · 1 finding (0 critical, 1 high, 0 medium, 0 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, reviewing Claude Fable 5.2)

Reviewed `https://github.com/anton-abyzov/persi/pull/2127`, branch `1750-project-identity-icons`, diff `7af40d65d15e1d8e8494d3b709e46cc62d68aec3..823f9acbbd19227c9e16dcd6bc49dbeb8e166137` (4 files changed since round 1).

## [high] apps/mobile/src/components/ProjectFavicon.tsx:194 undefined `size` identifier breaks mobile typecheck and crashes the fallback

Inside `ProjectFaviconImage` (lines 144-236), the parameter is `props` (with `props.size: number` on line 149) and `size` is never destructured or declared in scope. Every other reference in `ProjectFaviconImage` uses `props.size` (lines 184, 185, 199, 218, 219, 220), while `size` only exists in the outer `ProjectFavicon` (line 43) and `ProjectIconGlyphView` (line 95). Line 194 renders `<ProjectIconGlyphView glyph={fallbackGlyph} size={size} />`, which fails TypeScript compilation (`TS2304: Cannot find name 'size'`) and throws a `ReferenceError` at runtime on Expo mobile for every project with a non-empty `projectTitle` whenever `!showImage` is true (no favicon, skipped app-generated `assets/icon.svg`, `workspaceRoot == null`, or while a remote favicon loads).

Evidence: verified in `apps/mobile/src/components/ProjectFavicon.tsx:43,95,144-150,184-185,193-203,218-220` at commit `823f9acbbd19227c9e16dcd6bc49dbeb8e166137`.

Fix: change `size={size}` to `size={props.size}` at `apps/mobile/src/components/ProjectFavicon.tsx:194`.

## Verified clean

- `GENERATED_MARK` structural matcher (`packages/shared/src/projectMark.ts:320-341`): tested via `node -e` across all 24 `(motif, variant)` shape outputs (all 6 motifs x 4 variants), all 18 `PROJECT_MARK_COLORS`, and edge-case names (empty, whitespace, punctuation-only, 1-char, CJK, astral Unicode, Turkish `İstanbul`, `ß`, `ﬃ`, `& < > "`, LF, CRLF, UTF-8 BOM): 0 false negatives, and replaced artwork or comment-only mentions return `false`. No coordinate or opacity emits scientific notation.
- Regex backtracking safety (`packages/shared/src/projectMark.ts:320-334`): every quantified class (`-?[0-9.]+`, `[MLCZ0-9 .-]+`, `[^<]{0,40}`) is bounded by disjoint literal delimiters and `(?: {4}${SHAPE}\r?\n){1,4}` is capped at 4 repetitions with disjoint tag/paint prefixes. Tested via `node -e` on hostile 4,096-byte inputs: all complete in under 1 ms.
- Mobile fallback behaviour aside from line 194 (`apps/mobile/src/components/ProjectFavicon.tsx:45-91,151-235`): hooks order is unchanged (`fallbackGlyph` is a plain `const`); `workspaceRoot == null` routes through `EMPTY_FAVICON_URL` and `cacheKey = null` to the monogram (or folder `SymbolView` for empty/whitespace titles); cached and `data:` favicons flip `showImage` to `true` in `useLayoutEffect` before paint with no flash of letters, while uncached remote favicons show the coloured monogram during load (matching web `apps/web/src/components/ProjectFavicon.tsx:190-206`); all 18 `ProjectMarkColor` values exist in `PROJECT_ICON_COLOR_CLASSES` (`apps/mobile/src/lib/projectIcon.ts:56-78`); `projectMark.ts` uses only Hermes-compatible JS features.
- Legacy colour palette test (`packages/shared/src/projectMark.test.ts:12-21`): `LEGACY_ORDER` is now an independent 18-colour literal matching `origin/main`.
- `findUserIcon` stat guard (`apps/server/src/project/ProjectFaviconResolver.ts:227`): `Option.isNone(stats)` now short-circuits to `return existing` without an uncapped read.
- Orbit softening (`packages/shared/src/projectMark.ts:176`) and rounded opacities (`187, 198`): clean and matched by `GENERATED_MARK`.

Nits: `packages/shared/src/projectMark.ts:206` (`16 - value` in `dune`) still emits unrounded floats such as `3.4000000000000004` and `7.800000000000001` for `top` variants (2 and 3), though `GENERATED_MARK` still matches them.
