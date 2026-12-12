# Smooth Persi scroll transitions and connect the demo to GitHub

## Problem

Opening persi.dev/#models on a 390 × 844 phone can shrink the picker to 1.36 px. Long scrubs lag behind the sticky copy and the first repository link follows the story and tools.

## Scope

Improve the home stage, panel placement and motion, and surface the public project at the demo. Research organic growth against repository traffic. No app release, paid promotion or outbound messages.

## Acceptance Criteria

- [x] AC-01: A direct phone landing shows a legible model picker. Scroll reversals and section jumps settle correctly, paused mode remains available and the existing stops still work.
- [x] AC-02: The localized story links to the public app repository. Typecheck, tests, lint and production build pass.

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


## Outcome

[Site change 33](https://github.com/anton-abyzov/persi-site/pull/33) merged at 51b0ef14 and was deployed from a clean checkout of main. IndexNow accepted 63 URLs. The model picker at [the live deep link](https://persi.dev/#models) grew from 1.36 to 359 CSS pixels in a 390 × 844 phone viewport. All seven locales link to the public app repository.

The cross-browser suite passed 48 cases on the orbit release. On an earlier run, one rapid reversal at 320 × 568 in Chromium missed the 600 ms sample. It passed 12 focused repeats. Keep this case in the regression script. The original 266 automated tests, typecheck, lint, production build and static export passed. Mobile Lighthouse measured performance at 95, accessibility at 100, best practices at 100 and SEO at 100.

Comparing three paired runs per viewport, phone copy and panel reached 98% opacity in a median 105 ms, down from 281 ms. Desktop improved from 294 to 117 ms. Stage mutations per frame fell from 129 to 50 on the phone layout and 135 to 55 on desktop. Desktop p95 frame time rose from 32 to 34 ms in the headless sample. Avoid claims about real-device frame rate.

The private growth plan includes five unsent creator drafts and a small test project. No posts, submissions, emails, paid promotion or app release. Continue with the existing weekly traffic check.


## Follow-up verification

[Site change 34](https://github.com/anton-abyzov/persi-site/pull/34) fixed two additional issues found while reviewing the first release. A delayed window load restored the scroll progress without a repaint. A resource held until after the first frame reproduced the stale globe six times in six attempts. All six production repeats passed after the redraw fix. Keyboard focus now uses the same stops as the section links so a sticky link stays visible when tabbing back.

The final deployment includes the separate owner-directed motion setting in change 31. Visitors can pause explicitly in the phone menu or footer. All 271 tests on the integrated build passed, as did twelve live checks with the OS preference set to reduce, covering default motion and a saved pause across phone and desktop in three browser engines.
The deployed follow-up passed all 48 cases including the late resource and keyboard return regressions. See reports/live-final.txt.
