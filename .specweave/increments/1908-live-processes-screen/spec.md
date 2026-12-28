# Live Processes as its own screen

## Problem

Anton (December 17, 2026): "I believe we should also have this processes view at the top, a separate screen." He chose "Live Processes as its own screen".

Today CPU, memory, the child process tree, the Live Processes table and Resource History sit inside Settings > Machines > Diagnostics (`apps/web/src/components/settings/DiagnosticsSettings.tsx`, `ResourceTelemetryDiagnostics.tsx`). Reaching them takes Settings, the Machines area, the Diagnostics button, then scrolling past nothing else. A busy machine is a question people ask often; the answer is four clicks deep in a modal.

## Scope

In: a top-level `/processes` screen with the resource monitor, Live Processes and Resource History; a one-click entry at the top of the sidebar; a command palette action; a link from Settings diagnostics and the Updates page; settings search finds it. The same components, queries and gates move, none are copied.

Out: new telemetry, new server methods, new process actions, changes to trace diagnostics.

## Acceptance Criteria

- [x] AC-01: `/processes` renders the resource monitor, Live Processes and Resource History for one machine, outside the Settings dialog, through same-origin routing. It defaults to this window's machine and honours `?machine=<environmentId>`.
- [x] AC-02: The screen keeps the existing gates: without diagnostics access it shows the access message, and the signal actions still require the maintain scope.
- [x] AC-03: The sidebar's top row has a Live Processes button that opens `/processes` in one click and shows as active there; the Back button returns to the main app.
- [x] AC-04: Settings diagnostics no longer renders the process sections; it shows a link that opens Live Processes for the same machine. The Updates page has a Live Processes row with the same link.
- [x] AC-05: Settings search for "Live Processes", "cpu" or "memory" finds the Live Processes row; the command palette has "Open Live Processes".
- [x] AC-06: The telemetry and process code exists once: Settings and the new screen render the same components. Visible text says Persi, never "Studio".

## Approach

1. `DiagnosticsSettings.tsx`: move the Live Processes and Resource History sections, their queries, signal handler and helpers into an exported `LiveProcessesPanel({ environmentId })` that renders `ResourceTelemetryDiagnostics` first. Extract a `useDiagnosticsAccess(environmentId)` hook that both the panel and the trace page use, so neither reads the Settings scope.
2. `components/processes/LiveProcessesPage.tsx` + `routes/processes.tsx`: a `StatusPage`-style page (SidebarInset, WorkspacePageHeader, breadcrumb, machine picker when more than one machine is connected).
3. Sidebar: a row under Overview in the default sidebar (`StudioSidebar`), an icon in the inbox sidebar's header; `isSidebarUtilityPage` learns `/processes`. The legacy sidebar gets none (it has no Overview row either).
4. Settings: a link row on Diagnostics and Updates; a `live-processes` search item; a command palette action.

Rejected: rendering `DiagnosticsSettingsPanel` on the new route (needs the Settings scope provider and drags traces along); a copy of the sections (two code paths drift).

## Decisions

### Asked
- D-01 Where does the view live? → "Live Processes as its own screen" (Anton).
### Defaulted (change any before sw-do)
- D-02 Path `/processes`, label "Live Processes", sidebar header icon beside New thread (reversible).
- D-03 Trace diagnostics stay in Settings (reversible).
### Open
- none

## Tasks

### T-01 Move the process sections into one shared panel and add the screen
- AC: AC-01, AC-02, AC-06 | Files: apps/web/src/components/settings/DiagnosticsSettings.tsx, apps/web/src/components/processes/LiveProcessesPage.tsx, apps/web/src/routes/processes.tsx, apps/web/src/components/processes/liveProcessesMachine.ts, apps/web/src/components/processes/liveProcessesMachine.test.ts, apps/web/src/routeTree.gen.ts | Test: web typecheck and web build; headless screenshot of `/processes`

### T-02 Sidebar entry, links, search and palette
- AC: AC-03, AC-04, AC-05 | Files: apps/web/src/components/sidebar/SidebarThreadHeader.tsx, apps/web/src/components/studio/shell/StudioSidebar.tsx, apps/web/src/components/sidebar/mainAppLocation.ts, apps/web/src/components/settings/UpdatesSettingsPanel.tsx, apps/web/src/components/settings/settingsSearchItems.ts, apps/web/src/components/CommandPalette.tsx | Test: settings search tests; headless screenshot of the sidebar entry

## Evidence

- PR https://github.com/anton-abyzov/persi/pull/1747 merged as `34d6d2be78` on December 17, 2026; all PR Gates green.
- Web typecheck clean, web build passes; focused tests 7 files / 488 pass, `liveProcessesMachine.test.ts` 4 pass.
- Headless light and dark screenshots on an isolated dev server: `~/.specwithcode/evidence/1908-live-processes/` (`results.json`: sidebar row `aria-current="page"`, Settings link `/processes?machine=<id>`, no process sections left in Settings, no page errors).
- Review: `reports/reviews/review-gemini-4-neon-1.md`; high and medium findings fixed in `93a99e6ddd`, low (legacy sidebar) left by decision.
- Proof limit: the scratch server had no native resource monitor binary, so live counters on a real machine are unverified.
