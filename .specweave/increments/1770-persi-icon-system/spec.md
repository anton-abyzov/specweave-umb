# Persi icon system: assistant, Skills and project marks

## Problem

On December 10, 2026 the owner looked at the Persi sidebar and said the icons "are overlapping" and "not the best in class": the personal assistant and Skills look alike, and projects show plain letter tiles. The audit (`reports/icon-system-proposal.html`) found:

- The personal assistant has three glyphs. Its sidebar row draws the stored project icon (the owner's is lucide `sparkles`, amber; the default is `concierge-bell`, violet). The command palette, the offer row, the setup form and the legacy sidebar hardcode `ConciergeBellIcon`. Settings "Persi" and the Quick ask target hardcode `SparklesIcon`.
- Skills has two glyphs, and one of them is the assistant's: `SparklesIcon` in the composer trigger, the project settings "Open skills" button and the skill card badge; `WandSparklesIcon` in Settings.
- A project with no chosen icon and no repository logo shows two mono letters stretched with `textLength` on a 14% tint (`ProjectMonogram.tsx`). Of the six projects in the screenshot only fortnite-3js holds a logo file, and the resolver already finds it.
- The Library's Artifacts row uses `SparklesIcon` while the thread header uses `ShapesIcon` for the same thing.
- Two timeline rows still draw the SpecWithCode-era blue tile (`StudioWordmark`).

The top-left logo needs no work: `origin/main` already draws the approved per/si wordmark (#1515); the screenshot is the installed 1.1.70 build.

## Scope

In (web and desktop, `apps/web`):
- A `PersiGlyph` glyph: a fitted small cut of the E-rise icon (prompt, front of the rising ring, one body) with no tile, written by a generator script like the wordmark.
- The personal assistant draws `PersiGlyph` on every surface that today draws a bell or a sparkle for it.
- Skills uses lucide `GraduationCapIcon` on all five surfaces.
- The project letter tile is redrawn: white sans letters on a diagonal gradient of the project's colour, for automatic and chosen letters alike.
- Library Artifacts row uses `ShapesIcon`; the two timeline rows use `PersiGlyph`.
- The before and after page as a Persi report.

Out: the app icon and the per/si wordmark (approved, unchanged); the iPhone, Android and Expo apps (they draw the assistant natively); new stored icon kinds or contract changes; widening the server's logo lookup (no listed project would gain a logo); machine icons, Design, Mods and the other duplicate glyphs listed in the report as not changed.

## Acceptance Criteria

- [x] AC-01: `PersiGlyph` renders the prompt, one ring sweep and one body on a 16 unit grid, in three tones (brand with a gold body, brand with a lavender body, one colour), with no id collision when drawn twice on a page, and is written by `scripts/brand/persi-glyph.mjs` whose `--check` passes.
- [x] AC-02: A personal assistant project whose stored icon is lucide `sparkles` or `concierge-bell` draws `PersiGlyph` in the sidebar, the thread header and the Overview: gold body for `sparkles`, lavender for `concierge-bell`. Any other stored icon, and any project that is not a personal assistant, draws as before. Stored data is not rewritten.
- [x] AC-03: The assistant offer row, the command palette assistant items, the new-assistant form, the legacy sidebar link, the Settings "Persi" area and page, the Quick ask assistant target and the assistant icon chooser draw `PersiGlyph`; no `ConciergeBellIcon` import remains in `apps/web/src`.
- [x] AC-04: Skills draws `GraduationCapIcon` in the Settings area and page, the composer Skills trigger, the project settings "Open skills" button and the skill card badge; `WandSparklesIcon` is no longer imported, and `GraduationCapIcon` has no other meaning in `apps/web/src`.
- [x] AC-05: `ProjectMonogram` draws white sans letters (weight 600, no `textLength` stretching) on a diagonal gradient of the project's colour; the letters and the colour per project are unchanged (`projectIdentity.test.ts` passes untouched), and recolouring an automatic tile keeps the same style.
- [x] AC-09: Every existing project that shows an automatic two-letter tile gets the new tile on every machine as soon as that machine runs the build, with no stored data rewritten: the tile is drawn on read from the synced title, so it is the same on each machine. A project with a chosen Lucide icon, emoji, letters or image keeps its choice (chosen letters keep their text and colour and take the new style). The sidebar project list is shown before and after.
- [x] AC-06: The Library Artifacts row draws `ShapesIcon`, and `V2LifecycleRow` and the timeline's `studio-code` icon draw `PersiGlyph`.
- [x] AC-07: A headless screenshot of the real sidebar on a private data folder, light and dark, shows the assistant mark, the new tiles and the wordmark; it is saved in `reports/`.
- [x] AC-08: The PR is reviewed on the Review track, the web typecheck and the changed tests pass, PR Gate is green and the PR is merged.

## Approach

1. `scripts/brand/persi-glyph.mjs` holds the geometry (from the kit's fitted 32 px cut, `final-icon/source/small.py`, refit to 16 units: larger prompt, one sweep, one body) and writes `apps/web/src/components/PersiGlyph.tsx`. The ring is cut back around the prompt and the body with a mask; ids come from `useId`. Brand colours are the kit's header mark colours as literals, as `PersiWordmark` does.
2. `packages/shared/src/assistantIcon.ts` gains `assistantMarkBody(icon)`: `sparkles` gives gold, `concierge-bell` gives lavender, anything else null. `ProjectFavicon` and `AssistantIconGlyph` call it for personal assistant projects (`isPersonalAssistantProject`), before the lucide branch. This is a redraw on read, the route `projectIconLegacy.ts` already takes; two assistants stay distinct because the body colour differs and `distinctAssistantIconPlan` is untouched.
3. Replace the hardcoded bells and sparkles for the assistant, and the Skills glyphs.
4. `ProjectMonogram`: gradient tile from the colour's swatch, white letters in the UI sans. Add tile classes to `projectIconColors.ts` (already exempt from the palette guard).
5. Fixture or private-home screenshot, review, PR, merge.

Rejected: a new stored icon kind (touches contracts, Swift, Kotlin and wire fixtures for a look that can be drawn on read); an abstract identicon per project (loses the letters people read); AI-generated project icons (raster is blurry at 16 px and does not follow the theme, as 1072, 1090 and 1284 found); scaling the 1024 master down (the kit's rule is fitted cuts).

Risks: the gold body on a light ground needs its deep edge to hold; white letters on yellow and lime are weaker than on the other colours, so the gradient ends dark. iPhone keeps its own glyph until a follow-up.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Assistant mark → the E-rise prompt with ring and body, no tile (the owner asked for a mark tied to the E-rise icon and the gold "si").
- D-02 Skills glyph → lucide `GraduationCapIcon` (unused elsewhere; a skill is something the agent has learned). Reversible in one constant per surface.
- D-03 Project tiles → letters kept, gradient added; no identicon.
- D-04 `sparkles` and `concierge-bell` are both drawn as the mark for assistants; other chosen assistant icons are kept.
- D-05 Native apps are a follow-up.
- D-06 Existing projects are updated by redrawing the automatic tile on read, not by writing an icon into each project (owner, December 11, 2026: "update all the existing ones where we have just two letters"). Nothing a user picked or uploaded is touched, and no migration runs.
### Open
- none

## Tasks

### T-01 PersiGlyph generator and component
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/scripts/brand/persi-glyph.mjs, repositories/anton-abyzov/specwithcode/apps/web/src/components/PersiGlyph.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/PersiGlyph.test.tsx] | Test: cd repositories/anton-abyzov/specwithcode && node scripts/brand/persi-glyph.mjs --check && node node_modules/vite-plus/bin/vp test run apps/web/src/components/PersiGlyph.test.tsx

### T-02 Assistant draws the mark everywhere
- AC: AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/packages/shared/src/assistantIcon.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/assistantIcon.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProjectFavicon.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProjectFavicon.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/AssistantIconChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/AssistantOfferRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectCreation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/LegacySidebarAssistantLinks.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsSidebarNav.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/quickAsk/QuickAskLayout.tsx] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/ProjectFavicon.test.tsx packages/shared/src/assistantIcon.test.ts

### T-03 Skills glyph and stray sparkles
- AC: AC-04, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsSidebarNav.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerSkillsPopover.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/V2LifecycleRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/iconSystem.guard.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/iconSystem.guard.test.ts

### T-04 Project letter tile
- AC: AC-05, AC-09 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/ProjectMonogram.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProjectMonogram.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/projectIconColors.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/ProjectMonogram.test.tsx apps/web/src/projectIdentity.test.ts apps/web/src/components/settings/ProjectIconPickerPanel.test.tsx apps/web/src/designTokens.guard.test.ts

### T-05 Screenshot, review, PR and merge
- AC: AC-07, AC-08 | Files: [.specweave/increments/1770-persi-icon-system/reports/] | Test: gh pr view --repo anton-abyzov/specwithcode 1770-persi-icon-system --json state --jq .state
