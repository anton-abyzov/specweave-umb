# Results: Persi's CPU use on M5, before and after

```chart
bars | Window CPU for the same work | ms per second
Project page, 1.3.29 | 361
Project page, now | 56
Running thread open, 1.3.29 | 784
Running thread open, now | 121
```

For the same recorded work the window now uses 6.5 times less CPU, both on the project page and with a running thread open. Its main thread, which every click waits for, uses 8.4 and 7.0 times less. The goal was at least 5 times, and the window meets it.

All of Persi together, with its server, browser and graphics processes, uses 3.1 to 3.7 times less while agents work at the normal rate, and 2.5 times less while you switch threads. That misses 5 times: the server went down only 1.9 times and is now the largest part.

These figures come from a test in headless Chromium, with both builds running side by side. The app on M5 has all 20 pull requests since December 25, 2026, 3:01 PM ET, as version 1.3.35. In its first hour it used 0.86 of a core with 16 agents running, and 0.79 over its first two hours. 1.3.29 used 1.21 with 7. That is 1.4 to 1.5 times less CPU in real use, for 2.4 times as many agents. Real work differs from day to day, so the test is the fair comparison.

One wait is still long. Opening a busy thread kept the window working for 2.8 and 2.3 seconds in the two opens that were captured in the app. The test does not show this.

Spare cores could not help. A window draws on one thread, and that thread was busy with work nobody needed. Spare memory could: the window's JavaScript data may now double before it is cleaned up (#2055), and old renders no longer pile up in it (#2037). In 40 seconds of the live window, garbage collection takes 0.4 to 0.5 seconds. On 1.3.29 it took 1.3 seconds, on 1.3.33 1.6 to 1.9.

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

The five pairs agree: 6.5 to 6.9 times for the whole process, 8.3 to 9.0 for the main thread. Two more pairs with all 20 pull requests went from 391 to 57 ms, 6.8 and 7.0 times less.

### All of Persi together

The window is the part this work was about. These rows add the server and the browser and graphics processes.

| ms of CPU per second | Pull requests | Pairs | 1.3.29 | Now | Change |
|---|---|---|---|---|---|
| Project page, agents working | first 16 | 5 | 611 | 195 | **3.1 times less** |
| Project page, agents working | all 20 | 2 | 677 | 194 | **3.5 times less** |
| Running thread open | all 20 | 3 | 1,514 | 404 | **3.7 times less** |
| Project page, agents ten times as fast | first 16 | 3 | 1,485 | 369 | 4.0 times less |
| Running thread open, ten steps a second | all 20 | 3 | 2,740 | 1,163 | 2.4 times less |
| Switching projects | first 16 | 3 | 1,316 | 459 | 2.9 times less |
| Switching threads | first 16 | 5 | 1,435 | 584 | 2.5 times less |
| Switching threads with real content | all 20 | 3 | 1,213 | 476 | 2.5 times less |

On the project page the server was 41% of the total and is 67 to 69% now. With a running thread open it went from 19 to 40%.

### More agents at work

The same test with agents that write ten times as fast: three pairs, the first 16 pull requests. One pair with all 20 gave 12.5 times less for the window. 1.3.29 could not keep up: its main thread was busy 84% of the time, and its window received 6.4 updates a second where the new one received 9.6.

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

The times count from letting go of the mouse button until the content shows. Every click held the button for 80 ms, about as long as a person does, and the new window uses that time to request the thread. Counted from pressing the button, a thread opens in 251 ms instead of 757, 3.0 times faster. The table shows the first 16 pull requests. In two pairs with all 20, opening a thread went from 738 to 167 ms.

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

### Switching between threads with real content

The threads of the test have 90 steps each. Real ones are heavier: half of 276 recent threads on M5 have more than 147 steps, and a tenth more than 1,372. So twelve threads of the test got the content of real ones, 123 to 1,421 steps each. Three pairs, 36 opens in each build.

| | 1.3.29 | Now | Change |
|---|---|---|---|
| Opening a thread, median | 669 ms | 239 ms | **2.8 times faster** |
| Opening a thread, slowest 5% | 1,261 ms | 429 ms | 2.9 times faster |
| Going back to the list, median | 432 ms | 137 ms | 3.1 times faster |
| Whole window process while switching | 801 ms per second | 213 | 3.8 times less |
| Its main thread | 630 ms per second | 141 | 4.5 times less |
| Longest block, median run | 754 ms | 326 ms | 2.3 times shorter |

## The installed app, real work

Measured while it ran on M5, without a restart. This is real use, so the work differs from version to version.

| | 1.3.29 | 1.3.33 | 1.3.35 |
|---|---|---|---|
| Pull requests of this work in it | none | 7 | all 20 |
| Measured for | 16.5 hours | 12.4 hours | 1 hour |
| Agents running at a time | 6.6 | 14.1 | 16.1 |
| Updates the server stored, per second | 2.3 | 4.2 | 6.6 |
| Window, share of one core | 69% | 13% | 22% |
| Server, share of one core | 46% | 35% | 58% |
| Graphics and main process | 6% | 2% | 6% |
| **All of Persi, share of one core** | **121%** | **50%** | **86%** |
| The same for each running agent | 18.4% | 3.6% | 5.4% |
| The same for each stored update | 525 ms | 119 ms | 130 ms |

All of Persi uses 1.4 times less CPU on 1.3.35 than on 1.3.29, with 2.4 times as many agents and 2.9 times as many updates. For each running agent that is 3.4 times less, for each update 4.0 times less. This fits the test. The window alone uses 3.1 times less, and 7.6 times less for each agent. Over its first two hours 1.3.35 used 79% of a core, with 15.9 agents and 6.8 updates a second.

The server uses more of a core than on 1.3.29, because it stores more: one update costs it 88 ms of CPU now and cost 199 ms.

1.3.33 looks better than 1.3.35 here, but its window was covered from shortly after its start until about 1 PM, except for a few minutes, and macOS does not draw a covered window. The window of 1.3.35 was in view for most of its hour, and the start of the app is part of that hour. While 1.3.33 was in view (1:00 to 2:02 PM, 18.6 agents, 4.7 updates a second), its window used 27.5% of a core and its graphics process 12.1%. On 1.3.35 it is 22.2% and 4.0%, with 6.6 updates a second.

| In 40 seconds | 1.3.29 | 1.3.33 | 1.3.35 |
|---|---|---|---|
| Traffic to the window | 20.3 MB | 6.6 MB | 14.0 MB |
| Provider lists in it | 17 MB | 5.7 MB | 7.5 MB |
| Connections | 12 | 5 | 5 |

The provider lists of 1.3.33 and 1.3.35 came from one machine. m1 still runs 1.3.31 and resends its whole list, 1.4 to 1.5 MB each time. The fix is in 1.3.32 and later, so this ends when m1 updates. Two threads were opened during the last reading, 2.7 MB together.

## How long agents wait for Persi

```chart
bars | Eight kinds of calls to Persi's own tools: how many took over 5 seconds | %
1.3.29 | 17.4
1.3.33 | 21.4
1.3.35 | 0.9
```

Agents read, message and search each other's threads through the server. While a call runs, the agent usually waits. The app's database records when each call starts and ends. Eight kinds are counted: list, read, search and message threads, ask for a task's status, search the project's knowledge, read and write its memory. These are all such calls about this Mac: 1,429 on 1.3.29, 1,179 on 1.3.33 and 469 in the first hour of 1.3.35.

Starting a worker or a thread, listing the machines and listing the memory files are left out of the table, because most of them wait for more than this server. With them, 20.6% of 1,577 calls took over 5 seconds on 1.3.29, 22.7% of 1,311 on 1.3.33 and 1.6% of 490 on 1.3.35.

| Seconds, half of the calls under / 90% under | 1.3.29 | 1.3.33 | 1.3.35 |
|---|---|---|---|
| List the threads | 9.2 / 46 | 7.8 / 50 | 0.05 / 1.4 |
| Send a message to a thread | 1.4 / 129 | 0.8 / 24 | 0.35 / 1.1 |
| Read a thread | 0.7 / 4.9 | 0.1 / 6.4 | 0.1 / 0.3 |
| Search the threads | 1.7 / 9.8 | 5.7 / 20 | 2.2 / 4.8 |
| Search the project's knowledge | 0.5 / 3.5 | 0.8 / 10 | 0.1 / 0.9 |
| **All eight kinds of calls** | **0.8 / 9.9** | **0.35 / 17** | **0.1 / 0.9** |

The Mac was busy in that hour too. From 3:45 to 4:01 PM ET the load average reached 87 on 18 cores, and none of 77 calls took over 5 seconds.

The window waits less as well. When you open a thread of this Mac, its messages arrive after 52 ms instead of 321 (median of 31 opens on 1.3.35 and 18 on 1.3.29), and nine of ten arrive within 353 ms instead of 984. Drawing them comes on top.

The server stood still for over 10 seconds 6 times in the 23 hours of 1.3.29, 17 times in the 12 hours of 1.3.33, and not once in the first two hours of 1.3.35. All 17 fell between 1:08 and 2:17 PM ET on December 25, 2026, while the load average was 45 to 146. 1.3.33 still ranks its server like any agent and reads every thread for each list. #2047, #2048 and #2052 change that. Both reasons fit, but no single one of the 17 was traced to its cause.

## How long the window stands still

A click or a key waits until the window's main thread is free. Each capture is 40 seconds of the live window.

| | 1.3.29, in view | 1.3.33, in view | 1.3.33, hidden | 1.3.35, in view | 1.3.35, threads opened |
|---|---|---|---|---|---|
| Agents running | 3 | 5 | 14 | 16 | 22 |
| Updates the server stored meanwhile | 28 | 48 | 69 | 517 | 354 |
| Whole window process, CPU time | 32.6 s | 7.4 s | 5.6 s | 8.5 s | 17.2 s |
| Main thread busy | 21.9 s | 4.4 s | 3.6 s | 5.1 s | 12.2 s |
| Garbage collection in it | 1.3 s | 1.6 s | 1.9 s | 0.5 s | 0.4 s |
| Stretches over 200 ms | 22 | 4 | 6 | 2 | 4 |
| Longest stretch | 4,600 ms | 275 ms | 490 ms | 443 ms | 2,264 ms |

The first and the fourth capture compare best: both in view, no thread opened. The main thread was busy 4.3 times less, with 5 times as many agents and 18 times as many updates.

Garbage collection was two thirds of the long stretches left on 1.3.33. #2037 and #2055 were aimed at that. On 1.3.35 it takes a fifth to a third of the time it took there.

The last capture shows what is left. Two busy threads were opened in it, while the load average was 58 to 87. Each open kept the window working for 2.8 and 2.3 seconds: about 25 drawings in a row, each followed by a measurement of the page. The 1.3.29 capture holds no such open, so there is no value from before. The longest block in the test with real content is 341 ms, so the test does not show this case.

## What was wrong

| What cost the CPU | Pull request |
|---|---|
| The window connected to every machine twice (12 sockets for 6 machines), so it handled every update twice. Each provider check resent the whole provider list: 17 of 20 MB in 40 seconds. | [#2018](https://github.com/anton-abyzov/persi/pull/2018) |
| Every small update, about one a second, recalculated the whole project: 2,563 threads in the list, the sidebar, the project page and the conversation. React's compiler had skipped the heaviest components. | [#2029](https://github.com/anton-abyzov/persi/pull/2029) |
| One style rule on the page root restyled 4,400 to 5,800 elements for every added button or icon. | [#2031](https://github.com/anton-abyzov/persi/pull/2031) |
| Lists redrew for every step of every running agent. They now show progress once a second, and every 5 seconds while the window is hidden. | [#2032](https://github.com/anton-abyzov/persi/pull/2032) |
| One changed thread redrew all visible rows, and each provider check redrew the whole conversation. | [#2038](https://github.com/anton-abyzov/persi/pull/2038) |
| Old renders stayed in memory: 1.40 GB of JavaScript data. The same data takes about 110 MB when it is opened. | [#2037](https://github.com/anton-abyzov/persi/pull/2037) |
| The recorder that looks for memory leaks never stopped by itself. | [#2053](https://github.com/anton-abyzov/persi/pull/2053) |
| With the window drawing far less, garbage collection was a third to a half of what was left. V8 kept the heap small although the Mac has 128 GB. | [#2055](https://github.com/anton-abyzov/persi/pull/2055) |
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

## The same answers as before

A faster window must not show something else (AC-04). The old code ran beside the new code on the same input, and every answer was compared.

| What was compared | How much | Difference |
|---|---|---|
| Which threads need attention (#2029) | 1,080,000 random lists and updates | none |
| The thread list as HTML, which shows each group with its count and each thread's status (#2029) | about 1,200 renders side by side | none |
| What each thread waits on, subagent counts, delegation states, lists (#2057) | 600 runs of 150 updates, 1.96 million answers | none |
| Alerts (#2057) | 800 runs, about 87,000 updates | none |
| Pull request chains (1.3.29 beside `d680c876d7`) | 80,000 random threads in four states each, 640,000 answers | none |
| Thread titles in messages (#2032) | 5,843 real messages against 4,844 titles, and millions of random cases | two kinds |

The first kind of difference in titles is a repair: a title that starts inside a word used to hide the title right after it, and no longer does. The second kind is Turkish and Greek letters whose lower case has another length.

One more difference came out at the very end, and no comparison had caught it. Since #2064 the working lights rest while another app is in front. In 1.3.35 they also stood still while you worked in the preview inside Persi's own window, although the agent went on. [#2083](https://github.com/anton-abyzov/persi/pull/2083) repairs that.

A changed thread still shows its change. In the comparison of chains 198,550 of 240,000 updates changed the answer, in both builds alike. The tests kept with the code cover the lists (`ThreadsPane.test.tsx`, `threadShell.test.ts`).

## The server on a busy Mac

| 59 to 62 programs want 18 cores | Before | After #2047 |
|---|---|---|
| Server answers a thread open, median | 170 ms | 8 ms |
| Server answers a thread open, slowest 5% | 398 ms | 21 ms |
| Server answers a thread open, longest | 627 ms | 80 ms |

On another busy run (65 to 91 programs, described in #2047) one busy thread got 24 to 33% of a core at the old rank and 98% at the new one. With 17 programs, fewer than the cores, both ranks are equally fast (7 and 6 ms).

Only the server's main thread gets the higher rank (46). The agents it starts keep the ordinary one (31). Of 24 programs it had started, one ran at 46 too: a headless browser. Chromium takes that rank by itself, also when an ordinary shell starts it. A Mac that refuses the new start command starts its server as before.

| An agent asks for the thread list (5,122 threads, 2,258 of them archived) | Before | After #2048 and #2052 |
|---|---|---|
| Answer, median | 4,749 ms | 13 ms |
| Server CPU for one call | 1,504 ms | 22 ms |
| Longest freeze for everybody else | 704 ms | 78 ms |
| Four agents ask at once, median | 17,989 ms | 11 ms |

Agents now get archived threads only when they ask for them.

## Memory

```chart
bars | Working set of the window in the installed app, minutes 10 to 90 after the start | MB
1.3.29 | 1748
1.3.33, covered | 557
1.3.35, in view | 1176
```

The memory that belongs to the window alone, its footprint, was 2.2 GB on 1.3.29 after 16.5 hours. On 1.3.35 it was 0.79 GB after one hour and 0.68 GB after two, with a peak of 1.1 GB. 1.3.33 had 0.57 GB after 5.7 hours, but its window was covered. On 1.3.35 the working set is larger than the footprint, because it also counts shared code, mapped files and memory that was already given back.

The window of 1.3.33 grew. Its working set per half hour (medians) was 539 MB from 5 AM ET, 633 from 7 AM, 698 from 9 AM, 900 to 968 between 10:30 AM and 1 PM, and 1,067 to 1,439 between 1 and 3 PM, when it was in view for part of the time. The highest reading was 1,622 MB. An open running thread kept its old renders there. #2037 ends that. In the test at ten times the activity the window of 1.3.33 held 152 MB of JavaScript data after 90 seconds and 225 MB after 240 seconds. The finished one held 131 MB and 135 MB.

On 1.3.35 it was 1,023 MB in minutes 15 to 30, and 1,157, 1,173 and 1,195 MB in the three half hours after that. Two hours are too short to say whether it grows. It may use more than 1.3.33 on purpose: #2055 lets its memory double before V8 cleans up, which is why garbage collection takes less time.

The server's memory did not get smaller, and it swings. On 1.3.35 its footprint was 1.0 GB after one hour, 2.0 GB after 84 minutes and 1.0 GB after two hours, with a peak of 3.1 GB. On 1.3.29 it was 1.4 GB after 16.5 hours, with a peak of 3.4 GB. Its JavaScript data swings too: 1.9 GB after 84 minutes, and 0.41 to 0.43 GB right after each of the five full collections in the three minutes that followed. The working set moved between 1.4 and 3.5 GB. What else is in it, and whether it grows over days, was not looked into.

The graphics process did not get smaller either: 819 MB on 1.3.29, and 1,143 and 829 MB on 1.3.35 after one and two hours, with a peak of 1,622 MB.

## What fills the Mac now

```chart
stack | The Mac's 18 cores on December 25, 2026, 3:28 PM ET | cores
Agents' own programs | 6.01
Programs gone within a second | 1.2
macOS | 0.83
Persi itself | 0.7
Other apps | 0.23
Idle | 9.03
```

Persi itself used 0.7 of the 18 cores in these 45 seconds, and 0.86 on average in the first hour of 1.3.35. On 1.3.29 it was 1.21, with fewer than half as many agents. The rest is what the agents start: Python, `node`, Blender, test browsers.

The Mac was half idle then. It is not always: at 5:26 AM ET the agents' own programs took 12.8 cores and 0.3 were idle. Persi treats 12 agents at a time as full for this Mac, but only as advice when it places new work. 5 to 22 were running on December 25.

## What stayed under 5 times

- **All of Persi together:** 3.1 to 3.7 times less while agents work at the normal rate, 2.4 to 2.9 while you switch or an open thread makes ten steps a second.
- **The server:** 1.9 times less in the test. It is now the largest part of Persi's CPU. The two background sweeps that were a third of its work in the 1.3.29 profile cost much less now (#2035). When an agent makes the server read all threads, that takes 0.02 seconds of CPU instead of 1.5. Those reads were only about 1% of the server's CPU on 1.3.29, so this shortens waits more than it saves CPU. In three 40-second profiles of 1.3.35, database calls took 21 to 34% of its working time and garbage collection 3 to 11%. It also starts about 480 short programs a minute.
- **Opening a busy thread in the app:** 2.8 and 2.3 seconds of work for the window in the two opens that were captured, 2.3 seconds of it without a pause. This is the longest wait left.
- **Switching threads:** 3.3 times less CPU, and a thread opens 4.0 times faster. With real content it is 3.8 times less, and 2.8 times faster. Opening one is real work: its messages must be loaded and drawn, and that is spread over many components. Since #2059 the window draws a thread once instead of twice, so the time is shorter, but that one drawing is the longest block left: 290 ms in the median run and 311 ms in the worst, with real content 326 and 341 ms.
- **An open thread whose agent makes ten steps a second:** 4.5 times less for the window, 4.5 for its main thread. The new window also handled 2.4 times as many updates there. In a profile of this case React takes 45% of what is left on the main thread, and the browser itself (layout, styles, painting) 29%.
- **The browser and graphics processes with a running thread open:** 3.5 times less. The conversation follows the agent by scrolling, and a moving picture has to be drawn.

## How it was measured

- **Benchmark:** `reports/data/window-benchmark-final-main.json`, `window-benchmark-busy.json` and `window-benchmark-projects.json`. With a running thread open: `window-benchmark-open.json` and `window-benchmark-open-busy.json`. The project page with all 20 pull requests: `window-benchmark-finished.json` and `window-benchmark-finished-busy.json`. The test browser draws without a graphics card, so its graphics figures compare the two builds. They are not what the graphics process costs in the app. The first three files used `42b1a3a8a3` (the first 16 pull requests). The four with all 20 used the page built from `752017ed9e`, in all nine runs. The server records the commit its checkout stands at. In four of the nine runs that is the next one, `0af7aeee5f`, which has the same content as `d680c876d7`. It changed tests and one line of a hook in the window, and nothing in the server. The runs with real content used the same page and the server of `d680c876d7`. Both builds run at the same time on the same seeded data, so other work on the Mac slows both alike. Both servers get an app's rank there. Without it, the server of 1.3.29 stood still for up to 20 seconds on the full Mac, and its window received only 13% and 38% of the updates in two pairs of runs. Earlier comparisons in the same folder: `window-benchmark-main.json` (3.3 times, before the heap settings), `window-benchmark-final.json` (4.6 times, before #2057) and `window-benchmark-t15.json` (6.6 times, before #2059).
- **All processes:** `reports/data/all-processes.json`, with the ratio of every single pair.
- **The same page on screen:** after a run with a thread open, the last pictures of both builds look identical in two of three pairs. In the third only the text of a notification differs. When a turn ends, the conversation stood at its end within 0.7 seconds in all six runs that looked at it.
- **Threads with real content:** `reports/data/window-benchmark-real-threads.json`. The content stayed on M5 and was deleted after the test.
- **The list keeps its place:** both builds were scrolled to four places, opened a thread there and went back. Both then show the row that was left, in the middle and with the focus.
- **Installed app:** CPU time from `ps`, a JavaScript profile of the running window, and the running agents and stored updates from the app's own database. The waits of agents are the start and end times in the same database. Figures: `reports/data/live-m5.json`. The table shows the first hour of 1.3.35, and the readings after 84 minutes and two hours are in the same file. An earlier version of this page said that the server of 1.3.33 never stood still. That covered its first 1.6 hours only.
- **Server:** `reports/data/server-rank-load-61.json`, `server-rank-load-17.json`, `thread-list-cost.json` and `signed-app-start-check.json`.
- **The Mac's cores:** 45 seconds, looking at all programs once a second and following each one back to what started it.
- **Before state:** `reports/before.md`.
- **Reviews of the code:** another model family approved each of the 20 pull requests (`reports/reviews/`). In 11 of them one or two small commits followed, twelve in all, which answered its lesser points. The largest changed 36 lines of the product. That family did not read them again. A fresh Claude session read all twelve at the end and found the flaw in the lights described above.
- **Check of this page:** a fresh session recomputed most of it from the raw data on December 25, 2026. It had 23 findings, among them a ratio for all of Persi that was too good (3.5 instead of 3.1) and a wrong reason for the server's memory. They are answered here. It did not open the app's database, so the numbers of running agents and stored updates were not checked a second time.
- **Repeat it:** the benchmark, the tools, the raw run files and a guide are in `/Users/anton/.specwithcode/m4/evidence/persi-window-cpu/README.md`.
