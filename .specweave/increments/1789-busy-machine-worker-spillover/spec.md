# A busy machine tells agents which free machines can take the work

## Problem

On December 11, 2026 M5 ran at a load average of 22 to 38 on 18 cores (about 900% CPU over a 60-second sample) while m4, linux-mini and m3 allowed workers from M5 and reported `busy: false`. No new work moved.

Load-aware placement already ships (increment 1610): every machine reports `load`, and `studio_thread_launch` moves a busy candidate behind free ones. It never fires here, for two reasons:

- The coordinator prompt tells coordinators to start every worker with `delegate_task` (`apps/server/src/project/ProjectWorkspaceService.ts:311`), and `delegate_task` always runs on its own machine (`apps/server/src/mcp/toolkits/orchestrator/remote.ts:453`). In the 60-second sample about 243% of 898% CPU traced to four live `thread:delegated-task:` threads; another 274% was short-lived build and test processes that exited before attribution.
- No project on M5 has a saved worker list (`workerMachines` and `workerMachine` are null on all nine), so `studio_thread_launch` has the single candidate "this machine" and nothing to skip to.

Neither result tells the agent that the machine is busy or that others are free, so the agent has nothing to act on.

Evidence: `.specweave/increments/1789-busy-machine-worker-spillover/reports/2026-12-11-m5-cpu-and-worker-routing-fdac56-a15143.md`.

## Scope

In: a note in the `delegate_task` result and in `studio_thread_launch`'s `placement.note` when the work started on a busy machine, naming the machines that allow workers from here, hold this project and are free; one coordinator prompt line on what to do with it.

Out: moving work without the agent choosing a machine (spill-over, see Follow-up); placing `delegate_task` children on another machine; a background load prober; any change to grants or to a project's saved worker list.

## Acceptance Criteria

- [x] AC-01: When this machine's load is busy and the fleet has another machine, `delegate_task` returns `loadNote` with the busy reasons.
- [x] AC-02: The note names only machines whose grant state is `ready` or `grant_expiring` that are members of this project's logical project, that the launch did not just fail on, and whose cached load reading is not busy; with none known it points to `studio_machine_list`.
- [x] AC-03: `studio_thread_launch` that runs here while busy carries the same sentence in `placement.note`; work another machine sent here, a personal assistant's project and a narrow-mode project get no note from either tool (only the personal case has a test).
- [x] AC-04: Building the note never probes another machine, and nothing is returned when this machine is free, its load is unknown, or it has no other machine.
- [x] AC-05: A coordinator on a fleet with more than one machine is told to start the next worker that needs only pushed work on a free machine the note names.

## Approach

- `apps/server/src/fleet/thisMachineLoad.ts`: `busyMachineNote` reads the fleet service's `localMachineFacts`, `listMachines({ probe: false })` and `cachedMachineFacts`; `formatBusyMachineNote` builds the sentence; `projectHolders` and `projectMayMoveWork` decide who is named and who is told. It sits in a module both tool handlers already import: a new module imported there made the server layer's type fail to resolve (TS2375 in `apps/server/src/server.ts`), with any content.
- `packages/contracts/src/orchestratorMcp.ts`: optional `loadNote` on the delegate result.
- `apps/server/src/mcp/toolkits/orchestrator/handlers.ts`: `delegate_task` attaches it.
- `apps/server/src/mcp/toolkits/project/handlers.ts`: the local landing appends it to `placement.note` when the launch did not come from another machine.
- `apps/server/src/project/ProjectWorkspaceService.ts`, `apps/server/src/mcp/toolkits/project/tools.ts`: the prompt line and the `placement` description.

Rejected: automatic spill-over in `launchTarget`. It would not touch `delegate_task`, the path that produces the load; a remote failure outside the skippable codes would fail a launch that runs here today; and the other machine's checkout lacks unpushed commits and uncommitted files. Rejected: a forced probe at launch (seconds of network on a machine that is already saturated).

Risk: the cached load of other machines is fresh for 120 seconds and only after something probed them, so the note often points to `studio_machine_list` instead of naming machines.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Note only, the agent chooses the machine → default (reversible).
- D-03 The note is not added for work another machine sent here → default (reversible).

### Open
- none

## Follow-up for the owner (not part of this increment)

Should a busy machine move new work by itself when the project has no worker list? Recommended: no; the owner saves a worker list per project (project settings, Workspace, "Machines for workers"), which turns on the placement from 1610 today. Alternatives: yes for coordinators only, or yes for every thread. It moves work the owner did not place, so it is the owner's call.

## Tasks

### T-01 Busy note helper
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/thisMachineLoad.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/busyMachineNote.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/busyMachineNote.test.ts

### T-02 delegate_task and studio_thread_launch carry the note
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts

### T-03 Coordinator prompt line
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectWorkspaceService.test.ts
