# Improve Persi startup and coordinator switching under realistic load

## Problem

First conversation opens improved in 1900. Cold home and coordinator results varied. Reload discarded an earlier row outside the first history window in both builds. The live machine ranking did not repeat on 83 synthetic threads.

## Scope

Investigate the older-page failure first. Measure first home, warm home, first and second coordinator, revisits, thread switching, draft persistence and reading position. Use isolated synthetic data and production bundles. No live restarts, data migrations, paid provider calls or changes to 1900.

## Acceptance Criteria

- [ ] AC-01: Reproduce and explain the lost reading position and verify bounded behavior, including missing rows and errors, before using larger workloads.
- [ ] AC-02: Run comparable synthetic measurements under write activity with an untouched larger case. Record per-run evidence, regression checks and authorized machine coverage.
- [ ] AC-03: Keep only verified gains. Report inconclusive or rejected trials and have independent review check the delivered revision against the evidence.

## Approach

Adapt the public Claude API guides to objective offline evaluation. Alternate matched bundles. Preserve navigation and draft guards, never average away a slower case. Six pairs for retained speed claims and at least three for diagnosis. Separate actual startup from page navigation. Keep signed launch claims out of synthetic results.

## Decisions

### Asked
- Continue the remaining startup and coordinator investigation under load and use only approved worktrees.
### Defaulted
- Use the 405-thread case for development and 3,209 threads for the held-out case. Keep visible position restoration bounded to one prior page for this experiment.
- The original large holdout failed setup in 12 of 12 launches. Production paging on 600-tool synthetic turns required two earlier pages to reach the preceding turn. Allow at most two pages and require an advancing cursor before the second automatic request. Keep all original distance and timing thresholds. Retain the failed trials, and reserve an unseen 1,605-thread mix under writer load before claiming a speed gain.
### Open
- none

## Tasks

### T-01 Investigate earlier history restoration
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/restart-load.mjs, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/MessagesTimeline.test.tsx

### T-02 Profile startup and switching
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SidebarProjectList.tsx, .specweave/increments/1901-startup-coordinator-load/reports/profile.md | Test: test -s .specweave/increments/1901-startup-coordinator-load/reports/profile.md

### T-03 Validate candidates and delivery
- AC: AC-03 | Files: .specweave/increments/1901-startup-coordinator-load/reports/results.md | Test: test -s .specweave/increments/1901-startup-coordinator-load/reports/results.md
