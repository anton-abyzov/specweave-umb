<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/persi-site base=9555ad48d9bb513f617884a4b6b805992484a579 head=1e52116496f39b35151bc612cb2532e7fa969079 at=2026-12-10T22:52:04.344Z -->
# Review: 1763-persi-dev-home-apple-style
Verdict: fix first

Reviewed commit: `1e52116496f39b35151bc612cb2532e7fa969079` (`home-apple-scroll`, PR #11 in `anton-abyzov/persi-site`, base `origin/main` at `9555ad4`) on December 10, 2026.
Reviewer: `gemini-4-neon` (Antigravity, Google family).

## Summary

The scroll story architecture, unit test suite (`npm test`: 70/70 passed), prototype sync reproducibility, provider logo integrity (all 13 SVGs match `origin/main` and `tests/logos.sha256.json`), and card copy truthfulness are solid. However, commit `1e52116` has two blocking visual and readability defects verified directly against the rendered screenshots and quality gates report: 21 rendered-pixel WCAG AA contrast failures across the panels and mobile `machines` copy, and calm-mode docked panels riding directly over fixed orbit bodies, constellation nodes, and sliced provider labels.

## Verified Passing Checks

- **Tests**: `npm test` (`vitest run`) passed 70/70 tests across 2 files (`tests/site.test.ts` and companion suite).
- **Generated files**: Re-running the transform logic of `scripts/sync-home-design.mjs` in read-only mode against `/Users/anton/.specwithcode/m4/evidence/persi-brand/home-layout/prototype` matched `src/home/engine.js`, `src/home/design.css`, `src/home/reference.html`, and `src/home/design.json` byte-for-byte.
- **Provider logos**: `git diff 9555ad4..1e52116 -- public/home/assets/logos` is empty; all 13 SVGs match `tests/logos.sha256.json`, including `deepseek.svg`. `deepseek.svg` carries no CSS filter or plate.
- **Display tracking & translucent fallback**: `.copy h1` and `.copy h2` compute `-0.02em` tracking (`src/home/design.css:331-332`); `prefers-reduced-transparency: reduce` and `prefers-contrast: more` fall back to solid `var(--ac-bg)` with `backdrop-filter: none` (`src/home/cards/scene-cards.css:142-148`).
- **Fixed-frame `?t=` safety**: `parseT` (`src/home/fixedFrame.ts:11-16`) rejects negative, non-numeric, scientific notation, and out-of-range values; `start.ts:91,98` passes `{ search: "" }` to `startStage` and skips `holdFixedFrame` in calm mode.
- **Card copy truthfulness**: All five new app panels (`src/home/cards/SceneCards.tsx`, `src/home/cards/scene-drive.ts`) match Persi features and clearly display the `"Recreated from the app, example data"` caption.

## BLOCKING Findings

1. **[high] 21 rendered-pixel WCAG AA contrast failures across the panels and mobile `machines` copy**
   - `repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css:57` (`.sc-role.is-now`): `color: var(--wv-warn)` on `color-mix(in srgb, var(--wv-warn) 15%, transparent)` inside `.sc-row.is-sel` falls below 4.5:1 even on solid `--ac-bg` (4.09:1 dark, 4.20:1 light) and renders at 3.70:1 (`"Now"`, 1440 dark), 3.99:1 (`"Now"`, 390 dark), and 3.54:1 (`"Now · fallback 1"`, 1440 and 390 dark).
   - `repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css:43` (`.appcard .sc-search`): `color: var(--ac-faint)` renders at 2.51:1 (1440 light), 2.46:1 (390 light), and 3.23:1 (1440 dark).
   - `repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css:126,129,130`: `92%` / `94%` / `97%` translucent panel backgrounds let bright sky and clouds bleed through, pulling small text below 4.5:1 across `coordinator` (`"$0"` at 4.23:1), `handover` (`"Claude Opus 5.5"` at 4.41:1, `"at its limit"` at 4.46:1), and `assistant` (`"Monthly on the 3rd..."` at 4.31:1, `"3"` at 4.31:1, `"1m"` / `"now"` at 3.27:1, `"Active"` at 4.15:1, `"On request"` at 4.25:1).
   - `repositories/anton-abyzov/persi-site/src/home/design.css:510,512`: On `390x844` light theme, `.motion .copy::before` (`inset: -10vh -45vw -5vh`) and `.stage__scrim` (fading out after `36%`) end above the bottom of the tall `machines` copy block, dropping the footnote (`"Hetzner is the only cloud supported today..."`) to 3.35:1 over the dark purple nebula.
   - Confirmed by the gates run against `1e52116` (`.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/GATES.md:115,124-144`). Note: an uncommitted working-tree edit to `src/home/cards/scene-cards.css` is already in progress on M5 for the panel rules, but it does not fix the `390` light `machines` copy veil in `src/home/design.css:510,512`.

2. **[high] Calm-mode (`prefers-reduced-motion: reduce`) docked panels scroll over fixed orbit bodies, constellation nodes, and slice provider labels in half**
   - `repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css:105-106`, `repositories/anton-abyzov/persi-site/src/home/cards/drive.ts:116`, and `repositories/anton-abyzov/persi-site/src/home/engine.js:398`: In calm mode, the five docked `<figure class="beat__cards" data-place="dock">` stay in scrolling section flow (`position: absolute; right: 0; bottom: 2.5vh`) while `.stage` stays `position: fixed` and `engine.js` only runs `draw()` on beat changes, never while scrolling inside a section.
   - As a visitor scrolls inside any calm section, the panel rides up over the fixed constellation and orbits without `blocks()` re-fading colliding labels or nodes, and its `right: 0` alignment places it directly across lower-right bodies.
   - Visually verified in the `1e52116` captures:
     - `.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-models.png`: `ModelsCard` covers the bottom half of the gold-ringed `Claude Code` orb and slices `"Claude Code / Working now"` down to `"Cl"` / `"W"`.
     - `.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-machines.png`: `MachinesCard` covers the active `Cloud VM (Hetzner)` node and buries its `"Cloud VM (Hetzner) / Sleeps when idle"` chip completely.
     - `.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-long-tail.png`: `OpenModelCard` slices `"Codex / Ready"` in half behind its top edge.
     - `.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-handover.png`: `LimitCard` clips the bottom of `Codex`'s gold ring and buries its `"Codex / Continues here"` label.
   - Fix direction: keep docked panels pinned on the stage in calm mode (matching `coordinator` and `assistant`, aligned with `--x: 52vw` and `bottom: 2.5vh`), or give the calm stage explicit clearance and re-evaluate `blocks()` so labels and nodes are never sliced or buried.

## FOLLOW-UP Findings

1. **[medium] All panel `aria-label` descriptions are hidden from screen readers in full-motion mode (and 2 of 7 in calm mode)**
   - `repositories/anton-abyzov/persi-site/src/home/cards/cards.css:80` sets `.motion .beat__cards { display: none; }` on the `<figure role="img" aria-label={set.label}>` (`repositories/anton-abyzov/persi-site/src/home/cards/AppCards.tsx:182-188`).
   - `repositories/anton-abyzov/persi-site/src/home/cards/drive.ts:116` moves every `.cardlayer` (`aria-hidden="true"`) into `.stage` / `.stage-front` (`aria-hidden="true"`, `repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx:224,246`).
   - In default full-motion mode, none of the seven panel descriptions reach assistive technology. Visually hiding `<figure class="beat__cards">` with screen-reader-only clipping instead of `display: none` once its layers mount on the stage exposes each panel summary once without double-announcing.

2. **[medium] Contrast gate in `scripts/gates.mjs` misparses CSS Color 4 `color(srgb ...)` backgrounds and skips `"closing"`**
   - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:541-556`: `rgba()` parses `getComputedStyle(n).backgroundColor` assuming `0..255` channels. For `color-mix(in srgb, ...)` backgrounds, Chrome returns `color(srgb r g b / a)` in `0..1`, which `rgba()` treats as near-black `rgb(0..1, 0..1, 0..1)` and computes bogus `designed` baselines (for example, reporting `designed 7.65:1` for `.sc-role.is-now` when its actual solid contrast was `4.09:1`). Line `561` also matches `designed` by 32-character text prefix (`d.t === r.t`), which collides on duplicate labels.
   - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:531`: `BEAT_IDS.slice(0, -1)` excludes `"closing"`, even though `1e52116` (`repositories/anton-abyzov/persi-site/src/home/design.css:397-402`) removed `"closing"`'s solid `var(--wv-panel)` card and placed it on a radial veil over the day sky.

3. **[medium] Reduced-motion and no-JS gates omit mobile (`390x844`), and the calm panel gate omits overlap and bottom-edge bounds**
   - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:584` (no-JS) and `repositories/anton-abyzov/persi-site/scripts/gates.mjs:603` (reduced motion) only run at `1440x900`.
   - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:652-656` checks `box.top >= 0` on calm panels without checking `box.bottom <= innerHeight`, copy overlap, or stage body/label overlap, which allowed Blocking Finding #2 to pass green.

4. **[low] Minor runtime edge cases in `fixedFrame.ts`, `drive.ts`, and `engine.js`**
   - `repositories/anton-abyzov/persi-site/src/home/fixedFrame.ts:55`: `document.fonts.ready.then(...)` writes `document.documentElement.dataset.fixedT = String(t)` unconditionally even if the visitor already released the hold (`held === false`) before fonts resolved; guard with `if (!held) return;`.
   - `repositories/anton-abyzov/persi-site/src/home/cards/drive.ts:171-178,304`: In calm mode, `rest()` puts all five docked panels into `docked` with alpha `1`, holding `--dock-a: 1.00` globally even on beats with no docked panel (`hero`, `coordinator`, `assistant`, `closing`) and keeping `.readout` permanently hidden.
   - `repositories/anton-abyzov/persi-site/src/home/engine.js:395,398`: `draw()` runs `render(s)` (reading `blocks()`) before `location.frame(s, offsets)` updates panel positions and visibility, creating a 1-frame lag between panel placement and label/machine collision checks (`renderAt` works around this on line `408` by calling `draw()` twice).
