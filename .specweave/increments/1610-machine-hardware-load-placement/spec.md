# 1610 Machine hardware profiles and load-aware placement

## Problem

When a project has multiple worker machines configured (for example `m4, linux-mini, M5`), `studio_thread_launch` walks the saved worker list blindly. It knows only operating system, iOS Simulator support, and full Xcode support (`platform`), not each machine's hardware capacity (CPU cores, RAM, architecture, chip/model) or live load (CPU saturation, memory pressure, low disk space, active runs).

As a result, a coordinator can keep sending work to an already saturated machine while a capable, idle peer sits next in the worker order, and neither `studio_machine_list` nor Settings > Machines shows machine specs or live load status.

## Scope

In:
- Phase 1 structured `hardware` profile and live `load` snapshot on `orchestrator_capabilities`, `studio_machine_list`, and `GET /api/studio/fleet` (optional fields for backward compatibility with older peers).
- Piggyback live load and hardware collection on the existing 60-second `RemoteWorkers` capability probe (zero new background polling loops), plus an in-memory recent-launch burst window and a lightweight persisted peer hardware cache (`fleet-machine-profiles.json`) under `stateDir` (no SQLite migration, no `studio-fleet.json` schema break).
- Load-based skipping ("Skip and say why") in automatic `studio_thread_launch` placement: skip busy machines to the next free machine in saved worker order, explain why in `placement.skipped` and `placement.note`, never skip an explicit `machine`, and never deadlock when all candidates are busy.
- Concise hardware summary and live load / busy indicator in Settings > Machines (`apps/web`), with full i18n phrase coverage.

Out:
- Streaming / Focus switch and OBS detection (explicitly rejected by user).
- Phase 3 GPU / VRAM tiering and capability-based scoring.
- New background polling timers or heartbeat loops.
- SQLite schema or data migrations.
- Modifying any project's saved `projectWorkerMachines` order or changing `m4`'s `grant_revoked` state.

## Acceptance Criteria

- [ ] AC-01: `orchestrator_capabilities` includes optional `hardware` (`cpuCores`, `memoryGiB`, `arch`, optional `cpuModel`, optional `machineKind`, `observedAt`) and `load` (`observedAt`, optional `cpuUtilization`, optional `load5mPerCore`, optional `memoryAvailableGiB`, optional `memoryUsedRatio`, optional `diskFreeGiB`, `activeRuns`) collected on demand with a short in-process cache and bounded timeout (zero new background polling loops, never failing `orchestrator_capabilities`); `load5mPerCore` is omitted on Windows (`win32`).
- [ ] AC-02: `studio_machine_list` returns `hardware` and receiver-evaluated `load` (`busy`, `busyReasons`) for `local` and probed remote machines via the existing 60 s capability probe cache; peers omitting `hardware`/`load` decode cleanly and are treated as neutral (`busy: false`); probe `load` older than 120 s (measured on the local clock) is dropped as stale; last-known peer `hardware` is persisted in `fleet-machine-profiles.json` (written only on change, keyed by `environmentId`, deleted when a machine is removed) and still returned when a peer is temporarily unreachable.
- [ ] AC-03: Automatic `studio_thread_launch` placement (when `machine` is omitted) reads cached peer load (no blocking probe storm) plus local load and skips busy machines (including those hitting run capacity via `activeRuns + recentLaunches` pruned against local `probe.at`) to the next free machine within each `placeByNeeds` tier in saved worker order. `placement.skipped` lists only machines actually passed over or failed (never the landing machine and never duplicates), and `placement.note` preserves any existing `needs` note while explaining why earlier busy machines were skipped. Explicit `machine` launches are never skipped for load. If every candidate is busy, placement proceeds in saved order without deadlocking and appends a note stating all available worker machines are currently busy.
- [ ] AC-04: `GET /api/studio/fleet` enriches `StudioFleetSnapshot` with optional `localHardware`/`localLoad` and each `StudioFleetMachine` with optional cached `hardware` (live probe or persisted profile verified by `environmentId`) and fresh `load` (`<= 120 s`, when reachable) without blocking on new remote probes, and Settings > Machines renders concise hardware specs and live load / busy status on both "This machine" and peer machine cards with every new `tx(...)` phrase added to all 8 shipped locale files.
- [ ] AC-05: Unit tests, full-layer MCP tests (`McpFullLayer.testkit.ts`), server-layer HTTP `/api/studio/fleet` test, web settings/i18n tests, `typecheck-gate.sh` (contracts, server, web), `vp fmt`, and one mixed-version wire check pass; independent cross-family review is recorded and green PR is merged and release requested.

## Approach

All paths below are under `repositories/anton-abyzov/specwithcode/`.

1. **Contracts** (`packages/contracts/src/orchestratorMcp.ts`, `packages/contracts/src/studioFleet.ts`):
   - Define `OrchestratorMcpMachineHardware`, `OrchestratorMcpMachineLoadSample` (raw wire metrics), and `OrchestratorMcpMachineLoad` (raw metrics plus receiver-evaluated `busy` and `busyReasons`), using `Schema.optionalKey` with no `undefined` wire values.
   - Attach optional `hardware` and `load` to `OrchestratorMcpCapabilitiesResult`, `OrchestratorMcpMachine`, `OrchestratorMcpMachineListResult["local"]`, `StudioFleetMachine`, and optional `localHardware` / `localLoad` to `StudioFleetSnapshot`.
2. **Local collectors, policy & peer hardware cache** (`apps/server/src/fleet/`):
   - `thisMachineHardware.ts`: process-cached hardware profile from `os.cpus()`, `os.totalmem()`, `ServerEnvironment` descriptor (`arch`, `machineKind`), with bounded `sysctl` fallback on macOS only if `os.cpus()[0].model` is blank.
   - `machineLoadPolicy.ts`: pure `evaluateMachineLoad(...)` applying receiver-side soft-skip thresholds and `maxActiveRunsForCores(cpuCores)` so local evaluation and remote evaluation (with `recentLaunches`) share one policy regardless of peer app version.
   - `thisMachineLoad.ts`: 5 s in-process cached, bounded-timeout concurrent load collector reusing `HostResources` (5 s cached CPU/memory), `DiskSpaceMonitor.current` (falling back to `statfs` on `config.stateDir` only when absent), `os.loadavg()[1] / cpuCores` (omitted on `win32`), and `ThreadManagementService.getShellSnapshot({ maxAgeMs: 5_000 })` counting only actively working runs (`preparing`, `queued`, `starting`, `running` — excluding `waiting` on user input).
   - `fleetMachineProfiles.ts`: atomic best-effort JSON store at `<stateDir>/fleet-machine-profiles.json` keyed by `environmentId` storing last-known `OrchestratorMcpMachineHardware` for peers; writes only when hardware changed, and supports deleting an entry on machine removal.
3. **Probe piggyback & burst accounting** (`apps/server/src/mcp/toolkits/orchestrator/handlers.ts`, `apps/server/src/fleet/machineProbeFacts.ts`, `apps/server/src/fleet/RemoteWorkers.ts`):
   - `orchestrator_capabilities` returns `hardware` and `load` beside `platform`.
   - `machineProbeFacts.ts` decodes `hardware` and raw `load` from peer capabilities and provides `withThisMachineFacts` for `studio_machine_list["local"]`.
   - `RemoteWorkers.ts` stores `environmentId` with each probe, persists peer `hardware` only when changed, serves cached `hardware` (probe verified by `environmentId`, else persisted profile) and fresh evaluated `load` (`now - probe.at <= 120_000`, else omitted) on `listMachines` and `cachedMachineFacts`, and tracks `recentLaunches` timestamps per `machineId` (and `"local"`) recorded only on successful launches and pruned against local `probe.at` (`launchAt <= probe.at` or `now - launchAt > 120_000`) to avoid cross-machine clock skew.
4. **Load-based skipping in placement** (`apps/server/src/mcp/toolkits/project/remoteLaunch.ts`, `apps/server/src/mcp/toolkits/project/handlers.ts`, `apps/server/src/mcp/toolkits/project/tools.ts`):
   - Add `orderByLoad(placement)` in `launchTarget`, gated on `input.machine === undefined` (explicit `machine` is never skipped).
   - Read cached peer info from `RemoteWorkers` (zero network calls) plus local load. Within each `placeByNeeds` tier independently, partition candidates into `free` and `busy` preserving saved worker order, keeping busy candidates as trailing fallbacks inside each tier so a launch never fails unnecessarily when free candidates fail at launch time.
   - Do not pre-populate `placed.skipped` with busy candidates; instead carry `originalIndex`, `tier`, and `busyReasons` on each `LaunchCandidate`. In `handlers.ts`, once a candidate succeeds, compute `loadSkipped` strictly from earlier-ordered busy candidates (`originalIndex < landed.originalIndex`, `tier <= landed.tier`) not already in `attemptSkipped` and never including the landing machine; append a concise explanation to any existing `landed.note`; and record the successful launch in `RemoteWorkers.recordLaunch(...)`.
   - When every candidate is busy, proceed in saved order without deadlocking and append `"All available worker machines are currently busy; using <label> (<reasons>)."` to `placement.note`.
5. **Settings > Machines HTTP & UI** (`apps/server/src/studioFleetHttp.ts`, `apps/server/src/studioFleetJoin.ts`, `apps/web/src/components/settings/machinesSettings.logic.ts`, `apps/web/src/components/settings/MachinesSettings.tsx`, `apps/web/src/components/settings/MachineSummary.tsx`, `apps/web/src/i18n/phrases/*.ts`):
   - `studioFleetHttp.ts` `fleet` handler attaches `localHardware`/`localLoad` to `StudioFleetSnapshot` and cached `hardware`/fresh `load` per machine from `RemoteWorkers` (non-blocking), and `removeFleetMachineEverywhere` deletes the removed peer's persisted hardware profile.
   - `machinesSettings.logic.ts` formats compact hardware specs (`10 cores · 32 GB`) and load status (`Busy` with reason), rendered on both "This machine" (`MachineSummary.tsx`) and peer machine cards (`MachinesSettings.tsx`).
   - Add every new phrase key to all 8 `apps/web/src/i18n/phrases/*.ts` files.

Rejected alternatives:
- Adding a separate 15 s or 30 s fleet heartbeat timer: rejected because it multiplies Connect/tailnet chatter and was explicitly excluded from Phase 1.
- Running blocking remote probes during `studio_thread_launch`: rejected because `RemoteWorkers.probe` fetches capabilities plus paged `studio_project_list` and would stall launches whenever a peer is slow or offline.
- Triggering busy on `memoryUsedRatio >= 0.90` or 200 ms `cpuUtilization` spikes: rejected because macOS file cache routinely keeps used memory above 90% and 200 ms CPU spikes cause false skips.
- Storing hardware profiles in `studio-fleet.json` or SQLite: rejected to avoid schema migration risk and keep `studio-fleet.json` strictly user/pairing config.
- Reordering saved `projectWorkerMachines` dynamically by hardware score: rejected for Phase 1; user chose simple "Skip and say why" preserving saved worker order.

Risks:
- Stale 60 s load readings under burst launches: mitigated by `recentLaunches` in-memory counter per machine pruned against local `probe.at` (no clock skew) and a 120 s freshness TTL dropping stale load after failed probes.
- Older peers not returning `hardware`/`load`: mitigated by `Schema.optionalKey`, receiver-side busy evaluation, neutral treatment when `load` is absent, and a live mixed-version wire check.
- `undefined` values in MCP responses failing strict MCP JSON schema validation: mitigated by conditional spread (`...(x === undefined ? {} : { x })`) and full-layer MCP tests via `McpFullLayer.testkit.ts`.

## Decisions

### Asked
- D-01 Busy machines during automatic placement? → **Skip and say why** (skip overloaded machines to the next free machine in saved worker order, explain why in `placement.skipped` and `placement.note`) (owner, December 3, 2026).
- D-02 Streaming / Focus switch or OBS detection? → **No** (do not build) (owner, December 3, 2026).
- D-03 Project worker order (`m4, linux-mini, M5`)? → Keep untouched; coordinator handles project setting changes separately (owner/coordinator, December 3, 2026).

### Defaulted (change any before sw-do)
- D-04 Receiver-side soft-skip busy thresholds (reversible):
  - Low disk: `diskFreeGiB < 5` (aligned with `DiskSpaceMonitor`'s 5 GB low-disk threshold).
  - Memory pressure: `memoryAvailableGiB < Math.max(2, totalMemoryGiB * 0.05)` (or `< 2` GiB if `totalMemoryGiB` is unknown; does not use `memoryUsedRatio >= 0.90` so macOS file cache never triggers false skips).
  - CPU saturation: `load5mPerCore >= 0.85` (non-Windows; `cpuUtilization` is reported as telemetry only and does not trigger busy on 200 ms spikes).
  - Worker concurrency cap: `effectiveActiveRuns >= Math.max(4, Math.min(12, Math.floor(cpuCores * 0.75)))` (when `cpuCores` is known, else `4`), counting only actively working runs (`preparing`, `queued`, `starting`, `running` — excluding `waiting` on user input) plus `recentLaunches`.
  - Load freshness TTL: `120_000` ms (`2 * PROBE_TTL`) measured on the local clock; stale cached load is dropped.
- D-05 All-busy behavior (reversible): never deadlock when every candidate is busy; proceed in saved worker order and attach `placement.note` stating all available worker machines are currently busy.
- D-06 Peer hardware persistence (reversible): best-effort atomic JSON file `<stateDir>/fleet-machine-profiles.json` keyed by `environmentId`; written only when a peer's hardware changes, deleted when a machine is removed; never touches SQLite or `studio-fleet.json`.
- D-07 Settings > Machines UI display (reversible): show compact hardware specs (`{cores} cores · {memory} GB` + chip/model when present) and a `Busy` badge with reason when `load.busy` is true on both "This machine" and peer machine cards; stay visually quiet when idle/unknown.

### Open
- none

## Tasks

### T-01 Contracts for machine hardware and live load
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/studioFleet.ts | Test: cd repositories/anton-abyzov/specwithcode && bash scripts/studio-verify/typecheck-gate.sh --jobs 1 --package packages/contracts --out /tmp/tc-1610-contracts

### T-02 Local hardware, live load collector, load policy, and peer profile cache
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/thisMachineHardware.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/machineLoadPolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/thisMachineLoad.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetMachineProfiles.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/machineLoadPolicy.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vitest run src/fleet/machineLoadPolicy.test.ts

### T-03 Piggyback hardware and load on capability probe and studio_machine_list
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/machineProbeFacts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.load.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vitest run src/fleet/RemoteWorkers.load.test.ts

### T-04 Load-based skipping ("Skip and say why") in studio_thread_launch
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vitest run src/mcp/toolkits/project/remoteLaunch.load.test.ts

### T-05 Expose cached hardware/load on /api/studio/fleet and render in Settings > Machines
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetJoin.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetHttp.load.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machinesSettings.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSummary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machinesSettings.hardware.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vitest run src/components/settings/machinesSettings.hardware.test.ts

### T-06 Verify, cross-family review, merge green PR, request release, and close 1610
- AC: AC-05 | Files: .specweave/increments/1610-machine-hardware-load-placement/spec.md | Test: cd repositories/anton-abyzov/specwithcode && bash scripts/studio-verify/typecheck-gate.sh --jobs 1 --out /tmp/tc-1610-all
