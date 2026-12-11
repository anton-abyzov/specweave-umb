<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/persi-site base=f8b92ce07db84dbf5507759fa81007350d7279d9 head=f8b92ce07db84dbf5507759fa81007350d7279d9 at=2026-12-10T23:44:58.625Z -->
# Review: 1763-persi-dev-home-apple-style
Verdict: ship

Reviewed commit: `f8b92ce07db84dbf5507759fa81007350d7279d9` (`origin/main`, PR #11 squash merge in `anton-abyzov/persi-site`), tree-identical to branch head `a2b56d7f947f6d6085aa017a4114a50316f5eda2` (`origin/home-apple-scroll`, `git diff a2b56d7 f8b92ce` is empty), reviewing fixes `0c94959`, `266b28f`, and `a2b56d7` over Round 1 head `1e52116496f39b35151bc612cb2532e7fa969079` on December 10, 2026.
Reviewer: `gemini-4-neon` (Antigravity, Google family), fresh session (Round 2).

## Summary

Both blocking findings from Round 1 are verified fixed in `a2b56d7` / `f8b92ce` and live on `https://persi.dev`, with no new critical or high defects and no weakening of the quality gates. All 21 rendered-pixel WCAG AA contrast failures across panels and the 390 light `machines` copy are resolved, and calm-mode docked panels now rest cleanly on the still stage clear of scene bodies, labels, and scrolling copy across desktop and mobile viewports.

## Verification of Round 1 Blocking Findings

1. **Blocking #1 (21 rendered-pixel WCAG AA contrast failures across panels and 390 light `machines` copy): FIXED**
   - `repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css:43,57,129-131` (`0c94959`): `.appcard .sc-search` now uses `--ac-muted`, `.sc-role.is-now` uses `--ac-ink` with a `--wv-warn` border, and translucent panels use `98%` `--ac-bg` with `blur(24px) saturate(1.6)` while preserving the solid `var(--ac-bg)` fallbacks under `prefers-reduced-transparency: reduce` and `prefers-contrast: more` (lines `145-151`).
   - `repositories/anton-abyzov/persi-site/src/home/cards/cards.css:46-47,63` and `repositories/anton-abyzov/persi-site/src/home/cards/handoff.css:41` (`266b28f`): `.ac-chip` / `.ac-chip--active` mix toward `--ac-ink`, `.ac-group span` uses `--ac-ink`, and `.ho-title em` / `.ho-agent small em` use `--wv-iris-strong`.
   - `repositories/anton-abyzov/persi-site/src/home/design.css:513` (`266b28f`): on phones (`max-width: 759px`), `.motion .copy::before` is now a full-width linear band (`inset: -10vh -45vw -3vh`) synced with `/Users/anton/.specwithcode/m4/evidence/persi-brand/home-layout/prototype/assets/persi.css:245`.
   - Contrast gate integrity (`repositories/anton-abyzov/persi-site/scripts/gates.mjs:306-324,343,565`): not weakened. Parsing CSS Color 4 `color(srgb ...)` fixes Round 1's broken `designed` baseline calculation, and slicing lines into 4 px uncovered columns in `visible()` measures only unoccluded pixels on stacked cards instead of sampling pixels hidden behind the front panel or dropping partially covered lines.
   - Independent headless audit of live `https://persi.dev` (1440x900 and 390x844, dark and light, all 9 beats' copy including `closing`, and all 7 panel groups): 0 gate failures, 0 copy lines below WCAG AA anywhere, and 0 lines in any of the five new docked panels below 4.5:1. The only lines below 4.5:1 on the entire page are pre-existing app-styled elements within their solid baseline (`coordinator` `Mac`/`Windows PC` pills at 4.31:1 vs 4.31:1 solid; `assistant` `.ac-thread time` timestamps at 3.42 to 3.47:1 dark and 2.79 to 2.81:1 light vs 3.63:1 / 2.81:1 solid).

2. **Blocking #2 (Calm-mode docked panels riding over fixed orbit bodies, constellation nodes, and slicing labels): FIXED**
   - `repositories/anton-abyzov/persi-site/src/home/cards/drive.ts:117,172-202,245,258,326` (`a2b56d7`): docked panels now mount onto `.stage` / `.stage-front` in calm mode too, render their finished state (`a = calm ? null : ...`) at the resting stage pose, and yield via `calmClear()` whenever any `.story > section[data-beat] .copy` comes within 12 px on phones while keeping their `blocks()` slot so orbit labels never shift. Removing `rest()` also resolved the Round 1 follow-up edge case where `--dock-a: 1.00` stayed pinned on non-docked calm beats.
   - `repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css:109-111` and `repositories/anton-abyzov/persi-site/src/home/start.ts:58-61`: calm phone sections with docked panels declare `min-height: 150vh` under `html.calm` from first paint (no layout shift), and calm pose draws invoke `set(at)` twice so label collision (`blocks()`) sees the mounted panel on the first render.
   - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:706-764`: new Gate 6b checks all five docked panels at 1440x900 and 390x844 across 7 scroll positions per section for full viewport containment at section top and zero intersection against provider discs, labels, machine chips/nodes, hub labels, star, and copy.
   - Visually verified in `.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-*.png`, `home-390-reduced-motion-*.png`, `/Users/anton/.specwithcode/m4/scratch/2026-12-10-persi-blockers/shots/calm-*.png`, and `.specweave/increments/1763-persi-dev-home-apple-style/reports/live-*.png`.
   - Independently verified on live `https://persi.dev` across 1440x900 (dark and light), 1280x720 (dark), and 390x844 (dark and light) at 11 scroll positions per section: 25 of 25 viewport/theme/section combinations had `restInside: true` and 0 scene or copy overlaps (`shownAt`: 11/11 on desktop, 6 to 7/11 on phones). `coordinator` and `assistant` calm panels at 1440 and 390 also showed 0 copy overlap.

## Additional Verified Checks

- **Provider logos**: `git diff 1e52116..a2b56d7 -- public/home/assets/logos` is empty; all provider SVGs including `deepseek.svg` remain unchanged.
- **Live `?t=` fixed frame and material fallback**: headless check on `https://persi.dev/?t=965` confirmed `data-fixed-t="965"`, `data-beat="models"`, `scrollY: 8685`; `https://persi.dev/` under default dark returned `color(srgb 0.188235 0.188235 0.168627 / 0.98)` with `blur(24px) saturate(1.6)`, and under `prefers-reduced-transparency: reduce` returned solid `rgb(48, 48, 43)` with `backdrop-filter: none`.
- **Gates and verify**: `.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/GATES.md` ends `All gates pass.` (mobile Lighthouse performance 94 across light/dark and full/calm, CLS 0, 0 layout shift on stage start); `.specweave/increments/1763-persi-dev-home-apple-style/reports/verify.md` records `PASS` (`vitest` 89/89, `eslint`, `tsc --noEmit`, `next build`).

## BLOCKING Findings

None.

## FOLLOW-UP Findings

1. **[low] Gate 6b does not assert a minimum `shownAt` count across scroll samples**
   - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:748,759`: `hits` is only populated when `look.shown` is true, and line `759` checks `row.hits.length || !row.rest?.inside || row.samples < 4` without requiring a minimum `row.shownAt` (for example `row.shownAt === row.samples` on desktop or `row.shownAt >= 3` on phones). While `row.rest?.inside` guarantees visibility at the section top and current live values are healthy (`11/11` at 1440 and 1280, `6-7/11` at 390), a future regression that hid panels on all non-top scroll samples would not fail Gate 6b.

Nits: stale 92% comment and two redundant `98%` override lines remain in `repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css:130-133`.
