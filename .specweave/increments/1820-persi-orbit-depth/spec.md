# Smooth Persi scroll transitions and connect the demo to GitHub

## Problem

Opening persi.dev/#models on a 390 × 844 phone can shrink the picker to 1.36 px. Long scrubs lag behind the sticky copy and the first repository link follows the story and tools.

## Scope

Improve the home stage, panel placement and motion, and surface the public project at the demo. Research organic growth against repository traffic. No app release, paid promotion or outbound messages.

## Acceptance Criteria

- [ ] AC-01: A direct phone landing shows a legible model picker. Scroll reversals and section jumps settle correctly, paused mode remains available and the existing stops still work.
- [ ] AC-02: The localized story links to the public app repository. Typecheck, tests, lint and production build pass.

## Approach

Use the engine sync, keep scroll as the only animation clock and verify with a browser. Keep other contributors' work separate. Use existing launch research and current GitHub data.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- Keep the current brand, download path, seven languages and motion preference.
### Open
- none

## Tasks

### T-01 Improve motion and check the direct landing
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/src/home/cards/drive.ts, repositories/anton-abyzov/persi-site/src/home/engine.js | Test: cd repositories/anton-abyzov/persi-site && node scripts/check-orbit.mjs https://persi.dev/

### T-02 Add the repository link and verify all locales
- AC: AC-02 | Files: repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/tests/orbit.test.ts | Test: cd repositories/anton-abyzov/persi-site && npm test -- tests/orbit.test.ts
