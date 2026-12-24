# Tidebreak Run realism rebuild: five-area city, real physics, new characters

## Problem

The owner played the current game and rejected its look and feel (December 24, 2026): models and textures are weak, running looks wrong, movement and driving are not physical, the car turns into a boat, and one short street plus a bay is not a city. The code confirms it. `engine.mjs` moves everything with hand-written 2D rules, the renderer is a forward WebGL pass with baked reflections, characters have 24 bones and two gaits, and the map is one straight road.

## Scope

In: a new client and room server in `tidebreak-run/game/`, an original city called Marazul with five districts, a physics engine, motion-captured movement, new vehicles, boats, people, police, combat gadgets, a heist with several ways to win and lose, sound, two-player co-op, and a private local build with the owner's rebuilt head.

Out: social posts, replacing the public hosted game or its public repository before the owner has played this version, real weapons, real brands, real cities and any existing game's content. The current game in `tidebreak-run/` stays untouched and playable.

## Acceptance Criteria

- [x] AC-01: One continuous city without loading screens has five distinct districts (Coral Strip, Meridian, Paint Yard, Old Breakwater, Heron Key) joined by streets, two bridges and a causeway. A car can drive between all five.
- [ ] AC-02: Lamps, neon, vehicles and sky are visibly mirrored in wet streets, glass and water, through day, dusk, night and rain. On M5 at 2560x1440 on High the 95th percentile frame time stays under 16.7 ms on a fixed route through all districts. A lower tier exists for ordinary laptops.
- [ ] AC-03: People walk, run, sprint, start, stop, turn, strafe, vault, swim and get hit with motion captured from real people. Planted feet slide less than 3 cm per step at steady speeds. Hits and falls use a physical ragdoll and a get-up.
- [ ] AC-04: Cars run on suspension, tyre, engine and gearbox physics with believable measured figures (0-100 km/h, 100-0 braking distance, cornering grip). They dent, lose glass and tyres, and fail. A car in deep water floats briefly, floods and sinks. It never becomes a boat.
- [ ] AC-05: Old boats are docked and ride the same waves the player sees (height difference under 5 cm). A person can board, walk on a rocking deck, be shifted by waves, jump off, swim, dive, run out of oxygen and drown or be rescued.
- [x] AC-06: The bank job can be finished solo and by two connected players, by at least three routes. At least ten different failures or traps (for example arrested, downed, locked in the vault, trapped in a sinking car, drowned, loot lost, engine dead, tyres spiked, partner held, boat capsized) can happen, are explained to the player, and have a way back or a clean restart.
- [ ] AC-07: Police see, hear, lose, search for, flank, block and arrest players. Guards, drivers and bystanders react to events. Aiming works from the keyboard alone with target lock, and with mouse, gamepad and touch.
- [ ] AC-08: Every shipped model, texture, motion and sound has a recorded license that allows this use. The public build contains nothing of the owner's likeness. The private local build shows the owner's rebuilt head on a full game character, with a measured landmark fit against the source photos that is better than the December 17 model.

## Approach

Build a new game beside the old one, then let the owner choose when it replaces the public version.

Engine: TypeScript, Vite, three.js 0.188 with WebGPU and TSL shaders (WebGL2 fallback), Rapier 3D physics at a fixed step. One wave function feeds both the water shader and the buoyancy forces. Motion matching picks poses from captured motion on a 53-bone skeleton. A custom car model sits on Rapier rigid bodies.

Structure: one shared context, one typed contract file, one folder per system. Every system starts as a working stub, so each lane can run the whole game from the first hour and only edits its own folder.

Order: first one finished waterfront block (Coral Strip with its pier, a boat, a car, a lead and an officer) that is convincing in motion, then the other districts. People models and movement share one skeleton file and are accepted together on the rendered character. Vehicle models ship a measured manifest that physics reads.

Co-op: each player's browser owns its body and the vehicle it drives. One browser (the host) runs traffic, crowd, police and the mission. A small room server relays state, keeps earned credits and picks a new host when one leaves. The same room code runs in Node and in a Cloudflare Durable Object.

Rejected: Unreal pixel streaming (paid servers, no simple link to play), extending the old engine (2D rules cannot give real physics), server-side physics (cost and delay for a two-player game).

Risks: frame time with five districts (instancing, distance levels, texture compression, a fixed-route benchmark), asset rights (an independent license audit), the Higgsfield account has only 4.98 credits left (Blender and free scans carry the art), and many workers on one machine (a shared lock limits heavy captures).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Where the rebuild lives → `tidebreak-run/game/`, old game untouched until the owner accepts the new one.
- D-02 Look → original city "Marazul", late golden hour into neon night, passing tropical rain.
- D-03 Weapons → invented energy gadgets (pulse, breaker, arc, smoke, EMP). No blood, no real firearms.
- D-04 Public repository and hosted game → not updated in this increment without the owner's go-ahead, because the redesign replaces something people can play today.
- D-05 Owner's head → only in `/Users/anton/.specwithcode/m4/evidence/tidebreak-private-portrait/`, loaded by a local-only route.
- D-06 Models → Claude Opus 5.6 at extra-high effort for systems, Claude Fable 5.2 for models and art (owner, December 24, 2026). This replaces the December 16 preference for Astra on this rebuild.
- D-07 Credits (CR) stay free, earned only by playing, with no cash value.
- D-08 Keep the licence, public leak scan and private fit requirements together in AC-08. The fit requirement was previously AC-09. All three checks remain mandatory. T-15 lists the two project files that load and validate the local model. Only the external folder in D-05 holds the portrait and its source files.

### Open
- none

## Evidence

The [five-district drive](reports/integration/city-drive.log) covered 2,912 metres in one Corsa. The run measured vehicle physics with clear roads. The live High graphics test remains separate under AC-02.

The [side door](reports/integration/side-court.log), [east lobby](reports/integration/east-court.log) and [west lobby](reports/integration/west-court.log) runs at `d306b24` used two full game simulations in one room with traffic, guards and patrols. Both clients recorded `won` and each wallet received 8,000 CR per run. The scripts used normal inputs throughout. The room simulated a 30 ms round trip without loss.

The [solo side](reports/mission/solo.log), [east](reports/mission/front.log) and [west](reports/mission/west.log) runs used isolated roads. A [fourth run](reports/mission/live.log) included Rio and a police response. The [mission tests](reports/integration/accept/mission.log) and [pier test](reports/water/pier.log) exercise recovery from arrest, a held partner, incapacitation, drowning, locked shutters, a sinking car, engine failure, punctured tyres, capsizing and lost bags. A separate [co-op test](reports/integration/accept/net.log) covers retry and driver reconnection during an escape.

## Review

- Reviewer: cross-family
- Depth: deep
- Required: yes

## Tasks

### T-01 Foundation: contracts, layout, loop, capture tool
- AC: AC-01 | Files: tidebreak-run/game/src/core/**, tidebreak-run/game/src/world/layout.ts, tidebreak-run/game/src/main.ts, tidebreak-run/game/tools/capture.mjs, tidebreak-run/game/package.json | Test: cd tidebreak-run/game && npm run check:layout

### T-02 Renderer, sky, weather, reflections, post
- AC: AC-02 | Files: tidebreak-run/game/src/render/** | Test: cd tidebreak-run/game && npm run check:render

### T-03 Water, boats and swimming volumes
- AC: AC-05 | Files: tidebreak-run/game/src/water/**, tidebreak-run/game/src/boats/** | Test: cd tidebreak-run/game && npm run check:water

### T-04 Car physics, damage and driving
- AC: AC-04 | Files: tidebreak-run/game/src/cars/** | Test: cd tidebreak-run/game && npm run check:cars

### T-05 Vehicle and boat models
- AC: AC-04, AC-05 | Files: tidebreak-run/game/art/vehicles/**, tidebreak-run/game/public/models/vehicles/** | Test: cd tidebreak-run/game && npm run check:models

### T-06 People: models, clothes, faces
- AC: AC-03 | Files: tidebreak-run/game/art/people/**, tidebreak-run/game/public/models/people/** | Test: cd tidebreak-run/game && npm run check:models

### T-07 Movement: motion matching, controller, ragdoll, swimming
- AC: AC-03, AC-05 | Files: tidebreak-run/game/src/people/**, tidebreak-run/game/art/motion/**, tidebreak-run/game/public/motion/** | Test: cd tidebreak-run/game && npm run check:people

### T-08 City: streets, ground, props, Paint Yard, Old Breakwater
- AC: AC-01 | Files: tidebreak-run/game/src/world/streets/**, tidebreak-run/game/src/world/props/** | Test: cd tidebreak-run/game && npm run check:city

### T-09 City: buildings, Coral Strip, Meridian, Heron Key, bank
- AC: AC-01, AC-06 | Files: tidebreak-run/game/src/world/buildings/**, tidebreak-run/game/src/world/bank/** | Test: cd tidebreak-run/game && npm run check:city

### T-10 Traffic, crowd, police, guards
- AC: AC-07 | Files: tidebreak-run/game/src/ai/** | Test: cd tidebreak-run/game && npm run check:ai

### T-11 Gadgets, aiming, camera, damage, effects
- AC: AC-07 | Files: tidebreak-run/game/src/combat/**, tidebreak-run/game/src/player/**, tidebreak-run/game/src/fx/** | Test: cd tidebreak-run/game && npm run check:combat

### T-12 Heist, failures, credits
- AC: AC-06 | Files: tidebreak-run/game/src/mission/** | Test: cd tidebreak-run/game && npm run check:mission

### T-13 Co-op rooms
- AC: AC-06 | Files: tidebreak-run/game/src/net/**, tidebreak-run/game/server/** | Test: cd tidebreak-run/game && npm run check:net

### T-14 Interface, controls, sound
- AC: AC-07 | Files: tidebreak-run/game/src/ui/**, tidebreak-run/game/src/audio/** | Test: cd tidebreak-run/game && npm run check:ui

### T-15 Owner's private character
- AC: AC-08 | Files: tidebreak-run/game/tests/private.check.ts, tidebreak-run/game/src/people/looks.ts | Test: cd tidebreak-run/game && npm run check:private

### T-16 Integration, playthroughs, frame time, license audit
- AC: AC-01, AC-02, AC-06, AC-08 | Files: tidebreak-run/game/tests/**, tidebreak-run/game/ASSETS.md | Test: cd tidebreak-run/game && npm run check:all

### T-17 Local launch, privacy and build guide
- AC: AC-06, AC-08 | Files: tidebreak-run/game/tools/dev.mjs, tidebreak-run/game/tools/server.mjs, tidebreak-run/game/vite.config.ts, tidebreak-run/game/README.md, tidebreak-run/game/index.html, tidebreak-run/game/docs/assets/**, tidebreak-run/game/docs/lanes/** | Test: cd tidebreak-run/game && npm run check:private
