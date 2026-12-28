# Machine resources: show each row's share of the machine in percent

## Problem

Anton (December 25, 2026), on the machine resource popover of an 18-core, 128 GB Mac: "I would show some kind of percentage from the overall: what Persi itself, what percent of all the jobs or projects are occupying ... not just the time of CPU or core, or maybe we could display it together. The percentage would be way more realistic and valuable for the user, so that the user could understand, maybe to pause one project or shift it to other machines."

The top bars give the machine total in percent (CPU 100%, RAM 51%). Everything below them is in cores and GB only: the busy-owner pill ("Halfturn FC-level player re... · 12.5 cores"), "Persi itself: 1.3 cores · 3.6 GB RAM", the "By project" rows, the "Top users" rows, the Overview leaderboard and Live Processes "By work". A person has to divide 12.5 by 18 to learn that one project holds 69% of the machine.

## Scope

In: a share of the whole machine, in percent, beside the cores and GB figures of Persi itself, every project, every owner (task, Persi app, other app, system), every "By work" group and every account row, in the popover, the Overview leaderboard, Live Processes "By work" and the by-account table. Each bar gets its own legend with the percent of every part. The busy-owner pill says the owner's CPU share. Web only: the summary and full frames already carry `cpuCount`, `memoryTotalBytes`, `memoryUsedBytes` and `byKind`.

Out: server, contract and monitor changes; process lines inside an open row (they stay in cores and GB); the older "Persi's own server" table under "By work", whose CPU percent is of one core; new controls to pause a project or move work (what exists is listed under Findings); `ProjectWorkspaceSurface.tsx` (2030 owns it).

## Acceptance Criteria

- [x] AC-01: One pure rule turns cores or bytes into a share of the whole machine on the bar's own scale: `value × k ÷ capacity`, where `k` is the factor the bar already applies when attribution exceeds the machine (CPU: all four kinds against `cpuCount`; memory: against the host's used memory). The bar and every row use the same function. Table tests cover `k = 1`, CPU over capacity, memory over used, zero capacity (no percent at all), and that the shares of disjoint owners never sum above the bar before rounding.
- [x] AC-02: A share prints as a whole percent, "<1%" for a nonzero share under 1, and "0%" for zero. Under each of the CPU and System RAM bars the four parts (Persi tasks, Persi app, Other, Free) carry their percent, and the four printed numbers always sum to 100 with the three used parts summing to the bar's own percent.
- [x] AC-03: The popover shows, for Persi itself, each project and each top user, the CPU share and the RAM share as the leading figure with cores and GB kept beside it. The fixture's busiest project reads 69% and 12.4 cores, 2% and 2.2 GB. Nothing overflows sideways and "Open leaderboard" stays in view at 1280 and 390 px, light and dark.
- [x] AC-04: The busy-owner pill names the owner's share of the machine's CPU ("Lighthouse Run preview · 69% CPU") instead of cores, and its accessible name keeps the cores ("uses 12.4 of 18 cores, 69%"). The new text is never longer than the old ("100% CPU" against "18.0 cores"), so the top bar folds no earlier.
- [x] AC-05: The Overview leaderboard, Live Processes "By work" (top users, groups, thread rows) and the by-account table show the share beside cores and GB; owners, groups and top users use the same function as the bars, and the by-account table uses the server's fit (D-08). The leaderboard's row bar is the row's share of the machine, so it agrees with the number beside it.
- [x] AC-06: The footnote says once that percent is the share of the whole machine (all its cores, all its RAM), so it is not read as percent of one core. No user-visible text claims that the rows add up to the bars.
- [x] AC-07: Headless before and after screenshots of the popover, the leaderboard and "By work" are saved outside the repository, and `verify.mjs` asserts the new percents so it fails when they are missing.

## Approach

All paths below are under `repositories/anton-abyzov/specwithcode/apps/web/`.

1. `src/components/machineResources/machineResources.logic.ts`: extract the scale from `clampParts` into `machineScale(totals)` returning `{ cpu, memory }` factors and capacities; `machineShare(value, resource, scale)` (0 to 1, or null without capacity); `formatShare(share)`; `segmentPercents(meter)` by largest remainder so the parts sum to 100. `meterFromTotals` uses `machineScale`. `pillState` text and aria label; `leaderboardRows` share becomes the machine share; `leaderboardFootnote` gains the sentence.
2. `machineResources.work.ts`: `projectRows`, `persiOverhead` and `topConsumers` rows carry share strings; both take the totals.
3. `ResourceMeter.tsx`: per-bar legend with percents, replacing the shared legend in the popover, leaderboard and "By work".
4. `MachineResourcePill.tsx`, `MachineResourceLeaderboard.tsx`, `AccountBreakdown.tsx`, `../processes/LiveProcessesByWork.tsx`, `machineResources.css`: a figure cell is the percent over the absolute value, in two fixed-width columns so rows align.
5. Tests and the fixture `tests/machine-resources/verify.mjs`.

Rejected: plain `cores ÷ cpuCount`. In the existing over-capacity test it gives one row 167% against a 100% bar. Rejected: percent of the Persi total or of the busy part; the bars are of the machine, and the decisions in view (pause, move) are about machine capacity. Rejected: replacing cores and GB; 1904 AC-09 and AC-14 keep them.

Risks: rows are wider (names truncate sooner at 390 px); independently rounded rows can differ from a rounded bar by a point; when `k < 1` a row's percent is lower than its printed cores divided by the core count, by design.

## Findings (from the investigation, December 25, 2026)

- The numbers: owner CPU is the rise in each process's CPU time over the interval; "system" is the remainder up to the host's busy figure, so the four kinds equal the bar unless attribution exceeds the machine, when the bar scales all parts down. Memory is physical footprint on macOS; attribution can exceed the host's used memory (more often on Linux, where resident size counts shared pages), and the bar scales it the same way.
- What adds up: only the four parts of a bar. "By project" and "Top users" overlap (the same thread is in both), projects leave out shared browsers and threads the index does not hold, and both lists are cut to the busiest few.
- "Persi itself" is `byKind.persi`, the same figure as the "Persi app" part of the bar.
- Proof limit: `apps/web/tests/project-workspace/top-bar-check.mjs` could not run. Its fixture fails on `main` before this change (`mocks.tsx` lacks `useServerConfigFacts` and `readSettingsProjectGroups`, then `this.atom.read is not a function`), so the top bar fit rests on the shorter text and the pill screenshots, not on that sweep.
- Proof limit: accuracy against macOS was graded in 1922 (11 of 11 checks on Persi 1.3.13). This increment changes display only and runs no new grade. The raw totals behind Anton's screenshot were not available, so whether that frame was scaled is unknown.
- Surfaces: the pill and popover, the Overview leaderboard, Live Processes "By work" and the by-account table. No phone, iOS, desktop or agent tool reads this stream; phones get the same components folded by CSS.
- Pause a project, today: "Stop all running" in the project's Threads pane and `/stop-all` stop its running threads (on every linked machine). Project settings "Pause new work" blocks new dispatch only and frees nothing now. The leaderboard and "By work" stop one thread at a time; the popover only opens a thread.
- Move work, today: "Move thread…" in a thread's menu and the composer's "Runs on" chip; "Move running threads…" in the project's machine menu, `/handoff`, and Settings > Machines. None is linked from the resource views. No new control or link is built here.

## Decisions

### Asked
- D-01 Unit → "The percentage would be way more realistic and valuable ... or maybe we could display it together" (Anton). Chosen: percent first, cores and GB kept beside it.
### Defaulted (change any before sw-do)
- D-02 The share is of the whole machine on the bar's scale. This extends 1904 D-03 ("cores, not percent of one core"): cores stay, and the percent is never of one core.
- D-03 Whole percents with "<1%". Rows round independently; only the bar's parts are forced to sum to 100.
- D-04 The busy-owner pill swaps cores for "% CPU", matching the quiet pill ("8% CPU · 31% RAM") and keeping its width (2005). Cores stay in its accessible name and in the popover.
- D-05 The leaderboard row bar changes from "share of the largest owner" to "share of the machine", as the by-account bar already is.
- D-06 Process lines keep cores and GB only: most are under 1% and the row above them carries the share.
- D-07 No pause or move control is added; the report says what exists.
- D-08 The by-account table keeps the server's own fit (accounts and users first, the rest is what remains), so its percent is the row's cores or GB over the machine and can differ from the bars when more is attributed than the machine has. Its sentence "The rows add up to the machine's total" stays: it is true of that table's cores and GB.
### Open
- none

## Tasks

### T-01 Share rule, formatting and bar legends
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/ResourceMeter.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources/machineResources.logic.test.ts

### T-02 Popover and pill
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.work.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourcePill.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources

### T-03 Leaderboard, By work and by-account table
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/MachineResourceLeaderboard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/AccountBreakdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/processes/LiveProcessesByWork.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources/machineResources.css | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources

### T-04 Headless fixture, before and after screenshots
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/verify.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-resources/main.tsx | Test: node apps/web/tests/machine-resources/verify.mjs <absolute-evidence-directory>

## Evidence

- PR: https://github.com/anton-abyzov/persi/pull/2045, merged as `f1fa995be9` (head `da459b1349`), 24 checks green.
- `vp test run apps/web/src/components/machineResources`: 5 files, 79 tests passed. Web typecheck: exit 0. `vp fmt --check`: clean.
- Headless fixture `apps/web/tests/machine-resources/verify.mjs`, light and dark at 1280 and 390 px: passes with the new assertions (figures 69% over 12.4 cores and 2% over 2.2 GB, pill text, row bar length, every legend adding up to 100, no sideways scroll).
- Screenshots on m4: before in `/Users/antonabyzov/.specwithcode/m4/evidence/2036-machine-share-percent/before`, after in `/Users/antonabyzov/.specwithcode/m4/evidence/2036-machine-share-percent/after`.
- Internal adversarial pass (3 reviewers, each verified): fixed float residue printing "Free <1%" on a full bar and "Persi itself" differing by a point from the "Persi app" part; the by-account basis is recorded as D-08.
- Review round 1 (Gemini 4 Neon on Antigravity): ship, 0 critical, high or medium; 4 nits left (legend label and percent have no text space, `topConsumers` unit test without totals, 128 px column tight for 3-digit core counts, no test of by-account shares).
