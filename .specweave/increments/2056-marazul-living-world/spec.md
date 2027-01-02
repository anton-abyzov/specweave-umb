# Marazul solid living world: contact, falls, glass, water, sky, streets, cars, people and speed

## Problem

The owner played the hosted game on December 24, 2026 and still met people and cars that pass into things, water, air and shade that look wrong, streets that feel empty and scripted, toy-like cars, plain police behaviour, and buildings nobody can fall from or break into. Audits on December 25 (notes in `/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/digest/`) found concrete causes at game revision `99f5511`:

- **Shade.** The blocky dark bands at the market are two floors laid at the same height: 2,155 m² under the market hall and 493 m² at the safehouse shed. Covered places receive about 55% of the ambient light they should. Lamps give 78% of the light on the shaded market floor at noon. Clouds cast no shadow: `sunFilter` exists in `src/render/lights.ts` and is never connected.
- **Water.** Nothing connects weather to `ctx.water.storm`, so rain leaves the sea calm. Every splash is drawn twice. Foam is painted on sand that is always under water, with a hard edge 24 m from shore. A fall from 60 m into water does no damage.
- **Contact.** 461 of 674 low hedge pieces have no solid shape, small shore rocks neither. A lying person is an upright cylinder 0.48 m high. A ragdoll does not stop a walking person.
- **People.** Within 60 m a player sees between 0 and 4 people at most of ten typical places at noon, and no officer in front of the precinct. Standing people beyond 22 m freeze. A shot scares nobody beyond 45 m. An officer walked past a man with raised hands for 16 seconds and said he saw nobody.
- **Speed.** One drawn frame costs about 17 to 18 ms of main-thread time and one simulation step about 6.3 ms, against a budget of 16.7 ms for both. three.js refreshes every object on every pass because its `static` flag has no effect with node materials. 111 of 180 awake bodies are props that never moved.
- **Streets.** Roughness varies by about 0.02 across asphalt, concrete and stucco, so they look like plastic. Pavement normals tilt 2.5 degrees where worn asphalt has 10.5. 71 neon and lattice tubes collapse to nothing at sharp corners. Piers hide letters of painted signs.

## Scope

In: the causes above and the areas they belong to, on the existing Marazul game: solid contact, falls and tumbling, breakable materials, sea and shore, sky, cloud, light and shade, street materials, signs and plants, car looks and car behaviour, police tactics, frightened bystanders, everyday street life, frame time and download size, licenses, and the hosted release.

Out: story, missions, enemies, shops, yacht and menus (increment 2038). A new engine. The classic game. The public source repository. Anything with the owner's likeness.

## Acceptance Criteria

- [ ] AC-01: A person cannot enter fences, barriers, railings, hedges, trees, posts, walls, parked or moving cars, boats or other people, standing, sitting or lying, from any direction. A scan of every solid prop kind in all five districts lists no reachable kind without a fitting shape, and the camera never shows the inside of a wall.
- [ ] AC-02: Cars at 5, 15 and 30 m/s stop at, break or bend what they hit, by its material, without passing through, sinking in or climbing walls.
- [ ] AC-03: A person can step or jump off a roof. Damage grows with landing speed and depends on what is hit (ground, car roof, awning, water). The body tumbles freely in every axis, lands by its real pose, and gets up or stays down. At least one roof per city district can be reached on foot.
- [ ] AC-04: Glass, wood, sheet metal, foliage and fabric give way at a stated energy. A shop window or tower pane breaks under a body, a car or a gadget, leaves an opening a person can pass, and stays broken for every player in the room.
- [ ] AC-05: The sea follows the weather and the tide. Waves run up the beach and break there, foam sits where water meets something, wading resists, wakes and waves push swimmers and floating things, and a fall into water hurts from about 12 m.
- [ ] AC-06: Shade is free of bands, leaks and steps in the audited views at noon, dusk, night and rain. Clouds have structure and cast moving shadows on land and sea. Wind moves palms, flags, hair and awnings by an amount you can see.
- [ ] AC-07: Asphalt, pavement, kerbs, grass, sand, walls and signs hold up in a close picture at eye and ground height: wear, repairs, stains, leaves, weeds in gaps, no visible repeat within 20 m, complete lettering.
- [ ] AC-08: Every car model has a believable body, paint, glass, lamps, wheels, cabin and driver at 3 m, by day, night and rain. Traffic keeps distance, signals, yields, parks and reacts to a blocked road.
- [ ] AC-09: Police patrol when nothing happens and act by plan when something does: contact and cover officers, orders before force, accepting surrender, containment, search, waiting for backup, helping a hurt officer, a sensible road block, taking an arrested person away. The player can hear or read what they are doing.
- [ ] AC-10: At ten typical places a player sees at least 12 people within 60 m by day and 6 at night, at least one officer in front of the precinct, and at least 15 kinds of everyday situation in the city. A threat spreads fear outward, people run away from it, hide, help or film, and calm returns.
- [ ] AC-11: On M5 at 2560x1440 on High, the 95th percentile frame time on the fixed route stays under 16.7 ms with the full crowd. The first playable view needs under 80 MB and the whole game under 220 MB, without the story films, which stream on their own.
- [ ] AC-12: Every new file has a recorded license that allows this use. All project checks pass through the checks runner. The tested build is live at https://tidebreak-run.anton-abyzov.workers.dev/ with the classic game and room service still working.

- [ ] AC-13: For the first scenes and nearby people, buildings, cars and props, record which features run in the game and show each with headless captures. Cover photoscanned assets, clearcoat flakes, dynamic reflections, parallax occlusion mapping, translucent leaves, cascaded shadows, simulated ripples, volumetric smoke, heat distortion, sun shafts and per-object motion blur. Identify the build, quality setting, camera and limitations. Keep original designs and the asset ledger.
- [x] AC-14: People answer a push by stumbling, speaking, fleeing or pushing back. They do not choose a path onto a planter, through a flower bed or into the water. Distinguish a forced landing from a step and check how the person recovers.
- [ ] AC-15: The hand vaults, climbs, heavy hit reactions, stops and gestures use motion captured from real people, or the owner accepts the generated clips. The asset ledger names every generated clip as generated. (Taken over from 2017 AC-03 on December 29, 2026.)

## State on December 29, 2026

Read at game commit `a2cf98c2d9` (branch `lane/car-exit`), the release candidate. The live game is the older `4fb9163d68`. Nothing below was accepted or dropped.

| Criterion | State | What is missing or measured |
|---|---|---|
| AC-01 | Failed | Full scan of 185 kinds: `forklift` and `pier_lifebuoy` 4.4 cm deep, limit 3 cm. By the code, the grab rails of the quay ladders have no solid shape. By the notes, arms go 10 to 46 cm into walls while aiming or gesturing. |
| AC-02 | Failed | Hedges stop a car dead instead of giving way. With seed 2, one car at 30 m/s was thrown up 1.61 m by a lamp (limit 1.25 m), measured on an older commit. |
| AC-03 | Partly built | Damage depends on speed only, not on what is hit. No harm from water. Awnings are not solid. No free tumbling after a step off a roof. |
| AC-04 | Unbuilt | `ctx.world.strike` always returns 0. No building glass breaks. |
| AC-05 | Partly built | No tide level and no harm from a fall into water. |
| AC-06 | Partly built | Awnings, flags and hair do not move in the weather's wind. |
| AC-07 | Unproven | No close pictures of all districts and no repeat check. |
| AC-08 | Unproven | No test for following distance, giving way, signals or a blocked road. No current 3 m picture set. |
| AC-09 | Partly built | An arrested person is not taken away. Officers do not wait for backup. |
| AC-10 | Failed | On December 25 only 3 of 10 places reached 12 people at noon, and no officer stood at the precinct. That code has not changed. |
| AC-11 | Failed | First view of the story is about 132 MB, limit 80 MB. The fixed-route frame time was never measured. |
| AC-12 | Failed | Licenses are recorded and all suites pass on the candidate, but the candidate is not live. The live build has one red suite of 37. |
| AC-13 | Unproven | No record links the eleven features to pictures. |
| AC-14 | Met | `check:push`: 862 pushes, no own step into a planter, bed or water. |
| AC-15 | Failed | Taken over from 2017. 39 clips are generated: 6 vaults and climbs, 13 falls and heavy hits, 3 balance clips, 15 gestures and stops, 2 idles. `docs/assets/movement.tsv` calls them recordings. |

Small game fault found on December 29, 2026, also in the live game: pressing enter again while walking to the driver's door puts the player in the back seat. Cause: `#seat` and `#board` in `src/player/control.ts` treat the player's own reserved seat as taken. Next step when work resumes: treat it as free and add a check with two presses.

T-03, T-04, T-08, T-10, T-11, T-13, T-14, T-16 and T-21 were claimed on December 25 and 26. No thread works on them now.

## Approach

Fix causes before adding features. Speed comes first because more people, glass and foam need the room.

1. **Root causes** (small, certain): equal-height floors, cloud shade, storm and tide, double splash, submerged foam, collapsed tubes, hidden letters, frozen people, awake props, surrender ignored, missing solids.
2. **Foundations**: skip unchanged objects between passes, materials with break rules (`ctx.world.stuff`, `ctx.world.strike`), sea level (`ctx.water.level`).
3. **Depth by area**, one owner per folder, each with a headless behaviour check and judged pictures.
4. **Integration**: full checks, fixed-route frame time, two-browser session, license audit, release from an isolated copy.

Every area writes `docs/lanes/<area>.md` with measured numbers and open weaknesses.

Rejected: a denser physics scene for all glass (one collider per pane costs too much, so panes become separate only when struck), baked light (day, night and weather change), replacing the cars with branded or unclear downloads (rights).

Risks: the shared Mac is near full disk and heavily loaded, so timing results need a quiet run. Both Claude accounts in use reset on December 26, 2026.

## Decisions

### Asked
- D-01 More realistic cars, more people and police on the streets, everyday situations → yes (owner, December 25, 2026).
- D-02 Ship each tested improvement to the hosted game → yes (owner, December 25, 2026).
### Defaulted (change any before sw-do)
- D-03 Falls → arcade, no blood. Below 3 m free, about 6 m hurts, above about 12 m on hard ground puts a person down.
- D-04 Cars → improve the existing original models. Outside parts only when CC0 or CC BY and free of brands.
- D-05 Glass → repairs itself when nobody is within 150 m for five minutes.
- D-06 Models for the work → Opus 5.6 for code and Fable 5.2 for art, as in increment 2017.
### Open
- none

## Review

- Reviewer: cross-family
- Depth: deep
- Required: yes

## Tasks

### T-01 Certain root causes
- AC: AC-01, AC-05, AC-06, AC-07, AC-09, AC-10 | Files: tidebreak-run/game/src/world/buildings/**, tidebreak-run/game/src/render/**, tidebreak-run/game/src/water/index.ts, tidebreak-run/game/src/world/streets/shore/**, tidebreak-run/game/src/people/life.ts, tidebreak-run/game/src/ai/**, tidebreak-run/game/src/world/props/** | Test: cd tidebreak-run/game && npm run check:city

### T-02 Contracts for materials, sea level and new roles
- AC: AC-04, AC-05 | Files: tidebreak-run/game/src/core/contracts.ts, tidebreak-run/game/src/net/** | Test: cd tidebreak-run/game && npm run check:core

### T-03 Speed: unchanged objects, passes, step cost, loading
- AC: AC-11 | Files: tidebreak-run/game/src/render/still.ts, tidebreak-run/game/src/render/index.ts, tidebreak-run/game/src/core/loop.ts, tidebreak-run/game/src/world/props/moving/**, tidebreak-run/game/tools/** | Test: cd tidebreak-run/game && npm run check:render

### T-04 Solid contact for bodies, props, cars and camera
- AC: AC-01, AC-02 | Files: tidebreak-run/game/src/people/mover.ts, tidebreak-run/game/src/people/contact.ts, tidebreak-run/game/src/people/ground.ts, tidebreak-run/game/src/player/camera.ts, tidebreak-run/game/src/world/props/**, tidebreak-run/game/tests/contact.check.ts | Test: cd tidebreak-run/game && node --import tsx tests/contact.check.ts

### T-05 Falls, tumbling, roofs
- AC: AC-03 | Files: tidebreak-run/game/src/people/ragdoll.ts, tidebreak-run/game/src/people/air.ts, tidebreak-run/game/src/people/getup.ts, tidebreak-run/game/tests/falls.check.ts | Test: cd tidebreak-run/game && node --import tsx tests/falls.check.ts

### T-06 Breakable materials and glass
- AC: AC-04, AC-02 | Files: tidebreak-run/game/src/world/stuff/**, tidebreak-run/game/src/world/buildings/kit/**, tidebreak-run/game/tests/stuff.check.ts | Test: cd tidebreak-run/game && node --import tsx tests/stuff.check.ts

### T-07 Sea, shore, boats and swimming
- AC: AC-05 | Files: tidebreak-run/game/src/water/**, tidebreak-run/game/src/boats/**, tidebreak-run/game/src/people/swim.ts, tidebreak-run/game/src/world/streets/shore/** | Test: cd tidebreak-run/game && npm run check:water

### T-08 Sky, clouds, light, shade and wind
- AC: AC-06 | Files: tidebreak-run/game/src/render/**, tidebreak-run/game/src/fx/wind.ts | Test: cd tidebreak-run/game && npm run check:render

### T-09 Street materials, signs and plants
- AC: AC-07 | Files: tidebreak-run/game/tools/textures.mjs, tidebreak-run/game/public/textures/**, tidebreak-run/game/src/world/streets/**, tidebreak-run/game/src/world/props/foliage/** | Test: cd tidebreak-run/game && npm run check:city

### T-10 Car looks
- AC: AC-08 | Files: tidebreak-run/game/art/vehicles/**, tidebreak-run/game/public/models/vehicles/**, tidebreak-run/game/src/cars/look/**, tidebreak-run/game/src/cars/visuals.ts | Test: cd tidebreak-run/game && npm run check:models

### T-11 Car feel and traffic
- AC: AC-08, AC-02 | Files: tidebreak-run/game/src/cars/**, tidebreak-run/game/src/ai/traffic.ts, tidebreak-run/game/src/ai/driver.ts, tidebreak-run/game/src/ai/roads.ts | Test: cd tidebreak-run/game && npm run check:cars

### T-12 Police tactics
- AC: AC-09 | Files: tidebreak-run/game/src/ai/officers.ts, tidebreak-run/game/src/ai/patrol.ts, tidebreak-run/game/src/ai/wanted.ts, tidebreak-run/game/src/ai/chaser.ts, tidebreak-run/game/src/ai/share.ts | Test: cd tidebreak-run/game && npm run check:ai

### T-13 Crowd, fear and everyday situations
- AC: AC-10 | Files: tidebreak-run/game/src/ai/crowd.ts, tidebreak-run/game/src/ai/scenes/**, tidebreak-run/game/src/people/actions.ts, tidebreak-run/game/src/people/life.ts, tidebreak-run/game/public/motion/** | Test: cd tidebreak-run/game && npm run check:ai

### T-14 Integration, review, license audit and release
- AC: AC-11, AC-12 | Files: tidebreak-run/game/tests/**, tidebreak-run/game/ASSETS.md, tidebreak-run/game/docs/** | Test: cd tidebreak-run/game && npm run check:all

### T-15 Keep planted shins clear of low obstacles

- AC: AC-01 | Files: tidebreak-run/game/src/people/feet.ts, tidebreak-run/game/src/people/apart.ts, tidebreak-run/game/src/people/service.ts | Test: cd tidebreak-run/game && node --import tsx tests/contact.check.ts pinned,sweep,sill,scan1,scan2

### T-16 Integrate the approved opening cast and check all eleven effects

- AC: AC-13 | Files: tidebreak-run/game/art/people/**, tidebreak-run/game/public/models/people/**, .specweave/increments/2056-marazul-living-world/reports/opening/** | Test: cd tidebreak-run/game && npm run check:models && npm run check:render && npm run check:air && npm run check:water

### T-17 Keep pedestrian footing safe through a push and recovery

- AC: AC-14 | Files: tidebreak-run/game/src/ai/footing.ts, tidebreak-run/game/src/ai/foot.ts, tidebreak-run/game/src/ai/push.ts, tidebreak-run/game/src/people/balance.ts, tidebreak-run/game/src/people/hits.ts | Test: cd tidebreak-run/game && npm run check:push

### T-18 Release the door handle before the seat pose takes over

- AC: AC-08 | Files: tidebreak-run/game/src/people/vehicle.ts | Test: cd tidebreak-run/game && npm run check:seat && TB_SEAT_PLAYERS=1 npm run check:seat

### T-19 Fix pursuit and rescue regressions in the combined street and vehicle build

- AC: AC-05, AC-08, AC-09, AC-12 | Files: tidebreak-run/game/src/ai/rivals/ashore.ts, tidebreak-run/game/src/ai/rivals/sea.ts, tidebreak-run/game/src/ai/rivals/wheels.ts, tidebreak-run/game/src/ai/rivals/law.ts | Test: cd tidebreak-run/game && npm run check:rivals

### T-20 Reduce first-step work and overlap first-screen asset loading

- AC: AC-11 | Files: tidebreak-run/game/src/world/props/solid.ts, tidebreak-run/game/src/world/index.ts, tidebreak-run/game/src/core/game.ts, tidebreak-run/game/src/people/clips.ts, tidebreak-run/game/src/core/assets.ts, tidebreak-run/game/src/cars/manifest.ts, tidebreak-run/game/src/cars/visuals.ts, tidebreak-run/game/src/cars/look/model.ts, tidebreak-run/game/src/people/service.ts, tidebreak-run/game/tests/startup.check.ts | Test: cd tidebreak-run/game && node --import tsx tests/startup.check.ts

### T-21 Warm the title and opening without repeatedly drawing an invisible city

- AC: AC-11, AC-13 | Files: tidebreak-run/game/src/main.ts, tidebreak-run/game/src/render/warm.ts, tidebreak-run/game/src/story/scene/preflight.ts, tidebreak-run/game/src/story/scene/near.ts, tidebreak-run/game/src/story/scene/index.ts, tidebreak-run/game/tests/render.check.ts, tidebreak-run/game/tests/story.check.ts | Test: cd tidebreak-run/game && npm run check:render && npm run check:story

### T-22 Keep the first playable views sharp and separate startup costs from later detail

- AC: AC-11, AC-13 | Files: tidebreak-run/game/src/core/assets.ts, tidebreak-run/game/src/core/startup.ts, tidebreak-run/game/src/core/game.ts, tidebreak-run/game/src/ui/index.ts, tidebreak-run/game/src/render/measure.ts, tidebreak-run/game/src/render/tiers.ts, tidebreak-run/game/src/render/sky/**, tidebreak-run/game/src/render/weather/**, tidebreak-run/game/src/render/shaders/glass.ts, tidebreak-run/game/src/render/upscale.ts, tidebreak-run/game/src/render/post.ts, tidebreak-run/game/src/world/streets/view.ts, tidebreak-run/game/src/debug/api.ts, tidebreak-run/game/src/cars/manifest.ts, tidebreak-run/game/src/cars/look/**, tidebreak-run/game/src/cars/visuals.ts, tidebreak-run/game/src/water/surface/**, tidebreak-run/game/src/world/buildings/kit/mats.ts, tidebreak-run/game/src/world/buildings/districts/meridian/**, tidebreak-run/game/src/story/scene/scenes/title.ts, tidebreak-run/game/tests/startup.check.ts, tidebreak-run/game/tests/people.check.ts, tidebreak-run/game/tests/cloth.check.ts, tidebreak-run/game/src/people/cloth/**, .specweave/increments/2056-marazul-living-world/reports/opening/** | Test: cd tidebreak-run/game && node --import tsx tests/startup.check.ts && npm run check:cloth && npm run check:water && npm run check:render
