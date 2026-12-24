# Tidebreak Run integrated visual upgrade

## Problem

Materials look flat and disconnected in play. The cited clip shows wet road reflections, façade depth and grounded illumination.

## Scope

Improve the existing original game. Preserve both entrances, map, controls, camera, sound, recovery, free roam and shared mission rules. Publish one tested build.

## Acceptance Criteria

- [ ] AC-01 Streets have textured wear, uneven gloss, reflected surroundings and grounded shadows.
- [ ] AC-02 The district shows detailed buildings, wind-responsive palms, layered clouds and rolling ocean with shoreline foam, in motion at normal and close distances.
- [ ] AC-03 Both entrances and the bank have visibly layered materials and lighting.
- [ ] AC-04 Close and chase views show more natural runner surfaces and facial detail.
- [ ] AC-05 Record matched views and frame timing, teach keyboard and gamepad actions, exercise the full street sequence, repeat solo and co-op missions, deploy and compare hosted files.
- [ ] AC-06 Simulate jump, occupancy, door timing, boarding, driving, impacts, stopping and exit on the host.
- [ ] AC-07 Show articulated vehicles, localized dents and reacting street objects.
- [ ] AC-08 Animate jumps, occupant displacement and recovery, seating and stepping out.

## Approach

Use the reference as a qualitative comparison. Derive surface response from scans, wetness, lighting and local detail. Measure both software and higher quality rendering where possible.

## Decisions

Stay on the existing host and in the shared folder. No commits, social publishing or imported game assets.

## Tasks

### T-01 World lighting, road and integration
- AC: AC-01 | Files: tidebreak-run/public/world.js, tidebreak-run/public/street.js, tidebreak-run/public/art/finishes, tidebreak-run/public/art/credits.txt, tidebreak-run/server.mjs | Test: node --check tidebreak-run/public/world.js

### T-02 District
- AC: AC-02 | Files: tidebreak-run/public/district.js, tidebreak-run/public/art/district | Test: node --check tidebreak-run/public/district.js

### T-03 Entry and bank
- AC: AC-03 | Files: tidebreak-run/public/approach.js, tidebreak-run/public/interior.js | Test: node --check tidebreak-run/public/approach.js

### T-04 Runners
- AC: AC-04 | Files: tidebreak-run/public/runner.js, tidebreak-run/public/art/runner-sources.txt, tidebreak-run/public/art/runner.glb, tidebreak-run/public/art/runner-teal.glb | Test: node --check tidebreak-run/public/runner.js

### T-05 Verify and release
- AC: AC-05 | Files: tidebreak-run/build.mjs, tidebreak-run/verify-live.mjs | Test: npm --prefix tidebreak-run run build

### T-06 Shared street simulation
- AC: AC-06 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/traffic.js, tidebreak-run/street-check.mjs | Test: node --check tidebreak-run/engine.mjs

### T-07 Articulated vehicles and objects
- AC: AC-07 | Files: tidebreak-run/public/vehicles.js | Test: node --check tidebreak-run/public/vehicles.js

### T-08 Connected movement
- AC: AC-08 | Files: tidebreak-run/public/pose.js, tidebreak-run/public/boarding.js | Test: node --check tidebreak-run/public/boarding.js

### T-09 Controls, guide and gameplay verification
- AC: AC-05 | Files: tidebreak-run/public/controls.js, tidebreak-run/public/game.js, tidebreak-run/public/index.html, tidebreak-run/public/style.css, tidebreak-run/public/map.js, tidebreak-run/portable.mjs | Test: node --check tidebreak-run/public/game.js

### T-10 Palm grove, sky and ocean
- AC: AC-02 | Files: tidebreak-run/public/district.js, tidebreak-run/public/world.js, tidebreak-run/public/coast.js, tidebreak-run/public/art/finishes, tidebreak-run/public/art/district, tidebreak-run/public/art/credits.txt | Test: node --check tidebreak-run/public/coast.js

### T-11 Roam handoff checks
- AC: AC-06 | Files: tidebreak-run/public/world.js, tidebreak-run/public/game.js, tidebreak-run/public/sound.js, tidebreak-run/public/index.html | Test: node --check tidebreak-run/public/game.js

### T-12 Controller, camera, bodywork and review corrections
- AC: AC-07 | Files: tidebreak-run/public/controls.js, tidebreak-run/public/game.js, tidebreak-run/public/style.css, tidebreak-run/public/orbit.js, tidebreak-run/public/street.js, tidebreak-run/public/index.html, tidebreak-run/public/world.js, tidebreak-run/public/boarding.js, tidebreak-run/engine.mjs, tidebreak-run/street-check.mjs | Test: node tidebreak-run/street-check.mjs

### T-13 Street-first launch and Bank Plaza
- AC: AC-05 | Files: tidebreak-run/public/approach.js, tidebreak-run/public/runner.js, tidebreak-run/public/controls.js, tidebreak-run/public/style.css, tidebreak-run/public/game.js, tidebreak-run/public/map.js, tidebreak-run/public/index.html, tidebreak-run/public/world.js | Test: node --check tidebreak-run/public/game.js

Default to a standalone street session. Preserve valid invitations, expose explicit AI heist, human co-op and return to street. Support wired pad feedback, remapping, map alternatives and focus recovery. Match the reported plaza view to check palms, glass, character and lighting.

### T-14 Camera-relative analog movement and runner detail
- AC: AC-04 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/controls.js, tidebreak-run/public/orbit.js, tidebreak-run/public/game.js, tidebreak-run/public/runner.js, tidebreak-run/public/pose.js, tidebreak-run/public/world.js, tidebreak-run/public/index.html | Test: node tidebreak-run/street-check.mjs

Verify physical stick directions where observable, synthetic eight-way displacement, release, view rotation, steering, remapping and reconnect. Inspect portrait detail and transitions.
