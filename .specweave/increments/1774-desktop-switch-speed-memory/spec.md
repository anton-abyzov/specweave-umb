# Optimize desktop switching speed and renderer memory

## Problem

Switching between windows and chats in the Persi desktop app on macOS (M5) stalls on loading/syncing, and the main renderer process grows to multi-gigabyte memory footprints.

Live M5 baseline measurements (Persi v1.1.71, December 10, 2026, 8 connected environments, 2,899 M5 threads, coordinator with 7,275 turn_items / 374 subagents / 1,108 runs / 2,278 messages):
- Main renderer (`pid 1777`): RSS 4.35 GB (workingSet grew from 1.13 GB at +18.8s to 4.45 GB / peak 4.95 GB at +713s); `vmmap --summary`: 2.3 GB physical footprint (peak 3.3 GB), split between 2.0 GB V8 JS Heap (resident/dirty) and 2.0 GB PartitionAlloc/Blink (382.2 MB dirty).
- Server traces: `desktop.connectionCatalogStore.get` called 3,583x in 11 min (~325/min); `ensureLegacyTranscript` called 85x (p50 55.8 ms, max 1,542 ms); `fetchEnvironmentBoundedThreadSnapshot` p50 7.49 s / max 9.96 s.
- Renderer heap profiles: 1.5-1.8 GB post-3 GB allocations dominated by `RpcClient` WebSocket `JSON.parse`, `Schema` decode of `subscribeThread` payloads, and `notificationHistory.ts` (`localStorage` re-parse).

Even after merged PRs `#1453` and `#1509` on `origin/main`, remaining root causes keep switching slow and renderer memory high:
1. Returning to a desktop window hidden/occluded for >= 30s fires `"application-active"`, tearing down and resubscribing every environment shell and open thread ("Syncing...") even when live sockets stayed healthy.
2. `LegacyV1ThreadImporter.ensureTranscript` never caches native v2 threads (`imported === undefined`), hitting the per-thread lock and SQLite on every `subscribeThread` and command.
3. Renderer retains unbounded in-memory thread snapshots (`resumeFamily` 5-min TTL with no LRU/byte cap), duplicates `TurnItem` object graphs (`turnItems` vs `visibleTurnItems[].item`), grows live-streaming windows unboundedly, keeps 3 full project page DOM/Fiber trees + pinned projections (`KeptProjectPages` + `useAtomValueWhileShown`), retains 16 `rememberedThreadTimelines` and 50 MB of `highlightedCodeCache` indefinitely, and triggers full `<ChatView>` remounts or heavy snapshot payloads during chat switches.

## Scope

In:
- Controlled headless baseline profiling on `origin/main` (cold/warm window-switch, project-switch, and thread-switch latencies + byte-ranked V8 heap and Blink/DOM/RSS retainer audit on M5-scale data) saved to `.specweave/increments/1774-desktop-switch-speed-memory/reports/`.
- Desktop window-switch wakeup fix: probe live sessions and check routes on desktop occlusion show without tearing down healthy live shell/thread subscriptions.
- Server thread-switch latency and payload cuts: cache confirmed native v2 threads in `LegacyV1ThreadImporter` (with bounded memory and import invalidation) and bound oversized snapshot/tool-output payloads where verified by baseline profiling.
- Renderer memory reduction targeting >= 3x lower renderer memory (V8 heap + physical footprint / workingSet) on the identical scripted workload vs baseline, driven by the byte-ranked retainer audit.
- Chat/thread switch speed optimization (measuring mount vs subscribe vs render cost, and avoiding unnecessary remount/re-parse overhead safely without cross-thread state leakage).
- Before/after verification report, Claude Opus 5.5 review, green required CI merge, and urgent release request via `scripts/release/request-release.sh`.

Out:
- Manual version picking or competing release dispatch.
- Editing live `userdata/statev2.sqlite*` files directly.
- Unrelated UI redesigns or non-desktop mobile changes beyond shared `client-runtime` compatibility.

## Acceptance Criteria

- [x] AC-01: Headless M5-scale baseline and post-fix measurements are recorded under `.specweave/increments/1774-desktop-switch-speed-memory/reports/`, capturing window-switch (after >= 30s hide), project-switch, and thread-switch timings (broken down by server subscribe, decode, and render) plus byte-ranked V8 heap and Blink/RSS/physical memory metrics.
- [x] AC-02: Returning to a desktop window hidden/occluded for >= 30s probes live connections without resubscribing healthy shell or thread streams or flashing "Syncing...", while a dead socket probe failure still triggers reconnect and resubscription and OS sleep/wake (`systemResumes`) remains intact.
- [x] AC-03: Server `LegacyV1ThreadImporter.ensureTranscript` skips SQLite lookups for already-checked native v2 threads while preserving invalidation if legacy imports run and bounding cache size.
- [ ] AC-04: Renderer memory is reduced by the shipped gains accepted by the owner on December 27, 2026 (the original 3x target was missed on app heap and peak physical footprint): offline combined `#1627 + #1650` vs December 10, 2026 `099df1757` cut final Renderer RSS 3.02x (`1,455.1 MB -> 481.6 MB`), final post-GC V8 JS heap 1.45x (`124.6 MB -> 86.2 MB`; pre-GC 12-thread V8 heap 2.53x, `233.1 MB -> 92.0 MB`), and final peak physical footprint 2.03x (`837.8 MB -> 412.0 MB`); on the December 12, 2026 dataset, `?compact=1` vs `?compact=0` cut HTTP `/api/orchestration/shell` wire size 4.19x (`8.02 MB -> 1.92 MB`) and combined `#1627 + #1650` vs December 12 `main` (`4e733da1c`) cut retained V8 thread shells 4.48x (`3,429 -> 765`); live M5 `1.1.81` candidate `53a86c6cb` (PR `#1524` + `#1604`, pre-`#1650`) vs `v1.1.71` cut V8 dirty heap 1.11x (`2.00 GiB -> 1.80 GiB`), physical footprint 1.15x (`2.30 GiB -> 2.00 GiB`, peak `3.30 GiB -> 2.90 GiB` / 1.14x), and PartitionAlloc resident 3.74x as reported (`2.00 GiB -> 535.0 MB`) with 0 crashes; backed by unit tests for retention caps, deduplication, eviction, and shell compaction.
- [x] AC-05: Switching between chats and projects is measurably faster without cross-thread state leakage (drafts, in-flight sends, dialogs, scroll position) and passes all targeted unit tests and full repo checks via `specweave-studio checks run`.
- [x] AC-06: PR is reviewed by Claude Opus 5.5 (`claude-opus-5-5`), verified blockers are resolved, required CI is green, PR is merged into `main`, and an urgent release is requested via `scripts/release/request-release.sh`.

## Approach

1. Measure first on `origin/main` inside an isolated worktree (`repositories/anton-abyzov/specwithcode`) using a safe headless harness seeded with M5-scale data (via read-only `db snapshot` / synthetic M5-scale DB in scratch, never touching live `statev2.sqlite*`): capture exact cold/warm switch latencies and CDP heap snapshot + DOM/Blink/process memory retainers ranked by bytes.
2. Implement targeted speed fixes:
   - Add a soft desktop wakeup reason in `packages/client-runtime/src/connection/wakeups.ts`, `supervisor.ts`, `apps/web/src/connection/applicationActiveGate.ts`, and `apps/web/src/connection/platform.ts` that probes live sessions and checks routes without forcing resubscription unless the probe fails.
   - Cache confirmed non-legacy threads in `apps/server/src/orchestration-v2/legacy/LegacyV1ThreadImporter.ts` with a bounded cache and invalidation on import.
   - Optimize the dominant chat-switch bottleneck proven by T-01 (either safe `<ChatView>` reuse with audited per-thread state resets or deferred heavy work, plus eliminating redundant snapshot/catalog IPC churn).
3. Implement byte-ranked renderer memory reductions targeting >= 3x reduction across both V8 heap and Blink/DOM/RSS:
   - Bounded LRU + byte budget for `resumeFamily` thread snapshots and live-stream window compaction in `packages/client-runtime/src/state/threads.ts`.
   - Reference deduplication of `turnItems` vs `visibleTurnItems[].item` on ingest/decode, plus server/wire truncation or deferral of oversized tool outputs/blobs if proven top retainers in T-01.
   - Evict hidden `KeptProjectPages` DOM/Fiber/projection retainers on prolonged hide/memory pressure and tighten `rememberedThreadTimelines`, `highlightedCodeCache`, and `notificationHistory` churn.
   - Add lightweight retained-thread / heap telemetry (closing 1748 T-06).
4. Re-run the identical headless benchmark harness to prove switch-speed gains and >= 3x renderer memory reduction, run heavy checks via `specweave-studio checks run`, consult `advisor`, review with Claude Opus 5.5, merge, and run `scripts/release/request-release.sh --urgent`.

## Decisions

### Asked
- D-03 AC-04, December 27, 2026: On a decision card in the M5 board review thread, Anton chose "Accept the shipped gains and close" for increment `1774-desktop-switch-speed-memory`, accepting closure without hitting the original 3x target on app heap and peak physical footprint. Offline combined `#1627 + #1650` vs December 10, 2026 `099df1757` achieved 3.02x lower final Renderer RSS (`1,455.1 MB -> 481.6 MB`), 1.45x lower final post-GC V8 JS heap (`124.6 MB -> 86.2 MB`; 2.53x pre-GC 12-thread `233.1 MB -> 92.0 MB`), and 2.03x lower peak physical footprint (`837.8 MB -> 412.0 MB`); live M5 `1.1.81` (`53a86c6cb`, PR `#1524` + `#1604`) vs `v1.1.71` achieved 1.11x lower V8 dirty heap (`2.00 GiB -> 1.80 GiB`), 1.15x lower physical footprint (`2.30 GiB -> 2.00 GiB`), and 3.74x lower PartitionAlloc resident (`2.00 GiB -> 535.0 MB`).

### Defaulted (change any before sw-do)
- D-01: On desktop occlusion hide -> show (>= 30s), probe live sessions and check routes without resubscribing healthy streams (reversible; safer than plain `retry-hint` because dead sockets still fail probe and reconnect).
- D-02: Drive memory cuts from a fresh headless byte-ranked retainer audit on `origin/main` before locking exact cap values so the >= 3x target is met on real numbers.

### Open
- none

### Follow-ups (non-blocking, from `reports/reviews/review-claude-opus-5-5-4.md`)
- F-01 `[medium]` `apps/server/src/orchestration-v2/ShellCompaction.ts:359` and `apps/web/src/lib/archivedThreadsState.ts:40`: Settings > Archived always requests `{ compact: true }`, dropping unpinned archived nested subagents from the archived snapshot so the UI cannot unarchive or delete them (rows remain intact in SQLite).
- F-02 `[medium]` `apps/web/src/studio/useProjectPaneSelection.ts:85`: A pasted `?thread=<subagentId>` link without `threadEnvironment` for an omitted idle nested subagent on another connected machine checks only the URL's machine, gets 404, closes the pane, and shows "No connected machine has it...".
- F-03 `[low]` `apps/web/src/studio/useProjectPaneSelection.ts:315`: Persistent non-404 hydration failures (5xx, 403, relay failure) leave the pane pending with no toast (same gap in the intermediate-ancestor effect at lines 296-307).
- F-04 `[low]` `apps/server/src/orchestration-v2/ShellCompaction.ts:654`: Compacted archived live stream omits updates (such as unpin) for rows already known to the client in `knownArchivedParents` (latent; no in-tree client subscribes to `orchestration.subscribeArchivedShell`).

## Tasks

### T-01 Capture headless M5-scale baseline latencies and byte-ranked renderer memory retainers
- AC: AC-01 | Files: [.specweave/increments/1774-desktop-switch-speed-memory/reports/before-measurements.md] | Test: Headless benchmark script produces switch timings and CDP V8 heap + Blink/RSS retainer report on `origin/main`

### T-02 Fix desktop occlusion wakeup storm and native v2 ensureTranscript SQLite lookups
- AC: AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/packages/client-runtime/src/connection/wakeups.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/connection/supervisor.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/applicationActiveGate.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/platform.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/legacy/LegacyV1ThreadImporter.ts] | Test: Unit tests for wakeups, supervisor, applicationActiveGate, and LegacyV1ThreadImporter pass

### T-03 Implement byte-ranked renderer memory reductions (>= 3x target) and cache/IPC hygiene
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threads.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadRetention.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/KeptProjectPages.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/notificationHistory.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.ts] | Test: Targeted client-runtime and web unit tests for bounded LRU retention, deduplication, and eviction pass

### T-04 Optimize chat and project switching latency safely without cross-thread state leakage
- AC: AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkerPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx] | Test: Targeted switch/state-isolation tests and full `specweave-studio checks run` pass

### T-05 Capture post-fix before/after verification, complete Claude Opus 5.5 review, merge, and request urgent release
- AC: AC-01, AC-04, AC-05, AC-06 | Files: [.specweave/increments/1774-desktop-switch-speed-memory/reports/after-measurements.md] | Test: Headless post-fix benchmark shows >= 3x renderer memory reduction and faster switch times; Opus 5.5 review approved; required CI green; PR merged; `request-release.sh --urgent` succeeded
