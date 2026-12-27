---
increment: 1773-desktop-switch-speed-memory
title: Optimize Persi desktop switch speed and cut renderer memory 3x
type: fix
priority: P1
status: completed
created: 2026-12-10T00:00:00.000Z
---

# Optimize Persi desktop switch speed and cut renderer memory 3x

## Problem

Switching between macOS windows, projects, and threads in the Persi desktop app (`repositories/anton-abyzov/specwithcode`) still felt sluggish on M5 even after earlier memory and rendering PRs (`#1453`, `#1509`, `#1524`, `#1567`, `#1604`, `#1613`) landed on `origin/main` (`4e733da1c`):
- Live M5 Persi 1.1.71 (pre-fixes): **4.74 GB RSS**, **2,892 MB dirty footprint**; Dec 10 `099df1757` headless benchmark: **2,915 MB peak RSS**, **1,369–1,434 MB steady RSS**, **1,737 ms** window return.
- Fresh headless benchmark on `origin/main` (`4e733da1c`) against the isolated 9.4 GB M5 database snapshot (`baseline-4e733da1c.json`):
  - Cold boot: `11,226.4 ms`, `/api/orchestration/shell` = `6.73 MB` (1,888 active threads).
  - Project switch (`specweave`): **`14,238.8 ms` settle**, `409 ms` long tasks, caused primarily by a **`10,607 ms` synchronous SQLite full table scan** in `apps/server/src/project/ProjectReports.ts` (`readProjectReportRows` scanning 331,830 `turn_items` rows / 1,991 MB of `payload_json`).
  - Cold thread switches: app-owned delegate/worker threads mounted `useThreadProjection(subagentParentRef)` unnecessarily in `ChatView.tsx`.
  - Warm thread switches: `ChatComposer.tsx` fired `server.refreshProviders` on every thread switch because `workspaceRefreshScopeKey` included `activeThreadId`.
  - `projectAttention.ts` pinned up to 2 full thread-shell arrays (`MAX_CACHED_THREAD_INDEXES = 2`), `ws.ts` ran unused `enrichProjectShells` on `getOrchestrationV2ArchivedShellSnapshot`, and `runningSubagentCount` scanned child shells without an early return.

## Scope

In scope (`repositories/anton-abyzov/specwithcode`, PR `#1627`, merged to `main` at `1c294506a16824e9f6c15e3f903b0c70097c3e5d`):
1. **Eliminate 10.6 s SQLite full-table scan on project open (`ProjectReports.ts`, `ProjectReports.test.ts`):**
   - Pre-filter `readProjectReports` by scanning `attachmentsDir` for `*-html.html` filenames (`O(files)`), short-circuiting to `[]` when empty/missing or no project threads match, and chunking `sql.in("thread.thread_id", chunk)` (chunk size 500) so SQLite uses the `thread_id` index (zero DB schema migration, identical `ProjectLibraryReport` output).
2. **Remove unused project enrichment on archived shell snapshot RPC (`ws.ts`):**
   - Drop redundant `enrichProjectShells(snapshot.projects)` from `getOrchestrationV2ArchivedShellSnapshot`.
3. **Stop eager parent `/bounded` subscription on app-owned workers (`ChatView.tsx`):**
   - Gate `subagentParentId` by `isProviderSubagent` while preserving provider-native subagent status, `SubagentPeek`, and AC-19 parent turn diff.
4. **Deduplicate per-thread-switch `server.refreshProviders` RPCs (`ChatComposer.tsx`, `workspaceProviderRefreshCache.ts`, `workspaceProviderRefreshCache.test.ts`):**
   - Scope `ChatComposer.tsx` workspace provider refreshes with a bounded 30-second module-level TTL cache (max 256 entries) keyed by `${environmentId}:${instanceId}:${gitCwd}` once `hasWorkspaceSnapshot` is true, clearing on snapshot loss or failed refresh and keeping the 10 s retry cooldown when no snapshot exists.
5. **Trim client selector cache retention and hot-path work (`projectAttention.ts`, `threadSubagents.ts`, `threadSubagents.test.ts`):**
   - Reduce `MAX_CACHED_THREAD_INDEXES` in `projectAttention.ts` from `2` to `1`.
   - Add an early return in `runningSubagentCount` when a thread has no child shells and no backed projected subagents.
6. **Measure and verify on M5:**
   - Save before/after M5 headless benchmarks (`reports/before-baseline-m5.md`, `reports/after-results-m5.md`), pass unit tests, `pnpm typecheck:gate`, and Claude Opus 5.5 adversarial review (`ship`).

Out of scope (owned by sibling increment `1774` Phase 2, stacked cleanly on `1c294506a`):
- Additive opt-in compact wire mode omitting historical idle nested subagents and slimming wire `routing`/`limitRecovery` on `GET /api/orchestration/shell` and `getArchivedShellSnapshot` (avoiding lazy-archive UI regressions caught in Round 1 review).
- Already-merged PRs `#1453`, `#1509`, `#1524`, `#1567`, `#1604`, `#1613`.
- Modifying live `~/.specwithcode/userdata/statev2.sqlite*` or adding SQLite schema migrations.

## Acceptance Criteria

- [x] AC-01: `readProjectReports` pre-filters via `*-html.html` files in `attachmentsDir` with chunked `sql.in`, eliminating the 10.6 s SQLite full-table scan (0 slow queries, <5 ms) and cutting `specweave` project open settle from `14,239 ms` to `3,090 ms` (4.61x faster) with zero DB migration.
- [x] AC-02: `getOrchestrationV2ArchivedShellSnapshot` drops unused `enrichProjectShells`, while preserving full archived-thread links, PRs, forks, reports, and Lineage without regressions.
- [x] AC-03: `ChatView.tsx` gates parent projection subscriptions to provider-native subagents (`isProviderSubagent`) without regressing AC-19 parent diff or `SubagentPeek`, and `runningSubagentCount` early-returns when no child shells or backed projected subagents exist.
- [x] AC-04: Warm thread switches deduplicate `server.refreshProviders` via a bounded 30 s TTL cache (clearing on snapshot loss or failure), `MAX_CACHED_THREAD_INDEXES` is reduced to `1`, and M5 headless verification confirms Peak RSS `785 MB` / Final RSS `604 MB` (3.71x–6.04x lower than Dec 10 / live M5 1.1.71), window return `132.7 ms` (0 ms LT), and `0` page errors.

## Approach

Implement the verified zero-regression server and renderer optimizations on `perf/desktop-switch-speed-memory` from `origin/main` (`4e733da1c`), test every change with unit tests and `pnpm typecheck:gate`, measure before/after against the isolated 9.4 GB M5 DB snapshot, address all Claude Opus 5.5 review findings through Round 2 (`ship`), merge PR `#1627`, and hand off compact wire mode cleanly to increment `1774`.

## Tasks

### T-01: Pre-filter `ProjectReports.ts` via `attachmentsDir`
- AC: AC-01 | Files: `repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectReports.ts`, `repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectReports.test.ts` | Test: `pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio test src/project/ProjectReports.test.ts`

### T-02: Remove unused `enrichProjectShells` from archived shell snapshot RPC and add `runningSubagentCount` early return
- AC: AC-02, AC-03 | Files: `repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts`, `repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.ts`, `repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.test.ts` | Test: `pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web test src/studio/threadSubagents.test.ts`

### T-03: Gate `subagentParentRef` by `isProviderSubagent` in `ChatView.tsx`
- AC: AC-03 | Files: `repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx` | Test: `pnpm --dir repositories/anton-abyzov/specwithcode typecheck:gate`

### T-04: Deduplicate `server.refreshProviders` with bounded 30 s TTL cache and trim `projectAttention.ts` index cache
- AC: AC-04 | Files: `repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx`, `repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/workspaceProviderRefreshCache.ts`, `repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/workspaceProviderRefreshCache.test.ts`, `repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts` | Test: `pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web test src/components/chat/workspaceProviderRefreshCache.test.ts`

### T-05: Record M5 before/after benchmarks, pass Claude Opus 5.5 review, and merge PR `#1627`
- AC: AC-01, AC-02, AC-03, AC-04 | Files: `.specweave/increments/1773-desktop-switch-speed-memory/reports/after-results-m5.md` | Test: `node /Users/anton/.gemini/tmp/perf-desktop-switch-speed-memory/m5-bench.mjs /Users/anton/.specwithcode/m4/scratch/2026-12-12-1773-bench/after-v2 after-v2`
