# Race My Sketch

## Problem

A friend needs a short race they can personalize, retry and send back. The December 12 trend study suggests testing this loop before investing in a catalog.

## Scope

Local mobile and desktop prototype with an original rooftop courier, sketch input, ghost and clips. No public release, paid inference, tracking or hub. Require repeat play on three challenges before a hub.

## Acceptance Criteria

- [x] AC-01: A drawing or dark line photo becomes a previewable, finishable course with one-button jumps.
- [x] AC-02: A versioned fragment restores the course, taps and verified finish time. Edge jumps can beat a slower ghost. Invalid challenges fail safely.
- [x] AC-03: Save short headless drawing-to-race clips and a phone-sized browser check in reports. Keep the prototype unpublished.

## Approach

Sample a silhouette into bounded rooftops. Simulate integer ticks, verify all replays locally and keep photos out of links. Capture actual play.

## Decisions

### Asked
- none
### Defaulted
- Keep a dependency-free demo in persi-site outside public and app routes. Use a bright launch stripe for faster jumps.
### Open
- none

## Tasks

### T-01 Build a playable sketch and challenge
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/persi-site/prototypes/race-my-sketch/index.html, repositories/anton-abyzov/persi-site/prototypes/race-my-sketch/race.mjs, repositories/anton-abyzov/persi-site/prototypes/race-my-sketch/game.mjs, repositories/anton-abyzov/persi-site/prototypes/race-my-sketch/check.mjs | Test: node repositories/anton-abyzov/persi-site/prototypes/race-my-sketch/check.mjs

### T-02 Record local play
- AC: AC-03 | Files: .specweave/increments/1812-race-my-sketch/reports/ | Test: test -s .specweave/increments/1812-race-my-sketch/reports/race.mp4
