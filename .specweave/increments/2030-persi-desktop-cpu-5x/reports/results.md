# Results: Persi's CPU use on M5, before and after

```chart
bars | Window CPU for the same work | ms per second
Project page, 1.3.29 | 361
Project page, now | 56
Running thread open, 1.3.29 | 784
Running thread open, now | 121
```

For the same recorded work the window now uses 6.5 times less CPU, both on the project page and with a running thread open. Its main thread, which every click waits for, uses 8.4 and 7.0 times less. The goal was at least 5 times. These figures come from a test in headless Chromium, with both builds running side by side. The installed app is measured further down. On December 25, 2026 it is still 1.3.33, with 7 of the 20 pull requests.

## The same recorded work on both builds

### On the project page

A benchmark replays one recorded event stream on 5,122 threads. It ran both builds at the same time, five pairs, while 27 to 82 programs wanted the Mac's 18 cores. Both windows received the same updates, 2.2 and 2.3 a second. "Now" is `main` at `42b1a3a8a3` with the first 16 of the 20 pull requests, in headless Chromium. The last four are about an open thread and the lights.

| | 1.3.29 | Now | Change |
|---|---|---|---|
| Whole window process while agents work | 361 ms of CPU per second | 56 | **6.5 times less** |
| Its main thread, which every click waits for | 297 ms per second | 36 | **8.4 times less** |
| Blocks over 50 ms while agents work | 152 a minute | none | gone |
| Longest block while agents work | 269 ms | under 50 ms | |
| Server while agents work | 249 ms per second | 134 | 1.9 times less |
| Memory of the window process | 1,242 MB | 616 MB | 2.0 times less |
| Traffic to the window | 26 MB a minute | 1.8 MB | 15 times less |
| Provider status part of that traffic | 24 MB a minute | 0.03 MB | 940 times less |

The five pairs agree: 6.4 to 6.9 times for the whole process, 8.3 to 9.0 for the main thread. Two more pairs with all 20 pull requests gave 6.8 and 7.0 times for the whole process.

### More agents at work

The same test with agents that write ten times as fast. 1.3.29 could not keep up: its main thread was busy 84% of the time, and its window received 6.4 updates a second where the new one received 9.6.

| | 1.3.29 | Now | Change |
|---|---|---|---|
| Whole window process while agents work | 984 ms of CPU per second | 82 | **12 times less** |
| Its main thread | 841 ms per second | 54 | **16 times less** |
| Blocks over 50 ms while agents work | 496 a minute | none | gone |
| Opening a thread, median | 867 ms | 193 ms | 4.5 times faster |
| Server while agents work | 461 ms per second | 279 | 1.7 times less |

Compared with the normal rate, 4 times as many updates cost the new window 1.5 times the CPU. In 1.3.29 the cost grew with every update until the window was full. That is what several running tasks felt like.

### With a running thread open

This is what happens while you watch an agent work. In 1.3.29 it cost more than twice as much as the project page. The same test, now with one of the running threads open: three pairs, all 20 pull requests. The pairs agree: 6.2 to 6.5 times for the whole process, 6.7 to 7.1 for the main thread.

| | 1.3.29 | Now | Change |
|---|---|---|---|
| Whole window process | 784 ms of CPU per second | 121 | **6.5 times less** |
| Its main thread | 443 ms per second | 63 | **7.0 times less** |
| Browser and graphics processes | 444 ms per second | 127 | 3.5 times less |
| Blocks over 50 ms while the agent works | 221 a minute | none | gone |
| Longest block | 338 ms | under 50 ms | |
| Server | 295 ms per second | 161 | 1.8 times less |

The same with an agent that makes ten steps a second. The busiest real thread made 0.6 a second over 27 minutes on December 25, 2026, so this is far above real use. Three pairs. 1.3.29 could not keep up here either: its window received 4.1 updates a second where the new one received 9.7.

| | 1.3.29 | Now | Change |
|---|---|---|---|
| Whole window process | 1,482 ms of CPU per second | 330 | **4.5 times less** |
| Its main thread | 920 ms per second | 204 | **4.5 times less** |
| Browser and graphics processes | 735 ms per second | 475 | 1.6 times less |
| Blocks over 50 ms while the agent works | 577 a minute | none | gone |
| Longest block | 274 ms | under 50 ms | |
| Server | 506 ms per second | 358 | 1.4 times less |

### Switching

The times count from letting go of the mouse button until the content shows. Every click held the button for 80 ms, about as long as a person does, and the new window uses that time to request the thread. Counted from pressing the button, a thread opens in 251 ms instead of 757, 3.0 times faster.

| | 1.3.29 | Now | Change |
|---|---|---|---|
| Opening a thread, median | 677 ms | 171 ms | **4.0 times faster** |
| Opening a thread, slowest 5% | 846 ms | 260 ms | 3.3 times faster |
| Going back to the list, median | 231 ms | 86 ms | 2.7 times faster |
| Opening a project with 2,564 threads, median | 362 ms | 125 ms | 2.9 times faster |
| Opening a small project, median | 100 ms | 51 ms | 2.0 times faster |
| Whole window process while switching threads | 1,025 ms per second | 309 | 3.3 times less |
| Whole window process while switching projects | 1,006 ms per second | 276 | 3.6 times less |
| Longest block while switching threads, median run | 377 ms | 290 ms | 1.3 times shorter |
| Longest block while switching projects, median run | 380 ms | 130 ms | 2.9 times shorter |

## The installed app, real work

Measured while it ran on M5, without a restart. This is real use, so the work differs: 1.3.33 had more than twice as many agents running. 1.3.33 holds 7 of the 20 pull requests.

| | 1.3.29 | 1.3.33 | Change |
|---|---|---|---|
| Measured for | 16.5 hours | 5.8 hours | |
| Agents running at a time | 6.6 | 14.5 | 2.2 times more work |
| Window, share of one core | 69% | 10.0% | 6.9 times less |
| Server, share of one core | 46% | 33.1% | 1.4 times less |
| Traffic to the window in 40 seconds | 20.3 MB | 6.6 MB | 3.1 times less |
| Connections for that traffic | 12 | 5 | |

Divided by the number of running agents, window and server together went from 17.5% to 3.0% of a core. That figure flatters 1.3.33. Part of the work does not grow with the number of agents. It ran from 2:34 to 8:20 AM ET, and its window was hidden or covered nearly all that time: the graphics process used 6 seconds of CPU in 7 hours. 1.3.29 covers a night and a working day. The next section compares both with the window in view: 4.4 times less CPU, with more than twice as many agents.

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
| Each update still asked questions of every thread: is it working, does it need attention, how many subagents, what goes in the list. Now an update asks only about the threads it changed. | [#2057](https://github.com/anton-abyzov/persi/pull/2057) |
| A thread's messages were requested only after the click, and the window waited about 65 ms for them with nothing to do. The request now starts when the mouse button goes down. | [#2059](https://github.com/anton-abyzov/persi/pull/2059) |
| With a running thread open, a light moved over its current step. It asked the window for a new picture 120 times a second. Each step also read all replies of the thread again for the files menu. | [#2062](https://github.com/anton-abyzov/persi/pull/2062) |
| One step of an agent arrives as two to four updates within milliseconds, and each one drew the conversation. | [#2063](https://github.com/anton-abyzov/persi/pull/2063) |
| After that, one step still drew the open conversation up to four times: lists that were new but equal, measurements reported again without a change, parts of the page that read the whole thread to show one line of it. | [#2066](https://github.com/anton-abyzov/persi/pull/2066) |
| Pulsing dots kept the window and the graphics process working 120 times a second, also behind the app you work in. They now stand still after another app has been in front for ten seconds. | [#2064](https://github.com/anton-abyzov/persi/pull/2064) |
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
1.3.33 window | 0.57
1.3.33 server | 1.2
```

These are the footprints after 16.5 and after 5.7 hours. At the same age (minutes 10 to 90) the window's working set was 1,748 MB on 1.3.29 and 557 MB on 1.3.33.

The server does not grow: over the 50 minutes before 5:42 AM ET on December 25, 2026 it stayed between 1.1 and 1.3 GB of working set. JavaScript data takes 511 MB of that.

The window of 1.3.33 still grows, by about 40 MB an hour: 539 MB of working set at 4:52 AM, 668 MB at 8:16 AM and 716 MB at 9:47 AM ET. An open running thread keeps its old renders there. #2037 ends that and is in 1.3.34. In the test at ten times the activity the window of 1.3.33 held 152 MB of JavaScript data after 90 seconds and 225 MB after 240 seconds. The finished one held 131 MB and 135 MB.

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

- **Switching threads:** 3.3 times less CPU, and a thread opens 4.0 times faster. Opening one is real work: its messages must be loaded and drawn, and that is spread over many components. Since #2059 the window draws a thread once instead of twice, so the time is shorter, but that one drawing is the longest block left: 290 ms in the median run, 311 ms in the worst.
- **An open thread whose agent makes ten steps a second:** 4.5 times less for the window, 4.5 for its main thread. The new window also handled 2.4 times as many updates there. About a third of what is left is the browser's own work (layout, styles, painting), another third is React building the new lines.
- **The browser and graphics processes with a running thread open:** 3.5 times less. The conversation follows the agent by scrolling, and a moving picture has to be drawn.
- **The server:** 1.9 times less in the benchmark. Its largest live cost, agents' thread lists, is not part of the benchmark and went down 68 times.

## How it was measured

- **Benchmark:** `reports/data/window-benchmark-final-main.json`, `window-benchmark-busy.json` and `window-benchmark-projects.json`. With a running thread open: `window-benchmark-open.json` and `window-benchmark-open-busy.json`. The project page with all 20 pull requests: `window-benchmark-finished.json` and `window-benchmark-finished-busy.json`. The test browser draws without a graphics card, so its graphics figures compare the two builds. They are not what the graphics process costs in the app. The page of these runs was built from `752017ed9e`. The commit after it changed tests and one line of a hook. Both builds run at the same time on the same seeded data, so other work on the Mac slows both alike. Both servers get an app's rank there. Without it, the server of 1.3.29 stood still for up to 20 seconds on the full Mac, and its window received only 13% and 38% of the updates in two runs. Earlier comparisons in the same folder: `window-benchmark-main.json` (3.3 times, before the heap settings), `window-benchmark-final.json` (4.6 times, before #2057) and `window-benchmark-t15.json` (6.6 times, before #2059).
- **The same page on screen:** after a run with a thread open, the last pictures of both builds are identical to the pixel in two of three pairs. In the third only the text of a notification differs. When a turn ends, the conversation stood at its end within 0.7 seconds in all six runs that looked at it.
- **Installed app:** CPU time from `ps`, a JavaScript profile of the running window, and the running turns and events from the app's own database. Figures: `reports/data/live-m5.json`.
- **Server:** `reports/data/server-rank-load-61.json`, `server-rank-load-17.json`, `thread-list-cost.json` and `signed-app-start-check.json`.
- **The Mac's cores:** 45 seconds, looking at all programs once a second and following each one back to what started it.
- **Before state:** `reports/before.md`.
- **Repeat it:** the benchmark, the tools, the raw run files and a guide are in `/Users/anton/.specwithcode/m4/evidence/persi-window-cpu/README.md`.
