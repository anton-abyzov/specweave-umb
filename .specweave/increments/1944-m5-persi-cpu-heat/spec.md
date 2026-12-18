# 1944 Sustained Persi CPU and heat on M5

## Problem

The app shows about a quarter of CPU capacity while macOS reports a hot server and renderer. A different denominator can explain the readings but cannot explain the work. Identify which processes keep cores busy, how the numbers compare over the same windows and which avoidable work Persi performs.

## Scope

Measure the running app without changing its state. Check host and process CPU, memory, pressure, I/O, parallel jobs, the sampler, repeated file access, network and rendering activity. Correct reproducible Persi defects in the existing worktree. No forced updates, security changes, stress tests, user work interruption or direct store access.

## Acceptance Criteria

- [ ] AC-01: Matched five-second observations report the host CPU delta in percentage points, per-process CPU in cores by stable identity and used memory against macOS page counts. Explain any gaps and the limits of the comparison.
- [ ] AC-02: An incident record separates sustained server, renderer, monitor, task and external load from peaks and reports memory pressure, thermal signals, evidence for causes and safe relief.
- [ ] AC-03: A focused before and after check demonstrates a reduction in confirmed repeated work without losing current changes, or records why the evidence is insufficient for a safe change.

## Approach

Compare Mach ticks and process CPU time with the installed sampler in isolation. Correlate observed peaks with stacks, trace counts and bounded metadata samples. Check the installed tag against main before selecting a patch. Limit tests to the affected behavior. Update task files once the affected code is identified.

## Decisions

### Defaulted

- D-01 Use existing telemetry and a separate copy of the installed executable with its own pipes. Never attach a debugger, issue access or disturb active jobs.
- D-02 Separate measured production results, inferences and local regression tests. Keep raw captures private.

## Tasks

### T-01 Check the production counters and diagnose the heat
- AC: AC-01, AC-02 | Files: .specweave/increments/1944-m5-persi-cpu-heat/reports/incident.md, .specweave/increments/1944-m5-persi-cpu-heat/reports/counters.json, .specweave/increments/1944-m5-persi-cpu-heat/reports/check.py | Test: python3 .specweave/increments/1944-m5-persi-cpu-heat/reports/check.py

### T-02 Verify the smallest safe remedy
- AC: AC-03 | Files: .specweave/increments/1944-m5-persi-cpu-heat/reports/remedy.md | Test: test -s .specweave/increments/1944-m5-persi-cpu-heat/reports/remedy.md
