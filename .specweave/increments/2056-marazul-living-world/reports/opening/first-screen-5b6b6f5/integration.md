# Tidebreak Run first screen

**Hold the release.** December 25, 2026 on M5. [Local game](/Users/anton/Projects/github/specweave-umb/tidebreak-run/game) branch `lane/physical` at `5b6b6f55f7d17898acfe3c716b18e2ee0c64cad3`. The shared checkout stays on `main`. Nothing was deployed. The [build inventory](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/candidate.sha256) covers a local game build. A [second build](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/rebuilt.txt) reproduced all 536 file hashes from this revision. This is not a new two-Worker release package.


```chart
bars | First simulation step, median of three runs | ms
d9081b5 | 190.29
5b6b6f5 | 147.20
```

The world portion of the first step dropped from 113.4 to 71.9 ms. The entire step dropped 22.6%. A wait of over 100 ms here still matters. This measurement omits drawing and network time.


```chart
bars | Responses for 45 shared vehicle pictures | MB
d9081b5 | 12.33
5b6b6f5 | 2.61
```

The same 45 image URLs produced 201 server responses before and 45 after. The no-store test saved 9,718,680 bytes. This measures duplicate response bodies. It does not measure GPU residency or the memory of a Safari tab with its own cache.

## Acceptance checks

| Target | Candidate observation | Outcome |
|---|---|---|
| Cold menu within 10 s | Menu first observed at 303.76 s. The DOM readiness flag appeared at 276.52 s. | Missed in software |
| Movement within 1 s | 20.65 s from choosing Free roam and pressing W to horizontal movement over 6 cm | Missed in software |
| 16.7 ms p95, 33.3 ms p99 at 2560×1440 High | 7 frame intervals beginning in the first minute after movement. Nearest-rank p95 8,937.2 ms, p99 8,937.2 ms | Insufficient samples for a hardware or fixed-route result |
| No frame or task above 100 ms | Worst measured gameplay interval 8,937.2 ms. Longest pre-menu task 104,536.0 ms. | Missed in software |
| First view under 80 MB | Browser resource entries through menu total 225,863,852 bytes, including the browser’s header estimates. | Over budget even before counting omitted requests |
| Whole game under 220 MB without films | 529 local files, 329,449,526 bytes. Base stage excluding Classic and films had 530 files, 329,446,670 bytes. | Over budget on disk |
| Story starts and hands off within 90 s and 2 s | 24 shots and 87.151 s of authored time. | Both wall-clock limits open |

The entry was `/?tier=high`, at 2560×1440 CSS pixels and DPR 2. Persi ran headless Chromium in a background-only tab. The page reported visible. The adapter reported ANGLE SwiftShader WebGL2. It did not expose Metal or WebGPU. The M5 label identifies the machine. CPU rendering cannot establish hardware timing or explain the owner's roughly 23 s wait and mid-run stall. AC-11 and AC-13 stay open. The earlier 58.22 MB texture subtotal grew to 59.18 MB by the time the menu appeared.

The harness waited at least 33 seconds after the first menu observation before choosing Free roam. It confirmed the menu closed, detected 9.7 cm of horizontal travel and measured a minute after movement. The last callback arrived 70.21 s after movement. By then the simulation clock had advanced only 0.80 s. There were 2 intervals in the title window. Long stalls mean 33 seconds of wall time cannot prove a full camera loop. Movement used synthesized controls. The run did not drive the full route or start a chapter. [Frame intervals, long tasks over 50 ms, movement and loading marks](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/5b6b6f5-high/marks.jsonl) · [Server responses](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/5b6b6f5-high/served.jsonl) · [CPU load](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/5b6b6f5-high/system.jsonl)

## What crossed the loopback server

**Correction.** The original server recorded file sizes for bodyless `HEAD` requests. The [recalculation](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/payloads.py) matches zero-byte browser entries to the rock, mooring post and effects probes. Removing 13 such entries lowers the candidate by 13,127,463 bytes to 225,782,611 bytes through the menu. The earlier baseline had 12 such entries. The vehicle image result is unchanged. The raw traces remain intact.

The [response ledger](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/payloads.tsv) counts local payloads through the menu timestamp. The baseline column ends at timeout. The server clock and browser timeline differ by the initial request time. Navigation and instrumentation are excluded. The local server reports no-store bodies, so the total differs from the browser’s resource timing estimate.

```chart
stack | Local assets served through the menu | MB
Vehicles | 76.724
Textures | 59.178
Props | 27.803
Effects | 8.608
Motion | 11.025
Other assets | 42.445
```

Vehicle files plus world textures already exceed 80 MB. Overlapping these requests changes their order. It does not reduce the bytes for the detail levels loaded before a player chooses a mode. The next measurement should hold close-range detail fixed and identify which distant levels can arrive after a choice without popping into view.

## Why the timing experiments differ

| Build | Graphics ready | First menu | Worst pre-menu task | Resource transfer through menu or timeout | CPU median / peak |
|---|---:|---:|---:|---:|---:|
| `d9081b5` stage B, 200 s deadline | unobserved | unobserved | 159.84 s | 227.186 MB | 16.1% / 75.7% |
| Uncommitted early experiment | 180.78 s | 228.40 s | 113.33 s | 235.565 MB | 19.4% / 100% |
| `0eb26aa` eager GL draws | 303.42 s | 342.54 s | 153.92 s | 225.879 MB | 42.5% / 93.4% |
| `5b6b6f5` actual camera draws | 276.52 s | 303.76 s | 104.54 s | 225.864 MB | 25.3% / 99.8% |

Archive names follow the order of the experiments. `bench/final-high` is the discarded eager drawing trial on `0eb26aa`. The release-line measurement is in `bench/5b6b6f5-high`.

The baseline never reported readiness before its deadline. The original adapter string was not recorded. The same hidden tab reported SwiftShader on all later runs. The baseline, intermediate runs and new build came from separate loopback ports. The server used no-store responses. Shader caches and machine load were not controlled. Other checks overlapped the earlier runs. The early experiment lacked the final foreground plant and image sharing. Its early timing cannot stand in for the final build. The owner’s `b750f7d` observation used another build. No reliable percentage change in menu latency follows from these data.

For the eager GL pass the whole-city rehearsal finished at 185.90 s. The final run reached that point at 38.53 s. Those times are measured from navigation. Camera preparation then took 73.53 s in the eager run and 191.84 s on the final commit. Much of the work moved later. The full set of views finished at 259.43 s and 230.36 s, respectively.

I began the last run after the nine checks and six simulation probes exited. The [host log](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/load-31835.jsonl) shows 3 to 4 active runs including this task. The first sample measured 4.1% CPU busy. Persi reported `quiet=false` at navigation. CPU readings use [two-second samples](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/5b6b6f5-high/system.jsonl) from navigation through the end. The browser transfer values cover completed resource entries, excluding instrumentation and navigation. Audio worklets and pending requests can be absent. Server payload totals include completed responses throughout each run, excluding navigation. They cover different time windows and do not measure HTTP headers. The 45 shared images have identical hashes in both runs. [All measurements](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/results.json) · [Browser probe](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/bench.js) · [Serving and sampling code](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/bench.mjs)

## What changed

The [release thread’s audit](/Users/anton/Projects/github/specweave-umb/tidebreak-run/.specweave/reports/threads/2026-12-25-tidebreak-run-physical-improvements-4467a7-917e01.md) and [startup observations](/Users/anton/Projects/github/specweave-umb/tidebreak-run/.specweave/reports/threads/2026-12-25-tidebreak-run-m5-startup-observations-4467a7-c80bcf.md) cover the owner’s original report. The wider picture invalidated the lamp grid and rebuilt shaders. A pier cut waited on 12 new pipelines. The [previous trace](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/prior/gpu-before.out) counted 600 builds. [Sizing the grid once](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/prior/gpu-grid.out) cut that to 221. [Async pipelines and rehearsal](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/prior/gpu-warm-2.out) recorded 133. Different load averages and build revisions prevent a direct timing comparison. The evidence points to the grid and blocking pipelines. It does not implicate the wet-ground mirror.

The [ancestry check](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/ancestors.txt) confirms `b5f3c54`, `247a9d7` and the CPU texture release in `09b9a72` already preceded this change. The [previous Safari loss](/Users/anton/Projects/github/specweave-umb/tidebreak-run/.specweave/reports/threads/2026-12-25-tidebreak-run-m5-startup-observations-4467a7-c80bcf.md) exceeded its 4 GB inactive limit. I have no new Safari memory result.

- `d716d6a` indexes expanded walkway edges, reuses tree outlines and ends a clearance search only when the current angle cannot win. Ordering of colliders, physics and actor creation stays intact. An experimental early finish changed the collider count to 29,992. I discarded it.
- It also starts car and motion asset reads during world setup and removes a duplicate buffer copy for read-only clips. The WebP cache only handles images named by their SHA-256. GPU textures must match the sampler, color space and UV transform. Named URLs keep the normal loader. GLTFLoader still chooses its browser fallback.
- The [first startup assertion](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/checks/d716d6a-failure.log) on `d716d6a` found 56 model references to 52 files. `0eb26aa` requests the four levels shared by Marlin and Corsa once. The build found 47 shared images across 205 references. The measured route requested 45 of them.
- The renderer prepares the three actual title cameras and the same fern used in play, then rehearses the six existing views. Only hidden preparation uses a 320-pixel long edge. The final three frames use the selected quality. `5b6b6f5` limits real GL priming draws to camera views. The unculled pass prepares programs, bindings and meshes. One-shot maps still draw. Warm-up restores the backend on failure. These checks exercise the code paths. They do not establish visual parity on a real GPU.

## Checks on `5b6b6f5`

The nine checks cover startup, TypeScript, rendering, core simulation, Story, scene definitions, car behavior, seating and city geometry. The Story suite completed in 220 s. The scene check covered 1,075 facts. The seat fixture exercised 120 entry and exit cycles. T-20 has receipt `c4fc4ce5a`. T-03 and T-21 remain open for the performance and visual work.

## Reproduction and limits

The checks copy used the existing dependency tree, with lockfile verification and offline npm. Vite warned that some chunks exceeded 6,000 kB after minification. The existing umbrella hook has reported `umb pre-commit: no malware scanner at ~/.git-hooks/pre-commit; commit not scanned`. [Result list](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/checks/summary.txt) · [Build transcript](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/bench/5b6b6f5.build) · [File inventory](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/inventory.json) · [Check wrapper](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/checks/check.sh) · [Verification](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/verified.txt)

Each of six fresh Node processes used the same physics setup. The order was base, candidate, candidate, base, base, candidate. Each run created a game, stepped once, hashed tree positions, rotations, scales and collider handles, and hashed collider types, poses, collision groups and triangle mesh data. Signatures matched across 186 trees and 29,944 colliders. The test does not hash every collider shape parameter. The following 180 steps contain no graphics. [Paired simulation measurements](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/simulation/tick-pairs.jsonl) · [Probe](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/simulation/paired.mjs)

I rechecked the [older physical evidence](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/release-d9081b5/integration.md) on `d9081b5`. All 30 pair replays recorded instantaneous peaks and the four-step statistic. The single-step peak was 27.27 cm against a parked van at 30 m/s. The sustained peak was 4.95 cm against a parked sedan at 15 m/s. Archived approach coordinates are rounded. The edge test attempted 704 pushes and sampled hazards every six ticks. A separate replay recorded two neighboring pedestrians within 3 m at each of four impacts and actual AI calls on each of the 6, 12 and 24 tick schedules. [Impact trace](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/physical/pairs.log) · [Crowd trace](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/physical/pressure.log) · [Instrumentation](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/physical/observe-source.mjs)

To check this archive, run `python3 /Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening/first-screen-5b6b6f5/verify.py 5b6b6f55f7d17898acfe3c716b18e2ee0c64cad3`. Append `/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lead/first-screen-quality/5b6b6f5/dist` to verify the local files against the captured hashes.

## Still required before release

Use an accelerated browser for cold and cached visits, input, the entire title loop, the opening, the fixed full-crowd route and the first minute. Confirm wall-clock handover, images, shader activity and peak memory on the intended engines. The release line still needs complete final-candidate tests, package verification, mixed Story compatibility, generation-time voice and effects rights and the campaign film decision. Earlier live service and heist results cannot certify this build. Keep production and the public source unchanged.
