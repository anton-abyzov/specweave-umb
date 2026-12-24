# Tidebreak street to heist

## Problem

A person walking from Ocean Drive reaches an impassable return fence before the bank. Street activity misses obvious nearby events. The offshore water has little readable travel and the reduced motion path stops its clock. Players need a coherent journey with responsive people, scenery and music.

## Scope

One uninterrupted Free Roam session, across the low fence, through the fictional heist to a shared reward. Improve pedestrian and officer feedback, materials, sunlight, swells, palms and the audio transitions along the route. Keep keyboard, touch, gamepad, ordinary beach access, private co-op and the optional existing game modes. Keep the prior review and the M5 player session independent.

## Decisions

Use the low returns on the bank side as a reversible, deliberate crossing. Require a clear landing and participation from the whole human crew before entering. A solo partner joins only after opting into the heist. Keep credits play-only and retain both existing bank routes. Use the actual downloaded music only within the scope of the public game rights. Keep the source self-contained with redistributable audio. No social, account, cloud deletion or billing changes.

## Acceptance Criteria

- [x] AC-01: The served baseline and accessible reference timings explain visibility, reaction and route gaps.
- [x] AC-02: J or Cross clears the bank fence and returns on safe ground. Physical entry leads directly to both fictional heist routes, payout and replay without changing rooms.
- [x] AC-03: On foot, nearby citizens and officers perceive contextual street actions and recover. They avoid obstacles, turn to look and blend into a grounded stride. No unprovoked chase.
- [x] AC-04: Both render tiers show travelling swells and foam, articulated foliage, detailed facade surfaces and grounded shadows. Check time-separated views from the same camera.
- [x] AC-05: Verify soundtrack checksums, permissions and actual playback. Distinguish cruise, tension and pursuit with fades, mute and lifecycle recovery.
- [x] AC-06: Verify solo and two-client gameplay, disconnection and resumption, input, wallet and existing route regressions. Publish reviewed game-only source, prompts, ZIP and deployment. Verify a fresh room and the download.

## Approach

Open pedestrian-only side courts behind the bank returns. Reuse the low-vault solver, route state, host room and ledger. Give the court a visible terminal and a linked interior transition. Keep nearby people context-aware within the existing simulation. Animate directional shore fronts and consistent wind on the existing forward renderer. Measure motion and control outcomes separately from captured replay quality.

## Tasks

### T-01 Baseline and reference
- AC: AC-01 | Files: increment reports | Test: Verify served files, inspect recorded play and public references

### T-02 Bank connection
- AC: AC-02 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/traverse.js, tidebreak-run/public/curbs.js, tidebreak-run/public/orbit.js, tidebreak-run/public/court.js, tidebreak-run/public/boarding.js, tidebreak-run/public/vehicles.js, tidebreak-run/public/bank-link.js, tidebreak-run/public/game.js, tidebreak-run/public/map.js, tidebreak-run/public/controls.js, tidebreak-run/public/index.html, tidebreak-run/public/style.css, tidebreak-run/public/encounter-ui.js, tidebreak-run/public/challenge.js, tidebreak-run/traverse-check.mjs, tidebreak-run/bank-check.mjs | Test: Return court, staged access, shared progress, both doors and reconnect

### T-03 Street awareness
- AC: AC-03 | Files: tidebreak-run/public/citizens.js, tidebreak-run/public/hands.js, tidebreak-run/public/cast.js, tidebreak-run/public/pose.js, tidebreak-run/public/runner.js, tidebreak-run/public/patrol.js, tidebreak-run/awareness-check.mjs | Test: Compare direct approach, observer, traffic, pursuit, normal and idle

### T-04 Shore motion
- AC: AC-04 | Files: tidebreak-run/public/coast.js, tidebreak-run/public/terrain.js | Test: Matched views and shore displacement on both tiers

### T-05 Foliage and materials
- AC: AC-04 | Files: tidebreak-run/public/district.js, tidebreak-run/public/masonry.js, tidebreak-run/public/world.js | Test: Building and palm close-ups, shadow and geometry costs

### T-06 Score
- AC: AC-05 | Files: tidebreak-run/public/sound.js, tidebreak-run/public/score.js, tidebreak-run/public/art/credits.txt, source edition soundtrack and notices | Test: Local hashes, rights review, Web Audio timeline and output, transition/reset

### T-07 Verification and delivery
- AC: AC-06 | Files: tidebreak-run/bank-play.mjs, tidebreak-run/public/prompts.html, isolated public game repository, increment reports | Test: Two-client heist, solo return and payout, downloadable build, live version, independent review
