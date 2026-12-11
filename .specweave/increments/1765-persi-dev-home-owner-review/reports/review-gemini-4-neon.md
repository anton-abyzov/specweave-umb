<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/persi-site base=f9fc224d77d9a5c7d059cedc0feb474cea1f4c0d head=633539016939633e84e1826f3ba2f92fe4bedba3 at=2026-12-11T01:40:39.972Z -->
# Review: persi-site PR #13 (wave 4: artifacts, machines, docked hero discs)
Verdict: fix first

- Reviewer: Gemini 4 Neon (Antigravity / Google)
- Increment: `1765-persi-dev-home-owner-review`
- Repository: `repositories/anton-abyzov/persi-site`
- Branch: `wave4-artifacts-machines`
- Head: `633539016939633e84e1826f3ba2f92fe4bedba3`
- Base: `f9fc224` (`origin/main`)

## Scope and Verification Summary

Reviewed the full diff `f9fc224..6335390` across the home stage, docked panels, sync/encode scripts, tests, and quality gates, and verified the production build (`.next`) in headless Chrome (`playwright-core`, `channel: "chrome"`) served via `next start -p 4350` across desktop (`1440x900`, `1280x720`, `1024x768`, `900x700`), phones (`390x844`, `390x720`, `390x664`), dark/light themes, full/reduced-motion/no-JS modes, and `?t=` fixed-frame entry.

Verified clean:
- **Prototype sync reproducibility:** Running `scripts/sync-home-design.mjs` against the prototype and 4K art folders reproduced all 6 generated files under `src/home/` and all 41 files under `public/home/assets` byte-for-byte.
- **Logo hashes and brand rules:** `public/home/assets/logos/hetzner.svg` (2,036 bytes, SHA-256 `6de3e1a1ca77d258e807240d1895f5ac28c4073158a33efeeb288192a6f487a3`) and all 14 files in `public/home/assets/logos/` match `tests/logos.sha256.json`. `.machine__host` sits on `#fff` with no CSS filter.
- **Product claims and copy rules:** Zero user-visible forbidden terms ("SpecWithCode", "formerly", "superintelligence", public share links, video generation). Artifacts filter labels, order, kind names, export formats, and installed-page-as-app semantics match `specwithcode` `origin/main` (`apps/web/src/studio/projectArtifacts.ts`, `ProjectArtifactsLibrary.tsx`, `ShareDialog.tsx`, `office/document.ts`).
- **Gates integrity:** No existing gate in `scripts/gates.mjs` was weakened; `PANELS` rose from 8 to 9, `DOCKED` added `"artifacts"`, `reducedMotion` gained `promptClear`, and `assistantPhone`, `machinesPhone`, and `promptShort` were added.
- **Engine numeric safety and round-trip:** Sweep `t = 0..2250` step 25 across `1440x900`, `390x844`, and `390x720` produced zero `NaN`/`Infinity` values and zero 4xx/5xx responses. Hero disc flight, `?t=` fixed-frame freeze and wheel release, and `artifacts` whiteboard preview open/close/scroll-reverse work cleanly.

---

## BLOCKING

### 1. [high] Docked hero provider discs overlap the calm-mode play prompt text on short phones (`390x720`, `390x664`)
- **Locations:**
  - `repositories/anton-abyzov/persi-site/src/home/home.css:89-96`
  - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:700-721`
- **Problem:** Wave 4 docks six provider discs along the planet's upper shoulders at the opening (`dock: 1`). To keep the reduced-motion play prompt clear of those discs, `src/home/home.css:89-96` lifts `.calm-os.motion .beat--hero .copy` and scales `h1`, but both media queries are restricted to `@media (min-width: 760px)`. The new `promptShort` gate (`scripts/gates.mjs:702`) likewise only tests `[1366, 768]` and `[1280, 720]`, omitting short phone viewports.
- **Observed in headless Chrome (`reducedMotion: "reduce"`):** At first paint, the Copilot and OpenAI docked discs sit directly on top of `"Paused because Reduce motion is on."` in both dark and light themes:
  - `390x720` (dark and light): `promptBottom = 559px`, `minDiscTop = 539px` (`-20px` overlap; 2 discs intersecting text).
  - `390x664` (iPhone Safari viewport height, dark): `promptBottom = 509px`, `minDiscTop = 489px` (`-20px` overlap; 2 discs intersecting text).
  - `390x740`: `promptBottom = 563px`, `minDiscTop = 557px` (`-5px` overlap).
  - (Full motion at `390x720` and `390x664` clears the discs by `+48px` because `.foot` is shorter than `.motion-prompt`; `390x844` calm clears by `+85px`.)
- **Impact:** First-paint hero text is physically obscured on short phones and real iPhones in Safari (`390x664`) when Reduce Motion is active. (Distinct from the accepted `800x600` desktop prompt-row wrap.)
- **Fix:** Add a short-phone calm hero rule under `@media (max-width: 759px) and (max-height: 759px)` in `src/home/home.css` (tighter top offset, vertical spacing, or headline clamp) so `.motion-prompt` clears the top docked discs, and include `[390, 720]` and `[390, 664]` in `scripts/gates.mjs:702`.

### 2. [high] Lengthened Machines footnote makes the docked Machines panel cover the copy at rest on `390x720` phones
- **Locations:**
  - `repositories/anton-abyzov/persi-site/src/home/design.json:776`
  - `repositories/anton-abyzov/persi-site/src/home/cards/drive.ts:151`
  - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:356`
  - `repositories/anton-abyzov/persi-site/scripts/gates.mjs:658-675`
- **Problem:** Wave 4 appended `"Subscriptions shown are examples of your own sign-ins."` to `machines.copy.foot` (`src/home/design.json:776`), growing the `machines` `.copy` block on `390px` phones to `copyBottom = 501px`. On phones, docked panel zoom is derived solely from viewport width (`(width * 0.92) / 440` at `src/home/cards/drive.ts:151`) with no viewport-height cap (unlike desktop's height cap at `drive.ts:144`), placing the docked Machines panel at `cardTop = 472px` on `390x720`.
- **Observed in headless Chrome (`390x720`, full motion):** At the Machines section's resting stop (`u = 140`, `opacity = 1.00` for both `.copy` and `.appcard`), the docked panel overlaps `.copy` by `29px` (`copyBottom = 501px`, `cardTop = 472px`), cutting across and hiding the last two lines of the footnote (`"the VM. Machine names are examples. Subscriptions shown are examples of your own sign-ins."`). `scripts/gates.mjs` missed this because the docked-panel copy-clearance gate (`scripts/gates.mjs:356`) only runs at `1440x900` and `390x844`, and `machinesPhone` (`scripts/gates.mjs:658`) only checks machine chips across `off = 40..120`, before the panel reaches rest at `140`.
- **Impact:** At full rest on `390x720` (an active phone gate viewport in wave 4), the Machines panel obscures the newly added footnote copy. (Distinct from the accepted caveat that the panel covers lower machine *nodes* at the stop on phones.)
- **Fix:** Cap mobile docked panel zoom by available height below `.copy` (or tighten `.beat--machines` mobile copy/panel spacing below `840px` height) so the resting panel clears `copy.bottom` on `390x720`, and add `390x720` to the docked-panel copy-clearance check in `scripts/gates.mjs`.

---

## FOLLOW-UP

### 3. [medium] Docked panels exit upward on phones (`-leave * 8vh`), crossing the `artifacts` footnote while still opaque
- **Locations:**
  - `repositories/anton-abyzov/persi-site/src/home/cards/drive.ts:252` (compare `drive.ts:21` and `drive.ts:301`)
- **Problem:** In `dock()`, `const y = (1 - enter) * (mobile ? 10 : 12) - leave * 8 + drift;` lifts docked panels upward by `8vh` (`~58px` at `720px`) during `out0..out1` even on phones, overtaking `.copy` (which lifts only `~14px`). By contrast, `assistant`/`coordinator` explicitly drop downward on phones (`+ leave * (mobile ? 6 : -10)` at `drive.ts:301`).
- **Observed in headless Chrome (`390x720`, full motion):** The new `artifacts` panel clears its copy at rest (`gap = +17px` at `u = 95`, `+9px` at `u = 140`), but during exit (`u = 145..170`) rises directly over `"Panel recreated from the app's Artifacts tab with example files. Sheets export to .xlsx."`: `gap = -12px` at `u = 150` (`opacity: 0.80`), `-29px` at `u = 155` (`opacity: 0.60`), and `-34px` at `u = 160` (`opacity: 0.40`). On `machines`, the resting `-29px` overlap deepens to `-60px` (`out+5`) and `-77px` (`out+10`).
- **Fix:** Drop docked panels downward on phones when leaving (for example, `mobile ? leave * 6 : -leave * 8`) so exiting panels move away from the copy.

### 4. [low] `.sa-tile.is-down` press class is toggled in JS and unit-tested, but has no CSS rule
- **Locations:**
  - `repositories/anton-abyzov/persi-site/src/home/cards/scene-drive.ts:232`
  - `repositories/anton-abyzov/persi-site/src/home/cards/artifacts.css:42-45`
  - `repositories/anton-abyzov/persi-site/tests/site.test.ts:841`
- **Problem:** `scene-drive.ts:232` toggles `is-down` on the whiteboard `.sa-tile` during the click press window (`artifactsAt(a).pressed`), and `tests/site.test.ts:841` asserts `pressed: true` at `0.27`. However, no stylesheet in `src/` matches `.sa-tile.is-down` (only `.ac-btn.is-down` at `cards.css:34` and `.sc-primary.is-down` at `scene-cards.css:14`). Verified at runtime at `u = 100`: the tile has `class="sa-tile is-sel is-down"` with `transform: none` and `box-shadow: none`, so clicking the tile produces no visual press state on the tile itself.
- **Fix:** Add a `.sa-tile.is-down .sa-thumb` (or `.sa-tile.is-down`) press style in `src/home/cards/artifacts.css`, or remove the dead `is-down` class toggle.

### 5. [low] No-JS desktop `artifacts` section attaches an inaccurate `alt` to the empty sky still and announces the Artifacts tab twice
- **Locations:**
  - `repositories/anton-abyzov/persi-site/src/home/design.json:1121`
  - `repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx:172-175`
  - `repositories/anton-abyzov/persi-site/src/home/cards/AppCards.tsx:164`
- **Problem:** `public/home/assets/stills/artifacts-1440.jpg` shows only the day sky and a dimmed Persi star (no Artifacts tab), yet `design.json:1121` describes the Artifacts tab and all 8 kinds in `artifacts.alt`. On desktop without JavaScript (`1440px`, verified in Playwright), `HomeStory.tsx:172-175` exposes both `<img alt={beat.alt}>` and `<figure class="beat__cards" role="img" aria-label={BEAT_CARDS.artifacts.label}>` (`AppCards.tsx:164`), causing screen readers to announce a false description of the sky still immediately followed by the same 8-item Artifacts tab summary.
- **Fix:** Keep `artifacts.alt` accurate to the sky still (or hide `.beat--artifacts .beat__still` from AT when `<BeatCards>` is rendered in no-JS desktop), while preserving the combined description in `.beat__alt` for motion mode.

---

## Nits

1. `repositories/anton-abyzov/persi-site/tests/site.test.ts:845`: `expect(artifactsAt(0.6)).toEqual(artifactsAt(0.6))` calls `artifactsAt` with the same input twice back-to-back; invoking a different value (such as `0.9`) between the two calls would better verify purity against hidden state.
2. `repositories/anton-abyzov/persi-site/src/home/stage.css:9` vs `repositories/anton-abyzov/persi-site/src/home/home.css:103`: `.motion .body.body--docked:not(.body--slot) .body__disc` and `.has-orb.motion .body:not(.body--slot) .body__disc` have equal specificity `(0, 5, 0)` and rely on `stage.css` loading after `home.css` (holds in the current build, but fragile to chunk order).
