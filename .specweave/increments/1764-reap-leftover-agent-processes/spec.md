# Clean up processes that finished threads leave behind

## Problem

Agents start programs that outlive their turn: test servers, dev servers, built app copies, CPU stress loops. When the agent CLI ends, they reparent to launchd and nothing stops them. On M5 on December 10, 2026 a `stress.sh` left by the December 9 flaky-test thread ran busy loops on all 18 cores for 18 hours (load 43), next to 21 other leftovers using 2.7 GB (four-day-old test Electron windows, old release servers, vitest fixtures). Everything Persi runs slowed down until turns failed on timeouts, and only a manual cleanup or restart helped. Evidence: `~/.specwithcode/m5/evidence/persi-restart-rca/2026-12-10-root-causes.md`.

Every process an agent starts inherits `SPECWEAVE_STUDIO_THREAD_ID`, so the server can tell which thread it belongs to.

## Scope

In: a server sweep on macOS and Linux that stops orphaned processes carrying a thread id whose thread is idle, archived, deleted or unknown; a log line per stop. Out: processes without the thread id (started by the owner or launchd), Windows, a UI for leftovers, killing anything while its thread runs.

## Acceptance Criteria

- [x] AC-01: A process of this user whose parent is launchd/init (ppid 1), carrying `SPECWEAVE_STUDIO_THREAD_ID`, at least 10 minutes old, is stopped with its descendants when its thread is missing, archived or deleted, or has no active run and its last run ended 2 hours ago or more.
- [x] AC-02: Nothing is stopped while its thread has an active run, when the thread id is absent, when the process sets `PERSI_KEEP_PROCESS=1`, when it is the server or its parent, or when its executable is under `/Applications` or `/System`.
- [x] AC-03: Stopping sends SIGTERM to the tree, then SIGKILL 10 s later only to members whose start time is unchanged; each stop is logged with pid, command, thread id and reason.
- [x] AC-04: The sweep runs 2 minutes after the server starts and every 10 minutes; a failure to list processes stops nothing.

## Approach

`apps/server/src/resourceTelemetry/LeftoverProcesses.ts` (new): parse `ps -axww -E -o pid=,ppid=,uid=,etime=,lstart=,command=` on macOS (the environment follows the command) and `/proc/<pid>/environ` on Linux; a pure `selectLeftovers(processes, threadState, now)`; a stopper that signals the tree. Wired in `server.ts` next to `AgentMemoryNotice.start`, with thread state from `ThreadManagementService.getThreadShell`.

Rejected: killing a thread's process group when its run ends (the agent CLIs put each command in its own group, and a dev server the agent starts for a preview should outlive the turn); a UI list first (the owner asked for cleanup without a manual step).

Risk: an agent-started server the owner still uses after 2 idle hours is stopped; `PERSI_KEEP_PROCESS=1` keeps it.

## Decisions

### Asked
- D-01 Clean up leftovers automatically → "It must be cleaned up next time" (owner, December 10, 2026)
### Defaulted (change any before sw-do)
- D-02 Idle grace 2 hours, minimum age 10 minutes, sweep every 10 minutes (reversible)
### Open
- none

## Tasks

### T-01 Leftover selection and stopping
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/LeftoverProcesses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/LeftoverProcesses.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/LeftoverProcesses.test.ts

### T-02 Run the sweep in the server
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/LeftoverProcesses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/LeftoverProcesses.test.ts

### T-03 Protect process branches, pin the ps locale and verify thread attribution
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/LeftoverProcesses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/LeftoverProcesses.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/LeftoverProcesses.test.ts -t '^(?!.*listing this machine)'

## Delivery

Shipped in specwithcode PR 1511 (merged December 10, 2026, squash 1bff7ee56); 13 tests in `LeftoverProcesses.test.ts`. Not yet confirmed on the installed app: needs the release that carries 1511.

The December 13, 2026 correction merged in [PR #1651](https://github.com/anton-abyzov/specwithcode/pull/1651) at `ed8e4aa66`. Cleanup stops at protected branches and thread boundaries. Strict verification passed on `d6641812c`, including [full CI](https://github.com/anton-abyzov/specwithcode/actions/runs/49090559480). The merged task files match that revision. Local checks used synthetic snapshots and mocked signals. Installed behavior remains unverified.
