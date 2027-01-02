# Tidebreak Run

## Problem

Two friends need a short, original 3D Miami heist they can finish together in a browser.

## Scope

One bank contract, two runners, a shared coupe and a speedboat.

## Decisions

Use Node 22, WebSockets and Three.js. Pause when a seat disconnects. Keep the shared workspace uncommitted as requested.

## Acceptance criteria

- [x] AC-01 Two clients join, reconnect and recover after restart.
- [x] AC-02 Each can take damage, select and recharge pulse gear, clear drones and sync the vault.
- [x] AC-03 Animated runners board a car and boat with distinct handling, dusk to dawn lighting, water and shadows.
- [x] AC-04 Both earn a payout and badges once, with a replay option.
- [x] AC-05 Check a public room if hosting is available.

## Approach

Use a fixed server tick and private session keys. Serve static assets and sockets together.

## Tasks

### T-01 Room simulation

- AC: AC-01, AC-02, AC-04 | Files: tidebreak-run/server.mjs | Test: node tidebreak-run/check.mjs

### T-02 World and controls

- AC: AC-03, AC-05 | Files: tidebreak-run/public/game.js | Test: node --check tidebreak-run/public/game.js
