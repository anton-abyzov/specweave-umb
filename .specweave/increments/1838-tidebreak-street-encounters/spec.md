# Tidebreak street characters and arcade encounters

## Problem

The recovered street has vehicle contact, but people do not respond convincingly. The cruiser can inspect a crash without ever addressing the driver. On-foot arcade equipment lacks a street activity and aiming controls.

## Scope

Add a shared street cast and playable, optional energy challenge. Keep free solo and co-op, heist, Last Light, vehicle collisions, tow, credits and garage intact. All effects remain fictional and non-graphic.

## Acceptance Criteria

- [x] AC-01 Players and the street cast look, flinch, brace, stagger, recover and change expression in response to relevant events, without overriding seated or boarding poses.
- [x] AC-02 Pedestrians walk usable routes, avoid obstacles and move away from hazards without entering the water. Idle players remain safe.
- [x] AC-03 A substantial collision with the cruiser causes a warning, pursuit and officer-led stop. Both occupants can return to play without losing credits. Normal driving, accidents and safe passage remain distinct.
- [x] AC-04 On foot, players can aim, select a target, use two pulse patterns, throw a timed energy orb and recharge on keyboard or controller. In-game prompts and effects explain the controls.
- [x] AC-05 The optional drone challenge has readable shields, damage, non-graphic defeat and recovery, a clear win and replay. Energy bursts move, light the scene and elicit reactions and sound.
- [x] AC-06 Shared officers, pedestrians, health, hits, rewards, recovery and reset stay consistent between peers and across reconnect. Normal missions and controls remain playable.
- [x] AC-07 A clean public download can reproduce the street update and prompts without private tools.

- [x] AC-08 A deliberate hand action connects after a planted reach, misses when blocked or out of range and recovers before reuse. A practice partner, light cooler, heavier cart and hinged door respond differently and both seats see the result.

## Approach

Extend the authoritative street tick with a small group of actors using walkable geometry. Use an explicit officer response state and finish or dismiss it safely before new jobs. Keep energy effects distinct from vehicle damage. Reuse skinned actors, ground contacts and facial expressions. Verify keyboard and simulated gamepad through real play, compare frames with the previous build and check public room state after propagation.

## Decisions

- Opt in to a drone challenge. Pedestrians and co-op partners are never targets. Credits stay earned through play.
- A driver can yield. Detention is brief and does not spend credits. A collision in the film job cannot lock up the job.
- Keep the simulated body response and emergency recovery suitable for a browser game.

## Tasks

### T-01 Navigation and officer response
- AC: AC-02, AC-03 | Files: tidebreak-run/public/citizens.js, tidebreak-run/citizen-check.mjs | Test: hazard routing, normal idle and staged stop

### T-02 Expression and body motion
- AC: AC-01 | Files: tidebreak-run/public/cast.js, tidebreak-run/public/runner.js, tidebreak-run/public/pose.js | Test: gait, expression, flinch and restraint checks

### T-03 Energy effects
- AC: AC-04, AC-05 | Files: tidebreak-run/public/bursts.js | Test: effect lifetime, targeting, lighting, sound and replay

### T-04 Playable integration
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/challenge.js, tidebreak-run/public/game.js, tidebreak-run/public/world.js, tidebreak-run/public/controls.js, tidebreak-run/public/index.html, tidebreak-run/public/style.css, tidebreak-run/public/map.js, tidebreak-run/public/sound.js, tidebreak-run/public/encounter-ui.js, tidebreak-run/encounter-check.mjs, tidebreak-run/encounter-play.mjs | Test: keyboard and controller actions, solo and paired gameplay, restore, rewards, mission regression and visual comparison

### T-05 Verify and close street update
- AC: AC-06, AC-07 | Files: tidebreak-run/public/prompts.html, dedicated public game repository, increment reports | Test: anonymous ZIP, build, public deployment checks, review and close

### T-06 Hands-on street contact
- AC: AC-08 | Files: tidebreak-run/public/hands.js, tidebreak-run/public/fixtures.js, tidebreak-run/public/fixture-layout.js, tidebreak-run/public/cast.js, tidebreak-run/engine.mjs, tidebreak-run/public/game.js, tidebreak-run/public/controls.js, tidebreak-run/public/world.js, tidebreak-run/hand-check.mjs | Test: timed contact, missed reach, held taps, shove, occlusion, swinging door, weighted response, coach recovery and paired observation
