# persi.dev hero: the real Earth with providers on their continents

## Problem

The owner reviewed the live hero (increment 1786, a computed fictional planet under a plain night sky) on December 11, 2026. The planet is hard to read, the white grounds under the logos look off and uneven, and the sky lost the "mysterious" nebula he liked before and now looks too simple. He asked for a smoother, cleaner Earth that looks real and shows where the AI race is led from: North America with Claude, OpenAI, Meta and Gemini, China with two or three providers, and the carriers that bring many makers' models (GitHub Copilot, and OpenRouter in place of Ollama) between them.

## Scope

In: the hero's subject and sky on the home page (Earth art, night plate, how the provider marks sit on the Earth and leave it, routes between carriers and makers, the hero's first frame, stills, hero checks), the Devin mark and the review fixes already on PR 20. Out: hero copy and buttons, the orbit story after the opening, the cards, the coordinator and pricing parts of `beats.json`, the app.

## Acceptance Criteria

- [ ] AC-01: The hero's subject is the real Earth: a public-domain NASA map on a sphere in an orthographic view from over the North Pacific, cloudless and smooth, with North America and East Asia both visible; the generator reproduces the shipped image.
- [ ] AC-02: Nine official provider logos lie on the Earth at rest, each on the same flat white disc: Claude, OpenAI, Gemini and Meta on North America sized by weight; DeepSeek, Qwen and Kimi on China; GitHub Copilot on the Pacific off the American coast and OpenRouter in mid-ocean. Ollama and Antigravity are not on the Earth. The logo files are byte-for-byte the shipped ones, with no filter.
- [ ] AC-03: Thin routes join each carrier to the makers whose models it brings, and fade before the marks lift off; no stray pale patches remain on the surface.
- [ ] AC-04: The night sky is the earlier nebula plate with its veils and a little more colour variety, with the real star field kept subtle on top; the headline keeps its contrast.
- [ ] AC-05: On scroll the marks lift off and the story continues unchanged; reduced motion, no JavaScript and the server-rendered first frame all show the Earth with its marks and routes.
- [ ] AC-06: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `scripts/gates.mjs` pass (mobile performance 90 or more, first stylesheet within its budget), with captures at 1440 and 390 in `reports/`.
- [ ] AC-07: The PR is reviewed by Gemini 4 Neon, merged with CI green and deployed; https://persi.dev/ shows the new hero at 1440 and 390 with no console errors, and a before and after is in `reports/`.

## Approach

The hero is generated from the design prototype, so the change is made on the working copy of the prototype (`~/.specwithcode/m4/scratch/2026-12-11-persi-hero/prototype`), synced into the site, and ported to the canonical prototype after the merge.

1. Generator (`scripts/hero-world/` in persi-site): `earth.mjs` replaces `world.mjs` (the surface is NASA's Blue Marble map sampled at a point on the sphere, with computed light and air; the marks' places and the routes), `render.mjs` draws it, `places.mjs` writes places and routes, `sky.mjs` builds the night plate from the painted nebula and its veils. Source maps and plates live in `scripts/hero-world/data/` with a source note.
2. Prototype: `beats.json` (docks for nine marks, `dock.routes`, plane and hero descriptions), `assets/persi.js` (routes in the star's box, fading before lift-off), `assets/stage.css` (one flat white disc under every docked mark), the old dawn and day plates, the footer's art note.
3. Site: sync, `src/views/HomeStory.tsx` and `src/home/home.css` (first frame carries discs and routes), hero assertions in `tests/site.test.ts` and `scripts/gates.mjs`, `README.md`.

The Pacific is drawn 28 degrees narrower than it is, taken from the empty ocean around the date line. In an honest orthographic view both countries are thin strips at the limb; with the narrower ocean both coasts turn towards the viewer and every land keeps its true shape. This is stated in the README and the star's note.

Rejected: country outlines or tints for the United States and China (a border line through East Asia is a political statement the hero does not need; the logo clusters do the highlighting), painted pale grounds (what the owner called off), live WebGL, image generation, the old foreground crystals (they clash with a real Earth).

Risks: the canonical prototype has the site thread's unmerged machines changes; port three-way and tell that thread about changed strings.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Meta stays on North America: Persi ships the `muse` driver (Muse Code, Meta's agent) → default, as the owner named Meta
- D-02 Devin is not on the Earth: the owner's newest list does not name it and it is not a carrier of many makers' models; it keeps its official mark in the middle orbit → default, one line in `earth.mjs` puts it on the Pacific
- D-03 Antigravity and Ollama leave the Earth and stay in their orbits → as asked
- D-04 The Pacific is drawn narrower (see Approach) → default, reversible by `SQUEEZE = 0`
- D-05 No country outlines → default
- D-06 No spend: public-domain map, the existing nebula plate, computed light → default
### Open
- none

## Tasks

### T-01 Earth, routes and sky generator
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/persi-site/scripts/hero-world/earth.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/render.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/places.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/sky.mjs, repositories/anton-abyzov/persi-site/scripts/hero-world/data | Test: cd repositories/anton-abyzov/persi-site && node scripts/hero-world/render.mjs /tmp/1794-earth.webp && cmp /tmp/1794-earth.webp public/home/assets/layers/hero/star-core.webp

### T-02 Hero in the prototype and the site
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/persi-site/src/home/design.json, repositories/anton-abyzov/persi-site/src/home/engine.js, repositories/anton-abyzov/persi-site/src/home/stage.css, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/public/home/assets | Test: cd repositories/anton-abyzov/persi-site && npm test

### T-03 Hero checks, gates and captures
- AC: AC-06 | Files: repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/scripts/gates.mjs, repositories/anton-abyzov/persi-site/README.md, .specweave/increments/1794-persi-hero-real-earth/reports | Test: test -s .specweave/increments/1794-persi-hero-real-earth/reports/gates/GATES.md

### T-04 Review, merge, deploy and verify live
- AC: AC-07 | Files: .specweave/increments/1794-persi-hero-real-earth/reports | Test: curl -fsS https://persi.dev/ | grep -q "Blue Marble" && test -s .specweave/increments/1794-persi-hero-real-earth/reports/before-after-1440.jpg
