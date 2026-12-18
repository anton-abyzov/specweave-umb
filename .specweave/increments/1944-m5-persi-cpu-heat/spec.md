# 1944 Sustained Persi CPU and heat on M5

## Problem

The app shows about a quarter of CPU capacity while macOS reports a hot server and renderer. A different denominator can explain the readings but cannot explain the work. Identify which processes keep cores busy, how the numbers compare over the same windows and which avoidable work Persi performs.

## Scope

Measure the running app without changing its state. Check host and process CPU, memory, pressure, I/O, parallel jobs, the sampler, repeated file access, network and rendering activity. Correct reproducible Persi defects in the existing worktree. No forced updates, security changes, stress tests, user work interruption or direct store access.

## Acceptance Criteria

- [ ] AC-01: Matched five-second observations report the host CPU delta in percentage points, per-process CPU in cores by stable identity and used memory against macOS page counts. Explain any gaps and the limits of the comparison.
- [ ] AC-02: An incident record separates sustained server, renderer, monitor, task and external load from peaks and reports memory pressure, thermal signals, evidence for causes and safe relief.
- [ ] AC-03: A focused before and after check demonstrates a reduction in confirmed repeated work without losing current changes, with one directory walk for knowledge and at most one branch search per planning root per request.
- [ ] AC-04: A local single-job PR check defaults to one Vitest worker per package. Explicit worker counts, multi-job defaults, CI and server sharding stay unchanged. Prove the child setting in isolation with no heavy suite.

## Approach

Compare Mach ticks and process CPU time with the installed sampler in isolation. Correlate observed peaks with stacks, trace counts and bounded metadata samples. Check the installed tag against main before selecting a patch. Limit tests to the affected behavior. Split hub metadata from the full output inventory. Share branch ledger reads and report fallback listings only within one request and one planning root. Keep both original path checks.

## Decisions

### Defaulted

- D-01 Use existing telemetry and a separate copy of the installed executable with its own pipes. Never attach a debugger, issue access or disturb active jobs.
- D-02 Separate measured production results, inferences and local regression tests. Keep raw captures private.
- D-03 The measured test tree and the verification command both ran four workers under `--jobs 1`. Apply a lower default to that local invocation only. Keep the existing package selection, timeouts and gate results.

## Tasks

### T-01 Check the production counters and diagnose the heat
- AC: AC-01, AC-02 | Files: .specweave/increments/1944-m5-persi-cpu-heat/reports/incident.md, .specweave/increments/1944-m5-persi-cpu-heat/reports/counters.json, .specweave/increments/1944-m5-persi-cpu-heat/reports/check.py, .specweave/increments/1944-m5-persi-cpu-heat/reports/m5-cpu.png, .specweave/increments/1944-m5-persi-cpu-heat/reports/heat.html | Test: python3 .specweave/increments/1944-m5-persi-cpu-heat/reports/check.py

### T-02 Remove duplicate disk work in knowledge and thread progress
- AC: AC-03 | Files: .specweave/increments/1944-m5-persi-cpu-heat/reports/remedy.md, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLibrary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeSources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgress.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadReports.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectReadCost.test.ts | Test: cd repositories/anton-abyzov/specwithcode && VITEST_MAX_WORKERS=1 node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectReadCost.test.ts apps/server/src/project/knowledge/knowledgeSources.test.ts apps/server/src/project/ProjectLibrary.test.ts apps/server/src/project/ThreadIncrementProgress.test.ts apps/server/src/project/ThreadReports.test.ts --maxWorkers=1

### T-03 Bound nested workers during local single-job verification
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-verify/pr-gate.sh, .specweave/increments/1944-m5-persi-cpu-heat/reports/workers.py, .specweave/increments/1944-m5-persi-cpu-heat/reports/remedy.md, .specweave/increments/1944-m5-persi-cpu-heat/reports/incident.md, .specweave/increments/1944-m5-persi-cpu-heat/reports/heat.html | Test: python3 .specweave/increments/1944-m5-persi-cpu-heat/reports/workers.py
