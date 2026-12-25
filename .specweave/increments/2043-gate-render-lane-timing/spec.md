# Queue renders in their own gate lane and time every gated run

## Problem

M5 (18 cores) ran at a load of 46 to 58 on December 25, 2026, with 22 runs against a limit of 12 and 0.1 GB of free memory. History for December 11 to 25 (174,004 shell commands, 807 wall-hours) shows why the heavy-check gate does not prevent it:

- The gate has one queue. A 43-minute game verification held it while two callers waited, so render and engine work mostly runs outside it: at 1:47 PM ET, 7.6 cores went to four threads each running Unreal Editor, clang and ffmpeg at once.
- Render commands took 94 wall-hours and gated runs 147, most of it waiting. Receipts record no wait or run time, so nobody can tell how long the queue costs.
- The standing instruction names only lint, typecheck and test suites.

## Scope

In: named lanes for `checks run` and `checks status`, a timing line per gated run, the standing instruction and the docs. Out: load-based admission, changing the run limit, `.github/workflows`, moving threads between machines, reusing results for the same commit (19 repeats and 4 hours in 14 days: not worth a change).

## Acceptance Criteria

- [x] AC-01: `checks run --lane render` waits only for other `render` callers; a holder of the default lane does not delay it, and the reverse.
- [x] AC-02: A bad lane name exits 2 and runs nothing.
- [x] AC-03: A `checks run` started inside a command that holds any lane runs directly, so two lanes cannot deadlock.
- [x] AC-04: Every gated run appends one line to `heavy-checks.runs.ndjson` with lane, label, folder, thread, wait and run milliseconds and exit code, with secrets redacted; a write failure never changes the exit code.
- [x] AC-05: `checks status` lists every lane that is held or waited for; `--json` keeps `lockFile`, `holder` and `queue` for the default lane and adds `lanes`.
- [x] AC-06: The standing instruction sends renders and game-engine builds through `--lane render` in the thread's own checkout, in under 60 words.
- [x] AC-07: Another lane, or a command nested in another lane's holder, cannot run inside a verification copy: exit 2, nothing runs.

## Approach

`heavyCheckLock.ts`: `heavyCheckPaths(dir, lane)` names `heavy-checks.<lane>.lock` and `.queue` for a named lane and keeps today's names for the default. `runUnderHeavyCheckGate` measures the wait and the run and appends the line. `checks.ts` adds `--lane`. A nested call compares its lock ID with every lane's holder. Width stays one per lane: a render already uses most cores.

Rejected: one wider gate (renders would starve checks), load-based admission (a second policy to tune, and the run limit already exists).

Risk: agents adopt the lane only through the instruction, so the timing log is what shows whether they do.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Lane names are free text matching `[a-z][a-z0-9-]{0,31}`; `render` is the one the instruction names (reversible)
- D-02 The timing log rotates once at 5 MB to `.1` (reversible)
### Open
- none

## Tasks

### T-01 Lanes and timing in the gate
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/heavyCheckLock.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/heavyCheckLock.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/heavyCheckLock.test.ts

### T-02 The --lane flag, status and storage cleanup callers
- AC: AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/checks.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/checks.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/checks.test.ts

### T-03 Standing instruction and docs
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/agentContext.ts, repositories/anton-abyzov/specwithcode/docs/operations/heavy-checks.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts
