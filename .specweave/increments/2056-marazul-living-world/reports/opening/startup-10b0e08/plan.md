# What can bring the Marazul menu under 10 seconds

Written December 25, 2026, at 11:36 PM EST. Nothing here was measured on the new code. All times come from the one saved Chrome WebGPU visit to `10b0e08`, with a host CPU median of 37% during set-up and 99% during the camera passes.

## Update, December 26, 2026: frame time

Written code only. The type check passes on `66fd081`, which contains both new commits. No test, build or browser has run on them, because M5 is held.

| Commit | What it does | Expected |
|---|---|---|
| `81f1e80` | WebGL2 gives up pixels only when the frames get shorter for it, and gets them back | Chrome WebGL2 returns to scale 0.75 on High. It costs a little time instead of saving it: full mirrors and surroundings return with the pixels |
| `9a3fc07` | Objects whose shader inputs did not change are not prepared again | 3 to 4 ms of the 13 ms of drawing, an estimate |

**Why `9a3fc07`:** three.js refreshes every object with a node material completely, in every pass. All materials of the game are node materials. In two older profiles (coral and wet street, December 25, dev build, load near 80) that refresh takes 45 to 47 % of drawing: bindings 24 to 25 %, node values 15 %, vertex buffers 6 %. The new check fetches the values, compares them with the last draw and reuses the bindings only when all are equal. The estimate assumes that 60 to 75 % of the draws qualify and that comparing costs 5 %. `game.ctx.render.drawn()` will give the real share.

**What this cannot do:** a frame with one simulation step took 17.5 ms in the median and 21.8 ms at p95 in the Chrome WebGL2 walk. Less 3 to 4 ms that is about 14 and 18 ms. Each further step adds 3 to 6 ms. So p95 16.7 ms also needs a cheaper simulation step.

**Not written:** title views 2 and 3 and the story views behind the live menu, late shaders and late character models. See the last section but one for the reason.

## Where the 24.1 seconds went

```chart
stack | Navigation to menu | s
Set-up | 5.155
First title view, main thread | 4.322
First title view, waiting for shaders | 6.282
Title views 2 and 3 | 3.121
Six later story views | 4.920
Quiet rounds and title draw | 0.298
```

The six later views are the street, the lighthouse, the boat and similar. Nobody sees them while the menu is open.

## Limits per option

| Option | Most it can save | Status |
|---|---|---|
| Overlap the shader waits of all views | 5.5 s of waits after the first view, less where the driver is already full | In `a6af70b`, not measured |
| Let the page breathe during the city build | 1.3 s of set-up | In `1f85274`, not measured |
| Build the six later views behind the live menu | 4.9 s | Not written |
| Build title views 2 and 3 behind the live menu, before 11 s and 21 s | 3.1 s | Not written |

The savings overlap, so they cannot be added up. If every view after the first is built behind the menu, the menu needs about 16 s when the driver has to compile everything, and about 10 s when the driver still has the shaders. That is set-up, plus main-thread work for the first view, plus 6.3 s or about 0.5 s of waiting. The 0.5 s is an estimate from the second Chrome visit, which ran another build.

**A first visit therefore still misses 10 s after all four options.** It also needs fewer shaders in the first title view, or an earlier start for them. The draw inventory has to show which of the 354 pipelines in that view draw anything.

## New finding: set-up was one 2.4 second block

Streets and props ran from 0.185 s to 2.586 s without giving the page a turn. Car files and most prop files had arrived by then. The first model decode started at 2.627 s and the last ended at 4.582 s. Tasks over 50 ms fill 3.8 s of the 5.155 s of set-up, so better overlap can save at most about 1.3 s. The rest needs less work, not better timing.

`1f85274` gives the page a turn between the steps of the build. The order of building, placement and random numbers stays the same, and in Node nothing waits. A model file can now arrive before its props are placed. The kit stores it and creates meshes on the first drawn frame, as before. The type check passes. `check:startup`, `check:story` and `check:city` have not run on this commit.

## WebGL2 is much further away

The only hardware visit is to the older `7ea96ea`: 62.9 s to a ready game at a host CPU median of 24%, with a single blocking task of 14.9 s. That build used another preparation route. `10b0e08` has no WebGL2 hardware time yet.

## How later views can be built behind the menu

Three 0.188 has `compileAsync`, which works through a list of objects and gives the page a turn in between. The present rehearsal cannot be reused: it moves the live camera, forces rain and resizes the canvas. A hidden pass needs its own camera, target and prop selection. If the player starts before it ends, the start has to wait or a missing object could appear late. The owner does not allow that.

## Order of work once M5 is free

1. Build, then `check:render`, `check:startup`, `check:story`, `check:city` and the type check.
2. Draw inventory of the frozen build, then decide which shaders the first title view needs.
3. Old, new, new, old on WebGPU and WebGL2, with main-thread time, waiting time and CPU load reported apart.
4. Matched pictures of title, opening, street, boat and night.
5. Write the hidden pass only if steps 2 and 3 confirm these limits.

## Sources

- [Trace analysis](trace.md)
- Tasks, passes and requests: `/Users/anton/.specwithcode/m4/evidence/tidebreak-hardware-10b0e08/chrome-gpu-auto-roam/` (`tasks.tsv`, `measures.tsv`, `requests.tsv`)
- WebGL2 visit: `/Users/anton/.specwithcode/m4/evidence/tidebreak-hardware-10b0e08/chrome-gl-ref-roam/analysis.json`
