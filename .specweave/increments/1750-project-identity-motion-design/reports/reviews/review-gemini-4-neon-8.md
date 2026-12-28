<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=936311364cc1e07bea01fcf7e1d6570048d5d519 head=ee4d49e1fbb45d8d156eabc6605b39407ac78e9c at=2026-12-27T19:06:05.567Z -->
# Review: 1750 Orbit composer footer (T-09, PR #2136) and shipped AC-01..AC-06 audit
Verdict: ship · risk: low · 1 file · 3 findings (0 critical, 0 high, 0 medium, 3 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, reviewing GPT-6.3 Astra / Claude Fable 5.2)

Reviewed `https://github.com/anton-abyzov/persi/pull/2136`, branch `1750-composer-footer`, head `ee4d49e1fbb45d8d156eabc6605b39407ac78e9c` (`origin/main...ee4d49e1fb`, 1 file changed, +49/-0 in `apps/web/src/components/studio/shell/orbit.css`) against `.specweave/increments/1750-project-identity-motion-design/spec.md` (T-09, AC-09 composer-footer half), the worker's `reports/composer-footer/verification.md`, and all 16 before/after screenshots beside it. Read-only inspection from `repositories/anton-abyzov/specwithcode` (`git show` against `origin/main` and `ee4d49e1fb`, no checkout/edit/tests/builds/browsers run because M5 is busy; the scratch clone outside workspace boundaries was denied by the pre-tool path guard).

## Part 1: PR #2136 (`ee4d49e1fbb45d8d156eabc6605b39407ac78e9c`)

### Findings

#### [low] `apps/web/src/components/studio/shell/orbit.css:90-94` non-interactive machine chip responds to `:hover` and softens border under `prefers-contrast: more`

In single-machine projects (`apps/web/src/components/studio/OrchestratorSwitcher.tsx:277-285`), the composer footer renders a plain non-clickable `<span class="project-muted sws-host sws-execution-control machine-chip" data-machine-color="...">` instead of a `<button>`. Because `orbit.css:91` uses `.machine-chip[data-machine-color]:where(:not(:hover, :focus-visible, [data-popup-open]))`, hovering over that static `<span>` jumps `--machine-edge` from `20%` transparent to `72%` (`apps/web/src/index.css:2641`, compounding the pre-existing `index.css:2649` hover background shift), making a non-interactive badge look clickable. Separately, `orbit.css:90-94` applies the 20% border without a `@media (prefers-contrast: more)` guard, unlike `index.css:2743` and `index.css:2808` for machine composer/pane indicators. Text contrast remains AAA (>= 7.47:1 across all 8 hues and 12 palettes), so this does not block shipping.

Smallest fix: gate the rest-border override under `@media (not (prefers-contrast: more))` and restrict `:hover` restoration to `button.machine-chip` (or `:is(button, [role="button"]).machine-chip`).

#### [low] `apps/web/src/components/studio/shell/orbit.css:95-104` saving model label reads stronger than resting model label

At rest, `orbit.css:95-99` mutes `[data-picker-model]` to `var(--muted-foreground)` (5.88:1 light / 7.18:1 dark on default Orbit). While saving (`data-saving="true"`), `:not([data-saving], ...)` stops matching so the label returns to `var(--foreground)` (`apps/web/src/components/chat/ProviderModelPicker.tsx:516`), and `orbit.css:102-104` sets `.sws-model-pick[data-saving="true"]:has([data-model-chip])` to `opacity: 1`, overriding `shell.css:1440` (`opacity: 0.7`) so `ComposerControl`'s `disabled`/`data-disabled` opacity (`0.8`, `ComposerControl.tsx:19`, `index.css:67`) is not double-applied (`0.56`, which drops light foreground below 4.5:1).

This does **not** remove the busy/disabled signal: the chip stays non-interactive (`pointer-events: none`) and its provider mark and usage ring still dim to `0.8`. However, the model text itself jumps *up* in contrast while saving (5.88:1 -> 8.85:1 computed / 8.76:1 Chromium light; 7.18:1 -> 10.58:1 computed / 10.47:1 Chromium dark) instead of dimming. (Keeping `--muted-foreground` at `0.8` opacity would drop light contrast to 3.77:1, so this is a deliberate AA trade-off.) Note also that `.sws-model-pick-unset[data-saving="true"]` (`CoordinatorModelPicker.tsx:408-431`) renders `ComposerControl` without `[data-model-chip]` (`parts` is undefined), so it retains the pre-existing `0.7 * 0.8 = 0.56` double-fade.

Smallest fix: no change required for shipping; if a clearer busy cue is wanted later, add an inline spinner or `aria-busy` state on `ProviderModelPicker`, and optionally target `:has([data-chat-provider-model-picker])` if unset saving should also avoid double-fade.

#### [low] `apps/web/src/components/studio/shell/orbit.css:62-64` wider internal gap shifts narrow wrap cutoff by 4 px

`shell.css:2383` sets `.sws-composer-controls { gap: 2px 2px }`; `orbit.css:62-64` widens `column-gap` to `6px` (+4 px) at all widths. At 1440 px (`>= 40rem`), tightening `.sws-composer .sws-composer-foot` `column-gap` from `10px` to `6px` (`orbit.css:80-82`) saves 12 px across 3 outer gaps minus ~3 px for `--text-compact` on `On M5` (`orbit.css:83-85`), giving `.sws-composer-controls` +9 px (515 px -> 524 px) and clearing the `@container composer-surface (max-width: 520px)` cutoff (`shell.css:4030`) so `Supervised` renders its text label beside both short and long models (`after-light-1440-long.png`, `after-dark-1440-long.png`). At 390 px (`< 40rem`), outer gaps remain `10px`, and all four 390 px before/after captures (`{before,after}-{light,dark}-390-{short,long}.png`) preserve identical row placement: short model keeps `[+][On M5][GPT-6 ring][access]` on row 1 and aside on row 2; long model keeps `[+][On M5][GPT-6.3 Astra (Fast) ring]` on row 1, `[access]` on row 2, and aside on row 3. Only inside a 4 px boundary width where `model-pick + 2px + 28px` barely fit does the access icon wrap to row 2 earlier; with a very long machine name (up to `15rem`) at `>= 40rem`, `--text-compact` (`13px` vs `12px`) can absorb the outer-gap savings.

Smallest fix: none needed; the 4 px spacing gain between model and access controls is intentional and does not break any tested layout.

Nits: when `savedMachineMissing` is true (`OrchestratorSwitcher.tsx:262-264`), the sibling `· Last viewed machine not listed` span stays at `--text-xs` (12 px) next to `.sws-host-name` at `--text-compact` (13 px) on desktop (`orbit.css:83-85`).

### Verification of the 5 review dimensions

1. **Cascade and state preservation**:
   - Sheet order: `index.css:5` imports `shell.css`, `index.css:13` imports `orbit.css`, `index.css:18` imports `ambient.css`; `CoordinatorComposer.tsx:2` imports `composer-foot.css` (component CSS chunk, touches only `.sws-composer-aside { min-height: 28px }` and `@media (width >= 40rem) { .sws-host { margin-block: 2px } }`, zero overlapping properties with `orbit.css`).
   - Focus rings: intact across `.sws-model-pick .sws-model-trigger:focus-visible` (`shell.css:237-242`), `.sws-access-trigger:focus-visible` (`shell.css:2415-2418`), `.sws-access-field:focus-within` (`shell.css:4048-4052`), `Button` (`button.tsx:24`), and `ComposerControl` (`ComposerControl.tsx:19`). Setting `min-height: 28px` on `.sws-access-field` (`orbit.css:66-68`) overrides `height: 24px` (`shell.css:4033`) at `<= 520px`, matching the 28 px `<select>` height (`shell.css:2400`) and vertically centring the icon and `:focus-within` ring.
   - Disabled & `[data-inert]`: `.sws-composer-card[data-inert]` (`shell.css:2158-2167`) is a sibling of `.sws-composer-foot`. Disabled `<select>` is excluded by `select:enabled` (`orbit.css:72`), preserving `shell.css:2441`. Disabled coordinator model picker renders `.sws-model-pick-static` with `ModelBadge` (`CoordinatorModelPicker.tsx:454-470`, no `[data-picker-model]`). Unset coordinator picker (`.sws-model-pick-unset`, `CoordinatorModelPicker.tsx:408-431`) omits `triggerParts`, so `ProviderModelPicker.tsx:534` renders no `[data-picker-model]` and keeps `--primary` (`shell.css:1491-1494`).
   - `data-model-fallback`: `CoordinatorComposer.tsx:414` sets `data-model-fallback=""` on `.sws-composer-foot` whenever `coordinatorFallback !== null` (`ProjectWorkspaceSurface.tsx:2806`); `orbit.css:95` excludes it, keeping `var(--foreground)`.
   - Open popup: `.machine-chip` checks `[data-popup-open]` directly (`orbit.css:91`); `.sws-model-pick` checks `:has([data-popup-open])` (`orbit.css:96`), covering both split-usage and single-trigger `PopoverTrigger`s (`ProviderModelPicker.tsx:616,644,728`) even when focus moves into the portaled popup.
   - Touch (`@media (hover: none)`) & forced colours (`@media (forced-colors: active)`): none of the five `@media (hover: none)` blocks in `shell.css` (`783, 1227, 1946, 3387, 3787`) target footer controls; `pointer-coarse:after:min-h-11` hit targets remain intact; no rule sets `forced-color-adjust: none`, so forced colours apply system tokens cleanly.

2. **Contrast (exact WCAG 2.1 ratios across default Orbit + all 5 built-in themes in light and dark, 12 palettes total)**:
   - Muted model (`--muted-foreground` on `--background`): Orbit light **5.88:1**, Orbit dark **7.18:1**; built-in themes **4.97:1** (`GROVE`/`OCEAN`/`EMBER` light) to **11.75:1** (`STUDIO_CHAT` dark). All pass AA.
   - Machine chip text (`--machine-text` on 7% `--machine-surface` over `--background`, all 8 hues): Orbit light min **8.93:1** (`orange`), Orbit dark min **8.46:1** (`rose`); across all 12 palettes × 8 hues min **7.47:1** (`STUDIO_CHAT` light, `orange`). All pass AAA.
   - Full access hover/focus (`color-mix(in srgb, var(--warning-foreground) 80%, var(--foreground))` on `--accent`): fixes pre-existing AA failures on all 6 light palettes (4.02:1–4.33:1) and `GROVE` dark (4.43:1); every built-in palette now clears AA at **4.86:1** (`GROVE` dark) to **9.44:1** (Orbit dark), with Orbit light at **5.33:1** (rising further once PR #2135's `#9a4f08` warning foreground applies).
   - Saving model (`--foreground` at `0.8` opacity on `--background`): Orbit light **8.85:1** (8.76:1 Chromium), Orbit dark **10.58:1** (10.47:1 Chromium); min **7.04:1** across all 12 palettes.

3. **Selector cost and Electron support**:
   - All three `:has()` anchors (`[data-runtime-mode="full-access"]`, `.sws-model-pick`, `.sws-model-pick[data-saving="true"]`) are small leaf containers inside `.sws-composer-foot` (< 15 descendants; popovers portal out). The composer `<textarea>` lives in sibling `.sws-composer-card`, so typing keystrokes never triggers `:has()` invalidation on these selectors.
   - `apps/desktop/package.json` ships `"electron": "44.10.1"` (Chromium 144+); `:where()`, `:is()`, `:has()`, `:not(:has(...))`, `color-mix(in srgb, ...)`, and `@media (width >= 40rem)` are all natively supported.

4. **Repository rules (`AGENTS.md`, `docs/internals/testing.md`)**:
   - Design tokens only: pass (zero hardcoded hex/rgb values).
   - No AI attribution: pass (all 3 commits authored by `Anton Abyzov <anton.abyzov@gmail.com>`, clean subjects/comments).
   - File size: `orbit.css` is 115 lines (under 1,500; zero lines added to `shell.css` or `index.css`).
   - Testing keep bar: pure CSS visual polish with zero permanent tests added and 16 before/after screenshots + `verification.md` recorded in the increment `reports/composer-footer/`, matching `docs/internals/testing.md`.

---

## Part 2: Shipped increment verification on `origin/main` (AC-01 to AC-06)

Ancestry confirmed on `origin/main` (`aaaa67dabffca9728b307950d01e17835f6ca7a0` prior to #2135 merge `a1e637185a`):
- PR #2127 (project marks, `ecc097bb82b163e9d12f0be8f2e2d41688fb0fb7`): ancestor of `origin/main`.
- PR #2133 (Orbit look and motion, `7e8959e56f88d2487396e897c97a49a79244db7c`): ancestor of `origin/main`.

| AC | Status | Evidence on `origin/main` & spec-vs-code gaps |
| --- | --- | --- |
| AC-01 | Met | `packages/shared/src/projectMark.ts:16-35,107-264` implements the deterministic 6-motif mark preserving the exact 18-colour order (`apps/web/src/projectIconColors.ts:1-18`) and `index * 31 + codePoint` hue hash; `apps/web/src/components/ProjectFavicon.tsx:50,150-159` seeds on `workspaceSettings?.iconSeedTitle ?? title` and renders `<ProjectMonogram shapes={identity.shapes} />` (`apps/web/src/components/ProjectMonogram.tsx:66-114`). |
| AC-02 | Met | `apps/server/src/project/ManagedProjectFolders.ts:749-754` writes `projectMarkSvg(name)` with `data-generator="persi-project-mark"` (`projectMark.ts:267,300`); `apps/server/src/project/ProjectFaviconResolver.ts:79-81,220-232,313-340` honours saved `faviconPath` and `specweave-studio.json` `iconPath` first, then skips app-generated `assets/icon.svg` (<= 4096 B) matching either `GENERATED_MARK` or `LEGACY_GENERATED_ICON` (`projectMark.ts:315-341`). |
| AC-03 | Met | `projectMark()` is pure and memoised (512-entry `markCache`, `projectMark.ts:242-264`), live `<ProjectMonogram>` uses plain SVG shapes with no `<filter>` or `<defs>`/ids (`ProjectMonogram.tsx:30-112`), and 12 screenshots (including 200-project stress grids in light/dark at 1440 and 390 px) are saved in `reports/project-mark/`. **Spec claims more than code:** `Approach` item 4 (`spec.md:45`) and Task T-03 (`spec.md:75`) list `apps/web/tests/project-mark/**` and a row in `docs/operations/checks.md`, neither of which exists on `origin/main` (kept out under the testing keep bar); also the standalone file `projectMarkSvg()` (`projectMark.ts:301`) uses `<clipPath id="tile">` (standalone file only, not live DOM). |
| AC-04 | Met | Preview artifact and captures exist in `reports/preview/` (`persi-design-directions.html`, `directions-{light,dark}-1100.png`, `directions-dark-390.png`), and D-01 is recorded in `spec.md:58` (December 27, 2026) before PR #2133 merged. |
| AC-05 | Met | `apps/web/src/components/studio/shell/toneMotion.ts:18-119` (installed once in `apps/web/src/main.tsx:108`) runs one `MutationObserver` watching `data-tone` and `data-handoff`, moving only `.sws-dot` (`SETTLE` + `.closest(".sws-thread-card")` `LIFT` when `to === "working"`) and `.sws-handoff-badge` (`FADE`) via one-shot `transform`/`opacity` Web Animations, skipping mounts (`from === null`), unchanged values, `prefers-reduced-motion: reduce`, `document.hidden`, and > 40 changes (`orbit.css:59-66` adds the 120 ms dot colour transition). **Spec claims more than code:** `Scope` item 3 (`spec.md:21`) still says "in CSS only" and `Approach` (`spec.md:49`) names `apps/web/src/styles/motion.css`, whereas the shipped motion runs Web Animations in `toneMotion.ts` (matching AC-05 as updated). |
| AC-06 | Met | `apps/web/src/components/studio/shell/shell.css:8-118` moves the default light/dark palette (`html:not([data-theme-id])` / `[data-theme-id=""]`) to Orbit brand neutrals while preserving chosen themes; `orbit.css:7-55` (imported at `apps/web/src/index.css:13`) adds elevation shadows on `.sws-thread-card` and `:where(.sws-composer) > .sws-composer-card`, 32 px rows under `@media (hover: hover)` (keeping 36 px touch rows), and one `--gold` bar on `.sws-side-row[aria-current="page"]::before` with the duplicate `box-shadow` removed in `apps/web/src/styles/ambient.css:123-126`. **Spec claims more than code:** `D-01` (`spec.md:58`) says "three shadow steps" while `orbit.css:7-16` defines two (`--elevation-1`, `--elevation-2`; no `--elevation-3`); `Approach` (`spec.md:49`) still names `apps/web/src/styles/persi.css` instead of `apps/web/src/components/studio/shell/orbit.css`. |

## Delivery recording check

PR #2135 is merged (`a1e637185a9deff26eb79ac897fb5dc7aeb05462`, December 27, 2026 at 19:03:05 UTC), but PR #2136 is still **OPEN** at `ee4d49e1fbb45d8d156eabc6605b39407ac78e9c`. Per instructions, `studio_thread_record_delivery` was **not** called.
