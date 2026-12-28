<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=397959ae6cb8cd360a3b5368fad88a76db984acc head=f48b67761c81536d3bc0c96676c30e3815e17a9c at=2026-12-27T18:18:53.315Z -->
# Review: 1750 Orbit restyle and state-change motion (T-05, T-06, round 1)
Verdict: fix first · risk: high · 6 files · 8 findings (1 critical, 3 high, 2 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, reviewing Claude Fable 5.2)

Reviewed `https://github.com/anton-abyzov/persi/pull/2133`, branch `1750-orbit-restyle`, diff `origin/main...f48b67761c81536d3bc0c96676c30e3815e17a9c` (6 files changed, +258/-81) against `.specweave/increments/1750-project-identity-motion-design/spec.md` (T-05, T-06, AC-05, AC-06). Read-only inspection; M5 was busy so no builds, tests, typechecks or browsers were run.

## Findings

## [critical] apps/web/src/components/studio/shell/toneMotion.ts:50-56 SETTLE (`scale(1.9)`) scales entire rows, buttons, bars and badges on any `data-tone` or `data-handoff` change
`installToneMotion` observes `["data-tone", "data-handoff"]` across the whole `document.body` subtree and `play()` calls `target.animate(SETTLE, TIMING)` (`scale(1.9)`, `opacity: 0.35`) without checking the target element's class or role. Across the shell, `data-tone` is not exclusive to 7 px `.sws-dot` elements, and `data-handoff` is on full-width text badges:

- `apps/web/src/components/studio/shell/SidebarChatRow.tsx:53` (`<li className="sws-chat-row" data-tone={props.tone}>`): blows up the entire sidebar chat row to 1.9x scale whenever a chat changes tone.
- `apps/web/src/components/studio/shell/ThreadsPaneRow.tsx:173, 184, 200`: `<article className="sws-thread-row project-thread-card">`, `<span className="sws-thread-status">`, and `<span className="sws-dot">` all carry `data-tone`. One tone change scales the whole thread row 1.9x and nests a second 1.9x transform on its child dot and status label (3.61x effective scale).
- `apps/web/src/components/studio/shell/BoardThreads.tsx:553, 563, 583` and `apps/web/src/components/studio/shell/BoardIncrementView.tsx:329, 333, 337`: entire thread buttons and status buttons scale 1.9x (with nested 3.61x dots/labels).
- `apps/web/src/components/studio/shell/ThreadDependencyTimeline.tsx:144, 155, 172, 193`: the entire Gantt row (`.sws-gantt-row`), dot, status text and Gantt bar all scale 1.9x.
- `apps/web/src/components/studio/shell/HostLimits.tsx:177, 190, 456, 465, 527` and `apps/web/src/components/studio/shell/ProjectUsageIndicator.tsx:61, 64`: quota progress bars, compact windows and percentage values blow up 1.9x when crossing `ok`/`warn`/`full`.
- `apps/web/src/components/studio/shell/SubagentPeek.tsx:191-192`, `SubagentsChip.tsx:201`, `ProjectRoutines.tsx:406`, `ProjectFolderChange.tsx:56`, `ProjectKnowledge.tsx:216`, `ProjectRepositoryList.tsx:91`, `ProjectSyncDialog.tsx:180`, `HandoffCopyGuide.tsx:97`: labels, banners and rows with `data-tone`.
- `apps/web/src/components/handoff/HandoffBadge.tsx:61` (`<span className="... sws-handoff-badge" data-handoff={badge.kind}>`): scales a full text pill (`"Ready to move"`, `"Paused: offline"`) to 1.9x, colliding with adjacent controls.

As a side effect, because a single thread row mutates 3 to 4 `data-tone` nodes at once, `MAX_ANIMATED_CHANGES = 40` trips at 10 to 13 rows instead of 40.

Fix: filter targets before counting toward `MAX_ANIMATED_CHANGES`. Run `SETTLE` (`scale(1.9)`) only when `change.attribute === "data-tone" && target.classList.contains("sws-dot")`. For `data-handoff` on `target.classList.contains("sws-handoff-badge")`, play a subtle opacity/translate settle (not `scale(1.9)`). Ignore all other elements.

## [high] apps/web/src/components/studio/shell/orbit.css:34-43 double gold active bar on default desktop layout (`ambient.css:123-126`)
`ambientGlow` defaults to `"subtle"` (`packages/contracts/src/settings.ts:654`), setting `html[data-ambient-glow="subtle"]` (`apps/web/src/routes/__root.tsx:584`) on default-palette desktop windows (`@media (min-width: 48rem)` in `apps/web/src/styles/ambient.css:3-10`). `ambient.css` (imported at `apps/web/src/index.css:18`, after `orbit.css` at line 13) still draws a full-height 3 px inset gold bar on the active row (`ambient.css:123-126`: `box-shadow: inset 3px 0 var(--gold);`, `#7a5800` light / `#ffd15c` dark). `orbit.css:34-43` simultaneously paints `.sws-side-row[aria-current="page"]::before` (2.5 px wide, `top: 7px; bottom: 7px`, rounded, `var(--active-marker)` `#9a6200` light / `#ffc24d` dark) directly on top of it. Every user on the default desktop configuration sees a two-tone stepped bar on the left edge of the active sidebar row.

Fix: remove `box-shadow: inset 3px 0 var(--gold)` from `apps/web/src/styles/ambient.css:124` (or keep one active-bar implementation across both modes) and align `--active-marker` with `--gold` (`index.css:88, 157`) or document the intentional gold split in `docs/studio/design-guidelines.md`.

## [high] apps/web/src/components/studio/shell/orbit.css:30-33 overrides touch sidebar row height (`36px` -> `2rem`) and collapses rows to `24px` at 12 px interface scale
`apps/web/src/components/studio/shell/shell.css:1227-1230` raises `.sws-side-row` to `height: 36px` under `@media (hover: none)` for touch devices (and positions `.sws-chat-menu` at `top: 6px` to center the 24 px button). Because `orbit.css` is imported after `shell.css` (`index.css:13` vs line 5) and `@media` adds no specificity, `orbit.css:30-33` (`.sws-side-row { height: 2rem; }`, specificity `(0,1,0)`) unconditionally overrides `shell.css:1229`, shrinking touch rows back to `2rem` (32 px at default scale) and throwing off `.sws-chat-menu` alignment on touch (`top: 6px`) and desktop (`shell.css:927` `top: 2px`, previously centered in 28 px rows).

Additionally, `apps/web/src/appearanceFonts.ts:118` sets `html` `font-size` between 12 px and 20 px (`appearanceFonts.test.ts:109-110`). Outside `ambient.css`'s desktop media block (`ambient.css:114` guards with `min-height: max(32px, 2rem)`), users at 12 px interface scale on narrow viewports, custom themes, `ambientGlow: "off"`, or reduced transparency get `height: 2rem` = 24 px, smaller than the old 28 px rows.

Fix: set `height: max(32px, 2rem);` in `orbit.css:32`, add `@media (hover: none) { .sws-side-row { height: 36px; } }` in `orbit.css` (or restrict the 32 px override to `@media (hover: hover)`), and vertically center `.sws-chat-menu` (e.g. `top: 50%; transform: translateY(-50%);` or matching top offsets).

## [high] apps/web/src/components/studio/shell/toneMotion.ts:50-85 AC-05 gaps: newly mounted worker cards never lift, hidden tabs and small reconnect snapshots still animate, and the required fixture is missing
- **Worker card arrival never fires**: AC-05 requires "a worker card arrives once when the worker starts in the live turn". `ProjectThreadCards.tsx:127, 140` and `RemoteWorkerCards.tsx:180, 186` mount new worker cards with `data-tone="working"` already set. Because `toneMotion.ts` only observes `attributes` (not `childList`) and requires `change.from !== null`, a freshly started worker card never plays `LIFT`; only a pre-existing card whose tone later flips to `"working"` lifts.
- **Hidden tabs animate**: `installToneMotion` never checks `globalThis.document?.hidden` (`visibilityState === "hidden"`), so background Electron windows and hidden tabs still start WAAPI animations on tone updates.
- **Reconnect snapshots with <= 40 changes still animate**: `toneMotion.ts:8` claims nothing plays on a reconnect snapshot, but only identical values (`from === to`) or batches > 40 are suppressed. Reconnecting after 1 to 40 threads changed state animates all of them.
- **Missing headless fixture**: `spec.md:32, 80` requires `apps/web/tests/shell-motion/verify.mjs` asserting `document.getAnimations()` for each case (state change, worker arrival, handoff, mount, scroll, reconnect, >40 bulk, reduced motion). The PR adds only `toneMotion.test.ts` (25 lines), which passes fake `{ target: {} as Element }` objects to `changesToAnimate` and never runs `installToneMotion` or `document.getAnimations()`.

Fix: bail out when `globalThis.document?.hidden` is true; suppress motion during reconnect snapshot hydration (e.g. a brief window or flag toggled by the store/sync layer on snapshot apply); trigger the one-shot worker-card arrival when a live-turn `.sws-thread-card` mounts (not on initial hydration or history scroll); and add the `apps/web/tests/shell-motion/verify.mjs` fixture required by T-05 / AC-05.

## [medium] apps/web/src/components/studio/shell/shell.css:29, 57 light `--sidebar-muted-foreground` on `--sidebar-row-active` is 4.45:1 (below WCAG AA 4.5:1)
Computed from the exact hex values in `shell.css`:

- Light `--sidebar-muted-foreground` (`#675d69`) on `--sidebar-row-active` (`#ddd6ec`) is **4.45:1** (< 4.5:1 AA). `--sidebar-row-active` is used on `.sws-chat-menu` (`shell.css:932`) and active sidebar buttons (`apps/web/src/components/ui/sidebar.tsx:683, 801`).
- All other checked pairs pass WCAG AA (>= 4.5:1):
  - Light: `foreground` `#241523` on `background` `#f8f7f9` (16.30:1), `card` `#ffffff` (17.41:1), `sidebar` `#f1eff4` (15.24:1), `sidebar-row-selected` `#e6defa` (13.42:1); `muted-foreground` `#675d69` on `background` (5.88:1), `card` (6.28:1), `sidebar` (5.50:1), `sidebar-row-selected` (4.84:1).
  - Dark: `foreground` `#f3eff9` on `background` `#16131d` (16.18:1), `card` `#201c29` (14.71:1), `sidebar` `#110e17` (16.86:1), `sidebar-row-selected` `#2b2340` (13.07:1); `muted-foreground` `#a69fb2` on `background` (7.18:1), `card` (6.53:1), `sidebar` (7.48:1), `sidebar-row-selected` (5.80:1).
  - Non-text active marker `--active-marker`: light `#9a6200` on `#e6defa` (3.93:1) and `#f1eff4` (4.46:1) passes WCAG 2.1 SC 1.4.11 (3:1); dark `#ffc24d` on `#2b2340` (9.23:1) and `#110e17` (11.90:1).
  - `shellThreadLinkContrast.test.ts` formulas verified mathematically: light page 6.89:1 / 6.12:1, bubble 6.02:1 / 5.39:1; dark page 8.35:1 / 7.04:1, bubble 6.71:1 / 5.69:1.

Fix: darken light `--muted-foreground` / `--sidebar-muted-foreground` one step (e.g. `#655b67` -> 4.57:1 on `#ddd6ec`) or lighten `--sidebar-row-active` slightly (e.g. `#e0d9ef` -> 4.57:1).

## [medium] Stale default palette copies left behind (`packages/shared/src/themePalettes.ts:131-245`, `apps/web/index.html:16-33`, `apps/desktop/src/window/DesktopWindow.ts:228`, `apps/web/src/components/design/systems/workspace/tokenValues.ts:479-482`)
- **Visible boot flash**: `DesktopWindow.ts:228` and `apps/web/index.html:9, 16-17, 22-33, 415, 423` still paint `#0a0a0a` (dark) and `#ffffff` (light) before `shell.css` switches the default canvas to `#16131d` / `#f8f7f9` and sidebar to `#110e17` / `#f1eff4`. (A `#0a0a0a` -> `#262624` flash existed before this PR, so this preserves the mismatch rather than closing AC-06's "theme, boot and contrast tests pass with updated pins".)
- **Standard theme seed & `html_render` mismatch**: `packages/shared/src/themePalettes.ts:131-245` (`STUDIO_CODE_LIGHT_THEME_COLORS` and `STUDIO_CODE_DARK_THEME_COLORS`, explicitly listed in T-06 `Files` in `spec.md:83`) still hold the old zinc / `#0a0a0a` / `#000000` palette. Users creating a custom theme seeded from the default look (`getStandardThemeColors`, `apps/web/src/themePalette.ts:337`) and `html_render` pages (`packages/shared/src/htmlRender.ts:907-908`) do not match Orbit.
- **Design system shadow stage fallbacks**: `apps/web/src/components/design/systems/workspace/tokenValues.ts:479, 482` still fall back to the retired warm greys `#1f1e1d` / `#30302e` (dark) and `#f0eee6` (light).
- **Existing tests**: By static read, `themeBoot.test.ts`, `themePalette.test.ts`, `tokenValues.test.ts`, and `shellThreadLinkContrast.test.ts` do not fail as-is (unverified by execution on M5), precisely because the boot splash, `themePalettes.ts`, and `tokenValues.ts` pins were not updated.

Fix: update `STUDIO_CODE_LIGHT_THEME_COLORS` / `STUDIO_CODE_DARK_THEME_COLORS`, `apps/web/index.html` boot splash colors, `DesktopWindow.ts:228`, `tokenValues.ts:479-482`, and their pinned test expectations in `themeBoot.test.ts`, `themePalette.test.ts`, and `tokenValues.test.ts`.

## [low] apps/web/src/components/studio/shell/orbit.css:37 physical `left: 0` breaks RTL active bar placement
`.sws-side-row[aria-current="page"]::before` uses physical `left: 0;` instead of logical `inset-inline-start: 0;`. Other shell styles handle `[dir="rtl"]` (`index.css:2704, 2715, 2728`, `ambient.css:67, 101`), so in RTL mode the active bar sits on the trailing edge.

Fix: replace `left: 0;` with `inset-inline-start: 0;`.

## [low] apps/web/src/components/studio/shell/toneMotion.ts:60-85 non-idempotent install stacks observers on HMR or repeated calls
`apps/web/src/main.tsx:108` calls `installToneMotion()` and discards its disconnect function. In production (one page boot) a single `MutationObserver` on `document.body` does not leak memory (it holds no references to detached nodes), and an attribute-only observer with `attributeFilter: ["data-tone", "data-handoff"]` is cheap in Chromium because non-matching mutations are filtered in C++ before record allocation. However, repeated calls (dev HMR or test suites) stack multiple active observers that each invoke `element.animate()`.

Fix: store the active `disconnect` function at module scope inside `toneMotion.ts` and disconnect any prior observer before attaching a new one.

## Verified clean

- **Composer focus ring, inert box, and machine halo cascade (`orbit.css:51-53`)**: `:where(.sws-composer) > .sws-composer-card` has specificity `(0,1,0)`, so `shell.css:2133` (`.sws-composer-card:focus-within`, `(0,2,0)`), `shell.css:2158` (`[data-inert]`, `(0,3,0)`), `index.css:2698` (`.machine-composer[data-machine-color]`, `(0,2,0)`), and `index.css:2736` (`:focus-within`, `(0,4,0)`) all outrank it and keep their shadows/halos.
- **`.sws-thread-card` shadow cascade (`orbit.css:48-50`)**: no competing `box-shadow` rules exist on `.sws-thread-card`; keyboard focus uses `outline: 2px solid var(--ring)` (`shell.css:1922`).
- **`position: relative` and `::before` on `.sws-side-row` (`orbit.css:31, 34`)**: no prior `.sws-side-row::before` rule exists (`.sws-side-row-main::before` is on a child span), pseudo-elements do not affect `:first-child`, `.sws-chat-menu` is a sibling inside `.sws-chat-row`/`.sws-project-row`, and `.sws-copy-progress` inside `.sws-side-row` stays aligned along the row's bottom edge.
- **Named themes (`data-theme-id`)**: `shell.css` scopes the new defaults to `html:not([data-theme-id]), html[data-theme-id=""]`, disjoint from `html[data-theme-id]:not([data-theme-id=""])` (`index.css:252`), so built-in and custom themes keep their own colors.
- **`matchMedia` / `element.animate` guards (`toneMotion.ts:52, 62`)**: `globalThis.matchMedia?.(...)` and `typeof target.animate !== "function"` prevent throws in environments lacking either API; `reduced?.matches` reads live MediaQueryList state.
- **File size and attribution rules**: `orbit.css` (64 lines), `toneMotion.ts` (85 lines), `toneMotion.test.ts` (25 lines), `main.tsx` (140 lines) are well under 1,500 lines; `shell.css` (4,398 lines) added 0 net lines; `index.css` (+1 import line); `orbit.css` passes `designTokens.guard.test.ts` rules statically; no AI attribution in commits or code.
- **Proof limits**: M5 was busy, so no test suites, builds, typechecks, lint, or browser runs were executed. All findings are verified by static code inspection and direct sRGB WCAG math.

Nits: `orbit.css:13-15, 22` defines `--elevation-3`, `--motion-settle: 280ms`, and `--motion-ease` with zero CSS consumers while `toneMotion.ts:45-48` hardcodes `280` and `cubic-bezier(0.2, 0.8, 0.2, 1)`; `toneMotion.test.ts:5-25` only tests two trivial branches on fake `{}` targets and should cover the target-class filter once added (`docs/internals/testing.md` keep bar).
