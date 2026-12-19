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
- [x] AC-03: A process born since the last sample has its CPU counted at first sight, capped by what the interval can hold, and is not counted again when its parent reaps it. Each owner reports the part of its CPU that came from children that already finished, and the process tree shows it as one line so the rows add up to the owner.
- [x] AC-04: A runtime process says which program it runs, and Persi's own processes say what they do. Only a program's file name is read from the command line; inline code, URLs and other arguments never leave the server.
- [x] AC-05: The machine total carries free and total space of the disk that holds Persi's data, from one `statfs` call at most every 30 s, off the sampling path. It matches `df` within 0.5% of the disk.
- [x] AC-06: The popover shows the disk row, says "Running low" under 10% or 25 GB free and "Almost full" under 5% or 10 GB, and lists the busiest projects with thread, working and process counts and Persi's own CPU and memory. In the popover every project and owner row has a chevron and opens with the keyboard, apart from Open thread. An open row lists its busiest processes first with name, role, CPU and RAM, four at first with a way to the rest, and says when an idle thread's processes are still busy. Open rows survive new readings and closing the popover; closed rows ask for no full reading.
- [x] AC-07: "By work" shows the disk row, the five biggest CPU users with project and thread, working counts on groups and a working or idle dot on threads. A machine on an older server shows everything it did before and none of the new rows. On Overview, a jump to Machine resources or a focus never moves the shell around the page: the list uses the window's height and wheel, Home and End reach the last row at 2000×1135, 1280×720 and 900×600, also after a resize.
- [ ] AC-08: After the next automatic release is installed on this Mac, the grader passes against it, including the disk check, and a public-safe capture of the grouped view is saved.

Renumbered December 19, 2026 to meet the 8-criterion close cap, with no outcome removed: old AC-03 and AC-04 are AC-03, old AC-05 is AC-04, old AC-06 is AC-05, old AC-07 and AC-10 are AC-06, old AC-08 and AC-11 are AC-07, old AC-09 is AC-08.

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
- D-04 The grader's rules were tightened after reading the first runs, so its pass is not a blind test. Changes made after seeing data: readable CPU became a pair of bounds (`ps` cannot see CPU used after a process's last sighting); thread CPU became one-sided for threads whose processes start or exit, and subtracts the finished-children part on builds that report it; process CPU and memory are graded for this user's processes only (others are unreadable estimates); reused pids and pids whose start time does not match are excluded; attribution gained two named buckets (shared-agent children, orphans bounded at 0.5% of thread CPU); a thread whose agent process serves several threads is reported, not graded; the workload baseline is the median idle level. Host CPU, host memory, disk, duplicates and the known-answer tolerances (5% or 1 CPU-s, 3% memory) were fixed before any run was read. The known-answer workload is the check that does not depend on these adjustments.
### Open
- none

## Tasks

### T-01 Grader and production comparison
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/collect.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/grade.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/grade-workload.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/workload.py, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/hostticks.py, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/session.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/README.md, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: node scripts/studio-verify/machine-resources/grade.mjs <private-run-dir>

### T-02 Server: CPU at first sight, finished children, labels, projects, disk
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessLabels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessLabels.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/DiskSpace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/DiskSpace.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/machineResources.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry

### T-03 Web: disk row, projects, top users, finished line
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.fixtures.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/ResourceMeter.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/OwnerProcessTree.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/processes/LiveProcessesByWork.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/verify.mjs | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources

### T-04 Grade the released build in production
- AC: AC-08 | Files: .specweave/increments/1922-resource-picture-grader/reports/grades/released-build.json | Test: node scripts/studio-verify/machine-resources/grade.mjs <private-run-dir>

### T-05 Popover rows open onto their processes
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/verify.mjs | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources

### T-06 Overview stays inside its shell
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/scrollWithinPage.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/scrollWithinPage.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/StudioOverview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/overview.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/lib/scrollWithinPage.test.ts

## Evidence

Grades name no thread, project or path. Raw runs stay outside the repository.

- Installed 1.3.2, 5 minutes, 146 frames: `reports/grades/installed-1.3.2-5min.json`, all checks pass. Host CPU 9.50 vs kernel 9.42 cores (0.86%). Process CPU for 25 processes: median 0.1%, total 360.9 vs 360.9 CPU-seconds. Memory for 104 processes: median 0.2%, total 24.08 vs 24.38 GiB. Host memory 60.56 vs 60.39 GiB. 0 duplicate processes. 0 of 299 marked processes under another thread, apart from 2 orphans counted under Persi (0.03 of 1,750 thread CPU-seconds) and 2 children of an agent process shared by several threads.
- Known answer on 1.3.2: `reports/grades/installed-1.3.2-workload.json` (window: `installed-1.3.2-workload-window.json`). Steady 30.01 vs 30.01 CPU-seconds (+0.01%), 426 short-lived children 107.90 vs 107.95 (−0.05%), memory −0.03%. On 1.3.2 per-thread CPU is verified exactly for the workload thread only; other threads with short-lived processes are checked from below.
- Branch build on a private data folder, 115 seconds, 59 frames: `reports/grades/branch-build-115s.json`, all checks pass. Host CPU 9.165 vs 9.163 cores (0.03%), process CPU median 0.15%, memory median 0.16%, disk 370.9 free of 1,857.9 GiB vs `df` 370.5. Known answer `reports/grades/branch-build-workload.json`: steady 30.62 vs 30.01 (+2.03%), 450 short-lived children 114.02 vs 113.75 (+0.24%), memory +0.19%.
- Reviews by Gemini 4 Neon on Antigravity, in `reports/reviews/`: round 1 found 2 high, 4 medium, 1 low; round 2 found 1 high, 1 medium; all confirmed and fixed. Round 3 at `3a65f7793e`: ship, 0 findings. PR #1779 merged to `main` as `77d752944c` with all 19 checks green.
- Screens (headless, fixture data) are kept outside the repository with the machine's evidence.
- Overview scroll fault (T-06): reproduced headless on a private server at 2000×1135 by adding one visually hidden label at the end of the page, as real data has: the shell gained 23,757 px of hidden scroll height, a jump moved it 720 px, the top bar sat at −712 px and the wheel could not undo it. On the fixed build the same steps leave the shell at 0 with no hidden height; End puts the last row at 784 of 1,127 px. The cause on the owner's desktop app was not observed directly: it is inferred from the matching picture and the reproduced mechanism.
- PR #1785 (T-05, T-06): reviews round 4 (1 high, 1 medium, 1 low, all fixed) and round 5 at `79512f70cc` (ship, 0 findings); merged to `main` with all 13 checks green. The same hidden-label fix went into the shared scroll area used by Live Processes, Releases, Status, Usage and the design gallery. Settings keeps the old pattern.
- Released Persi 1.3.13 in production on December 19, 2026, 300 seconds: `reports/grades/released-build.json`, all 11 checks and the known answer pass. Host CPU 5.823 vs kernel 5.828 cores, attribution 0 of 229 wrong, disk 459.6 vs `df` 459.6 GiB, workload memory −0.1%. An earlier run the same day failed attribution on one short-lived test fixture process (recorded in the file). Capture: `reports/grades/by-work-released-1.3.13.png`. Later fixes shipped in PRs #1845 and #1847.
