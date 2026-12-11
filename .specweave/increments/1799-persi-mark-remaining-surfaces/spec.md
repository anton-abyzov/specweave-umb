# Persi mark on the remaining surfaces: Apple Watch, Live Activity banner, dev and nightly icon kits

## Problem

The owner asked on December 11, 2026 that every place the app draws the Persi mark use the official logo with its gold planet. The sidebar header was fixed in `anton-abyzov/specwithcode` #1561. An audit of every surface (web, desktop, iPhone, Android, Expo, Chrome extension) found three that still differ:

- Apple Watch: `apps/ios/Watch/StateMark.swift` draws a tile with only the prompt (">" and "_"): no orbit, no moon, no gold planet. It is the Home corner logo (`Watch/HomeView.swift:43`) and the session mark (`Watch/SessionView.swift:66`). `apps/ios/WatchWidgets/TalkComplication.swift` (`TalkGlyph`) draws the same bare prompt on the watch face.
- Expo Live Activity lock-screen banner: `apps/mobile/src/widgets/AgentActivity.tsx` (`renderLogo` at lines 276 and 321) draws the one-colour template image `StudioMark`, although the banner is not a system-tinted surface.
- Dev and nightly icon kits: `assets/dev/*` and `assets/nightly/*` still hold the earlier chevron art on a blue tile. Dev runs and nightly builds show it in the dock, taskbar, tray, favicons, the Expo dev and preview app icons and Android splash icons (`apps/mobile/assets/android-splash-icon-dev.png`, `-nightly.png`). Production is unaffected.

## Scope

In: the watch state mark and complication, the Live Activity banner logo, and dev and nightly icon kits drawn from the Persi masters.

Out: surfaces that are one colour on purpose and stay so (Android notification small icons and the themed launcher layer, the Dynamic Island and widget template image, the mono glyph in rows of single-colour icons), the "Persi (Violet)" assistant icon, the production icon kit, the wordmark, persi.dev.

## Acceptance Criteria

- [ ] AC-01: In the ready, heard and thinking phases `StateMark` draws the Persi mark on its tile: the prompt, the tilted orbit, the moon and a gold planet (#FFC24D), with geometry taken from `assets/brand/persi-mark-dark.svg`. The thinking animation, the level bars (talking, listening) and the needs-you state keep working, and Reduce Motion still stops the motion.
- [ ] AC-02: At the Home corner size (under 44 pt) the mark stays legible: screenshots of the watch Home and Session screens show the orbit and the gold planet, and no part is clipped by the tile.
- [ ] AC-03: `TalkGlyph` draws the one-colour Persi silhouette (prompt, orbit, moon, planet) in the face's tint in the circular, rectangular and corner complication families. It stays one colour, because the watch face tints complications.
- [ ] AC-04: The Live Activity lock-screen banner shows the two-tone mark with the gold planet in light and dark appearance, from an image set that `scripts/brand/persi-mark.mjs` generates. The Dynamic Island keeps its tinted template image.
- [ ] AC-05: The dev and nightly kits (`assets/dev`, `assets/nightly`, their `app-icon.icon` projects, the Expo dev and preview splash icons) show the Persi mark with the gold planet, each still told apart from production at dock size. `node scripts/brand/persi-wordmark.mjs --check` passes and no generator can write the earlier chevron over them.
- [ ] AC-06: The production kit, every one-colour surface listed under Out and the header mark are byte-identical before and after, except files this increment names.

## Approach

1. Watch (T-01, T-02). Port the outlines of `assets/brand/persi-mark-dark.svg` into `StateMark` as normalised paths (a generated Swift file from `scripts/brand/persi-mark.mjs`, so the watch cannot drift from the masters). Draw orbit, moon and planet behind the animated prompt; the prompt's underscore keeps its cursor animation. `TalkGlyph` uses the same outlines with `.foreground`.
2. Live Activity banner (T-03). `scripts/brand/persi-mark.mjs` writes a second, original-rendering image set with light and dark variants; `apps/mobile/plugins/withWidgetLogoAsset.cjs` copies it; `AgentActivity.tsx` uses it for the banner only, with a frame that matches the mark's aspect.
3. Dev and nightly kits (T-04). Decision D-01 picks how they are drawn. Then lift `generatorLock` in `assets/brand/brand.json` only for generators that draw the Persi masters, or retire the earlier ones.

Risks: the watch build and screenshots need Xcode with a watchOS simulator, which M5 does not have (`xcodebuild` reports command line tools only), so T-01 to T-03 run on a Mac that has it. The Expo app's Live Activity needs a development build to see on a phone.

Review: Gemini 4 Neon on Copilot (High) first, then Gemini 4 Neon on Antigravity.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 dev and nightly kit art → the production E-rise icon with a channel treatment drawn in code: a "DEV" or "NIGHTLY" corner ribbon and, for dev, the blueprint grid ground. No new artwork from a designer is needed (reversible: a kit drop replaces the files).
- D-02 watch tile → keep the current gradient tile and halo; add the orbit, moon and planet inside it (reversible).

### Open
- none

## Tasks

### T-01 Watch state mark draws the Persi mark with the gold planet
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/StateMark.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/PersiMarkOutlines.swift, repositories/anton-abyzov/specwithcode/scripts/brand/persi-mark.mjs, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml | Test: build the watch target for a watchOS simulator, then screenshot Home and Session with `frozenAt` set and check the orbit and gold planet

### T-02 Talk complication draws the one-colour Persi silhouette
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/WatchWidgets/TalkComplication.swift, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml | Test: WidgetKit previews of the circular, rectangular and corner families rendered to PNG

### T-03 Live Activity banner uses the two-tone mark
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/brand/persi-mark.mjs, repositories/anton-abyzov/specwithcode/apps/mobile/plugins/withWidgetLogoAsset.cjs, repositories/anton-abyzov/specwithcode/apps/mobile/src/widgets/AgentActivity.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/widgets/AgentActivity.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/assets/widget | Test: `node scripts/brand/persi-wordmark.mjs --check` and the mobile widget unit tests

### T-04 Dev and nightly icon kits drawn from the Persi masters
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/assets/dev, repositories/anton-abyzov/specwithcode/assets/nightly, repositories/anton-abyzov/specwithcode/assets/brand/brand.json, repositories/anton-abyzov/specwithcode/assets/README.md, repositories/anton-abyzov/specwithcode/apps/mobile/assets, repositories/anton-abyzov/specwithcode/scripts, repositories/anton-abyzov/specwithcode/scripts/studio-brand-audit.mjs | Test: render each kit's 1024 px icon and the 16 and 32 px cuts headless and compare by eye with production

### T-05 Nothing else moved
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-brand-audit.mjs | Test: `git diff --stat origin/main` lists only files named in T-01 to T-04; `node scripts/brand/persi-wordmark.mjs --check`
