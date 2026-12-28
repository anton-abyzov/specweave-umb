# Group Live Processes by project, chat and personal assistant

## Problem

Anton (December 17, 2026), on the Live Processes screen from 1908: "You could also include chats, projects, and maybe personal agent, or think about the best structure." 1904 (#1742) already attributes every process on the machine to one owner (a Persi thread, the Persi app, another app or the system) and shows them as a flat leaderboard on Overview. Live Processes still lists only the Persi server's own children, by kind, and nothing groups threads by project, chat or the personal assistant.

## Scope

In: a "By work" section at the top of Live Processes, over 1904's `server.subscribeMachineResources` stream (no new server method). The groups are projects, each with its threads; Chats; Personal assistant; Other threads; Shared by several threads; Persi app; Other apps; and the system group, named for the machine's OS (for example "macOS and other users"). Every row shows processes, CPU in cores and memory. A thread row expands to its process tree (1904's `OwnerProcessTree`) and its actions (`OwnerActions`), collapsed by default. A shared browser expands to the preview controls of the threads that share it, as on Overview.

Out: server changes, a legacy sidebar entry, per-thread history.

## Acceptance Criteria

- [x] AC-01: Every owner lands in exactly one group. A group's CPU, memory and process count are the sums of its owners, which the server counts once each. Shared browsers stay in their own group and are never split across threads. The thread groups plus the shared group equal `totals.byKind.thread` (`machineResources.logic.test.ts`).
- [x] AC-02: Threads are placed the way the sidebar places them: a project member, a standalone chat (`standaloneChatKeys`), or the personal assistant (workspace kind `personal`). A thread the window cannot place goes to "Other threads" and is still counted.
- [x] AC-03: Live Processes shows "By work" first. Projects, chats, the assistant, other threads and shared groups are open; the Persi app, other apps and the system start closed. Thread rows start closed and open to their processes. The same notice as Overview explains a missing capability or access.
- [x] AC-04: The older sections are labelled as Persi's own server and its children, so their figures are not read as whole-machine figures.

## Approach

`workGroups()` in `machineResources.logic.ts` (pure, table-tested); `LiveProcessesByWork.tsx` uses `useMachineResources(env, "full")`, `leaderboardNotice`, `OwnerProcessTree`, `OwnerActions` and `ResourceMeter`; `LiveProcessesPage.tsx` renders it above `LiveProcessesPanel`. The headless fixture harness `apps/web/tests/machine-resources` gains a `by-work` view.

Rejected: a new `server.getResourceTelemetryOwners` RPC reading `SPECWEAVE_STUDIO_THREAD_ID`. It duplicated 1904's `ProcessOwners`/`ThreadOwnerIndex` and pushed `ws.ts` over the type-instantiation limit (TS2589).

## Decisions

### Asked
- D-01 Structure → "think about the best structure" (Anton). Chosen: Projects → threads → processes; Chats; Personal assistant; then Persi app, other apps, system.
### Defaulted (change any before sw-do)
- D-02 Memory groups can sum above the meter's "used": physical footprint counts shared pages per process. The footnote does not claim memory adds up.
### Open
- none

## Tasks

### T-01 Grouping logic and By work section
- AC: AC-01, AC-02, AC-03, AC-04 | Files: apps/web/src/components/machineResources/machineResources.logic.ts, apps/web/src/components/machineResources/machineResources.logic.test.ts, apps/web/src/components/processes/LiveProcessesByWork.tsx, apps/web/src/components/processes/LiveProcessesPage.tsx, apps/web/tests/machine-resources/main.tsx, apps/web/tests/machine-resources/mocks.tsx, apps/web/tests/machine-resources/verify.mjs, apps/web/tests/machine-resources/vite.config.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources/machineResources.logic.test.ts
Files also: apps/web/src/components/settings/DiagnosticsSettings.tsx (the AC-04 caption shows only with diagnostics access).

## Evidence

- PR: https://github.com/anton-abyzov/persi/pull/1774 (commits `48736f10fd`, `ad7fe1cfaa`).
- `vp test run apps/web/src/components/machineResources`: 4 files, 52 tests passed.
- Web typecheck: exit 0. Web build: exit 0.
- Headless fixture `apps/web/tests/machine-resources/verify.mjs`, light and dark at 1280 and 390 px: thread rows closed before a click, a thread opens to its processes, the shared browser lists both sharing threads, no overflow. Screenshots: `/Users/anton/.specwithcode/evidence/2015-live-processes-grouping/by-work-light-1280.png` and three siblings.
- Review round 1 (Gemini 4 Neon, ship, 2 medium): system label now comes from the server per OS; shared browser rows show the sharing threads' preview controls; nits fixed (`data-flagged`, "apps" count, caption hidden without access).
