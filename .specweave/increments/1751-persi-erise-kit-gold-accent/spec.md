# Persi E-rise brand kit and gold accent in Weave

## Problem

On December 9, 2026 the owner accepted the E-rise icon ("fully accepted", `decision_persi_final_icon_and_rebrand.md`) and asked for gold-yellow as the Persi accent across the design system. Today E-rise exists only as comparison files: a 1024 master, a simplified 64 cut, quick 32 and 16 cuts that are not pixel-fitted, and a header mark (`~/.specwithcode/m4/evidence/persi-brand/icon-caret/variants-tilt/files/rise-*`). The desktop, mobile, site and social workers have nothing they can ship: no `.icns`, `.ico`, Icon Composer project, Android layers, favicons, avatars or lockups. Weave (`specweave/design/weave/`) says iris is the only accent and has no gold tokens, and its warn amber (`#8f5400` / `#e8ab3e`, hue 35 to 39 degrees) sits at the same hue as the approved brand gold (`#9A6200` / `#FFC24D`), so gold markers would read as warnings.

## Scope

In:
- A production kit in `~/.specwithcode/m4/evidence/persi-brand/final-icon/` built by one vector generator: macOS (1024 SVG and PNG, `.icns`, Icon Composer `.icon` with light and dark fills), Windows `.ico` (16 to 256), Linux PNGs (16 to 512), iOS (`AppIcon.icon` and full-bleed 1024), Android (adaptive foreground, background, monochrome, legacy mipmaps, Play 512, Expo files, notification), web (favicon `.ico`, 16 and 32 PNG, SVG, apple-touch 180, 192 and 512), Chrome extension 16 to 128, social avatars 1080 and 400 circle-safe, header marks and "persi" lockups for light and dark, pixel-fitted 64, 32 and 16 cuts, a one-colour filled-path silhouette, a contact sheet and a private Dock mock at 48 pt.
- A `repo-drop/` tree that mirrors the app repository's current file names, and a README listing every file and where it goes.
- Gold accent tokens in Weave (light and dark), a measured WCAG contrast table, the iris and gold role rule, README, checksums, the docs-site copy and a version bump, in one specweave PR to `develop`, reviewed on the usual track and merged when required CI is green.
- Hand-off messages with the kit path to the site, home layout, app rebrand and parent threads.

Out: applying the kit inside the app repository (app rebrand thread), changing the app's `brand:rollout` pipeline, the persi-site and home layout pages, renaming any social page or store listing, publishing anything.

## Acceptance Criteria

- [x] AC-01: The kit folder holds every file listed in Scope, all drawn from vector sources by the generator (no generated images in the mark), and its README lists each file, its size and its destination path in the app or site.
- [x] AC-02: The 64, 32 and 16 cuts are drawn on the pixel grid (not downscaled from the master), and a pixel read-back shows the chevron and the underscore as separate shapes, each clear of the ring and the gold body, at 16 and 32 on light and dark grounds.
- [x] AC-03: `.icns` passes `iconutil` round-trip, the `.ico` holds 16, 24, 32, 48, 64, 128 and 256 entries that decode, and the Icon Composer `icon.json` matches the shape of the app's current `assets/prod/app-icon.icon/icon.json`.
- [x] AC-04: The social avatars keep the whole mark, gold body included, inside a circular mask, and the Android foreground keeps it inside the central 66 of 108 dp.
- [x] AC-05: A contact sheet PNG and a Dock mock at 48 pt among real app icons exist in the kit; the Dock mock is marked private.
- [x] AC-06: Weave has light and dark gold accent tokens in `tokens.json` and in every theme block of `weave.css`, the gold is visibly distinct from `wv-warn` in both themes, every allowed text and background pair is measured (4.5:1 text, 3:1 markers and large shapes) in a contrast table, and the README states the rule: iris for primary actions, links and focus; gold for active, selected and highlighted states, badges and markers.
- [x] AC-07: `checksums.json`, `docs-site/src/css/weave.css` and the version are updated, the docs-site copy test passes, and the PR is reviewed (Gemini 4 Neon on Copilot, then Gemini 4 Neon on Gemini CLI) and merged when required CI is green.
- [x] AC-08: The four threads received the kit path before the Weave PR is merged.

## Approach

1. Copy the E generator (`gen.py`, `gen_e.py`, `render.mjs`) from `~/.specwithcode/m4/scratch/2026-12-09-persi-icon-e/` to `~/.specwithcode/m4/scratch/2026-12-09-persi-final-icon/`, add `kit.py` with E-rise's parameters from `tilt.py`, and emit every SVG. Rasterize with headless Chromium at exact pixel sizes. Pack `.ico` with PNG entries in Python, build `.icns` with `iconutil`.
2. Redraw 64, 32 and 16 for E-rise on the pixel grid, following the delivered E cuts, and check them by pixel read-back and nearest-neighbour zoom.
3. Draw a filled-path, one-colour silhouette (outlined prompt, ring with real gaps, bodies) for Android monochrome, notification, iOS tinted and tray use.
4. Build `repo-drop/` with the app's file names, the README, the contact sheet and the Dock mock. Send the hand-off messages.
5. Weave, in a worktree of specweave from `origin/develop`: tokens, CSS (all three theme blocks), README, checksums, docs-site copy, version, contrast table in this increment's `reports/`. PR, review, merge.

Risks: M5 has no Xcode, `ictool` or `actool`, so the `.icon` project cannot be rendered here; the README marks it unverified until the app build compiles it. A deep yellow on light surfaces drifts toward olive; the swatch sheet decides the tone.

## Decisions

### Asked
- D-01 Icon → E-rise (owner, December 9, 2026, `decision_persi_final_icon_and_rebrand.md`).
- D-02 Accent → gold-yellow, not orange; iris stays the primary action colour (owner, December 9, 2026).
### Defaulted (change any before sw-do)
- D-03 Token names follow Weave's convention: `wv-accent`, `wv-accent-strong`, `wv-accent-tint`, `wv-on-accent` (`--wv-*` in CSS), not `--weave-*`.
- D-04 The UI gold is shifted toward yellow (hue about 44 degrees) so it does not read as `wv-warn`; the mark keeps the approved `#FFC24D` body. `wv-warn` is not changed.
- D-05 The `.icon` project is shipped unverified on M5 and marked so; the app build on a Mac with Xcode 26 compiles it.
### Open
- none

## Tasks

### T-01 Kit generator and masters
- AC: AC-01, AC-03, AC-04 | Files: [~/.specwithcode/m4/scratch/2026-12-09-persi-final-icon/kit.py, ~/.specwithcode/m4/evidence/persi-brand/final-icon/] | Test: python3 ~/.specwithcode/m4/scratch/2026-12-09-persi-final-icon/check.py

### T-02 Pixel-fitted small cuts and silhouette
- AC: AC-02 | Files: [~/.specwithcode/m4/scratch/2026-12-09-persi-final-icon/kit.py] | Test: node ~/.specwithcode/m4/scratch/2026-12-09-persi-final-icon/pixelcheck.mjs

### T-03 Repo drop, README, contact sheet, Dock mock, hand-off
- AC: AC-01, AC-05, AC-08 | Files: [~/.specwithcode/m4/evidence/persi-brand/final-icon/README.md] | Test: python3 ~/.specwithcode/m4/scratch/2026-12-09-persi-final-icon/check.py --readme

### T-04 Gold accent in Weave
- AC: AC-06, AC-07 | Files: [repositories/anton-abyzov/specweave/design/weave/tokens.json, repositories/anton-abyzov/specweave/design/weave/weave.css, repositories/anton-abyzov/specweave/design/weave/README.md, repositories/anton-abyzov/specweave/design/weave/checksums.json, repositories/anton-abyzov/specweave/docs-site/src/css/weave.css, .specweave/increments/1751-persi-erise-kit-gold-accent/reports/weave-gold-contrast.md] | Test: npx vitest run docs-site/src/css/__tests__/weave-copy.test.ts
