<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/persi-site base=4409c286f7601657d8c613a5d6039cba219226b2 head=8082bd7ad7afc7350903350c4b9311ac02cf6703 at=2026-12-09T19:33:04.159Z -->
# Review: 1738 persi.dev light and dark themes (PR #3, Round 2)
Verdict: ship
Reviewer context: new session (Gemini 4 Neon on Gemini CLI reviewing Claude Fable 5.2)
Reviewed commit: `8082bd7ad7afc7350903350c4b9311ac02cf6703` (`anton-abyzov/persi-site`, `96246aca495b596dfffb6f02098bd5f6558a1168..8082bd7ad7afc7350903350c4b9311ac02cf6703`)

## [medium] src/site/theme.ts:23-25 — Script-owned `<meta name="theme-color" data-persi-theme>` is claimed by React 19 during hydration and removed on the first client-side `<Link>` navigation after reload

When a visitor already has `persi-theme` saved in `localStorage` (any reload or returning visit), `apply(saved())` inserts `<meta name="theme-color" data-persi-theme="" content="#16131d">` (or `#f8f7f9`) at `document.head.firstChild` before React hydrates. React 19's hoisted `<meta>` hydration matcher (`react-dom-client` `case "meta"`) scans `<head>` in document order comparing only `content`, `name`, `property`, `http-equiv`, and `charset` (ignoring `media` and `data-*`), so it claims `<meta data-persi-theme>` as its own managed fiber instead of Next.js's matching media-qualified `<meta name="theme-color" media="...">`, leaving Next.js's original meta orphaned.

Reproduced on both `npx next start -p 4311` and `PERSI_EXPORT=1 npm run build` (`out/`): load `/` with `persi-theme="dark"` in a light system (or `persi-theme="light"` in a dark system), wait for hydration, then click the header `Compare` or `Download` `<Link>`. React unmounts `<meta name="theme-color" data-persi-theme="">`, leaving three media-qualified `<meta name="theme-color">` tags (one orphaned + two freshly mounted). The browser's effective `theme-color` immediately reverts to the OS theme (`#f8f7f9` in light OS on a dark page; `#16131d` in dark OS on a light page) for all subsequent soft navigations until reload or another toggle (which then leaves four `theme-color` metas).

Fix: keep `data-theme` synchronous in `<head>` (preserving zero canvas flash), and avoid letting React 19's hoistable hydration claim the override `<meta>` — either manage `<meta name="theme-color" data-persi-theme>` post-hydration (e.g., via a small client `useEffect`) or ensure it does not match React's hoistable `<meta>` lookup during hydration.

## [low] scripts/gates.mjs:145-161 — Theme gate only tests in-app `<Link>` navigation before a saved-theme reload

Lines 147-150 click `header a[href="/compare/"]` only after toggling from a clean load (where `<meta data-persi-theme>` was created *after* hydration), while the reload loop at lines 152-161 (where `<meta data-persi-theme>` is created *before* hydration) never clicks a `<Link>`, so the gate misses the hydration-claim removal above.

Fix: add an in-app `<Link>` click after reloading with a saved theme (and assert both effective `themeColor` and `meta[name="theme-color"]` count/ownership).
