# Project identity, motion and a sleeker Persi design

## Problem

Anton (December 9, 2026): projects look like "just text", the app needs "a bit more animation" and should feel "even more luxurious", sleeker in the whole design. Reference: an Orca screenshot with illustrated bot avatars, an animated handoff card and a rich status bar (`/Users/anton/.specwithcode/userdata/attachments/project-coordinator-aed6d625-728f-47fa-a2be-fca0b276b965-b979eb69-d5d1-405b-afb2-74c199827dd8.png`), inspiration only.

What the code does today (origin/main `99a32f4a1`):

- A project with no chosen icon and no favicon shows a two-letter monogram on a 14% tint (`apps/web/src/components/ProjectFavicon.tsx:123-156`, `apps/web/src/projectIdentity.ts`). Projects the app creates in a new folder get a second, different generator: a flat coloured square with white initials written to `assets/icon.svg` (`apps/server/src/project/ManagedProjectFolders.ts:357`), which the favicon resolver then serves, so those projects never reach the renderer's default.
- Threads and agents have no identity beyond the provider logo.
- Motion is scattered CSS: 44 keyframes, 25 different durations, no shared tokens, reduced motion handled per component. Nothing animates when a worker starts or finishes or when a thread is handed over.
- The look: warm greys in `shell.css` that disagree with the Weave/Persi palette, 73 distinct shadow values and no elevation scale, 11 to 13 px text almost everywhere, 28 px sidebar rows.
- The window crashes out of memory under heavy load (1748). New visuals must add no store state, no per-frame JavaScript and no work on every shell update.

## Scope

In:

1. Generated default project mark: one shared, deterministic generator (tinted tile, one seeded motif, the existing monogram and hue) drawn live in the renderer and written as the app-created `assets/icon.svg`. App-generated icon files no longer hide the live mark.
2. A designed preview of the full direction (sidebar, thread view, cards, composer footer status, type, spacing, light and dark, motion) and a decision card for Anton.
3. After the pick: shared motion primitives (tone change settle, worker card arrival, handoff state) as one-shot compositor animations, and the restyle as token changes in new CSS files.
4. Optional image-model generation of a project image, only through a route Anton approves on the card.

Out: the Persi mark and top-left lockup (1738, 1740), visible text renames (1740), the window memory fix (1748), iOS and mobile ports of the new mark (later increment; both keep today's monogram and hue, so a project stays recognisable), a stored image icon kind and blob store (needs a capability-gated contract change; only if the image route is approved).

## Acceptance Criteria

- [ ] AC-01: A project with no chosen icon and no favicon shows the generated mark: a tinted tile, one motif picked from the seed, and the same monogram and hue as before (seed `iconSeedTitle ?? title`, no existing project changes colour). The same name always gives the same mark.
- [ ] AC-02: A project the app creates in a new folder writes the same mark to `assets/icon.svg`, tagged as app-generated. Automatic favicon discovery skips app-generated icons (the new tag and the old plain square), so existing app-created projects also show the live mark. A saved favicon, a `specweave-studio.json` iconPath and every other icon file still win.
- [ ] AC-03: The mark costs nothing measurable: a pure, memoised function with no store state, no SVG filters and no `<defs>` ids; a headless fixture with the real `ProjectFavicon` renders 200 projects with no running animations, in light and dark at 1440 and 390 px, with screenshots saved to the increment's `reports/`.
- [ ] AC-04: Anton sees a designed preview of the direction (html_render) and picks on a decision card; the pick is recorded under Decisions before any restyle code lands. The optional image-model project image is skipped: D-01 chose generated marks only, no image model.
- [ ] AC-05: Motion: a status dot settles once when its state changes, the thread card around a dot lifts once when that dot turns to working, and a handover badge fades to its new state, as one-shot compositor animations (transform and opacity) started by one `MutationObserver`. Only dots and handover badges move; rows, bars and labels that carry a tone do not. Nothing animates on mount (a card that mounts already working does not lift), on scroll of history, for an unchanged value, in a hidden window or when more than 40 elements change at once (a reconnect that really changes up to 40 states animates them), and reduced motion shows the final state. A headless fixture, kept out of the repository under the test keep bar, asserts `document.getAnimations()` for each case.
- [ ] AC-06: The restyle from the picked direction lands as the default palette in `shell.css` (brand neutrals) and a new `orbit.css` (elevation scale, one gold bar on the open row in the app's `--gold`, sidebar density); user themes keep working and the theme, boot and contrast tests pass.
- [ ] AC-09: The composer footer follows the Orbit direction (D-01: restyle the composer footer, no new status bar), checked on the real composer in a headless fixture at wide and narrow widths. The default colours held outside CSS (`STUDIO_CODE_*_THEME_COLORS`, which also seeds new custom themes and `html_render` pages, plus the boot splash and the window background that the boot test ties to it) move to the Orbit neutrals together, with their pinned tests. Mobile keeps its own palette (`apps/mobile/src/lib/mobileDefaultPalette.ts`) until it is restyled as a whole.
- [ ] AC-08: Each PR passes required CI, gets a Review-track review with findings settled, and is merged; the scheduled release ships it.

## Approach

Phase 1 (ships first, no contract change):

1. `packages/shared/src/projectMark.ts`: monogram (moved from web), hue index (same hash, same 18-colour order), a 32-bit seed hash, the motif table and `projectMarkShapes(name)` returning plain shape data in a 16 x 16 box; `projectMarkSvg(name)` for the file; `isAppGeneratedProjectIcon(svg)` recognising `data-generator="persi-project-mark"` and the old server square.
2. `apps/web/src/projectIdentity.ts` delegates to it; `ProjectMonogram.tsx` becomes the mark renderer (currentColor, CSS gradient background, a hairline inset, shapes memoised per seed).
3. `ManagedProjectFolders.ts` writes `projectMarkSvg(name)`; `ProjectFaviconResolver.ts` reads `assets/icon.svg` (under 4 KB only) during automatic discovery and skips it when app-generated.
4. A headless fixture with the real component, kept out of the repository under the test keep bar; its screenshots are in `reports/project-mark/`.

Phase 2: preview page from the real baseline (seeded server, headless) and two or three directions that differ on the real conflict: Weave strict (no card shadows, iris only, 120 ms colour transitions) versus Weave with documented app exceptions (elevation, gold marker, motion). Questions on the same card: what "status bar" means (restyle the composer footer status or add a bar), and the image route (Codex `image_generation` on a ChatGPT plan is the only candidate; its billing is unproven).

Phase 3: `apps/web/src/components/studio/shell/toneMotion.ts` and `apps/web/src/components/studio/shell/orbit.css` (new files), small data attributes on existing rows, no lines added to files over 1,500 lines. Sequenced after 1740 for shared files (`base.css`, `SidebarChrome.tsx`).

Rejected: seeding on `logicalProject.id` (the icon would change the day a project is linked); a new `generated` icon kind now (older servers reject unknown kinds on save, and the save fans out to every checkout); illustrated characters as defaults (brand rule: generated images never become the shipped mark or UI; Orca's look is not ours); a React animation library (none in the bundle today, and per-frame JavaScript is what the heap work forbids).

Risks: the motif must read at 16 px (verified on screenshots at 16, 18, 28 and 48 px); the old-square detection must not catch a user's own file (exact structure match only, saved and configured paths bypass it).

## Decisions

### Asked
- D-01 (December 27, 2026) Direction → B, Orbit: brand neutrals, two shadow steps, a gold bar on the active row, 32 px rows, motion for state changes, worker start and handover (user). Status bar → restyle the composer footer, no new bar (user). Project images → generated marks only for now, no image model (user).
### Defaulted (change any before sw-do)
- D-02 Keep the seed, monogram and hue of today's badge and add the motif on top → default, so no project changes colour and iOS and mobile stay recognisable.
- D-03 No new icon kind in Phase 1 → default; a shuffle or style picker needs a capability-gated contract change first.
- D-04 The Persi mark, lockup and text renames stay with 1738 and 1740 → default.
### Open
- none

## Tasks

### T-01 Shared project mark generator and live renderer
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/projectMark.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/projectMark.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/apps/web/src/projectIdentity.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProjectMonogram.tsx | Test: `pnpm --filter @specweave-studio/shared exec vitest run src/projectMark.test.ts && pnpm --filter @specweave-studio/web exec vitest run src/projectIdentity.test.ts`

### T-02 App-created folders use the mark; discovery skips app-generated icons
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedProjectFolders.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedProjectFolders.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFaviconResolver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFaviconResolver.test.ts | Test: `pnpm --filter @specweave-studio/server exec vitest run src/project/ProjectFaviconResolver.test.ts src/project/ManagedProjectFolders.test.ts`

### T-03 Headless fixture and screenshots for the mark
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-mark/**, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: `node apps/web/tests/project-mark/verify.mjs`

### T-04 Direction preview and decision card
- AC: AC-04 | Files: .specweave/increments/1750-project-identity-motion-design/reports/** | Test: html_render page published and the card answered

### T-05 Motion primitives
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/toneMotion.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/toneMotion.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/main.tsx | Test: `pnpm exec vp test run --project unit src/components/studio/shell/toneMotion.test.ts` and the headless orbit fixture

### T-06 Restyle from the picked direction
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/orbit.css, repositories/anton-abyzov/specwithcode/apps/web/src/styles/ambient.css, repositories/anton-abyzov/specwithcode/apps/web/src/index.css | Test: `pnpm exec vp test run --project unit src/themePalette.test.ts src/themeBoot.test.ts`

### T-07 Optional image-model project image
- AC: AC-04 | Files: decided after D-01 | Test: decided after D-01

### T-08 Review, merge and release
- AC: AC-08 | Files: none | Test: `gh pr checks <n>` green and merged

### T-09 Composer footer and the default colours outside CSS
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/orbit.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/composer-foot.css, repositories/anton-abyzov/specwithcode/packages/shared/src/themePalettes.ts, repositories/anton-abyzov/specwithcode/apps/web/index.html, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts | Test: `pnpm exec vp test run --project unit src/themeBoot.test.ts src/themePalette.test.ts` and a headless composer fixture
