# Before: Persi 1.3.29 on M5, December 24, 2026

The installed app was measured while it ran, without a restart. It had been running since December 23, 2026, 11:30 PM ET, on an M5 Max with 18 cores and 128 GB. Other work kept the load average between 20 and 41.

## Where the CPU time went

```chart
bars | CPU time in about 16.5 hours | minutes
Window (renderer) | 686
Server | 455
GPU helper | 43
Main process | 15.6
```

The window used 69% of a core on average and the server 46%, with peaks above 200%.

## The window, 40 seconds of JavaScript profile

```chart
stack | Main thread in 40.2 seconds | s
Lists and pages rendering in React | 17.5
Other work | 4.4
Idle | 18.3
```

| Measured | Result |
|---|---|
| Main thread busy | 21.9 of 40.2 s, about 545 ms per second |
| Every other thread of that process | under 2% each |
| `ThreadsPane` | 6,655 ms |
| `StudioSidebar` | 2,683 ms, of which attention 2,088 ms |
| `CoordinatorConversation` | 2,213 ms |
| `ProjectWorkspaceSurface` | 1,618 ms |
| `LiveQuotaAlerts` | 622 ms |
| `NextNeedsYouShortcut` | 442 ms |
| Garbage collection | 1,324 ms |
| Blocks over 50 ms | 45, together 21.3 s |
| Blocks over 200 ms | 22, together 18.4 s, the longest 4.6 s |
| JavaScript heap | 1.40 GB |
| Process footprint | 2.2 GB, peak 3.6 GB; working set peak 4.57 GiB |

The project had 4,815 threads, 2,563 of them not archived. Three agents were working.

## Traffic to the window, 40 seconds

| Measured | Result |
|---|---|
| WebSocket messages | 472, about 20 MB |
| Whole provider lists | about 17 MB of it |
| Sockets | 12 for 6 machines; every pushed event arrived twice |

## The server, 30 seconds of profile

| Measured | Result |
|---|---|
| Busy | 10,489 ms, 35% of a core |
| Board auto-start sweep | 1,958 ms |
| Provider fallback sweep | 1,620 ms |
| Garbage collection | 1,203 ms |

## The benchmark

Both builds run headless on the same seeded data: 5,122 threads (2,564 in the open project), 3 machines, the project page open and a replayed event stream. It is lighter than the live app: 1.3.29 uses 281 to 349 ms of window CPU per second there, against about 545 ms live, and there is no Electron shell around it. Ratios from it are for the window only.

| 1.3.29, runs on a full seed | Range |
|---|---|
| Window CPU, steady | 281 to 349 ms per second |
| Window CPU, switching threads | 568 to 664 ms per second |
| Thread opens, median | 564 to 931 ms |
| Longest block, steady | 205 to 286 ms |
| Server CPU, steady | 178 to 216 ms per second |
| Connections per machine | 2 |

Raw data: `/Users/anton/.specwithcode/m4/evidence/persi-window-cpu/live/` and `/Users/anton/.specwithcode/m4/evidence/persi-window-cpu/results/`.
