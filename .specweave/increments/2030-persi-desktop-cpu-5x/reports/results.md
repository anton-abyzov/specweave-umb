# Results: Persi's CPU use on M5, before and after

```chart
bars | CPU of Persi for each running agent | % of one core
1.3.29 window | 10.5
1.3.29 server | 7.0
1.3.33 window | 0.7
1.3.33 server | 2.2
```

For the same amount of work, the installed app uses about 6 times less CPU: 17.5% of one core for each running agent on 1.3.29, 2.9% on 1.3.33.

## The installed app, real work

Both versions were measured while they ran on M5, without a restart. 1.3.33 had more than twice as many agents running, so only the last three rows compare like with like.

| | 1.3.29 | 1.3.33 | Change |
|---|---|---|---|
| Measured for | 16.5 hours | 2.6 hours | |
| Agents running at a time | 6.6 | 15.1 | 2.3 times more work |
| Window, share of one core | 69% | 11.3% | 6.1 times less |
| Server, share of one core | 46% | 33.0% | 1.4 times less |
| Window and server for each running agent | 17.5% | 2.9% | **6.0 times less** |
| Window CPU for each stored event | 300 ms | 22 ms | 14 times less |
| Server CPU for each stored event | 199 ms | 65 ms | 3.1 times less |

The per-agent figure divides the CPU time by the average number of running turns in the app's own database for the same period. 1.3.29 was measured through a night and a working day, 1.3.33 at night, when nobody clicked in the window. The next section compares the window while it was visible.

## How long the window stands still

A click or a key waits until the window's one main thread is free. Each capture is 40 seconds of the live window. 4 agents were running in the first one and about 14 in the others.

| | 1.3.29 | 1.3.33, visible | 1.3.33, hidden |
|---|---|---|---|
| Whole window process, CPU time | 32.6 s | 7.4 s | 5.6 s |
| Main thread busy | 21.9 s | 4.4 s | 3.6 s |
| Stretches over 200 ms | 22 | 4 | 6 |
| Longest stretch | 4,600 ms | 275 ms | 490 ms |

## The same recorded work on both builds

A benchmark replays one recorded event stream on 5,122 threads in headless Chromium. It runs 1.3.29 as shipped and this work complete at the same time, three pairs, while 51 to 113 programs wanted the Mac's 18 cores. Both windows received the same updates, 2.2 and 2.3 a second.

| | 1.3.29 | Now | Change |
|---|---|---|---|
| Whole window process while agents work | 436 ms of CPU per second | 94 | **4.6 times less** |
| Its main thread, which every click waits for | 355 ms per second | 58 | **6.1 times less** |
| Blocks over 50 ms while agents work | 147 a minute | 1 | almost gone |
| Longest block while agents work | 327 ms | 68 ms | 4.8 times shorter |
| Whole window process while switching threads | 1,122 ms per second | 376 | 3.0 times less |
| Opening a thread, median | 760 ms | 286 ms | 2.7 times faster |
| Opening a thread, slowest 5% | 1,130 ms | 519 ms | 2.2 times faster |
| Going back to the list | 264 ms | 94 ms | 2.8 times faster |
| Server while agents work | 295 ms per second | 162 | 1.8 times less |
| Memory of the window process | 1,149 MB | 597 MB | 1.9 times less |
| Traffic to the window | 24 MB a minute | 1.8 MB | 14 times less |

The three pairs agree: 4.5, 5.5 and 4.6 times for the whole process, 6.0, 6.7 and 6.1 for the main thread.

## What was wrong

| What cost the CPU | Pull request |
|---|---|
| The window connected to every machine twice (12 sockets for 6 machines), so it handled every update twice. Each provider check resent the whole provider list: 17 of 20 MB in 40 seconds. | [#2018](https://github.com/anton-abyzov/persi/pull/2018) |
| Every small update, about 1.3 a second, recalculated the whole project: 2,563 threads in the list, the sidebar, the project page and the conversation. React's compiler had skipped the heaviest components. | [#2029](https://github.com/anton-abyzov/persi/pull/2029) |
| One style rule on the page root restyled 4,400 to 5,800 elements for every added button or icon. | [#2031](https://github.com/anton-abyzov/persi/pull/2031) |
| Lists redrew for every step of every running agent. They now show progress once a second, and every 5 seconds while the window is hidden. | [#2032](https://github.com/anton-abyzov/persi/pull/2032) |
| One changed thread redrew all visible rows, and each provider check redrew the whole conversation. | [#2038](https://github.com/anton-abyzov/persi/pull/2038) |
| Old renders stayed in memory: 1.40 GB of JavaScript heap, where 110 MB is enough. | [#2037](https://github.com/anton-abyzov/persi/pull/2037) |
| The recorder that looks for memory leaks never stopped by itself. | [#2053](https://github.com/anton-abyzov/persi/pull/2053) |
| With the renders gone, garbage collection was half of what was left. V8 kept the heap small although the Mac has 128 GB. | [#2055](https://github.com/anton-abyzov/persi/pull/2055) |
| The server's background sweeps reread every thread and worktree although nothing had changed. | [#2035](https://github.com/anton-abyzov/persi/pull/2035) |
| The server started about 120 git processes a minute only to read Git settings. | [#2036](https://github.com/anton-abyzov/persi/pull/2036) |
| Each agent that listed threads made the server read all 5,663 of them, and the archived ones twice. | [#2048](https://github.com/anton-abyzov/persi/pull/2048), [#2052](https://github.com/anton-abyzov/persi/pull/2052) |
| macOS ranked the server like any agent or build. On a full Mac it was ready to run for 48.9 of 49.4 seconds and got 14.4 seconds of CPU. | [#2047](https://github.com/anton-abyzov/persi/pull/2047) |
| A settings change during a database write could freeze the server. On December 24, 2026 it stood still for 73 minutes. | [#2046](https://github.com/anton-abyzov/persi/pull/2046) |

Spare cores could not help. A window draws on one thread, and that thread was busy with work nobody needed.

## The server on a busy Mac

Both tables compare the code before and after on the same data, on M5.

| Opening a thread while 59 to 62 programs want 18 cores | Before | After #2047 |
|---|---|---|
| Median | 170 ms | 8 ms |
| Slowest 5% | 398 ms | 21 ms |
| Longest | 627 ms | 80 ms |

| An agent asks for the thread list (2,864 threads) | Before | After #2048 and #2052 |
|---|---|---|
| Answer, median | 4,749 ms | 13 ms |
| Server CPU for one call | 1,504 ms | 22 ms |
| Longest freeze for everybody else | 704 ms | 78 ms |
| Four agents ask at once, median | 17,989 ms | 11 ms |

## Memory

```chart
bars | Memory of the installed app | GB
1.3.29 window | 2.2
1.3.29 server | 1.4
1.3.33 window | 0.49
1.3.33 server | 0.98
```

These are the footprints after 16.5 and after 2.6 hours. At the same age (minutes 10 to 90) the window's working set was 1,748 MB on 1.3.29 and 529 MB on 1.3.33.

## What stayed under 5 times

- **The whole window process in the benchmark:** 4.6 times. Its main thread passed 5, but V8's helper threads still collect garbage beside it. A profile of what is left is flat: no function takes more than about 5% of it.
- **Switching threads:** 3.0 times less CPU, and a thread opens 2.7 times faster. Opening a thread is real work: its messages must be loaded and drawn.
- **The server:** 3.2 times less CPU for each running agent. Its largest part, agents' thread lists, is fixed in the next release (#2048, #2052).

## How it was measured

- Installed app: CPU time from `ps`, a JavaScript profile of the running window, and the running turns and events from the app's own database. Figures: `reports/data/live-m5.json`.
- Benchmark: `reports/data/window-benchmark-final.json`. Both builds run at the same time on the same seeded data, so other work on the Mac slows both alike. Both servers get an app's rank there. Without it, the server of 1.3.29 stood still for up to 20 seconds on the full Mac and its window received only 13% and 38% of the updates in two runs.
- An earlier comparison without the heap settings: `reports/data/window-benchmark-main.json`.
- Server: `reports/data/server-rank-load-61.json`, `server-rank-load-17.json`, `thread-list-cost.json` and `signed-app-start-check.json`.
- Before state: `reports/before.md`. Raw captures: `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/`.
