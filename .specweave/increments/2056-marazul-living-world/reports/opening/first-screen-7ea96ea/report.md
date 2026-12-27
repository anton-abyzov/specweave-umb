# Marazul first-screen timing and image review

**Hold the release.** December 25, 2026. Local branch `lane/physical` in [the game repository](/Users/anton/Projects/github/specweave-umb/tidebreak-run/game) at `7ea96ea35e7478ffd3c2102b3327613bab155140`. The shared checkout remains on `main`. No deployment.


```chart
bars | Cold visit to the first menu in SwiftShader | s
5b6b6f5 | 303.763
7ea96ea | 312.596
```

[Interactive comparison](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/comparison.html) · [Measured values](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/results.json) · [Recomputed checks](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/verified.txt) · [Changes](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/changes.txt)

The menu appeared 8.83 seconds later on the candidate. The wait for movement after selecting Free roam increased by 0.92 seconds. Median host CPU through the menu was 14.78% before and 13.71% after, with peaks of 99.83% and 99.53%. The 31.71-second increase in camera preparation outweighed shorter city setup, final draws and the interval from readiness to menu. Keep this candidate off the release path.

The first directed frame now shows the potted fern. The old game skipped to the rooftops in the screenshot visit. The capture-free comparison below still misses the [release team’s targets](/Users/anton/Projects/github/specweave-umb/tidebreak-run/.specweave/reports/threads/2026-12-25-tidebreak-run-physical-improvements-4467a7-917e01.md). These software results do not determine the size of the owner’s M5 stalls.

| High on headless SwiftShader | `5b6b6f5` | `7ea96ea` | Goal |
|---|---:|---:|---:|
| Readiness flag | 276.52 s | 295.15 s | Diagnostic |
| First menu | 303.76 s | 312.60 s | ≤10 s |
| Host CPU through menu, median / peak | 14.78% / 99.83% | 13.71% / 99.53% | Context |
| Free roam to movement | 20.65 s | 21.58 s | ≤1 s |
| Host CPU from Free roam to movement, median / peak | 54.96% / 67.03% | 55.57% / 67.19% | Context |
| Frame intervals in the minute after movement began | 7 | 7 | Count |
| p95 / p99 | 8937.2 / 8937.2 ms | 9112.7 / 9112.7 ms | <16.7 / ≤33.3 ms |
| Worst frame in play | 8.94 s | 9.11 s | ≤0.10 s |
| Longest pre-menu task | 104.54 s | 120.29 s | ≤0.10 s |
| Longest task in play | 8.94 s | 9.11 s | ≤0.10 s |
| Host CPU in that minute, median / peak | 57.37% / 80.92% | 56.59% / 78.24% | Context |
| Host CPU across the visit, median / peak | 24.68% / 99.83% | 21.09% / 99.53% | Context |
| No-store bodies through menu | 225,782,611 B | 225,801,689 B | <80 MB |
| Build excluding films | 329.45 MB | 329.45 MB | <220 MB |

**Evidence.** [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/5b6b6f5-high/marks.jsonl) and [after](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/timing/marks.jsonl) use `/?tier=high`. The timing reader selects exactly one `done` record. Both traces contain zero screenshots before that event. The measured windows ran separately from the selected checks. The second five-check run started after the candidate’s timed minute, during stills. Seven intervals per visit cannot establish sustained performance. The median and peak CPU figures use the two-second busy fractions in the [baseline system log](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/5b6b6f5-high/system.jsonl) and [candidate system log](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/timing/system.jsonl). Each sample belongs to the phase in which it ended. The host load includes other processes. [Before host load](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/load-31835.jsonl) and [after host load](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/load-timing.jsonl) give context.

## Where the wait occurs

| Time from entry to menu | Before | After |
|---|---:|---:|
| Navigation and setup | 4.83 s | 4.86 s |
| City preparation | 33.69 s | 31.41 s |
| Camera preparation | 191.84 s | 223.55 s |
| Three full frames | 46.16 s | 35.33 s |
| Ready to menu | 27.24 s | 17.45 s |

**First directed frame.** The new trace entered the café at game tick 2, with the camera at 572.402, 3.495, -118.904 m, a 28° field of view, and both pot and fern visible. The interval into that tick was 17448.8 ms. The next tick came 25028.1 ms later. This is a camera and frame-clock check. The renderer does not report the physical display time.

**Shader preparation.** The candidate visited 9 poses over 12 rounds. The CPU recorded 4162.8 ms in camera draws, including 1138.6 ms in shadow and environment updates. There were 0 retries at the same pose, with 0.0 ms of repeat map work. These timers exclude waits between calls. No conclusion about compilation cost follows from the difference alone.

The warm-up counted 360 pipelines with positive primitive counts, 591 empty draw attempts, and 0 tracked new camera pipelines still outstanding. A shadow or reflection pass can be the first to submit a program. The count does not prove every main-view draw was ready. The Three.js cache held 452 pipelines at the end of tick 1 and 461 at the end of tick 2, the first café view. The probe resets its counter after each tick. Any of the nine insertions could have occurred between ticks or inside tick 2, in any render pass. The probe cannot measure driver compilation. The baseline lacks that extra instrumentation.

A separate [simulation probe](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/visibility.json) went from zero cars and one person to nine cars and 23 people in the first fixed step. The browser reported 15 boats and zero cars at readiness. The [preparation loop](/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lanes/first-visit/src/core/loop.ts) updates the render lists without a fixed step. [Traffic](/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lanes/first-visit/src/ai/traffic.ts) first fills the city on that step. Missing traffic and people during preparation are plausible sources of late programs. The equal counts of cars and cache insertions do not tie any specific material to a stall. The 120.289-second pre-menu task also preceded that first simulation step. Two distinct intervals need investigation. See the [per-frame trace](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/live-frames.tsv).

**The first screenshot experiment.** The [baseline photograph log](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/before/marks.jsonl) records the image save after movement began. The [candidate photograph log](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/after/marks.jsonl) records `Uncaught TypeError: Cannot read properties of null (reading 'width')` in the measurement script. It read a canvas reference created before the body parsed. The live screenshot still saved. The run reached its deadline without a movement sample. Neither visit contributes timing numbers to the main comparison. The revised [probe](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/timing.js) passed a [no-canvas-at-parse fixture](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/fixture.log) before use.

## What the player sees

![New live title shot](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/after-title.jpg)

The original fern was suspended above the table. The candidate shows a planted fern with individual leaflets. Chrome trim, wheel edges, glass, lamp lenses and flat facets on the muscle car remain visible concerns. The water comparison shows the lighthouse, sky and surface. It cannot verify foam behind a moving boat. No character close-up or combat effects were exercised in this comparison.

| View | Before | After |
|---|---|---|
| Next game tick after menu | [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/before-title.jpg) | [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/after-title.jpg) |
| Controlled café at dusk | [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/before-fern.jpg) | [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/timing-fern.jpg) |
| Controlled café by day | [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/before-sun.jpg) | [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/timing-sun.jpg) |
| Street | [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/before-street.jpg) | [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/timing-street.jpg) |
| Car by day | [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/before-day.jpg) | [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/timing-day.jpg) |
| Car at dusk | [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/before-dusk.jpg) | [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/timing-dusk.jpg) |
| Water and lighthouse | [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/before-water.jpg) | [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/photos/timing-water.jpg) |

The matched dusk café captures agree on eye, orientation, lens angle and scene time. Focus differs by about 1 mm. The pot base sits at 2.874 m in the live shot and 2.834 m after settling. The controlled images retain High, the same buffer and the same model files. The before replay fixes the normal High scale. The after replay retains the automatic scheduling used during timing. Staggered secondary updates were active in 6 of 6 after replays. See [camera deltas](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/verified.txt) and the [original before hashes](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/before/originals.sha256), [live title hash](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/after/originals.sha256) and [controlled after hashes](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/timing/originals.sha256).

The independent rebuild matches all 536 file digests. All 516 non-JavaScript assets other than the HTML entry have the same hashes as before. [High settings](/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lanes/first-visit/src/render/tiers.ts) still request 2048-pixel shadows, 256-pixel cube faces, parallax relief, motion blur, haze, smoke and heat. Settings alone cannot prove these effects were visible. The individual scan, shader, ripple, smoke, heat, sun-shaft, shadow, reflection and motion evidence required for AC-13 remains incomplete.

## Payload

The earlier [corrected ledger](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/payloads.tsv) removes 13,127,463 bytes from 13 bodyless HEAD requests. The new server logs zero response bytes for HEAD. Both timed visits recorded 45 shared vehicle image requests and 2,611,288 bytes for them. Browser transfer estimates include headers. The ledger counts completed response bodies through the first menu and excludes the test document. Of the 19,078 extra bytes, 4,010 were JavaScript. The second visit included a 76,216-byte skipper model before the cutoff in place of a 61,148-byte dock worker model.

The nearest car and boat levels alone cost 46,484,236 bytes. Adding 59,178,185 bytes of textures reaches 105,662,421 bytes. Deferring only the other vehicle levels cannot meet 80 MB. Even excluding all vehicle model files leaves the other content above 80 MB. An effective change must also address when world textures, props, effects, motion and equipment are first needed.

The [camera estimate](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/visibility.tsv) uses 15 actual browser boat positions at readiness, plus 9 simulated car positions after one fixed step. These are distinct observations. The camera estimate tests a full model diagonal against the nine view frusta and includes both distance thresholds where level hysteresis matters. Across the three title poses, the estimate includes 11,136,168 bytes of car files and 136,256 bytes of boat files. Across all nine poses, 14 car files and 8 boat files total 13,657,016 bytes. This is a planning estimate. It excludes traffic evolution, story spawns, shadows, mirrors, turns between poses, doors, damage, occlusion and the player’s route. Some detailed geometry supplies part boxes even at a distance. These files cannot simply be dropped. No model was hidden or downgraded on the strength of the estimate.

## Verification on the same revision

The [first five checks](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/checks/initial/summary.txt) passed TypeScript, rendering, scene definitions and core. Story ended with `story: FAILED in gone`. The [failure log](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/checks/initial/story.log) records `AssertionError [ERR_ASSERTION]: Rio is aboard with the log within 90 s. Beat dark, {"aboard":{"done":false,"part":0}}`. Three [isolated replays](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/checks/rejoin/summary.txt) of the same host departure passed in 25, 20 and 21 simulated seconds to boarding. In the [repeat](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/checks/repeat/summary.txt), all five passed. The intermittent failure remains open. The final twelve distance samples put Rio 17 to 20 m from the boat. The log lacks the two simulated join delays and the boat’s trajectory. Record both delays and the positions of Rio and the boat together on the next failure. No time limit or input was changed. The headless check covers simulated room timing. Live room migration and wall-clock film timing remain unverified.

The checks runner used the existing offline dependency tree. The [build log](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/bench/7ea96ea.build) includes the Vite chunk-size warning. The umbrella hook printed `umb pre-commit: no malware scanner at ~/.git-hooks/pre-commit; commit not scanned`. An optional request to instrument post-run draws was refused with `Preview could not read the page. The action was blocked. End your turn. Do not retry or use another route.` That inspection was not retried. The evidence here uses the existing game and measurement logs.

## Reading the paired runs

Both visits used local no-store builds from different loopback ports on M5. The headless Persi tab reported HeadlessChrome 158, WebGL2 and ANGLE SwiftShader. High ran at 2560×1440 CSS pixels, DPR 2. The fixed-scale title visits used the High setting of 0.75 and the existing five-megapixel limit. The canvas was 2981×1677. The two visits used for timing retained the normal High controller. The comparison did not change the game’s quality defaults. A fresh origin and no-store responses do not clear system shader caches. One visit per build cannot separate run-to-run variation from the code changes.

The menu measurement ends on the first animation callback that sees the front menu after the loading state clears. The timed visits have no canvas readback before the end event. The separate screenshot visits capture the next game tick. It establishes DOM visibility, not the latency of a click on that first frame. The live title captures are canvas images without the HTML buttons. The camera clocks can differ. The title capture follows the UI by one game tick. The probe waited at least a minute after movement began, then drew the other six images per build under manual control. Those stills do not measure gameplay speed.

The probe lets the 33-second title run, chooses Free roam, holds W and releases it on the first sample above 6 cm of horizontal travel. Both visits registered about 9.7 cm at release. Frame percentiles use nearest rank over intervals beginning in the 60 seconds after movement began. All recorded main-thread tasks over 50 ms remain in the traces. The warm-up log uses CPU wall time around shadow and reflection updates. It includes driver waits, omits the planar street mirror and does not measure GPU duration. The two-second system samples report the whole machine. The active-run logs are separate from the CPU samples. Other work on M5 and the overlapping baseline check during later still captures make this a diagnostic comparison.

The two controlled fern views use the same elapsed title time. The new director discards the time before its first shot. The replay compensates with a second 1/60 s on its next draw. The baseline saves these two PNGs as chunks. The archived event stream omits only the encoded image chunks. The camera, clock, byte count and original image hash remain. The Markdown links lead to full-resolution JPEG copies at quality 94. The interactive page uses 1120-pixel previews. The other pairs use the same camera definitions, including a muscle car placed at the same mark with 60 fixed settling steps.

## Scope

On the original dist-b the owner observed roughly 23 seconds to menu and a stall over one second. Those observations have a different build and execution environment. No simultaneous CPU sample accompanies them. They cannot serve as the baseline for SwiftShader. The earlier change to share vehicle images saved 9,718,680 bytes. That change and the first simulation step improvements predate this pair.

No quality tier, texture, vehicle mesh, person, building or effect was reduced. The one-pixel scissor applies only to invisible first-use city draws in WebGL. Real geometry, material, bindings and framebuffer are used. One-shot maps and displayed frames retain their ordinary draws. Tests exercise empty batches, failure restoration, an initially enabled scissor, asynchronous compilation and a program unique to one pose. A replay renders the same pose without advancing the story, simulation or camera index. It can still cost a full shadow and reflection refresh.

The old fronds extended beyond the tabletop. The new fronds use folded leaflets and the existing wind and lighting material. The terracotta pot is positioned relative to the table’s current surface. An intermediate check on `a6834e1` failed with `AssertionError [ERR_ASSERTION]: the fern pot stands on the tabletop`. In the room reproduction, the table base moved down 40 mm on the host while the guest’s stayed put. The new test computes the pot in each client’s table coordinates, checks the actual surface height and the rim clearance, and checks that the title and opening use the same support.

The opening hold remains in place. The selected checks do not certify the whole game, cross-version rooms, licensing, story duration, handover, deployed clients or the other release checks. Nothing was deployed, installed or sent to a public service.

## Reproduce the arithmetic

Run `python3 /Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/verify.py /Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lead/first-screen-quality/7ea96ea/dist --originals` on M5. Without arguments the verifier uses the saved evidence without requiring the local build or original PNGs. Check the [file list](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea/receipts.sha256) from `/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-7ea96ea` with `shasum -a 256 -c receipts.sha256`.

**Timing handoff.** The repeat finished on M5 at 9:16 p.m. EST on December 25, 2026. The release thread owns the quiet baseline and remeasurement of startup, menu responsiveness, Free roam and the first minute. This lane has paused heavy runs. No browser choice is pending here. AC-11 and AC-13 remain open.
