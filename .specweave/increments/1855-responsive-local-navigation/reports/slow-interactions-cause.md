# Why two interactions got slower on 1.3.52, and the fix

December 29, 2026. Source: the signed trial53 run (`reports/signed-1352.md`). 1.1.83 (`90f3ef8f8d`) against 1.3.52 (`c849fd089a`), 6 valid A B B A pairs. Fix: pull request https://github.com/anton-abyzov/persi/pull/2254.

## First click on a large project: 1002 → 1389 ms, faster in 0 of 6

**What decides the time.** The coordinator's history appears when `ws.orchestrationV2.subscribeThread` delivers its first events. That was true in all 12 launches. The server runs `node:sqlite` synchronously on one thread, so a request waits behind any cold read already running.

| Launch (1.3.52) | history shown, ms | archived read ends, ms |
|---|---|---|
| 10b | 1314 | 1327 |
| 20b | 1449 | 1447 |
| 30b | 1348 | 1359 |
| 40b | 1485 | 1484 |
| 50b | 1365 | 1379 |
| 60b | 1331 | 1342 |

On 1.3.52 the cold archived-thread list read (`getArchivedShellSnapshot`) took 448 to 1188 ms, against 171 to 232 ms on 1.1.83. The history appeared within 15 ms of that read ending. The bounded coordinator snapshot read took 681 to 790 ms in the app, against 320 to 377 ms on 1.1.83.

**Not a slower query.** In a source-level bench on fresh APFS clones, the cold snapshot read is 1272 to 1296 ms on 1.1.83, 1111 to 1155 ms on 1.3.52 and about 1080 ms on main. Every launch starts from a cold file cache. 1.1.83's 35 s startup happens to read those pages first. 1.3.52 is usable after 12 s, so they are still cold at the first click. A fresh reader connection costs about 10 ms, so the 1.3.52 read pool is not the cause.

**Where the cold read goes.** Each window statement used `thread_id = ? AND (status IN (...) OR id IN (list) OR ...)`. SQLite answers that by reading every row of the thread through its thread index: 1,525 runs and attempts, 1,501 provider turns, 3,335 messages and 1,512 checkpoints for this coordinator. Cold costs on main:

- retained nodes: 362 to 435 ms
- messages: 223 to 301 ms
- checkpoints: 105 to 138 ms

**Fix.**
1. Each condition becomes its own index seek (`rowid IN (... UNION ALL ...)`). This covers retained nodes, runs, run attempts, subagents, provider turns, messages and checkpoints. Migration 084 adds eight indexes and changes no rows. A test runs the production statements against the previous ones and checks they return the same rows.
2. A project view asks for its archived threads only once one of these holds:
   - its coordinator is live,
   - the project has no coordinator,
   - the address names a thread,
   - 1.5 s have passed.

**Measured (source bench, A B B A, fresh clones of the 12.7 GB copy).**

- Cold snapshot read: main 1052, 1063, 1072, 1162 ms. Fix: 406, 411, 417, 443 ms. Faster in 4 of 4.
- Warm read: 42 to 66 ms → 27 to 35 ms.
- Migration 084: 3.0 s once on that database.

## Revisit of a small project: 71 → 84 ms, faster in 1 of 6

**Cause.** CPU profiles of the revisit show 51 ms of `getBoundingClientRect` per click on 1.3.52 and none on 1.1.83. The calls come from the header fold fits added in #1960 and #1970 (`fitTopBar`, `fitHeaderFold`). Each fit reset to level 0 and stepped up with one forced layout per level. In the 1100 px harness window, the coordinator bar sits at level 5 ("1 2 3 4 5" in a 359 px pane). It is fitted twice per switch: 28.6 ms in the layout effect and 22.7 ms in the observer callback. The long frame is 66 ms (57.5 ms script) against 53 ms.

**Fix.** `fitFoldLevel` starts at the level shown and steps down or up from there. It reaches the same least fitting level, with two layout reads when the level is unchanged instead of six.

## What is still unproven

AC-01 needs all 9 slow interactions faster on a signed build. These numbers are from source and profiles, not a signed build. The check is the trial53 harness on the first scheduled signed release that contains #2254, against 1.1.83. Until then AC-01 stays unproven, and neither regression is recorded as a limit.
