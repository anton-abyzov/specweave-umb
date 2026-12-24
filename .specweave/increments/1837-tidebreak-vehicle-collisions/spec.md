# Tidebreak Run vehicle collisions and water entry

## Problem

The cruiser cancels contact velocity, parked cars are scenery and the pier gate cannot yield. Neither seat can see the consequences of a collision on both cars.

## Scope

Authoritative contact, damage, breakaway crossing and water recovery on the shared street. Keep the heist launch, ordinary driving, garage economy, free recovery and mission assistance. Publish the same gameplay to the game-only repository and hosted build.

## Acceptance Criteria

- [x] AC-01 Demonstrate the earlier stop. Measure low, high, head-on and oblique vehicle contacts, relative speed, mass, angular response and friction on the server.
- [x] AC-02 A parked car can move, the patrol retains momentum and returns under control, and both shells visibly carry directional damage. Occupants and suspension react to impact.
- [x] AC-03 Mark a breakaway harbour gate. Slow and solid hits stop, sufficient normal speed breaches it. Preserve access on foot and the scripted launch.
- [x] AC-04 Cars enter waves with displacement, spray, drag and buoyancy. Free tow and timed recovery protect the crew, preserve damage, and permit paid repair using earned CR.
- [x] AC-05 Verify solo and two clients, reconnect, repeat runs, patrol and heist play. Measure shared contact and recovery and save headless footage of the implemented game.
- [x] AC-06 Publish the game-only source, refreshed prompts and ZIP. Compare the release with live gameplay and verify the deployment without restarting the existing M5 session.

## Approach

Use server-side substeps and oriented contact geometry. Share compact body and gate state with the renderer. Reuse panel deformation for other vehicles. Use a wave field and a damped floating body approximation. Keep recovery independent of wallet balance.

## Tasks

### T-01 Vehicle dynamics
- AC: AC-01, AC-02 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/impact.js, tidebreak-run/public/patrol.js, tidebreak-run/patrol-check.mjs, tidebreak-run/impact-check.mjs | Test: measured impulse and patrol checks

### T-02 Visible impact response
- AC: AC-02 | Files: tidebreak-run/public/vehicles.js, tidebreak-run/public/fleet.js, tidebreak-run/public/set-pieces.js, tidebreak-run/public/boarding.js, tidebreak-run/public/world.js | Test: bilateral damage and reaction replay

### T-03 Pier and recovery
- AC: AC-03, AC-04 | Files: tidebreak-run/public/quay.js, tidebreak-run/public/immersion.js, tidebreak-run/public/coast.js, tidebreak-run/public/garage.js, tidebreak-run/public/game.js, tidebreak-run/public/index.html, tidebreak-run/engine.mjs | Test: solid and breakaway contacts, water, tow, repairs

### T-04 Shared verification
- AC: AC-05 | Files: tidebreak-run/collision-play.mjs, tidebreak-run/street-check.mjs, tidebreak-run/crossing-check.mjs, increment reports | Test: solo and paired street and heist, reconnect, filmed evidence

### T-05 Public release
- AC: AC-06 | Files: tidebreak-run/public/prompts.html, isolated game repository, increment reports | Test: install ZIP, compare files and run live checks
