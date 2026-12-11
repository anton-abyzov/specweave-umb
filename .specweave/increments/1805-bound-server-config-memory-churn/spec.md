# Bound server config memory and churn

## Problem

On M5 on December 11, 2026, Persi's main window suffered 12 unplanned V8 out-of-memory reloads (`render-process-gone`, `reason=crashed`, `exitCode=5`), including 6 on v1.1.78, every 37 to 108 minutes even with light thread activity. Across all 6 captured V8 sampling heap profiles (`~/.specwithcode/userdata/logs/renderer-heap/*.heapprofile`), 87% to 96% of sampled live heap is decoded `subscribeServerConfig` `providerStatuses` frames (`JSON.parse` + `Schema.decode` of `ServerProvider.workspaceSnapshots[].skills[].workflow`).

Four defects combine to cause the OOM:

1. **Server payload bloat**: `annotateWorkflowSkills` (`apps/server/src/project/workflowCapabilities.ts`) stamps a ~1 KB `WorkflowPreflight` object onto every skill in every workspace snapshot, even when `declaration.state === "undeclared"`. On M4MAX, this adds 5.82 MB (46.7%) of boilerplate to the 12.45 MB `ServerConfig` JSON (146 `workspaceSnapshots`, 7,682 skills; ~35 MB in V8 heap).
2. **Server broadcast churn**: `ProviderRegistry.refreshWorkspaceSnapshot` stamps new `checkedAt` and `WorkflowPreflight` timestamps on every 60-second rescan even when workspace skills and slash commands did not change, causing `haveProvidersChanged` and `ws.ts` to broadcast the full 12.45 MB `providerStatuses` payload repeatedly (~10 persists/min on M5).
3. **Client memory retention and cache stalls**: `packages/client-runtime/src/rpc/session.ts` buffers up to 64 `BufferedServerConfigEvent` entries in `PubSub.sliding(64)` (up to ~2.2 GB against a 12.45 MB peer when a consumer stalls), `packages/client-runtime/src/state/server.ts` exposes `SubscriptionRef.changes` backed by an unbounded `PubSub` and persists full `workspaceSnapshots` to IndexedDB (up to 2.9 s per write), and `apps/web/src/connection/storage.ts` `saveServerConfig` lacks `refuseUnderHeapPressure`.
4. **Notification storage parse churn**: `apps/web/src/notificationHistory.ts` and `apps/web/src/notificationEpisodes.ts` re-parse `localStorage` JSON on every check, contributing 116 MB of allocation churn in `pid93275`.

## Scope

In:
- Bound server config stream buffers on the client (`session.ts`, `state/server.ts`) so older large-payload peers cannot OOM the renderer.
- Strip ephemeral `workspaceSnapshots` from cached `ServerConfig` on save and load (`serverConfigProjection.ts`, `state/server.ts`) and guard `saveServerConfig` with `refuseUnderHeapPressure` (`storage.ts`).
- Cache raw `localStorage` text in `notificationHistory.ts` and `notificationEpisodes.ts` to skip redundant `JSON.parse`.
- Omit `workflow` in `annotateWorkflowSkills` for undeclared skills (`workflowCapabilities.ts`) and suppress no-op workspace snapshot updates/broadcasts in `ProviderRegistry.ts` when semantic content (ignoring snapshot and workflow timestamps) is unchanged.

Out:
- Changing the `ServerProviderWorkspaceSnapshot` wire schema or deduplicating machine skills across workspace snapshots (deferred to a capability-gated follow-up so older clients keep working).
- Lowering `MAX_WORKSPACE_SNAPSHOTS_PER_PROVIDER` (16), which could cause worktree eviction thrash.
- Changing idle auto-update defaults (`restartWhenIdle`).

## Acceptance Criteria

- [ ] AC-01: `RpcSession` caps `serverConfigUpdates` at 4 buffered events; a stalled subscriber over many `providerStatuses` updates retains at most 4 buffered events and recovers via replay when it resumes.
- [ ] AC-02: `serverConfigStateChanges` streams live updates through a bounded sliding buffer (no unbounded `PubSub`), and `EnvironmentServerConfigState` strips `workspaceSnapshots` (alongside `environmentThemes` and `usageLimitSources`) before saving to and after loading from `EnvironmentCacheStore`.
- [ ] AC-03: `storage.ts` `saveServerConfig` calls `refuseUnderHeapPressure("save-server-config")` before encoding or writing; `notificationHistory.ts` and `notificationEpisodes.ts` skip `JSON.parse` when the stored `localStorage` string is unchanged.
- [ ] AC-04: `annotateWorkflowSkills` omits `workflow` for skills whose declaration state is `"undeclared"` while retaining full `WorkflowPreflight` for `"declared"` and `"invalid"` skills; direct `checkWorkflow` callers stay unchanged.
- [ ] AC-05: `ProviderRegistry.refreshWorkspaceSnapshot` and `upsertProviderWorkspaceSnapshot` preserve the existing workspace snapshot (and emit no `streamChanges` event) when scanned content is semantically identical ignoring snapshot `checkedAt` and `WorkflowPreflight` timestamps, while still updating `workspaceScannedAtRef` and preserving the concurrent-scan guard.

## Approach

- **Client bounds (primary defense against older peers)**:
  - `packages/client-runtime/src/rpc/session.ts`: reduce `PubSub.sliding<BufferedServerConfigEvent>(64)` to `4`; `serverConfigReplayEvents` already reconciles gaps on slow subscribers.
  - `packages/client-runtime/src/state/serverConfigProjection.ts` & `state/server.ts`: add `withoutEphemeralServerConfigCacheFields` (preserving `withoutEnvironmentThemes`) to strip `workspaceSnapshots` before cache writes and on cache load; back `serverConfigStateChanges` with a `Ref` + `PubSub.sliding(2)` instead of `SubscriptionRef`'s unbounded `PubSub`.
  - `apps/web/src/connection/storage.ts`: add `refuseUnderHeapPressure("save-server-config")` to `saveServerConfig`.
  - `apps/web/src/notificationHistory.ts` & `notificationEpisodes.ts`: track last parsed raw string (`lastRaw`) per module and avoid exposing mutable cache internals.
- **Server bloat & churn reduction**:
  - `apps/server/src/project/workflowCapabilities.ts`: in `annotateWorkflowSkills`, check `readWorkflowDeclaration` and skip `workflow` when `declaration.state === "undeclared"`.
  - `apps/server/src/provider/ProviderRegistry.ts`: add `sameWorkspaceSnapshotContent` comparing skills/slashCommands/flags while normalizing away `checkedAt` and `WorkflowPreflight` `checkedAt`/`observedAt` timestamps; return the existing provider/snapshot unchanged on no-op rescans while updating `workspaceScannedAtRef`.

## Decisions

### Asked
- none (all changes are reversible bug fixes within existing wire contracts)

### Defaulted
- D-01 `serverConfigUpdates` sliding buffer capacity -> `4` (reversible; replay path handles gaps)
- D-02 Keep `MAX_WORKSPACE_SNAPSHOTS_PER_PROVIDER = 16` unchanged to prevent worktree cwd eviction thrash (per advisor review)
- D-03 Keep `ServerProviderWorkspaceSnapshot` wire shape unchanged for full compatibility with older clients

### Open
- none

## Review

Gemini 4 Neon on Copilot (High) first, then Gemini 4 Neon on Antigravity. No Gemini CLI, Gemini API key, GPT, or Grok 4.7.

## Tasks

### T-01 Bound client server config stream buffers and strip workspace snapshots from cache
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/session.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/session.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/serverConfigProjection.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/serverConfigProjection.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/server.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/server.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/rpc/session.test.ts packages/client-runtime/src/state/server.test.ts packages/client-runtime/src/state/serverConfigProjection.test.ts

### T-02 Guard web saveServerConfig under heap pressure and cache notification storage parses
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.ts, repositories/anton-abyzov/specwithcode/apps/web/src/connection/storage.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/notificationHistory.ts, repositories/anton-abyzov/specwithcode/apps/web/src/notificationHistory.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/notificationEpisodes.ts, repositories/anton-abyzov/specwithcode/apps/web/src/notificationEpisodes.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/connection/storage.test.ts apps/web/src/notificationHistory.test.ts apps/web/src/notificationEpisodes.test.ts

### T-03 Omit undeclared skill workflows and suppress no-op workspace snapshot broadcasts on server
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/workflowCapabilities.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/workflowCapabilities.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderRegistry.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderRegistry.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/workflowCapabilities.test.ts apps/server/src/provider/ProviderRegistry.test.ts
