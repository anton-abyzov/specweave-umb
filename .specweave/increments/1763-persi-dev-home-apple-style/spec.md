# persi.dev home: Apple-style scroll story

## Problem

The owner asked on December 10, 2026 for an Apple-style scroll on https://persi.dev: it opens on the Persi logo as a planet, and as you scroll the explanation changes on the left while planets, orbits and feature graphics change on the right, in one pinned animation, like his four reference videos. Today the hero opens on a large copy card with the planet pushed to the side, five of the middle sections (machines, models, harnesses, long tail, hand-off) show only the orbit scene with no product UI, DeepSeek is easy to miss, and the cards and type lack the finish of the references.

## Scope

In: the opening of the scroll story, product UI cards for the five middle sections, a clear DeepSeek mention, Apple-style finish (translucent cards with a solid fallback, display tracking), a `?t=` hook for fixed headless frames, evidence. Optional: a scroll-scrubbed generated camera flight on desktop if it passes the gates. Out: inner pages, new copy claims, new provider logos, DNS, accounts.

## Acceptance Criteria

- [ ] AC-01: At scroll 0 with motion on, the Persi planet is the subject of the first frame and the headline and download buttons are visible; scrolling moves the planet to the right and the explanation takes the left.
- [ ] AC-02: Each of the machines, models, harnesses, long-tail and hand-off sections shows a recreated product UI card in the pinned stage, and the same card in the no-JavaScript and reduced-motion pages.
- [ ] AC-03: DeepSeek is named in visible copy and shown with its official logo file, unchanged.
- [ ] AC-04: Cards are translucent with a solid fallback under `prefers-reduced-transparency`, display type has -0.02em tracking, and `/?t=<number>` renders the stage at that scroll position.
- [ ] AC-05: `npm test`, lint, typecheck, build and `scripts/gates.mjs` pass; mobile Lighthouse performance stays at 90 or more; no layout shift on stage start.
- [ ] AC-06: A headless scroll recording with motion on and before and after frames are in `reports/`, with a credit log of any Higgsfield job.

## Approach

The scroll engine and its data come from the prototype in `~/.specwithcode/m4/evidence/persi-brand/home-layout/prototype` through `scripts/sync-home-design.mjs`; site-only code lives in `src/home/` and `src/views/HomeStory.tsx`. Cards follow the existing recreated panels in `src/home/cards/`. Skills: apple-design, impeccable, scroll-world, scrollcraft-layout. Risks: page weight and LCP on phones, measured by the gates; a generated flight is dropped if it fails them.

## Decisions

### Asked
- D-01 Higgsfield top image and video models at 4K for this page → approved (owner, December 10, 2026)
- D-02 Build the scroll story now with apple-design, impeccable and scroll-world → yes (owner through the coordinator, December 10, 2026)
### Defaulted (change any before sw-do)
- D-03 The first frame keeps the headline and buttons visible at scroll 0, with the planet as the subject, instead of an empty opening (reversible)
- D-04 A generated camera flight is desktop only and optional; the layered stage stays the base (reversible)
### Open
- none

## Tasks

### T-01 Opening on the planet
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/src/home, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/scripts/sync-home-design.mjs, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-02 Product UI cards for five sections and DeepSeek
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/persi-site/src/home/cards, repositories/anton-abyzov/persi-site/src/home, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-03 Finish and the fixed-frame hook
- AC: AC-04 | Files: repositories/anton-abyzov/persi-site/src/home, repositories/anton-abyzov/persi-site/src/views, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-04 Gates and evidence
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/persi-site/scripts/gates.mjs, .specweave/increments/1763-persi-dev-home-apple-style/reports | Test: npm --prefix repositories/anton-abyzov/persi-site run build
