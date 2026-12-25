# Results: Persi's CPU use on M5, before and after

```chart
bars | Window CPU for the same work | ms per second
1.3.29, whole process | 436
Now, whole process | 94
1.3.29, main thread | 355
Now, main thread | 58
```

For the same recorded work the window now uses 4.6 times less CPU. Its main thread, which every click waits for, uses 6.1 times less. The goal was 5 times for the whole window process, so that one misses it narrowly.

## The same recorded work on both builds

A benchmark replays one recorded event stream on 5,122 threads. It ran both builds at the same time, three pairs, while 51 to 113 programs wanted the Mac's 18 cores. Both windows received the same updates, 2.2 and 2.3 a second.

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
| Provider status part of that traffic | 22.5 MB a minute | 0.03 MB | 880 times less |

The three pairs agree: 4.5, 5.5 and 4.6 times for the whole process, 6.0, 6.7 and 6.1 for the main thread. "Now" is `main` at `85a529ecfb` with the heap settings of #2055, in headless Chromium. The installed app is measured below.

## The installed app, real work

Measured while it ran on M5, without a restart. This is real use, so the work differs: 1.3.33 had more than twice as many agents running. 1.3.33 holds 7 of the 14 pull requests. #2037, #2046, #2047, #2048, #2052, #2053 and #2055 come with the next release.

| | 1.3.29 | 1.3.33 | Change |
|---|---|---|---|
| Measured for | 16.5 hours | 2.6 hours | |
| Agents running at a time | 6.6 | 15.1 | 2.3 times more work |
| Window, share of one core | 69% | 11.3% | 6.1 times less |
| Server, share of one core | 46% | 33.1% | 1.4 times less |
| Traffic to the window in 40 seconds | 20.3 MB | 6.6 MB | 3.1 times less |
| Connections for that traffic | 12 | 5 | |

Divided by the number of running agents, window and server together went from 17.5% to 2.9% of a core. That figure flatters 1.3.33: part of the work does not grow with the number of agents, and it ran at night, when nobody clicked in the window. 1.3.29 covers a night and a working day.

Of the 6.6 MB, 5.7 MB came from one machine. m1 still runs 1.3.31 and resends its whole provider list, 1.4 MB each time. The fix is in 1.3.32 and later, so this ends when m1 updates.

## How long the window stands still

A click or a key waits until the window's main thread is free. Each capture is 40 seconds of the live window. 4 agents were running in the first one and about 14 in the others.

| | 1.3.29 | 1.3.33, visible | 1.3.33, hidden |
|---|---|---|---|
| Whole window process, CPU time | 32.6 s | 7.4 s | 5.6 s |
| Main thread busy | 21.9 s | 4.4 s | 3.6 s |
| Stretches over 200 ms | 22 | 4 | 6 |
| Longest stretch | 4,600 ms | 275 ms | 490 ms |

About two thirds of the time in the 10 stretches over 200 ms left on 1.3.33 is garbage collection. #2037 and #2055 are aimed at that.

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
| With the window drawing far less, garbage collection was half of what was left. V8 kept the heap small although the Mac has 128 GB. | [#2055](https://github.com/anton-abyzov/persi/pull/2055) |
| The server's background sweeps reread every thread and worktree although nothing had changed. | [#2035](https://github.com/anton-abyzov/persi/pull/2035) |
| The server started about 120 git processes a minute only to read Git settings. | [#2036](https://github.com/anton-abyzov/persi/pull/2036) |
| Each agent that listed threads made the server read all 5,663 of them, and the archived ones twice. | [#2048](https://github.com/anton-abyzov/persi/pull/2048), [#2052](https://github.com/anton-abyzov/persi/pull/2052) |
| macOS ranked the server like any agent or build. On a full Mac it was ready to run for 48.9 of 49.4 seconds and got 14.4 seconds of CPU. | [#2047](https://github.com/anton-abyzov/persi/pull/2047) |
| A settings change during a database write could freeze the server. On December 24, 2026 it stood still for 73 minutes. | [#2046](https://github.com/anton-abyzov/persi/pull/2046) |

Spare cores could not help. A window draws on one thread, and that thread was busy with work nobody needed.

## The server on a busy Mac

| 59 to 62 programs want 18 cores | Before | After #2047 |
|---|---|---|
| Server answers a thread open, median | 170 ms | 8 ms |
| Server answers a thread open, slowest 5% | 398 ms | 21 ms |
| Server answers a thread open, longest | 627 ms | 80 ms |

On another busy run (65 to 91 programs) one busy thread got 24 to 33% of a core at the old rank and 98% at the new one. With 17 programs, fewer than the cores, both ranks are equally fast (7 and 6 ms).

Only the server's main thread gets the higher rank (46). The agents it starts keep the ordinary one (31). A Mac that refuses the new start command starts its server as before.

| An agent asks for the thread list (5,122 threads, 2,258 of them archived) | Before | After #2048 and #2052 |
|---|---|---|
| Answer, median | 4,749 ms | 13 ms |
| Server CPU for one call | 1,504 ms | 22 ms |
| Longest freeze for everybody else | 704 ms | 78 ms |
| Four agents ask at once, median | 17,989 ms | 11 ms |

Agents now get archived threads only when they ask for them.

## Memory

```chart
bars | Memory of the installed app | GB
1.3.29 window | 2.2
1.3.29 server | 1.4
1.3.33 window | 0.49
1.3.33 server | 0.98
```

These are the footprints after 16.5 and after 2.6 hours. At the same age (minutes 10 to 90) the window's working set was 1,748 MB on 1.3.29 and 557 MB on 1.3.33.

Neither process grows any more: over the 50 minutes before 5:42 AM ET on December 25, 2026 the server stayed between 1.1 and 1.3 GB of working set and the window between 0.52 and 0.57 GB. JavaScript data takes 511 MB of the server's part.

## What fills the Mac now

```chart
stack | The Mac's 18 cores on December 25, 2026, 5:26 AM ET | cores
Agents' own programs | 12.8
Programs gone within a second | 3.1
Other apps | 0.9
macOS | 0.6
Persi itself | 0.3
Idle | 0.3
```

Persi itself was about 1.2 of the 18 cores on 1.3.29. It is 0.3 now, with more agents running. The rest is what the agents start: test browsers (2.7 cores), `ffmpeg` (2.6), Python, Unreal Editor, Blender, `node` and test runs. Persi treats 12 agents at a time as full for this Mac, but only as advice when it places new work. 18 were running.

## What stayed under 5 times

- **The whole window process:** 4.6 times. The rest is spread thin: in a profile of the new build the main thread is busy 5.8% of the time, and no function takes more than about 5% of that. V8's helper threads still collect garbage beside it.
- **Switching threads:** 3.0 times less CPU, and a thread opens 2.7 times faster. Opening a thread is real work: its messages must be loaded and drawn.
- **The server:** 1.8 times less in the benchmark. Its largest live cost, agents' thread lists, is not part of the benchmark and went down 68 times.

## How it was measured

- **Benchmark:** `reports/data/window-benchmark-final.json`. Both builds run at the same time on the same seeded data, so other work on the Mac slows both alike. Both servers get an app's rank there. Without it, the server of 1.3.29 stood still for up to 20 seconds on the full Mac, and its window received only 13% and 38% of the updates in two runs. An earlier comparison without the heap settings is in `reports/data/window-benchmark-main.json`.
- **Installed app:** CPU time from `ps`, a JavaScript profile of the running window, and the running turns and events from the app's own database. Figures: `reports/data/live-m5.json`.
- **Server:** `reports/data/server-rank-load-61.json`, `server-rank-load-17.json`, `thread-list-cost.json` and `signed-app-start-check.json`.
- **The Mac's cores:** 45 seconds, looking at all programs once a second and following each one back to what started it.
- **Before state:** `reports/before.md`. Raw captures: `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/`.
