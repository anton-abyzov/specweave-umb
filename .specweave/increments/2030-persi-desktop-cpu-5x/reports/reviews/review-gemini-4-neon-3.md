<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=2d850c3c74a0afee518a0a097fe9a1d232e4e43b head=16cae4b5d29fe67f5c1072f9343885bc2eefaa40 at=2026-12-25T02:49:29.301Z -->
# Review: PR #2029 (2030-persi-desktop-cpu-5x T-03, T-04, T-05)
Verdict: ship · risk: low · 133 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (Gemini Neon on Antigravity, cross-family review of Claude Opus 5.6 PR)
Reviewed range: 2d850c3c74..16cae4b5d29fe67f5c1072f9343885bc2eefaa40

## Findings

No findings. Every candidate issue investigated across all five guarantees was falsified against the code or tests.

## Checked and clean

- **Cache completeness and parity**: Audited `threadStatusCache.ts` / `threadStatusEngine.ts` (including `snoozedUntil`, `recordedAt`, `validUntil`, dependency steps, and `idleReason`), `projectAttentionGroups.ts` / `projectAttentionScope.ts` (`samePlace`, `crossed`, `asksLead`, `attentionByProjectOf`), `shellReducer.ts` / `threadShell.ts` (no-op array identity preservation and `seen` deduplication in `threadShellsForProjectRefsAtomFamily`), `projectPaneModel.ts` (`samePullRequestThreads` field parity with `collectProjectPullRequests`), `threadLocation.ts`, `ThreadsPane.tsx` (`agentReader` provider-only dependency), `shellModel.ts` (`askedOncePerThread`), `useProjectThreadInventory.ts`, `modelIdentity.ts`, and `threadPullRequests.ts`.
- **Provider opt-out and `queryAnswer.ts`**: Verified all 21 `{ providers: false }` callers read neither `.providers` nor `.usageLimitSources`, `sameEnvironmentFacts` preserves `lostAt !== undefined` reconnect-grace updates, every provider status reader opts into `{ status: true }`, and all three `queryAnswer.ts` / `steadyFleet` schemas decode to plain JSON with no `usePrimaryFleetSnapshot` caller reading stripped load or `observedAt` fields.
- **React Compiler safety**: Audited all five components guarded by `apps/web/vite/compiledComponents.ts` (`ChatMarkdown.tsx`, `CoordinatorConversation.tsx`, `ProjectWorkspaceSurface.tsx`, `StudioSidebar.tsx`, `ThreadsPane.tsx`) plus `"use no memo"` guards in `useLifecycleNow.ts`, `useClockWhile.ts`, `environments.ts`, and `machineChecking.ts`. Verified `ProjectWorkspaceSurface.tsx:1147` (`threadTone(selectedThread) === "working"`) and `BoardThreads.tsx:139` (`threadTone(thread) === "resolved"`) do not depend on `nowMs`, and `usePendingMachineHandoffs` tracks `localStorage` changes via `useSyncExternalStore`.
- **Bounded memory and retention**: Verified `projectAttentionGroups.ts` bounds (`MAX_LISTS = 3`, `UNUSED_LISTS = 8`, `MAX_RULES = 2`), `threadRetention.ts` cap (`MAX_RETAINED_THREAD_SNAPSHOTS = 3`), ephemeron-safe `WeakMap` caches in `useProjectThreadInventory.ts` / `projectWorkspaceModel.ts` / `modelIdentity.ts`, `ChatMarkdown.tsx` `messagePlugins` extraction, and `ProjectWorkspaceSurface.tsx` closure fixes (`showPaneTab`, `saveCoordinatorModel`).
- **Backwards compatibility**: Verified optional `providerStatusPatches` on `WsSubscribeServerConfigRpc` degrades cleanly with both older servers and older clients, and `providersMissingCatalogs` + `askedAgainFor` in `packages/client-runtime/src/rpc/session.ts` recovers unreadable-then-readable providers without looping.
- **Focused tests run**: 15 test files, 248 tests passed (`apps/web`: 10 files / 117 tests under React Compiler; `packages/client-runtime`: 4 files / 94 tests; `packages/shared`: 1 file / 37 tests).

## Not checked

- Full repository test suites, full web production build (`vite build`), repo-wide typecheck, lint, and live desktop/mobile app runtime profiling.

Nits: `apps/web/src/components/studio/shell/StudioSidebar.tsx:1333` (pre-existing) calls `threadTone(thread, hostOffline)` without `{ nowMs: now }` even though `now` is already read inside the same row callback at line 1379.
