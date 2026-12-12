# Window survives memory pressure and keeps the view

## Problem

On M5 the main window goes white and reloads by itself: 60 main-window `render-process-gone` records (reason `crashed`, exit code 5) between December 8 and December 9, 2:38 PM EST, about every 25 to 50 minutes. Every crash report is a V8 out-of-memory abort while the window saves its cache (`JSON.stringify` of the shell snapshot, or reading the stored copy back to compare). The window reaches about 4 GB within 3 minutes of loading and then moves between 3.3 and 6.5 GB, so it runs at the V8 heap limit and one large allocation ends it.

Evidence: `~/.specwithcode/userdata/logs/renderer-history.ndjson*` on M5, `~/.specwithcode/m5/scratch/2026-12-09-renderer-reload/` (crash reports, symbolicated stacks), report `.specweave/reports/threads/2026-12-09-window-goes-white-reloads-m5-92d41c-22c3b4.md`. What holds the memory: thread projections from `orchestration.subscribeThread`, held per thread by the client thread state; see `reports/m5-confirmation.md`.

## Scope

In: the cache save no longer makes the largest allocations at the worst moment (no whole-snapshot encode and stored-copy read just to compare; no save when the heap is near its limit); a new session no longer reloads a machine's full thread list when the window already holds a current one; whatever the 1.1.66 heap profile names as the holder of the memory. Out: the release pipeline's promotion failure; changes to the server.

## Acceptance Criteria

- [ ] AC-01: Saving a shell snapshot or a server config never reads the stored value back; it compares a short fingerprint and the key's existence in one transaction, and still writes when another window cleared or replaced the value.
- [ ] AC-02: While the JavaScript heap is at 70% of its limit or more, shell and thread saves fail without encoding anything, and the next save after the pressure ends writes.
- [ ] AC-03: A new session against the same server build resumes the shell from the cursor the window holds and does not load the full snapshot over HTTP; a first session, another build or an unnamed build still loads it.
- [ ] AC-04: On M5, on a build with this change, no main-window `render-process-gone` appears in `renderer-history.ndjson` for 3 hours of a session started after the update, or the heap profile names what remains and a follow-up task covers it.

## Approach

`apps/web/src/connection/cacheWriteGuard.ts` (new): heap reading, pressure test, text fingerprint. `apps/web/src/connection/storage.ts`: `writeDatabaseValueIfChanged` uses `getKey` plus a fingerprint in the catalog store under `cache-fingerprint:<store>:<key>`; `saveShell` and `saveThread` refuse under heap pressure. `packages/client-runtime/src/state/shell.ts`: remember the server build of the session that delivered the authoritative snapshot and let a new session against the same build resume by cursor.

Rejected: an in-memory fingerprint (project windows share IndexedDB, so one window would skip a write after another cleared the value); dropping the HTTP reload for every new session (another server build may shape a thread's shell differently).

Risk: under constant pressure the cache goes stale; the cost is one authoritative refresh at the next start.

## Decisions

### Asked
- D-01 Install 1.1.66 on M5 by hand to get the heap profile → "I will install it" (owner, December 9, 2026)
### Defaulted (change any before sw-do)
- D-02 Heap pressure ratio → 0.7 of `jsHeapSizeLimit` (reversible)
### Open
- none

## Review

Gemini 4 Neon only (Copilot first, then Gemini CLI). No GPT reviewer.

## Tasks

### T-01 Cache save without the read-back, and none under heap pressure
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/connection/cacheWriteGuard.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/cacheWriteGuard.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/connection

### T-02 New session resumes the shell by cursor on the same server build
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/shell.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/shell-sync.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/shell

### T-03 Confirm on M5 and act on the heap profile
- AC: AC-04 | Files: .specweave/increments/1748-window-survives-memory-pressure/reports/m5-confirmation.md | Test: grep -c render-process-gone ~/.specwithcode/userdata/logs/renderer-history.ndjson

### T-04 Desktop bridge reads stop blocking the window on every poll
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/coalescedRead.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/coalescedRead.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/coalescedRead.test.ts

### T-05 Running threads held open are capped
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/state/threads.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/threads.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/state/threads.test.ts

### T-06 Identify the remaining heap pressure and track the config fix
- AC: AC-04 | Files: to be planned in a new increment | Test: a heap profile or retained-thread count from M5 on a build with #1453 and #1509
- Increment 1805 covers the provider status buffers, redundant config broadcasts and repeated notification parsing.

### T-07 Measure retained threads and reduce catalog and platform polling
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/state/threads.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threads.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threads-atoms.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/RunningThreadKeepAlive.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/RunningThreadKeepAlive.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/KeptProjectPages.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/KeptProjectPages.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/state/entities.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/pageRetention.ts | Test: Compare retained-thread counts and catalog and platform calls per minute before and after the change on M5.
- Split the remaining heap between the resume cache, kept pages and running threads with a retained-thread count in the window's telemetry; the sampling profile cannot name retainers.
- Cache connection catalog reads behind a catalog-changed push (~300/min async IPC); find why the platform poll runs two passes per tick.
- Confirm the notification cache in increment 1805 avoids re-parsing unchanged localStorage values.
