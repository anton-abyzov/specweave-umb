<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=936311364cc1e07bea01fcf7e1d6570048d5d519 head=c934fc092dbf900b45492b8d9fce6157619e01d1 at=2026-12-27T18:54:58.184Z -->
# Review: 1750 Orbit default seed, boot splash and window fill (T-09, PR #2135, round 2)
Verdict: ship · risk: low · 12 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, reviewing Claude Fable 5.2)

Reviewed `https://github.com/anton-abyzov/persi/pull/2135`, branch `1750-orbit-default-seed`, head `c934fc092dbf900b45492b8d9fce6157619e01d1` (round 2 fixes `e0795fbf7c..c934fc092d`, full PR `origin/main...c934fc092d`, 12 files changed, +262/-125), against `.specweave/increments/1750-project-identity-motion-design/spec.md` (T-09, AC-09 default-colours half) and round 1 (`reports/reviews/review-gemini-4-neon-6.md`). Read-only inspection from `/Users/anton/.specwithcode/m5/scratch/2026-12-09-project-identity/specwithcode`; M5 was busy so no test suites, builds, typechecks, lint, or browsers were executed.

## Findings

None. All 5 round 1 findings and the `DesktopWindow.ts` line-count nit are resolved without introducing regressions.

## Round 1 findings verified

1. **[Resolved: High] Mobile generator ESM import (`apps/mobile/src/lib/mobileTheme.ts:15`)**: Import now uses the explicit `.ts` extension (`from "./mobileDefaultPalette.ts"`). `apps/mobile/src/lib/mobileDefaultPalette.ts:1` imports only `import type { ThemeColors } from "@specweave-studio/shared/themePalettes"` (erased during Node type stripping), `apps/mobile/tsconfig.json:4` enables `"allowImportingTsExtensions": true`, and no other relative imports exist in either file.
2. **[Resolved: Medium] Light `warningForeground` contrast (`packages/shared/src/themePalettes.ts:161`, `apps/web/src/components/studio/shell/shell.css:40`)**: Both seed and light default CSS now set `#9a4f08`, raising contrast on `warningSurface` (`#f8f0e5`) from 4.45:1 to **5.32:1** (`5.317:1`), on `canvas` (`#f8f7f9`) to **5.63:1**, and on `surface` (`#ffffff`) to **6.01:1**.
   - **Cascade and scope verified** against both source (`shell.css:8-128`, `index.css:22-317`, `base.css:1`) and Tailwind v4's compiled CSS (`:root:is(.dark,.dark *)`):
     - Light default (`<html>` / `<html data-theme-id="">`): unlayered `shell.css:8-9` `(0, 1, 1)` beats unlayered `index.css:22` `:root` `(0, 1, 0)` -> `#9a4f08`.
     - Dark default (`<html class="dark">` / `<html class="dark" data-theme-id="">`): unlayered `index.css:123` compiles via `@custom-variant dark (&:is(.dark, .dark *))` to `:root:is(.dark,.dark *)` `(0, 2, 0)` later in document order, which beats `shell.css:8-9` `(0, 1, 1)` -> `var(--color-amber-400)`.
     - Chosen theme (light or dark, `data-theme-id` non-empty): `shell.css:8-9` does not match; `index.css:252` `html[data-theme-id]:not([data-theme-id=""])` `(0, 2, 1)` wins -> `var(--app-theme-warning-foreground)`.
     - Sidebar scope (`[data-app-sidebar]`): neither `shell.css:42,99` nor `index.css:201,222` redeclares `--warning-foreground`, so it inherits the root value in all modes.
     - Derived tokens: `--color-warning-foreground` (`base.css:280`) and `--desk-amber` (`overview.css:12`) track `--warning-foreground` cleanly; `--shell-waiting` (`shell.css:123`) only reads `--warning-foreground` for chosen themes because default light (`shell.css:34`, `#9a4f08`) and default dark (`shell.css:92`, `#e8a85c`) set `--shell-waiting` directly; `threadCards.css:402` 10% tint (`#efe6e1`) passes AA for both `#241523` text (**14.15:1**) and `#9a4f08` (**4.89:1**); `StatusView.tsx:53`/`statusModel.ts:50` and `office.css:501` maintain or gain contrast.
3. **[Resolved: Medium] Four derived alpha/mix roles (`packages/shared/src/themePalettes.ts:186, 225, 232, 246`)**: Verified exact sRGB math and AA contrast:
   - Light `terminalSelection` (`:186`): `#dcd5eb` (20% `#6d4fb5` over `#f8f7f9` = `220.2, 213.4, 235.4`; `terminalForeground` contrast **12.23:1**).
   - Dark `updateSurface` (`:225`): `#302944` (18% `#a88cf6` over `#16131d` = `48.28, 40.78, 68.06`; `updateForeground` contrast **7.02:1**).
   - Dark `messageActionHover` (`:232`): `#9980e0` (90% `#a88cf6` + 10% `#16131d` = `153.4, 127.9, 224.3`; `messageActionForeground` contrast **5.57:1**).
   - Dark `terminalSelection` (`:246`): `#3b3153` (25% `#a88cf6` over `#16131d` = `58.5, 49.25, 83.25`, half-up; `terminalForeground` contrast **10.59:1**).
4. **[Resolved: Medium] Default "Persi" theme preview card (`apps/web/src/components/settings/ThemePreviewCircles.tsx:41-59`)**: `standardPreviewColors` now derives all 7 `ThemePreviewRole` values from `STUDIO_CODE_LIGHT_THEME_COLORS` and `STUDIO_CODE_DARK_THEME_COLORS`, while `packages/shared/src/themePreview.ts:10` stays unchanged for `apps/mobile/src/lib/mobileTheme.ts:17,405`.
   - `ThemeWireframe.tsx` uses `canvas`, `sidebar`, `surface`, `accentSurface`, `messageSurface`, and `messageAction` (it does not read `accent`), giving clean four-tier surface separation in light (`#f1eff4`/`#f8f7f9`/`#ffffff`/`#e9e6ef`) and dark (`#110e17`/`#16131d`/`#201c29`/`#28252f`) with iris action/agent dots.
   - `ThemePreviewCircle` (`ThemePreviewCircles.tsx:104-124`) draws an Orbit canvas base (80% canvas mixed with `#ffffff`/`#09090b`), a primary `accent` glow at one corner, and a subdued 45%-opacity `messageAction` tint at the opposite corner, the same single-hue pairing already used by `STUDIO_CHAT_THEME` (Orchid, `themePalettes.ts:272,294,332,354`).
   - Verified no web file or test imports `STANDARD_THEME_PREVIEW_COLORS` (it remains a local `const` in `ThemePreviewCircles.tsx:53`, and `packages/shared/src/themePreview.ts:10` still exports it for mobile).
5. **[Resolved: Low] Secondary desktop window fills and PWA manifest (`ArtifactAppWindows.ts:347`, `ScreenViewerWindows.ts:177`, `manifest.webmanifest:6-7`)**: Updated to `#16131d` / `#f8f7f9`; `titleBarOverlay.color` remains `#01000000` (transparent overlay) in both windows, and neither icon-stamping scripts (`persi-wordmark.mjs`, `export-studio-icons.py`) nor desktop tests pin the old hex values. Keeping `QuickEntryWindow.ts`'s `#161616` fallback for its own window design is fine.

## Verified clean

- **Repository rules**: `DesktopWindow.ts:227-229` now has 0 net lines added (`+1/-1`, removing the round 1 comment nit). Both commits (`e0795fbf7c`, `c934fc092d`) use Anton's Git identity with no AI trailers.
- **Mobile isolation**: `apps/mobile/src/lib/mobileDefaultPalette.ts` and `packages/shared/src/themePreview.ts` are unchanged since round 1, keeping mobile's runtime tokens, Uniwind outputs, and preview orb unchanged.
- **Proof limits**: M5 was busy; no local tests, builds, typechecks, lint, or headless browsers were executed. Verification is static against `c934fc092dbf900b45492b8d9fce6157619e01d1`, Tailwind's compiled dark-variant selector, and direct sRGB/WCAG 2.1 math. Required CI must still pass before merge.
