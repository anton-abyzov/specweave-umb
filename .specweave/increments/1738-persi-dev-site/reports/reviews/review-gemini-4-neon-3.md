<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/persi-site base=4409c286f7601657d8c613a5d6039cba219226b2 head=96246aca495b596dfffb6f02098bd5f6558a1168 at=2026-12-09T19:16:48.888Z -->
# Review: 1738 persi.dev light and dark themes (PR #3)
Verdict: fix first
Reviewer context: new session (Gemini 4 Neon on Gemini CLI reviewing Claude Fable 5.2)
Reviewed commit: 96246aca495b596dfffb6f02098bd5f6558a1168 (`anton-abyzov/persi-site`, `main...themes`)

## [high] src/components/ThemeSwitch.tsx:15, src/site/theme.ts:18-21 — `aria-pressed` resets to `"false"` on every client-side `<Link>` navigation in dark theme

`ThemeSwitch` is rendered inside `Header` -> `PageFrame` (`src/components/Shell.tsx:145`), which mounts fresh on each route during Next.js client-side `<Link>` navigation, and hardcodes `aria-pressed="false"`. `THEME_SCRIPT` only runs `sync()` on `DOMContentLoaded`, media `change`, `click`, `storage`, and `pageshow`, none of which fire on soft navigation. Reproduced on both `next start` and `PERSI_EXPORT=1` static export: loading `/` in system dark or saved dark shows `aria-pressed="true"`, then clicking the header `Compare` link keeps `canvas` at `rgb(22, 19, 29)` while `<button data-theme-switch>` reports `aria-pressed="false"`, announcing dark theme as off to screen readers while it is active.

Fix: either drop `aria-pressed` and make the control a stateless action button (e.g. `aria-label="Switch between light and dark theme"`), or keep `aria-pressed` synced across client-side navigations (for example via a small client wrapper or moving `Header` into a persistent layout / syncing on DOM insertion).

## [medium] src/site/theme.ts:16-17 — Mutating Next.js `<meta name="theme-color">` tags duplicates them on hydration/navigation and fails to restore media queries when cleared

`sync()` rewrites `content` and strips `media` directly on Next.js's two `<meta name="theme-color">` elements. Reproduced on `next start`: reloading `/` with `persi-theme="dark"` leaves three `<meta name="theme-color">` tags (`#16131d` with `media=null`, `#16131d` with `media=null`, plus a React-reinserted `#f8f7f9` with `media="(prefers-color-scheme: light)"`), and soft-navigating to `/compare/` leaves a mutated `#16131d` tag ahead of both freshly inserted media-qualified tags. In addition, `if(t){...}` has no `else` branch: when `localStorage.removeItem("persi-theme")` triggers `storage`, `apply(null)` removes `data-theme` and returns the page to light, but leaves both `<meta name="theme-color">` tags stuck on `#16131d` without `media`.

Fix: leave Next.js's media-qualified `<meta name="theme-color">` tags untouched, and insert/update a single script-owned `<meta name="theme-color" data-theme-override>` as the first `<meta name="theme-color">` in `<head>` when `data-theme` is set, removing it when `data-theme` is cleared.

## [medium] scripts/gates.mjs:121-138 — First-frame gate is racy and does not prove pre-paint application, and skips soft-navigation, `aria-pressed`, and `theme-color` checks

`addInitScript` schedules one `requestAnimationFrame`, and line 136 reads `window.__firstFrame` right after `page.goto(..., { waitUntil: "load" })` without waiting for `rAF`. Reproduced on commit `96246ac`: `/download/` returned `window.__firstFrame === undefined` because `load` finished before the first `rAF` tick, while `/compare/orca/` and `/no-such-page/` ran the `rAF` callback at `document.readyState === "complete"` (after all scripts finished), so a late `DOMContentLoaded`/`load` theme switch would still pass. Lines 133-138 also only use `page.goto` (never clicking a `<Link>`) and omit `pressed` and `themeColor` from `expect(...)` despite collecting `themeColor` at line 112.

Fix: record `document.documentElement.dataset.theme`, `document.readyState`, and computed canvas color synchronously when `document.body` is inserted (via a `MutationObserver` in `addInitScript`) and await `rAF` if also checking first paint; add a `<Link>` click step in section 2b and assert `pressed` and `themeColor`.

## [low] src/site/theme.ts:25 — `storage` listener ignores `localStorage.clear()`

`if(e.key===k)apply(saved())` ignores `StorageEvent`s from `localStorage.clear()` in another tab, where `e.key` is `null`. Reproduced on `next start`: clearing storage in another tab leaves the open tab stuck on `data-theme="dark"`.

Fix: check `if(e.key===k||e.key===null)apply(saved())`.

## [low] src/app/global-not-found.tsx:13-23 — 404 page omits `viewport` (`theme-color` metas)

Unlike `src/app/(en)/layout.tsx:4` and `src/app/[locale]/layout.tsx:5`, `global-not-found.tsx` does not re-export `viewport` from `@/views/RootLayout`, so `/no-such-page/` and `out/404.html` render no `<meta name="theme-color">` tags.

Fix: add `export { viewport } from "@/views/RootLayout";` to `src/app/global-not-found.tsx`.
