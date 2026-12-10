# Home page layers rework (scrollcraft-layout v2.0.1)

Pull request: https://github.com/anton-abyzov/persi-site/pull/6, merged as `e0a3045`, with follow-up https://github.com/anton-abyzov/persi-site/pull/7 merged as `267bd48`, both deployed to https://persi.dev on December 10, 2026.

Review: Gemini 4 Neon on Gemini CLI, two rounds. Round 1 found 4 high, 2 medium and 2 low findings, all fixed. Round 2: ship, 3 low findings, all fixed. PR #7: ship, 3 low findings left open (unused two-scene code in the hand-off files, an unused alt text check, a stricter regex).

## What changed

- The Agenda and Threads screenshots are HTML and CSS panels recreated from the app. They are stage layers at two depths, scrubbed by the scroll: fly-in with tilt, rows one by one, pulsing Active dot, ticking thread ages, a pointer that taps Run now, then a fourth thread appears.
- The coordinator section shows the hand-off diagram from spec-weave.com/code as a Persi panel drawn from the scroll value: plan of 3 tasks, three workers on three machines, progress, terminal lines, "Handed off at 99%".
- The foreground crystals pass in front of the headline. The header has a blurred backdrop.
- No raster app capture and no "Aide" name is left. The store-listing note stays because the iOS and Android listings still use the former name.
- Full motion is the default. Calm applies only with reduced motion or the header switch.

## Scrollcraft steps

| Step | Status | Note |
|---|---|---|
| 1 Interview | Applied | Taken from the owner's feedback and the brand brief |
| 2 Scroll story | Applied | 9 beats; the coordinator beat grew from 340 to 440 vh for the hand-off story |
| 3 Assets real | Applied | Provider logos are the official files; panels are recreations and captioned as such |
| 4 Layers with Nano Banana 3 | Skipped | The scene already has five planes (plate, stars, clouds, system, foreground). No generation, no credits spent |
| 5 Tokens first | Applied | Weave tokens plus the app's own panel colours as `--ac-*` |
| 6 Build | Applied | One pinned stage, one timeline, transform and opacity only, GSAP vendored |
| 7 Verify headless | Applied, check fails | Site gates pass (`../gates-layers/GATES.md`). The skill's `scroll-check.mjs` on https://persi.dev exits with 3 failures, all in the no-JavaScript runs (`scroll-check/report.json`): one script request reported as blocked because JavaScript is off, and at 1440 wide 4,494 of 5,068 characters are visible, under its 90% bar. The missing text is the stage labels the engine draws; without JavaScript they are in the still pictures. Motion and reduced-motion runs pass at both widths |
| Mid-plane UI cards in every section | Partly | Cards are in the coordinator and assistant sections. Machines, models, harnesses, long tail and hand-over move planets, orbits and labels, with no UI card |

## Evidence

- `persi-layers-1440.mp4`, `persi-layers-390.mp4`: full scroll, default motion, frame by frame
- `frame-strip-1440.jpg`, `frame-strip-390.jpg`: 0, 10, 25, 40, 55, 70, 85, 100%
- `side-by-side-dec9-vs-layers-1440.mp4`: December 9 prototype (left) against this build (right), matched by share of the whole scroll, not section by section; the coordinator section is longer now, so sections drift apart
- `before-after-agenda-2x.png`, `before-after-threads-2x.png`: screenshot upscaled (left) against the recreation at 2x (right), each in the theme of its screenshot

- `live-persi-dev-hero.png`, `live-persi-dev-coordinator-handoff.png`, `live-persi-dev-assistant-panels.png`: headless captures of https://persi.dev after the deploy, default motion

The three MP4 files are on M5 only, not in git.

## Open

- Machines, models, harnesses, long tail and hand-over have no UI card. They show planets, orbits and labels over three parallax planes with the crystals in front. Adding app panels there needs the app's Machines, model picker and limits screens recreated.
- Search Console: the property is under specwithcode@gmail.com; the sitemap was submitted and showed "Couldn't fetch" right after, which needs a recheck.
- Beat table, asset list and measured budgets from the skill's delivery list were not written up here; budgets are in `../gates-layers/GATES.md`.

## Not tested

Chromium only. No real phone. Safari and Firefox were not run.
