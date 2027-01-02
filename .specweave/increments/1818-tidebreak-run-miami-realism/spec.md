# Tidebreak Run Miami realism

## Problem

The playable co-op run lacks believable street scale, materials, vehicle contact and an easy way to share a run.

## Scope

Upgrade the existing two-player browser mission, produce reusable art, deploy and test with two clients. Keep the fictional arcade bank. Hold social publishing.

## Acceptance Criteria

- [ ] AC-01 Distinct Miami Beach façades, palm canopies, street props and photo-based materials appear in the game.
- [ ] AC-02 A reusable detailed boat, moving hull, textured vault interior, lighting, readable runners and chase camera are visible.
- [ ] AC-03 Shared road and water collisions and inertia affect both players and the mission can finish after a reconnect.
- [ ] AC-04 A phone user can invite a partner, use touch controls and share a result. A portable build retains multiplayer.
- [ ] AC-05 A public run, rendered comparisons, resource costs, name options and asset provenance can be inspected.

## Approach

Keep the server authoritative. Separate static environment, reusable boat, simulation and portable controls. Review the rendered route, refine and verify again.

## Decisions

Keep the stable hostname and two-player contract. Respect shared workspace ownership and no commits. Original fictional gameplay only.

## Tasks

### T-01 Streets and materials
- AC: AC-01 | Files: tidebreak-run/public/district.js, tidebreak-run/public/art/district | Test: node --check tidebreak-run/public/district.js

### T-02 Vessel
- AC: AC-02 | Files: tidebreak-run/public/art/launch.glb, tidebreak-run/assets | Test: test -s tidebreak-run/public/art/launch.glb

### T-03 Shared motion
- AC: AC-03 | Files: tidebreak-run/engine.mjs, tidebreak-run/public/course.js, tidebreak-run/check.mjs, tidebreak-run/physics-check.mjs | Test: node tidebreak-run/physics-check.mjs

### T-04 Integrate camera, surfaces and delivery
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: tidebreak-run/public/world.js, tidebreak-run/public/art/finishes, tidebreak-run/build.mjs, tidebreak-run/server.mjs | Test: npm --prefix tidebreak-run run build

### T-05 Portable controls
- AC: AC-04 | Files: tidebreak-run/public/game.js, tidebreak-run/public/style.css, tidebreak-run/public/index.html, tidebreak-run/public/app.webmanifest, tidebreak-run/public/icon.svg | Test: node --check tidebreak-run/public/game.js

### T-06 Bank
- AC: AC-02 | Files: tidebreak-run/public/interior.js | Test: node --check tidebreak-run/public/interior.js

### T-07 Oceanfront accuracy
- AC: AC-01 | Files: tidebreak-run/public/district.js, tidebreak-run/public/art/district | Test: node --check tidebreak-run/public/district.js

### T-08 Responsive sound and replay
- AC: AC-03, AC-04 | Files: tidebreak-run/public/game.js, tidebreak-run/engine.mjs, tidebreak-run/public/sound.js | Test: node tidebreak-run/physics-check.mjs

### T-09 Installable artwork and portable build
- AC: AC-04 | Files: tidebreak-run/public/app.webmanifest, tidebreak-run/public/index.html, tidebreak-run/public/icon-192.png, tidebreak-run/public/icon-512.png, tidebreak-run/portable.mjs | Test: node --check tidebreak-run/portable.mjs
