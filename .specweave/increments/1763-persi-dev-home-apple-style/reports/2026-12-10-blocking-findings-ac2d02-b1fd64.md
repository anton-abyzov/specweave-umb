---
title: "BLOCKING Findings"
thread: "thread:delegated-task:command%3Amcp%3A6c136c33-fac0-4b9e-9e09-afac6c03a29b%3Adelegate-task%3Apersi-site-pr11-review-r1"
threadTitle: "persi-site scroll story review"
increment: "1763-persi-dev-home-apple-style"
savedAt: "2026-12-10T22:52:37.289Z"
---

**Verdict: fix first**

Reviewed commit `1e52116496f39b35151bc612cb2532e7fa969079` (`home-apple-scroll`, PR #11 in `anton-abyzov/persi-site`, base `origin/main` at `9555ad4`) on December 10, 2026. Recorded with `specweave review --record` as `gemini-4-neon` (google family) to [review-gemini-4-neon-1.md](file:///Users/anton/Projects/github/specweave-umb/.specweave/increments/1763-persi-dev-home-apple-style/reports/reviews/review-gemini-4-neon-1.md) (source report: [review-gemini.md](file:///Users/anton/Projects/github/specweave-umb/.specweave/increments/1763-persi-dev-home-apple-style/reports/review-gemini.md)).

| Check | Result |
|---|---|
| Unit tests (`npm test`) | Pass (70/70) |
| Prototype sync reproducibility (`sync-home-design.mjs`) | Exact byte match on all 4 generated files |
| Provider logos (`public/home/assets/logos/`) | Unchanged vs `origin/main`, 13/13 match `tests/logos.sha256.json` |
| Display tracking (`-0.02em`), `?t=` safety, card copy truthfulness | Pass |
| Rendered-pixel WCAG AA contrast ([GATES.md](file:///Users/anton/Projects/github/specweave-umb/.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/GATES.md)) | **Fail (21 lines below target)** |
| Calm mode (`prefers-reduced-motion: reduce`) docked panels | **Fail (panels cover orbs and slice labels on 4 beats)** |

![Calm mode Models panel covering Claude Code orb and slicing its label](/Users/anton/.specwithcode/userdata/providers/antigravity/ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32/antigravity-acp/brain/425dbd0c-8985-446a-ba8f-8d7cfc13884b/review-calm-models-overlap.png)

Other inspected calm-mode captures showing the same overlap on `1e52116`:
- [home-1440-reduced-motion-machines.png](file:///Users/anton/Projects/github/specweave-umb/.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-machines.png)
- [home-1440-reduced-motion-long-tail.png](file:///Users/anton/Projects/github/specweave-umb/.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-long-tail.png)
- [home-1440-reduced-motion-handover.png](file:///Users/anton/Projects/github/specweave-umb/.specweave/increments/1763-persi-dev-home-apple-style/reports/gates/home-1440-reduced-motion-handover.png)

### BLOCKING Findings

1. **[high] 21 rendered-pixel WCAG AA contrast failures across the app panels and mobile `machines` copy**
   - [scene-cards.css](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css#L57): `.sc-role.is-now` sets `color: var(--wv-warn)` over a 15% amber tint inside `.sc-row.is-sel`, failing AA even on solid `--ac-bg` (4.09:1 dark, 4.20:1 light) and dropping to 3.70:1 (`"Now"`, 1440 dark), 3.99:1 (`"Now"`, 390 dark), and 3.54:1 (`"Now · fallback 1"`, 1440 and 390 dark).
   - [scene-cards.css](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css#L43): `.appcard .sc-search` uses `color: var(--ac-faint)`, measuring 2.51:1 (1440 light), 2.46:1 (390 light), and 3.23:1 (1440 dark).
   - [scene-cards.css](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css#L126-L130): `92%` / `94%` / `97%` translucent panel backgrounds let bright sky and day clouds pull small text under 4.5:1 across `coordinator` (`"$0"` 4.23:1), `handover` (`"Claude Opus 5.5"` 4.41:1, `"at its limit"` 4.46:1), and `assistant` (`"Monthly on the 3rd..."` 4.31:1, `"3"` 4.31:1, `"1m"` / `"now"` 3.27:1, `"Active"` 4.15:1, `"On request"` 4.25:1).
   - [design.css](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/design.css#L510-L512): On `390x844` light theme, `.motion .copy::before` (`inset: -10vh -45vw -5vh`) and `.stage__scrim` (fading out after `36%`) end above the bottom of the `machines` copy block, dropping its `"Hetzner is the only cloud supported today..."` footnote to 3.35:1 over the dark nebula. (Note: an uncommitted working-tree edit to `scene-cards.css` is already underway on M5 for the panel rules, but it does not fix this mobile copy veil.)

2. **[high] Calm-mode docked panels scroll over fixed orbit bodies, constellation nodes, and slice provider labels in half**
   - [scene-cards.css](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/scene-cards.css#L105-L106), [drive.ts](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/drive.ts#L116), and [engine.js](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/engine.js#L398): In calm mode, the five docked panels stay inside scrolling sections (`position: absolute; right: 0; bottom: 2.5vh`) while `.stage` stays `position: fixed` and `draw()` only runs on beat changes.
   - Scrolling inside a calm section drags the panel up across the fixed scene without `blocks()` re-fading colliding labels or nodes: `models` slices `"Claude Code / Working now"` down to `"Cl"` / `"W"` and covers the active orb; `machines` buries the `Cloud VM (Hetzner)` node and chip; `long-tail` slices `"Codex / Ready"` in half; `handover` clips `Codex`'s gold ring and buries its label. Keeping docked panels pinned on the stage in calm mode (matching `coordinator` and `assistant`, aligned at `--x: 52vw`) or giving the calm stage explicit clearance resolves all four beats.

### FOLLOW-UP Findings

1. **[medium] Panel `aria-label` descriptions are removed from the accessibility tree in full-motion mode (and 2 of 7 in calm mode)**
   - [cards.css](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/cards.css#L80) sets `.motion .beat__cards { display: none; }` on `<figure role="img" aria-label={set.label}>` ([AppCards.tsx](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/AppCards.tsx#L182-L188)), while [drive.ts](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/drive.ts#L116) moves `.cardlayer` (`aria-hidden="true"`) into `.stage` / `.stage-front` (`aria-hidden="true"`, [HomeStory.tsx](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx#L224-L246)). Visually hiding `.beat__cards` with screen-reader-only clipping instead of `display: none` exposes each summary once.

2. **[medium] Contrast gate in `scripts/gates.mjs` misparses CSS Color 4 `color(srgb ...)` backgrounds and skips `"closing"`**
   - [gates.mjs](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/scripts/gates.mjs#L541-L556): `rgba()` parses Chrome's `color(srgb r g b / a)` output from `color-mix()` as `0..255` values (near-black), producing wrong `designed` baselines (e.g. reporting `7.65:1` instead of `4.09:1` for `.sc-role.is-now`). Line `561` also matches `designed` by 32-character text prefix (`d.t === r.t`), which collides on duplicate labels.
   - [gates.mjs](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/scripts/gates.mjs#L531): `BEAT_IDS.slice(0, -1)` skips `"closing"` even though `1e52116` ([design.css](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/design.css#L397-L402)) removed `"closing"`'s solid panel card and placed it on a radial veil over the day sky.

3. **[medium] Reduced-motion and no-JS gates omit mobile (`390x844`), and calm panel checks omit overlap and bottom bounds**
   - [gates.mjs](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/scripts/gates.mjs#L584) (no-JS) and [gates.mjs](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/scripts/gates.mjs#L603) (reduced motion) run only at `1440x900`.
   - [gates.mjs](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/scripts/gates.mjs#L652-L656) checks `box.top >= 0` without checking `box.bottom <= innerHeight`, copy overlap, or stage body/label overlap.

4. **[low] Minor runtime edge cases**
   - [fixedFrame.ts](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/fixedFrame.ts#L55): `document.fonts.ready.then(...)` sets `dataset.fixedT` even if the visitor already released the hold (`held === false`) before fonts settled; guard with `if (!held) return;`.
   - [drive.ts](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/drive.ts#L171-L178) and [drive.ts](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/cards/drive.ts#L304): In calm mode, `rest()` inserts all five docked panels into `docked` with alpha `1`, holding `--dock-a: 1.00` globally even on beats with no docked panel and keeping `.readout` permanently hidden.
   - [engine.js](file:///Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site/src/home/engine.js#L395-L398): `draw()` calls `render(s)` (reading `blocks()`) before `location.frame(s, offsets)` updates panel positions and visibility, creating a 1-frame lag between panel placement and collision fading.
