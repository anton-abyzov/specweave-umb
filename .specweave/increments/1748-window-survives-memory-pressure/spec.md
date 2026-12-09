# Window survives memory pressure and keeps the view

## Problem

On M5 the main window goes white and reloads by itself: 60 main-window `render-process-gone` records (reason `crashed`, exit code 5) between December 8 and December 9, 2:38 PM EST, about every 25 to 50 minutes. Every crash report is a V8 out-of-memory abort while the window saves its cache (`JSON.stringify` of the shell snapshot, or reading the stored copy back to compare). The window reaches about 4 GB within 3 minutes of loading and then moves between 3.3 and 6.5 GB, so it runs at the V8 heap limit and one large allocation ends it.

Evidence: `~/.specwithcode/userdata/logs/renderer-history.ndjson*` on M5, `~/.specwithcode/m5/scratch/2026-12-09-renderer-reload/` (crash reports, symbolicated stacks), report `.specweave/reports/threads/2026-12-09-window-goes-white-reloads-m5-92d41c-22c3b4.md`. What holds the 4 GB is not known yet: the recorder from 1734 is in 1.1.66, which M5 has not received.

## Scope

In: the cache save no longer makes the largest allocations at the worst moment (no whole-snapshot encode and stored-copy read just to compare; no save when the heap is near its limit); a new session no longer reloads a machine's full thread list when the window already holds a current one; whatever the 1.1.66 heap profile names as the holder of the memory. Out: the release pipeline's promotion failure; changes to the server.

## Acceptance Criteria

- [ ] AC-01: [Specific, testable criterion]
- [ ] AC-02: [Specific, testable criterion]

## Approach

[Files that change, in order; key decisions; rejected alternatives; risks.]

## Decisions

### Asked
- [D-01 question → answer (user), or "none"]
### Defaulted (change any before sw-do)
- [D-02 decision → default (reversible), or "none"]
### Open
- none

## Tasks

### T-01 [First task]
- AC: AC-01 | Files: [src/file.ts, tests/e2e/file.test.ts] | Test: [command that checks AC-01 as a user would]

### T-02 [Second task]
- AC: AC-02 | Files: [src/other.ts] | Test: [command]
