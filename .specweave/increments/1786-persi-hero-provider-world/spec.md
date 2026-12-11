# persi.dev hero: a provider world under a real sky

## Problem

The owner reviewed the persi.dev hero on December 11, 2026: provider logos sit in small glassy pills in a ring on a glowing purple sphere. They look stuck on, the sphere, nebula and crystals read as generated art, and nothing shows that Claude, OpenAI and Gemini carry more weight than the rest or that Copilot, Antigravity and Ollama aggregate other models. He asked for something natural and realistic, with real physics and a real star map, and no trace of AI sloppiness.

## Scope

In: the hero's subject and sky on the home page (planet art, sky plates, star plane, how the provider marks sit on the planet and leave it, the hero's first frame, stills, hero checks). Out: hero copy and buttons, the coordinator threads, hand-off card, machines section, pricing band, localization (owned by the site thread), new paid spend.

## Acceptance Criteria

- [ ] AC-01: Three directions exist as still mockups inside the real hero frame (provider planet, Polaris star chart, low-orbit view), with the pick and the reason recorded in `reports/`.
- [ ] AC-02: The hero's subject is a planet rendered by a seeded generator (no image model): land for the model makers sized by weight (Claude largest, then OpenAI and Gemini, Meta, the DeepSeek isles), water for the carriers (GitHub Copilot, Antigravity, Ollama), one sun with a terminator, relief shading, bathymetry, cloud shadows and limb air. The generator is in the repository and reproduces the shipped image.
- [ ] AC-03: The sky is the real one: stars to magnitude 6.5 from the Yale Bright Star Catalogue around the north celestial pole, sized by magnitude and coloured by B-V, with the Milky Way on the galactic plane. No nebula, crystal or lens-flare art remains on the home page.
- [ ] AC-04: Eight official provider logos lie on the planet at rest, byte-for-byte the shipped files with no filter, each on a pale natural ground, inside the sphere and clear of the buttons at 1440x900, 1440x720, 1280x720, 390x844, 390x720 and 390x664. On a 390 px phone the three large marks are at least 30 px and the rest at least 22 px.
- [ ] AC-05: On scroll the marks lift off and the story continues unchanged (coordinator, machines, models, harnesses, long tail, hand-off, artifacts, assistant, closing), with the planet as the hub and Persi's sign at its centre once the marks have left.
- [ ] AC-06: Reduced motion (calm), no JavaScript and the server-rendered first frame all show the planet with its marks; the largest paint is still the planet image, served once.
- [ ] AC-07: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `scripts/gates.mjs` pass (mobile performance 90 or more, first stylesheet within its budget), with captures at 1440 and 390 in `reports/`.
- [ ] AC-08: The PR is reviewed by Gemini 4 Neon, merged with CI green and deployed; https://persi.dev/ shows the new hero at 1440 and 390 with no console errors.

## Approach

The hero is generated from the design prototype, so the change is made there and synced. The prototype folder has two writers, so this increment works on a copy (`~/.specwithcode/m4/scratch/2026-12-11-persi-hero/prototype`) and ports its hero diff into the canonical folder at the end, after telling the site thread.

1. Generator (`scripts/hero-world/` in persi-site): `noise.mjs` (seeded simplex, fBm, ridged), `world.mjs` (the surface as a function of a point on the sphere, the places of the marks), `render.mjs` (orthographic ray cast, supersampled), `stars.mjs` (catalogue to star plane), `sky.mjs` (three sky plates), `places.mjs` (mark places for `beats.json`), with the catalogue subset as data.
2. Prototype: `beats.json` (`star.size` and `star.sphere`, `bodies[].dock` as lat, lon, size; hero and closing camera; planes without clouds and foreground), `assets/persi.js` (marks lie on the surface and lift off along the normal; the glyph appears as they leave), `assets/stage.css`, `assets/persi.css`, hero layers and stills.
3. Site: sync, then `src/views/HomeStory.tsx` (first frame carries the marks, no cloud or foreground planes), `src/home/start.ts`, `src/home/home.css`, hero assertions in `tests/site.test.ts` and `scripts/gates.mjs`, `README.md`.

Picked the planet over the star chart and the low-orbit view: it is the only one that carries the owner's land and water idea, keeps logos large, and stays the hub of the scroll story. The star chart's real sky is kept as the planet's background.

Rejected: live WebGL (cost on phones, and a still is enough), image generation for the planet (no control over where the marks' grounds are, and it is what the owner called sloppy), keeping empty cloud and foreground planes (two wasted requests).

Risks: the sync script and the canonical prototype are also being changed by the site thread (machines section); rebase and three-way merge before the PR.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Direction: provider planet with the real sky → picked without asking (reversible; the other two mocks are kept)
- D-02 No image generation and no spend: everything is computed → default
- D-03 Devin is not shown: the app ships no Devin logo and it is not a default agent → default
- D-04 The footer's art note changes from "Sky art made with Nano Banana 3." to a sentence that is true for the new art → default; the site thread is told
### Open
- none

## Tasks

### T-01 Direction mockups and pick
- AC: AC-01 | Files: .specweave/increments/1786-persi-hero-provider-world/reports/directions.md | Test: test -s .specweave/increments/1786-persi-hero-provider-world/reports/directions.md

### T-02 Planet, sky and star generator
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/persi-site/scripts/hero-world/noise.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/world.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/render.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/stars.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/sky.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/places.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/bsc5-north.json, repositories/anton-abyzov/persi-site/scripts/hero-world/README.md | Test: cd repositories/anton-abyzov/persi-site && npm test

### T-03 Hero in the prototype and the site
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/persi-site/src/home/design.json, repositories/anton-abyzov/persi-site/src/home/engine.js, repositories/anton-abyzov/persi-site/src/home/design.css, repositories/anton-abyzov/persi-site/src/home/stage.css, repositories/anton-abyzov/persi-site/src/home/reference.html, repositories/anton-abyzov/persi-site/src/home/assets.json, repositories/anton-abyzov/persi-site/public/home/assets, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/home/start.ts, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/scripts/sync-home-design.mjs, repositories/anton-abyzov/persi-site/README.md | Test: cd repositories/anton-abyzov/persi-site && npm run typecheck && npm run lint && npm test

### T-04 Hero checks, gates and captures
- AC: AC-07 | Files: repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/scripts/gates.mjs, .specweave/increments/1786-persi-hero-provider-world/reports | Test: cd repositories/anton-abyzov/persi-site && npm run build && node scripts/gates.mjs out-gates

### T-05 Review, merge, deploy, verify live
- AC: AC-08 | Files: .specweave/increments/1786-persi-hero-provider-world/reports | Test: curl -sI https://persi.dev/ | head -1
