<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/persi-site base=986066e262b84bb067be643186389dbe4e931f06 head=02d269c08ae4033457398f86f4ed31464d19fe24 at=2026-12-11T14:31:26.693Z -->
# Review: persi-site PR #24 (machines-accounts: AC-25)
Verdict: ship
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Fable 5.2, head `02d269c08ae4033457398f86f4ed31464d19fe24`, base `2ec21b598fcede2b8fbcb294520886ad3fd3c53d`)

- Increment: `1765-persi-dev-home-owner-review` (AC-25)
- Repository: `repositories/anton-abyzov/persi-site`
- Pull request: https://github.com/anton-abyzov/persi-site/pull/24 (`machines-accounts`, 22 files changed, CI `build` green, 211/211 Vitest unit tests passing)
- Scope note: The prior review commit `d73502d4195256897df9f0baa98a8bd92e4c0f01` (`review-gemini-4-neon-6.md`, PR #23 `nav-artifacts-polish`) is not an ancestor of `02d269c08ae4033457398f86f4ed31464d19fe24`; per review rules, the full PR #24 diff (`2ec21b598fcede2b8fbcb294520886ad3fd3c53d...02d269c08ae4033457398f86f4ed31464d19fe24`) was reviewed.
- Date: December 11, 2026

## Findings

### 1. [medium] `machineColumn` discards valid upward-packed layouts because `fits` short-circuits to `false`
- **Locations:**
  - `repositories/anton-abyzov/persi-site/src/home/engine.js:267-269` (generated output; fix in the home design prototype source and re-sync via `scripts/sync-home-design.mjs`)
- **Failure:** In `machineColumn(place, top, foot)`, line 267 sets `var fits = edge - MGAP <= foot;`. When `!fits` because the default Y positions leave slack above the first machine (`Mac`), line 268 packs the four chips upward from `foot`, and line 269 returns `fits: fits && ys[runs[0].d.id] + runs[0].cb.t >= top - 0.5`. Because `fits` is still `false` from before the backward pass, `fits && ...` always evaluates to `false`, discarding a packed `"mobile"` fit and forcing `.stage--mshort` (or `data-machines-fit="over"` for `"mobileShort"`). Live-reproduced on `http://localhost:4455/ru/` at `412x850`: band height is `340 px` (`top: 504`, `foot: 844`), full chips total `337 px` (`[67, 111, 67, 83]` + `9 px` gaps), yet `stage.dataset.machinesFit` falls back to `"mobileShort"` (`mshort: true`). Non-blocking because `.stage--mshort` renders cleanly with no overlap and keeps the hand-off legible.
- **Fix:** In the design source for `engine.js:269`, change `fits: fits && ys[runs[0].d.id] + runs[0].cb.t >= top - 0.5` to `fits: fits || ys[runs[0].d.id] + runs[0].cb.t >= top - 0.5` (the backward pass guarantees `bottom <= foot`, so checking that the first chip clears `top` is sufficient).

### 2. [low] Calm-mode phone gate checks a `display: none` desktop span instead of the visible phone status span
- **Locations:**
  - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:748`
  - `repositories/anton-abyzov/persi-site/src/home/stage.css:74-75`
- **Failure:** In the calm-mode phone check (`390x844`, `390x720`, `390x664`), line 748 queries `.stage .machine--linux .machine__agent--to [data-s="b"]` and checks `getComputedStyle(e).opacity > 0.9`. Below `760 px`, `.machine__tag` (the ancestor of `.machine__agent--to [data-s="b"]`) is `display: none`, while the visible label is `.machine__status--to [data-s="b"]`. `getComputedStyle(e).opacity` still returns `"1"` inside a hidden ancestor, so a CSS regression hiding `.machine__status--to` on phones in calm mode would go undetected by this check. (Live headless verification confirmed `.machine__status--to [data-s="b"]` is genuinely visible in calm mode across `en`, `de`, and `ru` at `390x844` and `390x664`.)
- **Fix:** Match the visibility check used at `scripts/gates.mjs:799` and `scripts/gates.mjs:917`: query `.stage .machine--linux :is(.machine__agent--to, .machine__status--to) [data-s="b"]` and require `e.offsetParent !== null && getComputedStyle(e.closest(".machine__tag, .machine__status")).display !== "none" && Number(getComputedStyle(e).opacity) > 0.9`.

## Verification Summary (Clean Areas)
- **AC-25 and visual states:** Checked across `en`, `de`, `es`, `fr`, `ja`, `ko`, and `ru`, both themes, 1440, 768, 390x844, and 390x664, in travelling, calm (reduced motion), and no-JavaScript modes (screenshots and live headless browser checks on `http://localhost:4455`). Zero `×2` counts remain; each machine lists one sign-in per provider with distinct account numbers (`Claude · account 1` -> `Claude · account 2`, `Codex · account 1/2`, `Gemini · account 1/2`, `Copilot · account 1`); plain `Persi` hub label stays plain; reduced motion and no-JS stills show the settled hand-off end state.
- **Copy truth across all 7 locales and hand-off card:** No fixed hand-off percentage (`99%`, `50%`, `100%`, `{pct}`), no `"full history"` claim, no claim of zero setup or mid-turn movement or same-account hand-off, no pace warning on providers other than Claude Code, and no implied token resale. `handoff-drive.ts` suppresses `pctText` (`""`) on the limit-bound meter (`toLimit`).
- **Scope and regressions:** `git diff --stat origin/main...HEAD` confirms zero modifications to hero, docked marks, routes, header, artifacts panel, tools section, pricing band, or official provider logo SVGs; Hetzner stays on `#fff` with no `filter`.
- **Tests and gates:** `npm test` passes 8 files / 211 tests; CI `build` is green; `scripts/gates.mjs` only added stricter checks (no thresholds lowered).

Nits: `src/home/cards/handoff-drive.ts:19` JSDoc comment still mentions `"History kept"` even though `atLimit` is now `"Checkpoint kept"`.
