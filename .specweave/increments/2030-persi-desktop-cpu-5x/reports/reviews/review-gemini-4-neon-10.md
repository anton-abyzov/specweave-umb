<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=55683de0aa0200b4f44556768d065f175d5f38b6 head=e83036bf23e01a7d672a30f5afebe589d8229051 at=2026-12-25T04:16:40.783Z -->
# Review: PR #2038 Redraw only the rows and messages that changed
Verdict: ship · risk: low · 18 files · 1 medium finding
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Opus 5.6)

- PR: https://github.com/anton-abyzov/persi/pull/2038
- Increment task: 2030-persi-desktop-cpu-5x / T-05
- Reviewed repository: `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-00cb22c6/repositories/anton-abyzov/specwithcode`
- Reviewed commit: `e83036bf23e01a7d672a30f5afebe589d8229051`
- Diff range: `55683de0aa0200b4f44556768d065f175d5f38b6..e83036bf23e01a7d672a30f5afebe589d8229051` (18 files, 596 insertions, 503 deletions)

## Summary

The change is safe to ship with no correctness regressions, no stale UI values, and no stale action handlers found across the 18-file diff. On the main streaming hot path (`applyShellStreamEvent`), unchanged rows reuse cached `EnvironmentThreadShell` references and skip redraws as intended. One medium finding survives: `ThreadsPaneRow`'s `sameJson` comparator silently returns `false` on freshly decoded `EnvironmentThreadShell` objects whenever a full snapshot arrives, because `thread.source` carries `effect/DateTime` `DateTime.Utc` class instances, and the new unit test does not catch this because its test fixture omits `source`.

## Findings

### 1. [Medium] `ThreadsPaneRow` redraws every row on authoritative snapshots because `sameJson` rejects `DateTime.Utc` instances inside `thread.source`, and the guard test misses it

- **Location:**
  - `apps/web/src/components/studio/shell/ThreadsPaneRow.tsx:113,359`
  - `apps/web/src/components/studio/shell/ThreadsPane.tsx:1535`
  - `apps/web/src/components/studio/shell/ThreadsPane.test.tsx:49-73,669-683`
  - Interacts with `apps/web/src/state/queryAnswer.ts:19,27-30`, `packages/client-runtime/src/state/models.ts:516`, and `packages/client-runtime/src/state/shellReducer.ts:127-134`

- **Exact sequence that makes it go wrong:**
  1. An authoritative full shell snapshot arrives from a machine (for example, on reconnect, initial sync, or snapshot refresh). `mergeShellSnapshotProjects` (`packages/client-runtime/src/state/shellReducer.ts:127-134`) replaces `threads` with freshly decoded `OrchestrationV2ThreadShell` objects rather than keeping prior thread references.
  2. Each decoded `OrchestrationV2ThreadShell` holds fresh `effect/DateTime` `DateTime.Utc` instances for required timestamp fields such as `createdAt` and `updatedAt` (decoded via `Schema.DateTimeUtcFromString`).
  3. Because the `OrchestrationV2ThreadShell` reference is new, the `WeakMap` cache in `scopedThread` (`packages/client-runtime/src/state/threadShell.ts:117-133`) misses and calls `presentThreadShell` (`packages/client-runtime/src/state/models.ts:516`), which constructs a new `EnvironmentThreadShell` and attaches the raw decoded object as `source: thread`.
  4. `ThreadsPane` passes `thread={thread}` directly to `ThreadsPaneRow` (`apps/web/src/components/studio/shell/ThreadsPane.tsx:1535`), which is wrapped in `memo(..., sameJson)` (`apps/web/src/components/studio/shell/ThreadsPaneRow.tsx:359`).
  5. `sameJson` checks `Object.is(prev.thread, next.thread)` (which is `false`), walks into `thread.source`, reaches `createdAt`, checks `Object.is(prevDateTime, nextDateTime)` (which is `false` for two distinct `DateTime.Utc` objects representing the same instant), and then calls `isRecord` (`apps/web/src/state/queryAnswer.ts:19,27-30`). Because `Object.getPrototypeOf(dt)` is `DateTime.Utc(null)` rather than `Object.prototype` or `null`, `isRecord` returns `false` and `sameJson` returns `false`.
  6. React redraws every visible `ThreadsPaneRow` even when zero threads changed. The new guard test at `apps/web/src/components/studio/shell/ThreadsPane.test.tsx:669-683` asserts the exact scenario ("Every machine's list arrives as new objects; one thread in it is really different"), but passes only because the `thread()` fixture at lines 49-73 omits `source` and clones rows with shallow `{ ...item }`.
  7. As a secondary effect of passing the full `EnvironmentThreadShell` instead of only the displayed fields, any off-screen field change on a running thread (such as `itemCount`, `visibleItemCount`, `updatedAt` within the same `age` minute bucket, `activeRunActivityAt`, or `lastVisitedAt`) also causes `sameJson` to walk the entire thread object and redraw that row even when its rendered output is unchanged.

- **Smallest fix:**
  - In `apps/web/src/components/studio/shell/ThreadsPaneRow.tsx:359`, replace the bare `sameJson` comparator with a row comparator that compares all props with `sameJson` except comparing `prev.thread` and `next.thread` with `source` ignored (or compared via `Equal.equals` / `Schema.toEquivalence(OrchestrationV2ThreadShell)`). Because every rendered field of `EnvironmentThreadShell` is already projected to plain JSON values on the shell object itself, ignoring fresh `DateTime.Utc` object identity in `source` when all other shell fields match does not introduce stale action arguments.
  - Update the test at `apps/web/src/components/studio/shell/ThreadsPane.test.tsx:669-683` so each thread includes freshly constructed `DateTime.makeUnsafe(...)` timestamps inside `source` on both renders.
  - Optionally, to also avoid redraws on off-screen shell fields (`itemCount`, `activeRunActivityAt`, `lastVisitedAt`), pass only the displayed thread fields into `ThreadsPaneRow` and resolve the latest `EnvironmentThreadShell` by `(environmentId, id)` inside `rowActions` in `ThreadsPane.tsx`.

- **Proof (test + code trace):**
  - Executed a Node verification script under `apps/web` using `effect/Schema` (`Schema.DateTimeUtcFromString`), `effect/DateTime` (`DateTime.makeUnsafe`), `effect/Equal`, and the exact `sameJson` implementation from `apps/web/src/state/queryAnswer.ts:9-30`:
    - Two `DateTime.Utc` values decoded from `"2026-11-01T00:00:00.000Z"` produced `Object.is(d1, d2) === false`, `Object.getPrototypeOf(d1) === Object.prototype` equal to `false` (prototype is `DateTime.Utc(null)`), and `Equal.equals(d1, d2) === true`.
    - Two identical shell objects carrying `source: { createdAt, updatedAt }` with freshly constructed `DateTime.Utc` instances returned `sameJson(a, b) === false`, whereas the same objects with `source: undefined` returned `sameJson === true`.
  - Code trace confirmed `packages/client-runtime/src/state/shellReducer.ts:127-134` returns fresh decoded thread objects on authoritative snapshots, `packages/client-runtime/src/state/threadShell.ts:117-133` misses its `WeakMap` cache on new source references, and `packages/client-runtime/src/state/models.ts:516` sets `source: thread` on every `EnvironmentThreadShell`.

## What Was Checked and Found Clean

- **Line-by-line render equivalence of `ThreadsPane` and `ThreadsPaneRow`:** Compared old `ThreadsPane.tsx` (lines 1473-1935 at `55683de0aa`) against new `ThreadsPane.tsx` (lines 1461-1600) and `ThreadsPaneRow.tsx` (lines 1-397). Every displayed field, badge, tooltip, `data-*` attribute, `aria-*` attribute, screen-reader string, `time[dateTime]`, PR indicator, handoff badge and action, design pill, unpin button, resolve button, resolve notice, dependency chain, and subagent request list matches the pre-PR behavior.
- **`sameJson` safety against false-equals (stale UI):** Audited all 27 props on `ThreadsPaneRowProps` and their underlying types (`EnvironmentThreadShell`, `ThreadLocation`, `IdleReasonDetail`, `ThreadPlanCompact`, `DesignSummary`, `ResolveNotice`, `ThreadDependencyNode`, `ProjectAction`, `ReadonlyMap<string, ProviderLabel>`, `ThreadRowActions`). None contain React elements, and `sameJson` cannot falsely equate differing functions, `Map` instances, missing keys versus `undefined` values, or arrays of different lengths. `entriesByEnvironment` comes from `machineLabelsAtom` (`apps/web/src/state/providerLabels.ts:52-63`), which preserves `Map` identity until provider labels or model lists actually change.
- **Stable row action callbacks (`useThreadRowActions`):** Verified `useLatestRef` (`apps/web/src/hooks/useLatestRef.ts`) updates `ref.current` synchronously during `useInsertionEffect` (before layout effects, passive effects, and user events). Clicking a row, opening a subagent request, opening a design, right-clicking or pressing `ContextMenu`/`Shift+F10` for the row menu, unpinning, and resolving or triggering the blocked-resolve warning toast (including unfolding `"Resolved"` on resolve) all dispatch through `latest.current` and match the pre-PR handlers.
- **`ThreadRowRequests` extraction:** Verified `ThreadRowRequests` has only one caller (`ThreadsPaneRow.tsx:356`), that switching `onOpen` from a pre-bound closure to `(id, environmentId, reason) => void` preserves identical arguments, and that `memo(..., sameJson)` matches `ProjectAction[]` plain objects cleanly.
- **`useServerConfigFacts` and `{ providers: false }`:** Audited `packages/client-runtime/src/state/presentation.ts`, `apps/web/src/state/presentation.ts`, and all 8 migrated call sites (`ChatMarkdown.tsx`, `DiffPanel.tsx`, `GitActionsControl.tsx`, `ThreadTerminalDrawer.tsx`, `fileContextMenu.ts`, `usePullRequestLinking.ts`, `openPullRequestLink.ts`, `remoteOpen.ts`). None read `providers` or `usageLimitSources` directly or through helper functions (`resolveEditorOpenCommand`, `remoteOpen.ts`, `openPullRequestLink.ts`). Verified in Node that Effect v4 `Equal.equals` deeply compares plain `ServerConfigFacts` records and arrays, and confirmed `configFactsAtom(null)` returns `null` without subscribing.
- **Four reactive hook reductions:**
  - `apps/web/src/components/ThreadNotificationCoordinator.tsx`: Moving `isProviderNativeSubagentThread` (pure field check in `packages/contracts/src/orchestrationV2.ts:630-634`) and `isStaleExecutionCopy` below the `prior?.raw === rawThread` short-circuit is equivalent because `previous.current` is only populated after both guards pass, `rawThread` is immutable, and `<Fragment key={environmentId}>` prevents `environmentId` from changing on a mounted instance. Building `threadById` lazily inside the loop produces identical lookup results.
  - `apps/web/src/components/handoff/handoffNotice.logic.ts`: Omitting `null` entries from `seen` preserves `seen.get(id) !== notice.identity` across first pass, new notice, cleared-then-reappearing notice, thread removal and return, and reconnects.
  - `apps/web/src/components/onboarding/FirstRunGate.tsx`: `workspaceEnvironmentIdsAtom` reads `threadRefsAtom`, which iterates the exact same `enabledEnvironmentIds` and `listedThreadsAtom` as `threadShellsAtom`.
  - `apps/web/src/hooks/useThreadVisitedMigration.ts`: `seenShells` `WeakSet` only skips exact `EnvironmentThreadShell` object identity; any server upgrade or snapshot update yields a new shell object, and `migratedThreadKeys` already guarded repeat migrations for populated `lastVisitedAt` values.
- **Focused unit tests executed (all passing, 12 files / 275 tests):**
  - `apps/web/src/components/studio/shell/ThreadsPane.test.tsx` (39 tests)
  - `apps/web/src/state/queryAnswer.test.ts` and `apps/web/src/components/handoff/handoffNotice.logic.test.ts` (8 tests)
  - `apps/web/src/components/ThreadNotificationCoordinator.test.tsx` (119 tests)
  - `apps/web/src/components/ThreadNotificationCoordinator.badge.test.tsx` (20 tests)
  - `apps/web/src/components/ThreadNotificationCoordinator.alertToast.test.tsx` (13 tests)
  - `apps/web/src/components/handoff/HandoffNotices.test.tsx` (5 tests)
  - `apps/web/src/lib/openPullRequestLink.test.ts` (36 tests)
  - `apps/web/src/lib/openPullRequestLink.overlay.test.tsx` (4 tests)
  - `apps/web/src/fileContextMenu.test.ts` and `apps/web/src/remoteOpen.test.ts` (19 tests)
  - `packages/client-runtime/src/state/presentation.test.ts` (12 tests)

## What Was Not Checked

- Full repository test suites, repository-wide typecheck, build, and lint were intentionally not run per the review scope.
- Live runtime CPU profiling in the desktop app, Electron renderer traces, and real multi-machine WebSocket streams were not executed; the review verified behavior through static analysis, targeted unit tests, and isolated Node checks.
- `FirstRunGate.tsx`, `useThreadVisitedMigration.ts`, `ChatMarkdown.tsx`, `DiffPanel.tsx`, `GitActionsControl.tsx`, `ThreadTerminalDrawer.tsx`, and `usePullRequestLinking.ts` had no dedicated unit test runs in this pass and were verified by static code inspection of the diff and their surrounding call paths.
- Files outside the PR #2038 diff range `55683de0aa..e83036bf23` were read only where needed to trace types, helpers, and invariants referenced by the diff.
