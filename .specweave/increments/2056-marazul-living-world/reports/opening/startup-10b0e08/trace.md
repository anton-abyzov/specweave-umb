# What kept Marazul off screen

Chrome 159 made 478 render pipelines before opening the menu. The first hidden view asked for 354 of them. The 298 reported by that round counts asynchronous requests only. The captured trace has no shader source, pipeline descriptors or per-draw IDs. It cannot tell us how many of those pipelines contributed a pixel to the café.

The measurements below come from the December 25, 2026 M5 release visit to `10b0e0806d239ad925d7ed0eca3b7534af9b47b1`. Chrome used Apple Metal 3 through WebGPU. Auto selected High at a 2560 × 1440 viewport with a device scale factor of 2. The canvas was 2981 × 1677 and the initial render scale was 0.75. CPU percentages give the median busy share across the whole host during each interval.

## How much can scheduling save?

| Interval | Time | Host CPU |
|---|---:|---:|
| Navigation through setup | 5.155 s | 36.69% |
| Camera passes including waits | 18.868 s | 99.34% |
| First round alone, within the camera passes | 10.603 s | 100% |
| Navigation to menu | 24.098 s | 85.94% |
| Navigation to confirmed focus change | 24.502 s | 85.94% |
| Selection to movement after 33 s at the menu | 163.8 ms | 26.41% |
| First minute from movement | 60 s | 37.11% |

The 13 camera passes spent 7.052 s in synchronous submission and 11.813 s awaiting promises at 99.34% median host load across the phase. With every wait removed and all other costs unchanged, the menu would still take 12.286 s at the measured load. Synchronous submission includes scene preparation, node generation and possible driver stalls. Only 12.5 ms of round one was inside the instrumented backend create calls at 100% host load.

A new browser profile can still inherit Metal's compiled shaders. The second Chrome release visit used a different build, `7ea96ea`, with a separate city pass and a warmer cache. Its 10.951 s to menu at 25.17% host CPU is a separate observation. For the patch comparison, alternate old, new, new, old on each backend. Count elapsed time waiting only when no other camera is submitting work. Keep menu readiness distinct from the next frame that confirms an arrow key changed focus.

## Which pipelines belonged to the title?

| First creation, all cameras | First camera | Async in first camera | Entire preparation |
|---|---:|---:|---:|
| Main output | 164 | 164 | 223 |
| Reflection cube including sky and blur | 100 | 93 | 120 |
| Ground mirror | 15 | 15 | 36 |
| Screen or unnamed, including shadow depth | 28 | 26 | 30 |
| Other targets | 47 | 0 | 69 |
| Total | 354 | 298 | 478 |

Fourteen creations preceded round one, and 110 followed it before the menu. Rehearsal forces rain, a mirror and six cube faces. It also suppresses city rasterization. A pipeline name in the timing table identifies the first creator, so a duplicate material name is insufficient evidence for merging. A separate draw probe needs the actual shaders, vertex layouts, binding layouts, depth, blend, sample and colour state, and the targets where each pipeline draws. A draw call by itself still cannot prove pixel coverage.

## What can share a program?

Three reuses shader stages by source string. The render context includes its attachment state and MRT ID in the node builder key. The main pass produces colour, normals with ambient share, and motion. The cube and mirror both clear MRT and request only colour. Their geometry filters and viewpoints differ, so the mirror can introduce new pipelines even when compatible ones are already shared. Giving all six faces extra attachments just to reuse the main layout adds writes and changes velocity tracking. The patch keeps the existing formats and motion history.

The material library already shares shader shapes while varying texture, tint, scale, wetness and puddle depth per object. Material names alone cannot distinguish a different vertex layout from different constants. The reflection code also branches on whether a level is constant. A matching pair after stripping numeric literals is only a lead for review.

## Can rehearsal run behind a usable menu?

The current camera passes change the same camera, foreground leaves, weather, cube centre, shadows and exposure that drive the menu. A cut refreshes all six cube faces. Reusing these passes during a visible frame would disturb the title. The patch overlaps WebGPU compilation only while the loading screen is up. It joins all directed cameras before the ordinary street, the quiet rounds and the full-size draw. WebGL keeps a first draw in the original camera and framebuffer after linking.

The baseline also records 25 creations after the menu. Vehicle paint, glazing and interior materials appear among them. Resolving the pre-menu requests says nothing about a model that first appears during play. Clicking into both game modes immediately is a separate check from the release visit with its 33-second dwell.

## What blocks a frame?

Over 2,926 intervals in the first minute, the median game tick took 19.3 ms and the median gap to the next tick was 0.3 ms. About 90% of ticks alone exceeded 16.7 ms. The game reported smoothed renderer CPU and GPU medians of 12.78 and 6.88 ms. The GPU clock reports earlier work asynchronously. Summing it with the CPU figure would double-count overlap and cannot establish that the CPU waited for the GPU. The main thread already exceeded budget, including simulation and any waits inside the tick.

The release trace reports 26.8 ms at p95, 30.9 ms at p99 and a 95.8 ms maximum at 37.11% median host CPU. The player faced a wall for about 48 seconds. This visit does not establish the fixed-route frame rate.

## Sources

- [Release measurements](/Users/anton/.specwithcode/m4/evidence/tidebreak-hardware-10b0e08/chrome-gpu-auto-roam/analysis.json)
- [Pipeline events](/Users/anton/.specwithcode/m4/evidence/tidebreak-hardware-10b0e08/chrome-gpu-auto-roam/measures.tsv)
- [Game ticks](/Users/anton/.specwithcode/m4/evidence/tidebreak-hardware-10b0e08/chrome-gpu-auto-roam/ticks.tsv)
- [Second Chrome visit](/Users/anton/.specwithcode/m4/evidence/tidebreak-hardware-10b0e08/chrome-gpu-ref-roam/analysis.json)
- [Trace reader](/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/startup/traces.py)
- [Three render contexts](/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lanes/startup/node_modules/three/src/renderers/common/RenderContexts.js)
- [Three render object keys](/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lanes/startup/node_modules/three/src/renderers/common/RenderObject.js)
- [Three program cache](/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lanes/startup/node_modules/three/src/renderers/common/Pipelines.js)
