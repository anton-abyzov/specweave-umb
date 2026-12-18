# Resource picture: production grader and work-first ranking

## Problem

Anton (December 17, 2026), on the machine resources pill (1904) and the Live Processes page (1908, 1920): "Improve those visualizations. Go with the most priority ones, maybe the ones grouped by project and by threads: what is using and what is in progress. For example, we run a lot of Node processes. Sometimes it's just persi Helper or whatever. We must have a real picture of what resources we utilize. You must run a comparison, do some kind of grader, and verify that everything is really working in production as it was supposed to be, with real memory and CPU shown." He added: "this could be extended to support free space on your disk, because a lot of the time you're running out of space."

Evidence from the installed Persi 1.3.2 on a busy 18-core Mac:

- Nothing had compared what the installed app shows with what macOS reports. 1904 checked the monitor alone and a private server, and 1920 was proven on fixtures only.
- A thread's CPU did not add up from its visible rows. In one sample a thread showed 2.35 cores while its listed processes summed to 0.99: the rest was compiler and test workers that had already finished. About half of all CPU on the machine was in such short-lived processes.
- Rows named `node`, `Persi` and `Persi Helper` said nothing about what they ran or did.
- The pill listed five owners flat, with no project rollup, no figure for Persi's own cost and no disk space.

## Scope

In: a repeatable grader for a running app against independent macOS samples; fixes for what it finds; in the pill popover a disk row with a low-space warning, a "By project" section and Persi's own cost; on Live Processes "By work" the disk row, the top CPU users with their project and thread, working counts and a status dot; a "Short-lived processes" line under each owner; readable process descriptions.

Out: per-thread history, disk usage by folder (that needs a scan), Linux and Windows grading (the grader reads macOS tools), changes to the monitor binary, splitting a shared browser across threads.

## Acceptance Criteria

- [x] AC-01: A grader records a running app's frames beside `ps`, `top`, `vm_stat`, `df` and kernel CPU ticks over the same seconds, matches processes by pid and start time, and reports each check with its tolerance. Its output names no thread, project or path.
- [x] AC-02: The installed 1.3.2 on this Mac passes the grader over a 5-minute window, and a known-answer workload (steady CPU, 426 short-lived children, 1.5 GiB) is reported within 5% CPU and 3% memory.
- [x] AC-03: A process born since the last sample has its CPU counted at first sight, capped by what the interval can hold, and is not counted again when its parent reaps it.
- [x] AC-04: Each owner reports the part of its CPU that came from children that already finished, and the process tree shows it as one line so the rows add up to the owner.
- [x] AC-05: A runtime process says which program it runs, and Persi's own processes say what they do. Only a program's file name is read from the command line; inline code, URLs and other arguments never leave the server.
- [x] AC-06: The machine total carries free and total space of the disk that holds Persi's data, from one `statfs` call at most every 30 s, off the sampling path. It matches `df` within 0.5% of the disk.
- [x] AC-07: The popover shows the disk row, says "Running low" under 10% or 25 GB free and "Almost full" under 5% or 10 GB, and lists the busiest projects with thread, working and process counts and Persi's own CPU and memory.
- [x] AC-08: "By work" shows the disk row, the five biggest CPU users with project and thread, working counts on groups and a working or idle dot on threads. A machine on an older server shows everything it did before and none of the new rows.
- [ ] AC-09: After the next automatic release is installed on this Mac, the grader passes against it, including the disk check, and a public-safe capture of the grouped view is saved.

## Approach

Server: `MachineResourceModel.ts` (born-in-interval CPU, `finishedCpuCores`, `topProjects`, disk in totals), `ProcessLabels.ts` (descriptions), `DiskSpace.ts` and `MachineResources.ts` (background reading). Contract: three optional fields in `machineResources.ts`, so older servers and windows stay compatible. Web: `machineResources.work.ts` (pure, table-tested), `ResourceMeter.tsx` (`DiskMeter`), `MachineResourcePill.tsx`, `LiveProcessesByWork.tsx`, `OwnerProcessTree.tsx`, `MachineResourceLeaderboard.tsx`. Grader: `scripts/studio-verify/machine-resources/`.

Rejected: `ps -S` for reaped-children CPU (it returned none on this macOS); `ps %cpu` (a decaying average); showing script paths or full arguments; a recursive size scan for disk.

Limits recorded by the grader: other users' processes are labelled estimates outside the totals; a process whose parent exited before the app first saw it, with no thread marker of its own, counts under the Persi app (0.03 of 1,750 thread CPU-seconds in the 5-minute run); children of an agent process shared by several threads are placed by working folder.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Disk shown is the volume of Persi's data folder, where worktrees and the database live. Free space is the `df` figure; Finder can show more because it adds purgeable space.
- D-02 Low-space thresholds: low under 10% or 25 GB, critical under 5% or 10 GB.
- D-03 Reading the installed app used `persi pair --scope diagnostics:read --ttl 5m`: one read-only session, revoked after the run.
- D-04 The attribution tolerance gained two named buckets after the first run (shared agent children, orphans bounded at 0.5% of thread CPU). All other tolerances were fixed before any run was read.
### Open
- none

## Tasks

### T-01 Grader and production comparison
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/collect.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/grade.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/grade-workload.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/workload.py, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/hostticks.py, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/session.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/README.md, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: node scripts/studio-verify/machine-resources/grade.mjs <private-run-dir>

### T-02 Server: CPU at first sight, finished children, labels, projects, disk
- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessLabels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessLabels.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/DiskSpace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/DiskSpace.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/machineResources.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry

### T-03 Web: disk row, projects, top users, finished line
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.fixtures.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/ResourceMeter.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/OwnerProcessTree.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/processes/LiveProcessesByWork.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/verify.mjs | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources

### T-04 Grade the released build in production
- AC: AC-09 | Files: .specweave/increments/1922-resource-picture-grader/reports/grades/released-build.json | Test: node scripts/studio-verify/machine-resources/grade.mjs <private-run-dir>

## Evidence

- Installed 1.3.2, 5 minutes, 146 frames: `reports/grades/installed-1.3.2-5min.json`, all checks pass. Host CPU 9.50 vs kernel 9.42 cores (0.86%). Process CPU for 25 processes: median 0.1%, p95 0.55%, total 360.9 vs 360.9 CPU-seconds. Memory for 104 processes: median 0.2%, total 24.08 vs 24.38 GiB. Host memory 60.56 vs 60.39 GiB. 0 duplicate processes, 0 processes under a wrong thread.
- Known answer on 1.3.2: `reports/grades/installed-1.3.2-workload.json`. Steady 28.82 vs 30.01 CPU-seconds (−3.95%), 426 short-lived children 105.47 vs 107.95 (−2.3%), memory 1,610,122,632 vs 1,610,612,736 bytes (−0.03%).
- Branch build on a private data folder, 90 seconds: `reports/grades/branch-build-90s.json`, all checks pass, disk 372.4 free of 1,857.9 GiB vs `df` 372.3 of 1,857.9.
- Tests: 248 passed, 1 skipped in `apps/server/src/resourceTelemetry` and `apps/web/src/components/machineResources`. Web and server typecheck: 0 errors. Lint on changed files: clean.
- Headless fixture verifier, light and dark at 1280 and 390 px: 18 screenshots in `/Users/anton/.specwithcode/m5/evidence/1922-resource-picture-grader/ui/`.
