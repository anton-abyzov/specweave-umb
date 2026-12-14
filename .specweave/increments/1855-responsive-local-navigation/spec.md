# Keep project, thread and panel switches responsive under load with slow paired machines

## Problem

On a loaded Mac, opening projects, threads and upper-right controls can feel unresponsive. A warning identifies overdue remote RPCs but does not establish whether they block the local machine. Prior work reduced shell size and retained pages. We need to measure visible interaction latency on that baseline.

## Scope

In scope are local navigation, project and thread selection, upper-right controls, peer isolation, focused regressions and loaded headless evidence. Preserve checkout identity, remote ownership, cached pages, reconnect, auth, and missing-thread recovery. Keep existing memory and restart work with its owners.

## Acceptance Criteria

- [ ] AC-01: On the same loaded M5 profile, the identified slow interactions improve in repeated headless measurements with project, thread and panel timings reported separately.
- [ ] AC-02: Local projects, threads and panels remain usable while a paired machine withholds replies past the warning threshold or goes offline. Visible local results precede peer recovery.
- [ ] AC-03: A late peer cannot replace a newer choice, hide local results or redirect a machine-specific action. Remote data can recover when the peer returns.

## Approach

Begin at the merged desktop and shell changes. Measure click to visible content with an isolated copy of the sanitized profile, including a separately controlled peer. Inspect local server timing, global shell readiness, project inventory and panel rendering. Narrow changes to work proved to block interaction, and record the precise file set before implementing. Use regression tests for ordering and render work, then repeat the same timed run.

## Decisions

### Asked
- none
### Defaulted
- Use the existing sanitized M5 dataset with isolated homes and controlled peer transport. Do not disturb live sessions or induce a network outage.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Measure baseline and isolate peer effects
- AC: AC-01, AC-02 | Files: .specweave/increments/1855-responsive-local-navigation/reports/before.json, .specweave/increments/1855-responsive-local-navigation/reports/measurement.md | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/before.json'))"

### T-02 Remove measured interaction bottlenecks and cover regressions
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectThreadInventory.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectPaneBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectPaneBar.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/ProjectPaneBar.test.tsx

### T-03 Replay loaded interactions and check late peer recovery
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1855-responsive-local-navigation/reports/after.json, .specweave/increments/1855-responsive-local-navigation/reports/results.md | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/after.json'))"
