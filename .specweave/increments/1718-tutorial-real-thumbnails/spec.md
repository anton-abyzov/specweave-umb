# Tutorial thumbnails from real recordings

## Problem

The owner's review of https://spec-weave.com/tutorials/ on December 8, 2026: "the styles of images ... are way, way off." 17 of 22 guide posters are text-only title slides (beige serif or white sans), not the app. The hero stacks three posters so they overlap, cover each other's titles and clip them. The index (`GuideRow`, 168 px side poster), the learning-path rails (220 px poster cards) and the guide pages (plain text lists for Related and Previous/Next) use three different card styles. Evidence: `~/.specwithcode/m4/scratch/2026-12-08-tutorials-thumbs/before/posters-sheet.jpg`.

## Scope

In: one 16:9 thumbnail per published guide, cut from that guide's own recording at its key moment and cropped to the app UI; one `GuideCard` component used on the hub hero, the learning paths, the All guides grid and the guide pages (Related, Previous/Next); the thumbnail as the guide page and docs embed video poster; light and dark mode on the site's Weave tokens; deploy and live check.

Out: re-recording any video; changing `video.poster` (kept for social cards, structured data and the studio-projects verified manifest); the Verified Skill hub.

## Acceptance Criteria

- [ ] AC-01: Every published tutorial has `video.thumbnail`, a first-party 1280x720 JPEG cut from its own recording (no text-only slide), checked by `verify-tutorials.mjs` and the catalogue unit test.
- [ ] AC-02: The hub hero shows three guide cards in a non-overlapping layout with equal radius, shadow and spacing; no title is covered or clipped at 1440 px and 390 px widths.
- [ ] AC-03: Hub path rails, the All guides list and guide-page Related and Previous/Next all render the same `GuideCard`: 16:9 thumbnail, topic label and duration overlaid, chapter count and duration in the meta line, and a hover and focus state.
- [ ] AC-04: The guide page player and `TutorialEmbed` use the thumbnail as the video poster.
- [ ] AC-05: Light and dark mode both read correctly (card surfaces, overlays and text from `--wv-*` tokens); headless screenshots of the live site at desktop and phone widths, light and dark, are saved in this increment's `reports/`.

## Approach

1. Thumbnails: `scripts/tutorial-thumbnails.mjs` reads a crop list (slug, time, crop rectangle) and runs ffmpeg on the hosted MP4 to write `static/video/tutorials/thumbs/<slug>.jpg`. Crops were chosen by reviewing mid-chapter frames of every video; burned-in captions and title cards are excluded.
2. Data: optional `video.thumbnail` in `tutorials.json`; `Tutorial.thumbnail` falls back to `poster` so old entries never break. Validation requires it for every published guide.
3. `src/components/TutorialVideo/GuideCard.tsx` + `guideCard.module.css`: link card, thumbnail with topic chip (top left), optional step number and duration (bottom right), title, optional outcome, meta line "N chapters · m:ss". Hover lifts the card and zooms the image; `:focus-visible` outline.
4. Hub (`src/pages/tutorials.tsx`, `tutorials.module.css`): hero becomes a 3-card mosaic (one large card, two small below) with no overlap; rails and the All guides grid use `GuideCard`; the meta chips stay under each card.
5. Guide page (`GuideBody.tsx`, `guide.module.css`): Related and Previous/Next become `GuideCard` grids; the player poster uses the thumbnail. `TutorialEmbed.tsx` too.

Rejected: replacing `video.poster` files in place (would break the verified studio-projects manifest and change social cards without review); baking the title and duration into the image (not translatable, blurry at small sizes).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Topic label on the thumbnail → the product name (SpecWithCode or SpecWeave CLI), the one label every guide has.
- D-02 Social cards and JSON-LD keep `video.poster` → unchanged this increment.
### Open
- none

## Tasks

### T-01 Cut real thumbnails and add them to the catalogue
- AC: AC-01 | Files: repositories/anton-abyzov/specweave/docs-site/scripts/tutorial-thumbnails.mjs, repositories/anton-abyzov/specweave/docs-site/scripts/tutorial-thumbnails.crops.json, repositories/anton-abyzov/specweave/docs-site/static/video/tutorials/thumbs/, repositories/anton-abyzov/specweave/docs-site/src/data/tutorials.json, repositories/anton-abyzov/specweave/docs-site/src/data/tutorials.ts, repositories/anton-abyzov/specweave/docs-site/scripts/verify-tutorials.mjs, repositories/anton-abyzov/specweave/docs-site/src/data/__tests__/tutorials.test.ts | Test: cd repositories/anton-abyzov/specweave/docs-site && npx vitest run src/data/__tests__/tutorials.test.ts

### T-02 One GuideCard on the hub, its hero and the guide pages
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specweave/docs-site/src/components/TutorialVideo/GuideCard.tsx, repositories/anton-abyzov/specweave/docs-site/src/components/TutorialVideo/guideCard.module.css, repositories/anton-abyzov/specweave/docs-site/src/pages/tutorials.tsx, repositories/anton-abyzov/specweave/docs-site/src/pages/tutorials.module.css, repositories/anton-abyzov/specweave/docs-site/src/components/TutorialVideo/GuideBody.tsx, repositories/anton-abyzov/specweave/docs-site/src/components/TutorialVideo/guide.module.css, repositories/anton-abyzov/specweave/docs-site/src/components/TutorialVideo/TutorialEmbed.tsx, repositories/anton-abyzov/specweave/docs-site/src/components/TutorialVideo/__tests__/GuideCard.test.tsx | Test: cd repositories/anton-abyzov/specweave/docs-site && npx vitest run src/components/TutorialVideo && npx tsc

### T-03 Review, merge, deploy and verify live
- AC: AC-05 | Files: .specweave/increments/1718-tutorial-real-thumbnails/reports/ | Test: node ~/.specwithcode/m4/scratch/2026-12-08-tutorials-thumbs/shots.mjs https://spec-weave.com/tutorials/ after
