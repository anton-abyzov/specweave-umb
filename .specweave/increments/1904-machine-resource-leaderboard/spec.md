# Machine resource leaderboard: CPU and RAM by Persi task, Persi core and other apps

## Problem

Nobody can see from inside Persi what is using a machine. On December 17, 2026 at 8:47 AM ET one hidden preview tab used 12.4 of M5's 18 cores for a thread in another project, and it took a `ps`, `lsof` and stack-sample investigation to find it ([report](../../reports/threads/2026-12-17-m5-cpu-spike-persi-performance-4d0179-0831dc.md)). Earlier audits hit the same wall: the December 11 audit lost 274% of CPU to processes that exited before anyone could attribute them, and the December 3 audit found the machine saturated by Chrome, not Persi.

Persi already samples processes, but the data cannot answer the question:

- The `studio-resource-monitor` sidecar refreshes every process on each tick and then drops everything outside the server and Electron trees (`native/resource-monitor/src/main.rs:419-456`).
- No process row carries a thread, project or owner (`packages/contracts/src/resourceTelemetry.ts:367-392`).
- The preview browser is a child of the Persi server, not of the agent, and gets no thread marker (`apps/server/src/preview/ServerBrowserContexts.ts:70,104`). Parent chains cannot attribute it.
- In the desktop app every server descendant is classified `electron-*`, because `isElectronDescendant` walks past the server to Electron main (`apps/server/src/resourceTelemetry/Model.ts:189-205,500-511`). Agents show as "Desktop" and the Kill button refuses them.
- The only view is Settings > Diagnostics, which holds 1 s sampling while open. Overview and the top bar show no load at all.

Research and measurements: [research.md](reports/research.md). Mockup: [mockup.html](reports/mockup.html).

## Scope

In:

- Whole-machine process rows from the existing sidecar, with the Activity Monitor memory figure on macOS.
- Attribution of every process to one owner: a Persi thread, the Persi app, another app, or "macOS and other users".
- A live summary stream cheap enough to stay on, and a full stream held only while a leaderboard is open.
- A top-bar pill with a hover popover, and a leaderboard section on Overview with expandable process trees and jump-to-thread across projects.
- Viewing another paired machine's leaderboard over that machine's own connection.
- Owner-level stop actions (close a thread's preview tabs, stop a thread, close a terminal), subject to D-02.
- macOS, Linux and Windows collection. macOS is verified on M5; Linux on linux-mini; Windows is built and unit-tested only.

Out:

- Closing preview tabs when a turn ends, throttling hidden tabs and shortening `AGENT_TAB_IDLE_MS`. That preview-lifecycle fix is a separate increment.
- Stopping or quitting processes Persi did not start.
- History that survives a restart, alerts, notifications and automatic stops.
- Mobile and iOS views.
- A fleet-wide leaderboard merged across machines in one table.
- Per-thread limits or throttling.
- Pausing agent, terminal or build processes, and timed pauses (see D-09).

## Acceptance Criteria

The eight outcomes below require every check in the following section. Check IDs match the original test names and evidence.

- [ ] AC-01: The monitor reports machine totals and process rows on the host platform. The system remainder includes processes owned by other users.
- [ ] AC-02: Each process has one owner. The incident replay identifies the Tidebreak and Claude threads and keeps agent processes separate from the desktop app in Diagnostics.
- [ ] AC-04: A preview browser with one owning thread counts toward that thread. A shared browser lists its participating threads and counts its GPU cost once.
- [ ] AC-05: Short-lived workers contribute CPU to their parent. A worker observed before it exits does not receive duplicate CPU credit when reaped.
- [ ] AC-09: The accessible Persi top bar names sustained CPU spikes and opens a consumer breakdown. All views show CPU in cores and identify the memory metric.
- [ ] AC-10: Overview ranks owners and expands their processes on the selected machine. It supports cross-project navigation and explains missing access or support.
- [ ] AC-12: Only confirmed Persi work can be stopped. A paused preview retains its tab and resumes on the next authorized action. Reading status keeps it paused.
- [ ] AC-13: The visible top bar updates every five seconds under normal power, adds at most 0.3% of one core and stays within 4 KB. Overview adds at most 2% of a core. Sampling stops when the last viewer leaves.

### Required checks by outcome

#### AC-01 · Machine totals

**Check `AC-01`** The sidecar emits a row for every process it may read (pid, ppid, uid, start time, name, executable path, cumulative CPU time, memory) plus host CPU and memory totals, under protocol v4. On macOS memory is `ri_phys_footprint`. A v3 server or sidecar on the other side fails with the existing version error, not a decode crash.

**Check `AC-06`** Processes owned by other users are never dropped silently. Their CPU and memory appear in one `system` owner computed as host total minus readable rows. While a leaderboard is open on macOS or Linux, a `ps` call at most every 10 s names the largest of them.

#### AC-02 · Process ownership

**Check `AC-02`** Every row gets exactly one owner of kind `thread`, `persi`, `app` or `system`, decided in this order: registered root (agent session, terminal, preview browser, HTML render), `SPECWEAVE_STUDIO_THREAD_ID` marker, cwd inside a thread worktree when the nearest owned ancestor is a shared provider process, nearest owned ancestor, cwd inside a thread worktree, Persi app tree, app bundle or responsible process. A test puts a `/bin/zsh` with no readable environment under a shared Codex app-server and expects the thread whose worktree it runs in, not the thread that opened the server. On M5 the CPU summed over readable rows of the current user is within 5% of the same sum from one `ps -axo uid=,time=` pair over a 10 s window.

**Check `AC-03`** A replay of the December 17 snapshot (`ps-full.txt` plus the preview tab registry of that minute) attributes PIDs 15933, 15934 and 15936 to the Tidebreak thread, PID 22605 and both `swift-frontend` processes to the Claude thread rooted at PID 14991, and the Persi server, window and helpers to `persi`. Google Chrome's 39 processes form one `app` owner.

**Check `AC-07`** In the desktop app, agent CLIs, terminals and preview browsers are no longer categorised `electron-*` in the existing Diagnostics view, and a test models a server whose parent is Electron main.

#### AC-04 · Shared previews

**Check `AC-04`** A preview browser with tabs of one thread is attributed to that thread in full, including its GPU process. With no tab it counts as `persi`. Measured December 17, 2026: a proportional split put 67% of GPU cost on the WebGL tab, under the 80% bar, so a browser with tabs of two or more threads is one "Shared preview browser" owner. Original wording: With tabs of two or more threads, the first task measures on M5 whether per-tab `Performance.getMetrics` predicts GPU-process cost, using one WebGL tab and one tab with busy JavaScript. If the split puts at least 80% of the GPU cost on the WebGL tab's thread, shared processes are split by that signal. If not, they appear as one "Shared preview browser" owner that lists its threads and offers Close preview per thread. The result is recorded in `reports/preview-split.md`.

#### AC-05 · Child CPU

**Check `AC-05`** CPU from a child that started and exited between two samples is credited to its parent's owner (`ri_child_*` on macOS, `cutime`/`cstime` on Linux). The credit is the rise in the parent's child time minus the CPU already counted in rows of children that have since exited, so nothing is counted twice. Two tests: a 0.5 s busy child inside one 5 s interval puts at least 90% of its CPU time on the parent's owner, and a busy child that spans three samples and then exits adds no more than 10% over its true CPU time.

#### AC-09 · Top bar

**Check `AC-09`** The top-bar pill shows a CPU meter split into Persi tasks, Persi app and other. When one owner uses more than 25% of the machine's cores for 15 s the pill names that owner. Hover opens a popover with CPU and memory bars, the top owners with their kind badge, and a link to the leaderboard. It works by keyboard, in light and dark, and at 390 px.

**Check `AC-14`** No user-visible text says "SpecWithCode". CPU is labelled in cores with the machine's core count, and memory names its metric.

#### AC-10 · Overview

**Check `AC-10`** Overview has a leaderboard section: stacked CPU and memory bars, one row per owner, sort by CPU or memory, filter by kind, expandable process tree, and Open thread that works for a thread in another project. Other apps are visually distinct from Persi rows without relying on colour alone.

**Check `AC-11`** Choosing another connected machine in the leaderboard shows that machine's data over its own connection. A machine on an older version or without `diagnostics:read` shows a plain reason, not an empty table.

#### AC-12 · Controls

**Check `AC-12`** Stop actions exist only for owners Persi started and only at owner level: Close preview (`preview.close` for each confirmed server tab in the thread), Stop thread, Close terminal. Each needs a confirmation, is owner-only on the wire, re-checks pid and start time, and is refused for `app` and `system` owners.

**Check `AC-15`** A preview tab can be paused and resumed. Pause stops the page through its existing CDP session with `Debugger.pause` (measured on M5: `Page.setWebLifecycleState` frozen did not stop software WebGL, see `reports/preview-split.md`), keeps the tab and its memory, and is undone by Resume or by the next agent or viewer action on that tab. A passive status read uses the cached title and keeps it paused. A test page with a running animation loop drops below 5% of one core within 10 s of Pause on M5 and animates again after Resume; if the freeze does not stop software WebGL, Pause is left out and the result is recorded in `reports/preview-split.md`. Paused state is in memory only: a closed tab or a restarted browser simply has no paused tab, so nothing can stay frozen.

#### AC-13 · Sampling cost

**Check `AC-08`** A `machineResources` summary stream sends totals by owner kind, the top 5 owners and a `hot` owner when one exceeds the threshold. It runs at the sidecar's background cadence (5 s, 15 s when locked or low power), stops when no visible client holds it, and never raises sampling to 1 s. A capability flag lets a client detect a server without it.

**Check `AC-13`** Overhead on M5 with about 870 processes: the summary path adds at most 0.3% of one core averaged over 10 minutes against the current sidecar baseline (0.23% measured), the open leaderboard at most 2% of one core, sampling writes nothing to SQLite, and a summary frame is at most 4 KB. The measurement script and its output are in `reports/`.

## Approach

### Architecture

```mermaid
flowchart LR
  S["studio-resource-monitor<br/>all processes, protocol v4"] --> M["MachineResources<br/>(server, in memory)"]
  R["Owner registry<br/>agent sessions, terminals,<br/>preview tabs, HTML render"] --> M
  T["Thread index<br/>id, title, project, worktree"] --> M
  M --> SUM["summary stream<br/>5 s, top 5"]
  M --> FULL["full stream<br/>2 s, while open"]
  SUM --> P["Top-bar pill + popover"]
  FULL --> L["Overview leaderboard"]
  L --> A["Owner stop actions<br/>preview.close, thread.stop, terminal.close"]
```

1. **Sidecar** (`native/resource-monitor`). It already refreshes every process each tick. Add a `machine.rs` module that emits compact rows for all of them and host totals. On macOS call `proc_pid_rusage(RUSAGE_INFO_V4)` directly for `ri_phys_footprint`, `ri_child_*` and exact start time, since `sysinfo` exposes only RSS. Read cwd, the thread marker and the responsible pid once per `pid:startTime` and cache them. Linux reads `/proc/<pid>/stat` and `environ`; Windows uses the `sysinfo` rows it already has, with private bytes. `main.rs` is at 1,334 lines, so new code goes in the new module.
2. **Owner registry** (server, in memory). Spawn sites register `pid + startTime → owner`: pass `threadId` into `ProviderProcessSupervisor.reserve`, record terminal PTY pids with start time, and register preview browsers by matching `chrome-headless-shell` children of the server (shared browser by its temp profile, profile browsers by `--user-data-dir`).
3. **Preview split.** A browser with one thread's tabs belongs to that thread. For two or more threads, measure first whether `Performance.getMetrics` on each tab's existing CDP session predicts GPU-process cost (AC-04); split by it only if it does, otherwise show a shared owner.
4. **Thread index.** An in-memory map of thread id to title, project, worktree and state, fed by existing projection events. No SQL per sample.
5. **MachineResources service.** Joins rows, registry and index into owners, keeps a 60 minute in-memory series per owner kind, and serves two streams. The existing `ResourceTelemetry` stream and Diagnostics panel stay, with the category fix from AC-07.
6. **Contracts.** New schemas in a new file `packages/contracts/src/machineResources.ts`. No new value is added to the `ResourceTelemetryProcessCategory` enum, because it is a closed `Schema.Literals` and older clients would fail to decode.
7. **Web.** `MachineResourcePill` and `MachineResourceLeaderboard` are separate components (`ProjectWorkspaceSurface.tsx` is at 2,900 lines and `StudioOverview.tsx` at 1,439). The pill reuses `Popover` with `openOnHover`; meters are plain flex bars as in the mockup. Navigation uses `useOpenChat`.
8. **Stop.** A new `machineResources.stopOwner` RPC routes to `preview.close`, `thread.stop` or `terminal.close`. It does not call `process.kill` on arbitrary pids. It joins `OWNER_ONLY_RPC_METHODS`.

### Overhead budget

Measured on M5 on December 17, 2026 (877 processes; figures in [research.md](reports/research.md)):

| Path | Cost | When |
|---|---|---|
| Current sidecar, all-process refresh | 0.23% of one core average | already running |
| libproc rusage + bsdinfo for every readable pid | 1.6 to 1.9 ms CPU per sample | each sample |
| cwd, argv and env for every pid | 8.9 ms per pass | once per new process, cached |
| `ps` for other users' processes | 30 to 33 ms CPU per call | at most every 10 s, leaderboard open only |
| SQLite | 0 writes | always |

Budget: summary path at most +0.3% of one core; open leaderboard at most 2% of one core; summary frame at most 4 KB; full frame capped at the top 200 processes with the rest folded into their owner.

### Rejected alternatives

- **Run `ps` for everything.** 30 ms per call against 1.9 ms, and no footprint, cwd or child CPU.
- **Ask for administrator rights to read system processes.** A residual row plus an on-demand `ps` gives the same answer without a privilege prompt.
- **Reuse the existing telemetry stream for the pill.** Each subscriber forces 1 s sampling and Electron diagnostics demand, and resends every process each tick.
- **Attribute by parent chain only.** It fails the motivating case.
- **Persist samples in SQLite.** The database is already the contended resource (increment 1902).

### Risks

- `responsibility_get_pid_responsible_for_pid` is a private macOS call. It is used only to group other apps, with the bundle path as fallback.
- The Codex app-server is shared by several threads. Its own process is shown under the thread that opened it and labelled shared. Its shell commands are given the right marker, but macOS hides the environment of Apple binaries such as `/bin/zsh` (readable for 81 of 572 processes on M5), so those are placed by cwd before they can inherit from the shared server. A shell that runs outside every worktree stays with the opener thread.
- Windows cwd and environment need process memory reads. Windows v1 attributes by registry and ancestry only.
- Per-tab CPU from CDP is renderer time, and SwiftShader cost lands in the GPU process: in the incident the renderer used 1.2% while the GPU process used 1,240%. A split by renderer time could blame a tab with busy JavaScript for another tab's WebGL, so AC-04 measures before choosing the rule.

## Decisions

### Asked
- D-01 Where the pill lives → top bar, next to Artifacts; also in the Overview header, and the sidebar machine chip turns amber when the machine is hot (Anton, December 17, 2026).
- D-02 Stop controls in the first version → stop Persi-started work only: Close preview, Stop thread, Close terminal, each with a confirmation. Nothing stops other apps or macOS services (Anton, December 17, 2026).
- D-09 Pause → asked December 17, 2026 ("think about pausing it ... for an hour or till the time in the future ... if it's complicated, maybe don't"). Decided: Pause and Resume for preview tabs only, no timer. Pausing agent or build processes with SIGSTOP and timed resume are left out: a frozen child makes agent CLIs time out, a Persi restart during a timed pause would leave processes frozen with nothing to wake them, and Windows has no equivalent.
### Defaulted (change any before sw-do)
- D-03 CPU unit is cores ("12.4 of 18 cores"), not percent of one core.
- D-04 Memory is physical footprint on macOS, RSS on Linux, private bytes on Windows.
- D-05 The pill names an owner at more than 25% of cores for 15 s. One constant, tuned after a week of use.
- D-06 History is 60 minutes in memory and is lost on restart.
- D-07 The pill shows the window's own machine. Other machines are reached from the leaderboard.
- D-08 Shipped behind a server setting that defaults to on, plus a capability flag for version skew.
### Open
- none

## Tasks

### T-01 Emit whole-machine rows from the sidecar (protocol v4)
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/resource-monitor/src/machine.rs, repositories/anton-abyzov/specwithcode/native/resource-monitor/src/main.rs, repositories/anton-abyzov/specwithcode/native/resource-monitor/Cargo.toml, repositories/anton-abyzov/specwithcode/packages/contracts/src/resourceTelemetry.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/NativeTelemetryClient.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/NativeTelemetryClient.test.ts | Test: cargo test --manifest-path native/resource-monitor/Cargo.toml && node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/NativeTelemetryClient.test.ts

### T-02 Fix the category of server descendants in the desktop app
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/Model.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/Model.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/Model.test.ts

### T-03 Owner registry and thread index
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ThreadOwnerIndex.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ThreadOwnerIndex.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessSupervisor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/providerDescendants.ts, repositories/anton-abyzov/specwithcode/apps/server/src/terminal/Manager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/htmlRender/HeadlessChrome.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/ProcessOwners.test.ts apps/server/src/resourceTelemetry/ThreadOwnerIndex.test.ts

### T-04 Attribute preview browsers to threads
- AC: AC-04, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/preview/PreviewProcessOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/preview/PreviewProcessOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/preview/ServerBrowser.ts, repositories/anton-abyzov/specwithcode/apps/server/src/preview/ServerBrowserContexts.ts, .specweave/increments/1904-machine-resource-leaderboard/reports/preview-split.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/preview/PreviewProcessOwners.test.ts

### T-05 MachineResources service, streams and the incident replay
- AC: AC-01, AC-02, AC-13 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/machineResources.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/fixtures/2026-12-17-snapshot.json, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourcesRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/server.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/client.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/MachineResources.test.ts

### T-06 Top-bar pill and popover
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/ResourceMeter.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css, repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineResourcesState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarWindowMachine.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources

### T-07 Leaderboard on Overview, with machine switch
- AC: AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/OwnerProcessTree.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/StudioOverview.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources

### T-08 Owner-level stop actions
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceActions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceActions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourcesRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/machineResources.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/OwnerActions.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/OwnerActions.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/MachineResourceActions.test.ts apps/web/src/components/machineResources/OwnerActions.test.tsx

### T-09 Measure overhead and capture the real UI on M5
- AC: AC-02, AC-09, AC-10, AC-13 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-bench/machine-resources-overhead.mjs, .specweave/increments/1904-machine-resource-leaderboard/reports/overhead.md, .specweave/increments/1904-machine-resource-leaderboard/reports/ui-light.png, .specweave/increments/1904-machine-resource-leaderboard/reports/ui-dark.png | Test: test -s .specweave/increments/1904-machine-resource-leaderboard/reports/overhead.md && test -s .specweave/increments/1904-machine-resource-leaderboard/reports/ui-light.png

### T-10 Verify on Linux and review
- AC: AC-01, AC-10 | Files: .specweave/increments/1904-machine-resource-leaderboard/reports/linux.md, .specweave/increments/1904-machine-resource-leaderboard/reports/review.md | Test: test -s .specweave/increments/1904-machine-resource-leaderboard/reports/linux.md && test -s .specweave/increments/1904-machine-resource-leaderboard/reports/review.md

### T-11 Verify the app wiring, resource accounting and user guidance
- AC: AC-02, AC-04, AC-05, AC-09, AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/diagnostics/ProcessDiagnostics.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/htmlRender/HtmlRender.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/htmlRender/HtmlRender.ts, repositories/anton-abyzov/specwithcode/apps/server/src/htmlRender/headlessChrome.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourcesFrameContract.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourcesWiring.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ResourceTelemetry.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ResourceTelemetryHistory.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.fixtures.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/StudioOverview.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/index.css, repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineResourcesState.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/fixture.css, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/index.html, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/verify.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/vite.config.ts, repositories/anton-abyzov/specwithcode/native/resource-monitor/Cargo.lock, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/machineResources.test.ts, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/MachineResourceModel.test.ts apps/server/src/resourceTelemetry/MachineResourcesWiring.test.ts apps/server/src/resourceTelemetry/MachineResourcesFrameContract.test.ts apps/web/src/lib/machineResourcesState.test.tsx packages/contracts/src/machineResources.test.ts

### T-12 Exercise the native collector before caching Linux and Windows binaries
- AC: AC-01, AC-09 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/native-cache.yml | Test: node node_modules/vite-plus/bin/vp test run scripts/release-windows-linux.test.ts

### T-13 Keep the sanitized replay table below the repository line limit
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/fixtures/2026-12-17-processes.jsonl, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/fixtures/readSnapshot.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/ProcessOwners.test.ts apps/server/src/resourceTelemetry/MachineResources.test.ts

### T-14 Retain a new terminal when the first scan overlaps its launch
- AC: AC-02, AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/MachineResources.test.ts apps/server/src/resourceTelemetry/ProcessOwners.test.ts apps/server/src/resourceTelemetry/MachineResourceActions.test.ts

### T-15 Validate the replay input with Effect schemas
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/fixtures/readSnapshot.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/MachineResources.test.ts apps/server/src/resourceTelemetry/ProcessOwners.test.ts

### T-16 Reduce per-sample work for the top bar
- AC: AC-02, AC-05, AC-10, AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ThreadOwnerIndex.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ThreadOwnerIndex.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourcesWiring.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/ProcessOwners.test.ts apps/server/src/resourceTelemetry/MachineResources.test.ts apps/server/src/resourceTelemetry/MachineResourceModel.test.ts apps/server/src/resourceTelemetry/ThreadOwnerIndex.test.ts apps/server/src/resourceTelemetry/MachineResourcesWiring.test.ts apps/server/src/resourceTelemetry/MachineResourceActions.test.ts

### T-17 Resolve the target tab before resuming a preview
- AC: AC-04, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/preview/PreviewProcessOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/preview/PreviewProcessOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/preview/ServerBrowser.ts, repositories/anton-abyzov/specwithcode/apps/server/src/preview/ServerBrowser.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/preview/PreviewProcessOwners.test.ts apps/server/src/preview/ServerBrowser.test.ts

### T-18 Separate resource availability from RPC support and recover sampling after an error
- AC: AC-10, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/environment/ServerEnvironment.test.ts apps/server/src/resourceTelemetry/MachineResources.test.ts

### T-19 Pin dedicated ACP, Pi and OpenCode runtimes to the launching thread
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/preview/ServerBrowser.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessSupervisor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpSessionRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/opencodeRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/PiAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/PiRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/PiAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourcesWiring.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.test.ts apps/server/src/orchestration-v2/Adapters/PiAdapterV2.test.ts apps/server/src/resourceTelemetry/MachineResourcesWiring.test.ts

### T-20 Limit reaped CPU deductions and close only confirmed server previews
- AC: AC-02, AC-05, AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResources.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceActions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/MachineResourceActions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/ProcessOwners.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/MachineResourceModel.test.ts apps/server/src/resourceTelemetry/MachineResourceActions.test.ts apps/server/src/resourceTelemetry/ProcessOwners.test.ts

### T-21 Keep hidden resource readings without an extra render per sample
- AC: AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineResourcesState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineResourcesState.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/lib/machineResourcesState.test.tsx
