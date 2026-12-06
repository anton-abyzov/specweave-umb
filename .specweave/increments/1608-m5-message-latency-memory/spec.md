# Reduce SpecWithCode message latency, renderer memory growth, and polling storms

## Problem

On M5 (SpecWithCode v1.1.21, 1,671 threads / 765 unsettled / 419 with branches), interactive message delivery (coordinator turns, steers, thread turns), memory footprint, and idle CPU degrade severely under sustained multi-thread work:

- **Outbox head-of-line blocking (30–120s message delays):** `DEFAULT_EFFECT_WORKER_CONCURRENCY = 4` with `EFFECT_WORKER_SLOT_WAIT = 30s` and strict FIFO claim order allowed slow `provider-turn.start` (up to 96.8s), `provider-turn.steer` (up to 120.7s), and `checkpoint.capture` (up to 132.3s) calls to saturate all 4 slots, delaying unrelated coordinator and worker turns by 29.9–49.1s.
- **Background settlement & message-store churn:** `ThreadSettlementServiceV2` runs a 1-minute sweep over 419 branch threads (`pullRequestFor` 441x avg 320ms max 1,688ms; 20–57s/min bursts) and invalidates `git.invalidateStatus` across every unsettled project's worktrees on any single PR merge. `CoordinatorMessageStore.all` reads and JSON-decodes `coordinator-messages.json` from disk under `Semaphore(1)` on every poll. `ProjectContextDelivery.prepare` calls `workspace.contextSnapshot` (which runs `discoverProjectRepositories` filesystem/git discovery) inside `sql.withTransaction`.
- **Desktop Keychain IPC & platform registration storms:** `apps/web/src/connection/platform.ts` polls `buildPlatformRegistrations` every 3s without deduplicating unchanged registrations, triggering `112x EnvironmentRegistry.installPlatformRegistration` in 170s. `DesktopConnectionCatalogStore.get` decrypts from disk via `safeStorage.decryptString` on every IPC call (`831x` in 170s, ~300/min).
- **Renderer polling storms & memory/IndexedDB growth:** Electron renderer RSS grew 1.84 GiB → 6.44 GiB (peak 7.16 GiB, 3.2 GiB V8 heap) with 21–25% continuous idle CPU. `remote-workers` is double-polled every 10s (`fleet.ts` + `CoordinatorConversation.tsx`, 646 calls/15m avg 1.07s max 9.56s). `useCoordinatorMessages` polls remote machines every 10s without an in-flight overlap guard (967 calls, max 9.50s). `useExistingFileLinks` issues uncached `projects.listEntries` (840x/15m, max 1.00s). IndexedDB grew to 792 MiB (`740 MiB` unpruned thread snapshots) with `saveShell` (135x/15m, max 2.03s) and `saveServerConfig` (120x/15m, max 865ms) firing every 10s.

## Scope

In:
- PR 1 (Server latency & background throughput): `EffectWorker` / `EffectOutbox` concurrency, slot wait, interactive-first priority with anti-starvation aging, and checkpoint concurrency cap; `ThreadSettlementService` periodic per-key cooldown & merge-scoped invalidation; `CoordinatorMessageStore` stat-validated in-memory cache; `ProjectContextDelivery` snapshot outside `sql.withTransaction`.
- PR 2 (Desktop Keychain IPC, renderer polling storms & IndexedDB/cache persistence): `DesktopConnectionCatalogStore` stat-validated decrypted cache; `platform.ts` registration deduplication; single-source `remote-workers` polling; `useCoordinatorMessages` in-flight overlap guard & hidden-tab backoff (preserving 1427 AC-18 10s active step notifications); `useExistingFileLinks` bounded TTL + negative cache; `cachePersistence.ts` cooldown tuning & `storage.ts` unchanged-write skip + bounded LRU eviction for `THREAD_STORE_NAME` (preserving byte-compatible `Schema.encode`).
- PR 3 (Auth DPoP replay markers — user-approved via D-01): dedicated SQLite TTL store (`dpop-replay.sqlite` in `secretsDir`, 10m TTL, atomic PK conflict detection, indexed TTL pruning) replacing per-request `dpop-proof-*.bin` secret files, plus batched, event-loop-friendly background cleanup of legacy `secrets/dpop-proof-*.bin` files.

Out:
- Goal 1 mobile/thread-opening files owned by peer thread `mcp:0ae8a1e3-afd0-4f56-aa01-6849702bd96a` on m4 (no changes to `boot.ts`, mobile thread opening, or breaking `Schema.encode` compatibility).
- Increments 1605 and 1470 (neither duplicated nor closed here).

## Acceptance Criteria

- [x] AC-01: `EffectWorker` defaults to 12 concurrent worker slots with a 5s `EFFECT_WORKER_SLOT_WAIT`, caps concurrent `checkpoint.capture` effects (default 3) alongside title generation (default 3), and `EffectOutbox.claimNext` prioritizes interactive effects ahead of background effects while aging background effects after 30s to prevent starvation and preserving per-thread FIFO and `excludeRestartContinuations`.
- [x] AC-02: `ThreadSettlementServiceV2` enforces per-group periodic sweep cooldowns (5m active / 10m idle >1h) with immediate bypass for domain events, merge events, settings changes, and updated threads, preserves `{ recoverTransientFailure: false }`, and scopes merge-triggered `git.invalidateStatus` to the merged PR's project only.
- [x] AC-03: `CoordinatorMessageStore` serves repeated `all` reads from an in-memory cache validated by file stat (`mtimeMs` + `size`) and refreshes/invalidates on writes or external file modifications.
- [x] AC-04: `ProjectContextDelivery.prepare` computes `workspace.contextSnapshot` outside `sql.withTransaction` while preserving transactional receipt comparison/upsert atomicity and `pendingSameRun` immutability.
- [x] AC-05: `DesktopConnectionCatalogStore.get` serves repeated reads from an in-memory decrypted cache invalidated on `set` or file stat changes, and `apps/web/src/connection/platform.ts` suppresses duplicate `registrations` stream emissions when registration payloads are unchanged.
- [x] AC-06: Duplicate `/api/studio/fleet/remote-workers` polling is eliminated, `useCoordinatorMessages` guards against overlapping in-flight polls and backs off when hidden while keeping 10s active notifications (1427 AC-18), and `useExistingFileLinks` caches `listEntries`/`searchEntries` results (including negative misses) with a bounded TTL.
- [x] AC-07: `runCachePersistence` uses a 30s cooldown (keeping initial 500ms settle and unmount/disconnect flush), `storage.ts` skips identical `saveShell`/`saveServerConfig` writes while keeping `Schema.encode` byte-compatible, and `THREAD_STORE_NAME` enforces bounded LRU eviction to cap IndexedDB growth.
- [x] AC-08: DPoP proof replay markers are stored in a dedicated SQLite TTL store (`dpop-replay.sqlite` in `secretsDir`, 10-minute TTL, restart-safe, atomic replay conflict detection, indexed batch pruning) instead of individual `secrets/dpop-proof-*.bin` files, and `replayMarkers` drains legacy `secrets/dpop-proof-*.bin` files in bounded, yielding batches without blocking the event loop.

## Approach

Deliver in three clean, independently tested PRs off `origin/main` in `repositories/anton-abyzov/specwithcode`:
1. **PR 1 (Server):** `EffectOutbox.ts`, `EffectWorker.ts`, `ThreadSettlementService.ts`, `CoordinatorMessageStore.ts`, `ProjectContextDelivery.ts` + targeted unit tests.
2. **PR 2 (Desktop + Web + Client Runtime):** `DesktopConnectionCatalogStore.ts`, `platform.ts`, `fleet.ts`, `CoordinatorConversation.tsx`, `useCoordinatorMessages.ts`, `useExistingFileLinks.ts`, `cachePersistence.ts`, `storage.ts` + targeted unit tests.
3. **PR 3 (Auth DPoP replay store):** `DpopReplayStore.ts`, `dpop.ts`, `replayMarkers.ts`, `EnvironmentAuth.ts`, `server.ts` + targeted auth/replay tests.

Each PR runs targeted unit tests locally, typecheck/CI checks, and cross-family adversarial review before merge.

## Decisions

### Asked
- D-01: Modify `apps/server/src/auth/` DPoP replay markers → User approved **SQLite TTL store + batched cleanup** (dedicated SQLite TTL store replacing per-file `.bin` markers, plus batched background cleanup of the 340k legacy files on M5).
### Defaulted (change any before sw-do)
- D-02: Keep `Schema.encode` intact in `apps/web/src/connection/storage.ts` and cap IndexedDB thread cache via LRU eviction rather than changing serialization format (reversible; preserves Goal 1 boot decode compatibility).
- D-03: Scope `ThreadSettlementServiceV2` cooldown strictly to periodic 1-minute sweeps while keeping event/merge/settings sweeps immediate and `{ recoverTransientFailure: false }` unchanged (reversible).
- D-04: Merged PR 2 (`anton-abyzov/specwithcode#1217`, squash commit `d55980ea58`) after fixing all 4 findings from GPT-6.2-Sol Round 4 review (`reports/reviews/review-gpt-6.2-sol-4.md`) in `6175b9341` with 76/76 targeted tests and 27/27 CI checks green, per standing approval (`feedback_use_recommended_options.md`, November 22, 2026) once the 3-round automatic review cap was reached.
### Open
- none

## Tasks

### T-01 Raise EffectWorker concurrency, shorten slot wait, add interactive-first claim priority with aging and checkpoint cap
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/EffectOutbox.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/EffectWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/EffectWorkerSlots.test.ts] | Test: /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio test -- src/orchestration-v2/EffectWorkerSlots.test.ts src/orchestration-v2/EffectWorker.test.ts src/orchestration-v2/EffectOutbox.test.ts

### T-02 Add periodic sweep cooldowns and merge-scoped git invalidation to ThreadSettlementServiceV2
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadSettlementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadSettlementService.test.ts] | Test: /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio test -- src/orchestration-v2/ThreadSettlementService.test.ts

### T-03 Add stat-validated in-memory cache to CoordinatorMessageStore and move ProjectContextDelivery contextSnapshot outside sql.withTransaction
- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.test.ts] | Test: /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio test -- src/project/CoordinatorMessageStore.test.ts src/project/ProjectContextDelivery.test.ts

### T-04 Add stat-validated decrypted catalog cache in DesktopConnectionCatalogStore and deduplicate platform registrations
- AC: AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopConnectionCatalogStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopConnectionCatalogStore.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/platform.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/platform.test.ts] | Test: /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/desktop test -- src/app/DesktopConnectionCatalogStore.test.ts && /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web test -- src/connection/platform.test.ts

### T-05 Remove duplicate remote-workers polling, guard coordinator message polling overlap/visibility, and cache existing file link lookups
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/fleet.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/useExistingFileLinks.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/useExistingFileLinks.test.ts] | Test: /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web test -- src/components/chat/useExistingFileLinks.test.ts src/studio/useCoordinatorMessages.test.ts

### T-06 Tune cachePersistence cooldown, skip unchanged shell/config writes, and add bounded IndexedDB thread LRU eviction
- AC: AC-07 | Files: [repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/cachePersistence.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threads-sync.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.test.ts] | Test: /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode/packages/client-runtime exec vp test run src/state/threads-sync.test.ts && /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/connection/storage.test.ts

### T-07 Replace DPoP per-file replay markers with dedicated SQLite TTL store and batched legacy cleanup
- AC: AC-08 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/auth/DpopReplayStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/DpopReplayStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/dpop.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/dpop.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/http.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/replayMarkers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/replayMarkers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/EnvironmentAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts] | Test: /Users/anton/.cache/node/corepack/v1/pnpm/12.21.0/pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vp test run src/auth/DpopReplayStore.test.ts src/auth/dpop.test.ts src/auth/http.test.ts src/auth/replayMarkers.test.ts src/auth/EnvironmentAuth.test.ts src/auth/McpOAuth.test.ts

