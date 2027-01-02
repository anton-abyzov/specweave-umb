# The app records a memory profile of its window before it runs out of memory

## Problem

On M5 the main window goes white and reloads every 10 to 29 minutes (42 times in a row from December 8 09:01 EST to December 9 01:27 EST). Each time the window's renderer runs out of JavaScript heap: all 23 macOS crash reports are `V8::FatalProcessOutOfMemory`, and the V8 region grows from 1,952 MB at 4.5 minutes to 3,550 MB at 16.5 minutes after a reload. Findings: `.specweave/reports/threads/2026-12-09-window-goes-white-reloads-m5-92d41c-22c3b4.md`.

What holds the memory is unknown, because the app records only the process working set (`renderer-history.ndjson`), never the JavaScript heap. An agent cannot open Developer Tools in the app (the app refuses agent input into its own windows), and an isolated copy does not reproduce it: 2,500 seeded threads with 15 forced reconnects grew the heap by 2.2 MB per reconnect, against about 1,600 MB in 12 minutes on the live window. Increment 1608 changed code without a heap number and did not stop the crashes.

## Scope

In: the desktop app records an allocation sampling profile of the main window by itself when its memory is high, as a file in the logs folder. Out: the fix for the growth itself (a follow-up increment once a profile names the retainer), uploading profiles anywhere, other windows (previews, splash, picture-in-picture), Linux and Windows specifics beyond what the shared code gives.

## Acceptance Criteria

- [x] AC-01: When the main window's working set first reaches 3 GiB, the app starts V8 allocation sampling on that renderer; below that it attaches nothing.
- [x] AC-02: When a sampled main window reaches 5 GiB, the app writes the sampling profile to `logs/renderer-heap/<UTC time>-pid<pid>.heapprofile`, at most 2 files per renderer process and at least 4 minutes apart, and keeps the newest 6 files.
- [x] AC-03: Recording never starts while Developer Tools is open or another debugger is attached, and stops cleanly when Developer Tools opens, the renderer exits or the window closes; a failure at any step is logged once and never affects the window.
- [x] AC-04: A new renderer process in the same window (after a crash reload) is sampled again from scratch.
- [x] AC-05: `STUDIO_RENDERER_HEAP_PROFILE=off` turns recording off.

## Approach

`apps/desktop/src/telemetry/RendererHeapProfile.ts`: a pure `decideHeapProfileStep` (state, working set, time, devtools open) returning `start`, `dump` or `none`, plus file naming and pruning helpers; and `makeRendererHeapProfiler`, which drives `webContents.debugger` (`attach("1.3")`, `HeapProfiler.enable`, `HeapProfiler.startSampling` with a 256 KiB interval, `HeapProfiler.getSamplingProfile`) and writes files. `DesktopRendererHistory.recordMetrics` already sees the main window's working set every 30 seconds and calls the profiler for the `main` surface; its `render-process-gone` and `destroyed` handlers reset it.

Sampling starts at 3 GiB, so the profile holds what was allocated after that point and is still alive at 5 GiB: the growth, not the baseline. A sampling profile has function names, script URLs and sizes, no object contents, and stays on the machine.

Rejected: a full heap snapshot (`takeHeapSnapshot`) at 5 GiB, which needs memory the renderer no longer has and holds object contents. Sampling from process start, which costs every user for a problem seen on one machine. A larger V8 heap limit, which the 4 GB ceiling makes useless.

Risk: an attached debugger blocks nothing the user does; opening Developer Tools replaces it (handled by AC-03). `getSamplingProfile` near the limit could fail; the failure is caught.

## Decisions

### Asked
- D-01 Record the profile by hand or automatically → owner answered "I will record it", then asked the agent to do it all; the app refuses agent input into its own windows, so automatic recording is the agent's route. A hand-recorded profile, if it arrives first, is used the same way.
### Defaulted (change any before sw-do)
- D-02 On by default with an environment switch to turn it off, no Settings toggle → yes (reversible; local file only).
- D-03 Thresholds 3 GiB start, 5 GiB dump → yes (crashes happen between 5.3 and 7.0 GiB working set).
### Open
- none

## Tasks

### T-01 Heap profile decisions and recorder
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/desktop/src/telemetry/RendererHeapProfile.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/telemetry/RendererHeapProfile.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/telemetry/DesktopRendererHistory.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/telemetry/RendererHeapProfile.test.ts
