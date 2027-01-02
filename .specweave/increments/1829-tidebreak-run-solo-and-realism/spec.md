# Tidebreak Run solo and realism

## Problem

A player needs a partner and cannot freely inspect the runners or streets.

## Scope

Solo mission, co-op compatibility, original character and street improvements, camera and live verification.

## Acceptance Criteria

- [x] AC-01 Play Solo starts a complete single-human mission and two clients can still play together.
- [x] AC-02 Orbit shows detailed animated runners, eyes, skin and clothing.
- [x] AC-03 Streets have layered architecture, materials and light.
- [x] AC-04 Public build has gameplay and rendered comparison evidence.

- [x] AC-05 Safe spawn, articulated recovery, controller and help, repeated browser runs, reconnect, free roam entry and exit, sound integration.

- [x] AC-06 District map, two fictional scripted entrances, shared co-op and solo progress with keyboard, touch and controller.
- [x] AC-07 Licensed downloaded grass and building materials with provenance and deployed close-ups.

## Approach

Share the simulation, separate art modules and inspect deployed frames.

## Decisions

Keep the existing hostname. No social posts or manual commits.

## Tasks

### T-01 Solo and co-op
- AC: AC-01 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/game.js, tidebreak-run/public/index.html, tidebreak-run/public/style.css | Test: node --check tidebreak-run/public/game.js

### T-02 Runners and orbit
- AC: AC-02 | Files: tidebreak-run/public/world.js, tidebreak-run/public/runner.js | Test: node --check tidebreak-run/public/world.js

### T-03 Architecture
- AC: AC-03 | Files: tidebreak-run/public/district.js, tidebreak-run/public/art | Test: node --check tidebreak-run/public/district.js

### T-04 Deploy and verify
- AC: AC-04 | Files: tidebreak-run/verify-live.mjs | Test: node --check tidebreak-run/verify-live.mjs

### T-05 Recovery and controls
- AC: AC-05 | Files: tidebreak-run/public/pose.js, tidebreak-run/public/controls.js, tidebreak-run/public/game.js, tidebreak-run/engine.mjs | Test: node --check tidebreak-run/public/pose.js

### T-06 Free roam and sound
- AC: AC-05 | Files: tidebreak-run/worker.mjs, tidebreak-run/public/sound.js, tidebreak-run/public/world.js | Test: node --check tidebreak-run/worker.mjs

### T-07 Entry routes and script
- AC: AC-06 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/approach.js, tidebreak-run/worker.mjs | Test: node --check tidebreak-run/engine.mjs

### T-08 Natural materials
- AC: AC-07 | Files: tidebreak-run/public/district.js, tidebreak-run/public/art/district | Test: node --check tidebreak-run/public/district.js

### T-09 Playable map and release
- AC: AC-06, AC-07 | Files: tidebreak-run/public/map.js, tidebreak-run/public/game.js, tidebreak-run/public/world.js, tidebreak-run/public/controls.js, tidebreak-run/public/index.html, tidebreak-run/public/style.css, tidebreak-run/verify-live.mjs | Test: node --check tidebreak-run/public/map.js

### T-10 Chase camera and controller focus
- AC: AC-05, AC-06 | Files: tidebreak-run/public/world.js, tidebreak-run/public/controls.js, tidebreak-run/public/district.js | Test: node --check tidebreak-run/public/world.js

### T-11 Follow-up review fixes and credits
- AC: AC-02, AC-05, AC-06, AC-07 | Files: tidebreak-run/public/world.js, tidebreak-run/public/runner.js, tidebreak-run/public/controls.js, tidebreak-run/worker.mjs, tidebreak-run/public/map.js, tidebreak-run/public/sound.js, tidebreak-run/public/art/credits.txt | Test: node --check tidebreak-run/public/map.js
