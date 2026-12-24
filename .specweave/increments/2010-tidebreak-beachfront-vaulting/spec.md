# Tidebreak beachfront collision and vaulting

## Problem

At the bank end of the promenade the south return rail cuts through an avatar facing the park. The server treats the fence as a district limit, ignores the rail height during a jump and allows a walker onto the south return itself. The sea ends beside the building.

## Scope

Keep the existing free and cooperative street. Align collision and visible obstacles at ground level, add two-way deliberate low vaults, walkable parkland and continuous coast. Keep the existing heist, street job, gear, vehicles, controls and credits. Verify the open source and hosted editions.

## Decisions

Use the supplied screenshot and accessible public footage only for motion comparison. Keep original rigs, artwork and code. Let a moving jump near a clear low obstacle transfer weight over it. Block a solid or occupied landing. Keep the bank end closed to ordinary walking. Reuse camera-relative axes on both platforms.

## Acceptance Criteria

- [x] AC-01 Reproduce the 16 m scene and document causes, comparison footage and inaccessible references.
- [x] AC-02 A walker cannot overlap rail spans or posts, adjacent walls, props, trees or vehicles during straight or oblique approaches, even with large input or a moving obstruction.
- [x] AC-03 Jump toward a clear low rail or suitable obstacle to vault either way. Reject high obstacles, occupied landings and unsafe endpoints. A player can walk on the far side and return without a reset.
- [x] AC-04 Both clients render anticipation, coordinated hand placement, foot clearance, weight transfer, landing and recovery. Grounded motion and horizon stay continuous.
- [x] AC-05 Repeated keyboard and simulated controller play, co-op and reconnect, heist, traffic, contacts and street activity checks pass. Record measured and visual evidence.
- [x] AC-06 Publish game source, prompts and ZIP, verify a clean download and live release, and obtain independent review.

## Approach

Share sampled fence geometry and terrain between simulation and rendering. Sweep the body along a constrained ground path, reserve the landing during a timed host action and interpolate the rig from shared contact points. Extend the distant ocean. Compare recorded views before and after and retain headless captures.

## Tasks

### T-01 Reproduction and timing
- AC: AC-01 | Files: tidebreak-run, increment reports | Test: Fresh 16 m approach, prior release and reference review

### T-02 Shared ground and collision
- AC: AC-02, AC-03 | Files: tidebreak-run/public/terrain.js, tidebreak-run/public/curbs.js, tidebreak-run/public/traverse.js, tidebreak-run/engine.mjs, tidebreak-run/public/hands.js, tidebreak-run/public/challenge.js, tidebreak-run/public/citizens.js, tidebreak-run/physics-check.mjs, tidebreak-run/hand-check.mjs | Test: Station, clearance, speed and obstruction probes

### T-03 Coast and scene
- AC: AC-02, AC-04 | Files: tidebreak-run/public/district.js, tidebreak-run/public/coast.js, tidebreak-run/public/orbit.js, tidebreak-run/public/world.js | Test: Headless matched views of the beach and ocean

### T-04 Motion and controls
- AC: AC-03, AC-04 | Files: tidebreak-run/public/boarding.js, tidebreak-run/public/pose.js, tidebreak-run/public/encounter-ui.js, tidebreak-run/public/index.html, tidebreak-run/public/map.js | Test: Contact timing, body clearance and controller motions

### T-05 Integration checks
- AC: AC-05 | Files: tidebreak-run/traverse-check.mjs, tidebreak-run/traverse-play.mjs, tidebreak-run/check.mjs, tidebreak-run/encounter-check.mjs, increment reports | Test: Live solo, paired, restoration and mission checks

### T-06 Open release
- AC: AC-06 | Files: tidebreak-run/public/prompts.html, isolated public game repository, increment reports | Test: Build, anonymous download, deploy, independent review
