# Tidebreak Run vehicle boarding and street materials

## Problem

The occupied coupe transfer slides across the street. Hand position drifts away from the panel. Parked copies bypass the paint finish, and uniform façades flatten at street level.

## Scope

One continuous street encounter in the existing original game, from approach through boarding to driving and walking. Preserve the heist, co-op rooms, controls, existing assets and free access. Include the visible vehicle fleet and buildings.

## Acceptance Criteria

- [ ] AC-01 A shared host timeline drives the opening door, hand reach, motorist step, balance, recovery and driver seating, including mirrored and ordinary exits.
- [ ] AC-02 The coupe and parked vehicles show detailed finish, glazing and wheel surfaces. The doors follow the hand targets and impact deformation still works.
- [ ] AC-03 The street and bank architecture use correctly scaled brick and concrete relief with recorded provenance, surface variation and shadows.
- [ ] AC-04 Record before and after gameplay, measure render timing, verify synchronized solo and paired runs, publish and check deployed bytes and input sequence.
- [ ] AC-05 Optional Last Light street job starts by explicit input only. Show the script, gates, patrol trigger, time, damage costs, wallet payout, failure and restart to both seats.
- [ ] AC-06 Improve facial response, camera composition and clearance, tyre grip, suspension and impact reaction across the district.

## Approach

Keep the host in charge. Share phase and hinge math in a browser-safe module, blend rig targets against those anchors, and frame the transfer from the open side. Use batched vehicle details and measured material tiling. Compare rendered captures and live runs in the background preview.

## Decisions

Use non-graphic recovery and licensed PBR scans. Preserve the shared folder and leave branches alone. No social, billing or visible browser work.

## Tasks

### T-01 Shared simulation, camera and integration
- AC: AC-01, AC-06 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/world.js, tidebreak-run/public/art/finishes/coast.jpg, tidebreak-run/public/art/finishes/shade.jpg, tidebreak-run/public/transfer.js, tidebreak-run/street-check.mjs | Test: node tidebreak-run/street-check.mjs

### T-02 Human movement
- AC: AC-01, AC-06 | Files: tidebreak-run/public/boarding.js, tidebreak-run/public/pose.js, tidebreak-run/public/runner.js | Test: node --check tidebreak-run/public/boarding.js

### T-03 Fleet detailing
- AC: AC-02 | Files: tidebreak-run/public/street.js, tidebreak-run/public/vehicles.js, tidebreak-run/public/fleet.js | Test: node --check tidebreak-run/public/vehicles.js

### T-04 District masonry
- AC: AC-03 | Files: tidebreak-run/public/district.js, tidebreak-run/public/art/masonry, tidebreak-run/public/masonry.js | Test: node --check tidebreak-run/public/district.js

### T-05 Plaza and lobby materials
- AC: AC-03 | Files: tidebreak-run/public/approach.js, tidebreak-run/public/interior.js, tidebreak-run/public/art/credits.txt | Test: node --check tidebreak-run/public/approach.js

### T-06 Preview, multiplayer and live verification
- AC: AC-04 | Files: tidebreak-run/server.mjs, tidebreak-run/verify-room.mjs, tidebreak-run/verify-live.mjs, tidebreak-run/boarding-check.mjs | Test: node tidebreak-run/boarding-check.mjs

### T-07 Last Light mission
- AC: AC-05 | Files: tidebreak-run/public/relay.js, tidebreak-run/public/set-pieces.js, tidebreak-run/public/game.js, tidebreak-run/public/index.html, tidebreak-run/public/style.css, tidebreak-run/public/map.js, tidebreak-run/public/controls.js | Test: node tidebreak-run/boarding-check.mjs

### T-08 Camera and road interaction
- AC: AC-06 | Files: tidebreak-run/public/orbit.js, tidebreak-run/public/road-feel.js, tidebreak-run/public/traffic.js | Test: node tidebreak-run/physics-check.mjs
