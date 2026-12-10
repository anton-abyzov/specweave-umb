# persi.dev home: 4K scene art and visible motion

## Problem

The owner still sees no animation on https://persi.dev and finds the scene not rich enough (December 10, 2026). Two causes, both measured:

- His Mac has Reduce motion on, so the page gives him the calm stage (his screenshot shows the play icon in the header). Nothing on the page says the animation exists.
- The scene art is low resolution: the star is a 640 px image shown at up to 750 CSS px, the sky plates are 2400 px wide, and provider logos sit on flat white discs.

## Scope

In: a visible "play the animation" prompt when Reduce motion paused it; the star, sky plates, crystals and provider orbs re-rendered at 4K with Higgsfield (Nano Banana 3, existing art as reference), official logos untouched on top; Apple-style type and motion polish from the `apple-design` and `impeccable` skills; evidence. Out: UI cards in the five middle sections, a generated camera fly-through video (scroll-world), copy changes.

## Acceptance Criteria

- [ ] AC-01: With Reduce motion on and no saved choice, the hero shows a visible control that starts the full animation, and it is absent in full motion.
- [ ] AC-02: The star source is at least 1600 px and Lighthouse reports no `image-size-responsive` failure on the home page.
- [ ] AC-03: Sky plates and the foreground are delivered from 4K sources, sized for 2x screens, and each provider body sits on a rendered orb with its official logo file unchanged.
- [ ] AC-04: `npm test`, lint, typecheck, build and `scripts/gates.mjs` pass; mobile Lighthouse performance stays at 90 or more in full and calm modes.
- [ ] AC-05: Before and after screenshots and a headless scroll recording are in `reports/`, with a credit log of every Higgsfield job.

## Approach

Art is generated in `~/.specwithcode/m4/scratch/2026-12-10-persi-4k/` and only delivered WebP and AVIF files enter the repository through `scripts/sync-home-design.mjs` (an override folder for planes, asserted). Code changes are in `src/home/` and `src/views/HomeStory.tsx`. Risk: page weight; budgets are measured by the gates.

## Decisions

### Asked
- D-01 Higgsfield top image models at 4K for this page → approved (owner, December 10, 2026)
### Defaulted (change any before sw-do)
- D-02 Reduce motion keeps the calm stage and gains a visible play control, instead of forcing full motion on visitors who asked for less (reversible)
### Open
- none

## Tasks

### T-01 Play control when Reduce motion paused the animation
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/src/home/motionScript.ts, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/scripts/gates.mjs | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-02 4K scene art
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/persi-site/scripts/sync-home-design.mjs, repositories/anton-abyzov/persi-site/public/home/assets, repositories/anton-abyzov/persi-site/src/home | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-03 Gates and evidence
- AC: AC-04, AC-05 | Files: .specweave/increments/1760-persi-home-4k-art-motion/reports | Test: npm --prefix repositories/anton-abyzov/persi-site run build
