# Tidebreak Run open-source release

## Problem

The hosted game has no source download or public reconstruction prompt. Private development files and hosted-only media must stay outside public history.

## Scope

Release just the game from an isolated, allowlisted source tree. Include offline-capable local hosting after dependency installation, free solo play, rooms, original prompts with safe provenance, an authored reconstruction guide, and discoverable repository and ZIP links. Include the integrated street and earned-credit update. Preserve the active stream and existing worker.

## Acceptance Criteria

- [x] AC-01 A separate public owner repository and anonymous source ZIP contain only distributable game files, no umbrella history, local paths, private records or identifiers from development.
- [x] AC-02 Document owner code under MIT and preserve third-party licenses. Trace assets, exclude unclear content and verify playable replacements.
- [x] AC-03 The game exposes source, download and a copyable standalone master prompt and stages. Distinguish genuine and reconstructed prompts. Confirm all public links and publish the access points without disrupting live play. Record receipts and review.
- [x] AC-04 Document exact install, build, play and multiplayer hosting. Verify anonymous download, extract it cleanly, install, build and play solo and two-client runs. Confirm that the isolated source tracks the hosted release.
- [x] AC-05 Finish both marina landings, walk the docks, align the parking bays and verify public pier gameplay. Smooth gait and boarding contact. Share ambient patrol, response and return without pursuit of idle players.
- [x] AC-06 Both road ends and sidewalks meet believable collision boundaries, with wider tower spacing, no road/prop overlaps and smoother driving transitions.
- [x] AC-07 Earn and spend fictional CR on garage repairs and arcade energy or gear. Show persistent balance, damage-based quote, graded mission breakdown, free recovery and co-op fairness through replay, reconnect and mode changes under heavy room turnover.

- [x] AC-08 Wet wheel contact creates speed-sensitive spray and rings. Dry wheels leave no spray. Raised edges block the car except at marked dropped crossings. Check visible overlap and motion.


## Approach

Use a new root history, explicit file selection and an independent media audit. Verify locally before publication. Validate bytes and gameplay on an anonymous archive. The owner authorized immediate deployment of the integrated server and client. Preserve the M5 host and existing rooms. Keep the two editions distinct where rights require it.

## Decisions

MIT applies to owner-controlled code only. No change to the umbrella license or Git history. No social, paid or visible browser steps. The isolated release tree is at /Users/anton/.specwithcode/m4/scratch/2026-12-12-tidebreak-open-source/tidebreak-run.

## Tasks

### T-01 Isolated source and media
- AC: AC-01, AC-02 | Files: isolated release tree public/, LICENSE, ASSETS.md, package.json, package-lock.json | Test: verify allowlist and license inventory

### T-02 Reproduction and game access
- AC: AC-03, AC-04 | Files: tidebreak-run/public/index.html, tidebreak-run/public/style.css, tidebreak-run/public/prompts.html, isolated README.md and public/ | Test: check links, prompt copy and dependency instructions

### T-03 Publish and verify
- AC: AC-01, AC-03, AC-04 | Files: isolated release tree, increment reports | Test: validate Git history, anonymous ZIP, local solo and co-op, public links

### T-04 Street continuity
- AC: AC-06, AC-08, AC-05 | Files: tidebreak-run/public/landing.js, tidebreak-run/public/set-pieces.js, tidebreak-run/public/patrol.js, tidebreak-run/patrol-check.mjs, tidebreak-run/public/boarding.js, tidebreak-run/public/pose.js, tidebreak-run/public/runner.js, tidebreak-run/public/vehicles.js, tidebreak-run/public/curbs.js, tidebreak-run/public/street.js, tidebreak-run/public/spray.js, tidebreak-run/public/quay.js, tidebreak-run/public/traffic.js, tidebreak-run/public/interior.js, tidebreak-run/crossing-check.mjs, tidebreak-run/public/district.js, tidebreak-run/public/world.js, tidebreak-run/public/road-feel.js, tidebreak-run/public/orbit.js, tidebreak-run/public/traffic.js, tidebreak-run/public/quay.js | Test: road geometry, contact, endpoint gameplay

### T-05 Arcade garage
- AC: AC-07 | Files: tidebreak-run/churn-check.mjs, tidebreak-run/server.mjs, tidebreak-run/worker.mjs, tidebreak-run/public/pit.js, tidebreak-run/public/pose.js, tidebreak-run/public/map.js, tidebreak-run/engine.mjs, tidebreak-run/public/relay.js, tidebreak-run/public/garage.js, tidebreak-run/public/game.js, tidebreak-run/public/controls.js, tidebreak-run/public/index.html, tidebreak-run/public/style.css, tidebreak-run/garage-check.mjs | Test: solo and paired awards, wallet, repair and spending
