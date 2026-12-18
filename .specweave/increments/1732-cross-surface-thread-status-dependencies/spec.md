# Cross-surface thread status engine and dependency chains

## Problem

On `linux-mini` (read-only snapshot of live `orchestration_v2_projection_threads`), 82 open root threads exist (61 in the `specweave` project), and ~70+ sit in `Idle`:
- 77 of 82 open roots have `latest_run_status = 'completed'`, 2 `interrupted`, 2 `running`, 1 `interrupted` + `movedTo`, and 0 carry a `lifecycleReceipt` or `deferredResolution`.
- 64 completed more than 24h ago (52 >7d ago), and 10 already have a merged pull request yet stay mixed into `Idle`.
- Non-`usage_limit` failures (including RAM/OOM and provider crashes), held queues (`heldQueuedCount > 0`), stopped runs (`interrupted`/`cancelled`), stalled children (`lostBackgroundWork`), completed-and-merged threads, and genuinely quiet threads all collapse into `Idle`.

Simultaneously, thread status disagrees across Persi surfaces:
1. `docs/studio/thread-status.md` defines 6 groups (`Needs you`, `Working`, `Waiting`, `Offline`, `Idle`, `Resolved`), but `PROJECT_THREAD_GROUPS` only has 5 — omitting `Waiting` and lumping dependency waits into `Working`.
2. `BoardThreads.tsx` classifies threads without `delegation` or `attention`, so a thread waiting on subagents or peer threads appears `idle` on Board cards and can trigger false `staleActive` ("No active runner") warnings.
3. `Sidebar.logic.ts`, `overviewModel.ts`, and `apps/mobile/src/features/threads/threadListV2.ts` each implement separate status rules that omit `reportedWait`, `activeWork.waitThreadId`, and delegated subagents, turning waiting threads into `ready`.
4. Multi-hop dependency chains (thread -> peer thread via `activeWork.waitThreadId`, thread -> subagent -> nested subagent, workflows, PR watches, background tasks) are not surfaced as a unified graph or optional timeline.

## Scope

In:
- Unified pure canonical thread status engine and cycle-safe multi-hop dependency graph + timeline builder in `packages/client-runtime/src/state/threadStatusEngine.ts`.
- Split `Waiting` out as a first-class group across `projectWorkspaceModel.ts`, `shellModel.ts`, `ThreadsPane.tsx`, `ThreadsPaneSummary.tsx`, and `docs/studio/thread-status.md`.
- Clear `Idle` sub-state cues (failed with OOM/RAM detection, stopped, stalled, held, ready-to-resolve for merged PR / 100% plan progress without auto-resolving, unread results, quiet) plus compact triage filter chips inside `Idle`.
- Clickable inline multi-hop dependency chain chips on `ThreadsPane` rows and peer-thread wait propagation into the open-thread Chat background-work banner.
- Optional, opt-in Dependency Timeline (Gantt) toggle in `ThreadsPane` (`ThreadDependencyTimeline.tsx`) built strictly with Persi design tokens.
- Cross-surface alignment in `BoardThreads.tsx` / `BoardPane.tsx` / `ProjectWorkspaceSurface.tsx`, `Sidebar.logic.ts`, `overviewModel.ts`, and `apps/mobile/src/features/threads/threadListV2.ts`.
- Unit, component, guard (`designTokens.guard.test.ts`), and headless browser verification tests.

Out:
- Mutating live thread states or database rows on `linux-mini` (read-only audit only; live fleet cleanup is separately owned).
- Auto-resolving unverified threads without `lifecycleReceipt` / `ThreadSettlementService` delivery evidence.
- Server schema migrations or new external charting libraries.

## Acceptance Criteria

- [x] AC-01: A single canonical status engine (`packages/client-runtime/src/state/threadStatusEngine.ts`) classifies every thread into exactly one of 6 groups (`Needs you`, `Working`, `Waiting`, `Offline`, `Idle`, `Resolved`), preserving strict owner-only `Needs you` (never failed runs other than `usage_limit`, never held queues, never routine waits) and Stop semantics (stopped/interrupted runs never read as `Working` or `Waiting`).
- [x] AC-02: Dependency waits (delegated subagents, peer-thread `activeWork.waitThreadId`, workflows, background tasks, `reportedWait`, open watched PRs) classify under `Waiting` (distinct from own active execution `Working`, `Needs you`, and `Idle`), and `ThreadsPane` + `ThreadsPaneSummary` render the `Waiting` group and clickable summary jump anchors cleanly.
- [x] AC-03: Multi-hop dependency chains (parent -> subagent -> nested subagent, thread -> peer thread, workflows, PR watches, background tasks) are resolved cycle-safely and surfaced as clickable chain chips on `ThreadsPane` rows and in the Chat background-work banner.
- [x] AC-04: `Idle` rows clearly distinguish `failed` (with OOM/RAM crash detection in failure reason), `stopped`, `stalled`, `held`, `ready_to_resolve` (merged PR or 100% plan done without auto-resolving), and `quiet`, with compact triage filter chips when `Idle` holds mixed states.
- [x] AC-05: Board (`BoardThreads.tsx` / `BoardPane.tsx`), Sidebar (`Sidebar.logic.ts`), Overview (`overviewModel.ts`), and Mobile (`threadListV2.ts`) align with the canonical status engine so waiting threads never falsely read `idle`/`ready` or trigger false `staleActive`.
- [x] AC-06: `ThreadsPane` offers an opt-in List / Timeline (Gantt) toggle (`ThreadDependencyTimeline.tsx`) that renders thread, subagent, workflow, and dependency bars/connectors using Persi semantic design tokens and passes `designTokens.guard.test.ts`.
- [x] AC-07: `docs/studio/thread-status.md` documents the 6-group model, Board-to-Threads lifecycle mapping, Idle sub-states, multi-hop dependency chains, and optional Dependency Timeline view; all unit tests, guard tests, typechecks, and builds pass.

## Approach

1. **`packages/client-runtime/src/state/threadStatusEngine.ts`** (+ export `./state/thread-status-engine` in `packages/client-runtime/package.json`):
   - `CANONICAL_THREAD_GROUPS`, `classifyCanonicalThreadStatus`, `detectOomFailureReason`, `resolveIdleState`.
   - `buildThreadDependencyGraph` (cycle-safe multi-hop chains across shells, `waitThreadId`, subagents, workflows, background tasks, PR watches, `reportedWait`).
   - `buildDependencyTimeline` (pure Gantt layout: time window, rows, bars, dependency edges).
2. **`apps/web/src/studio/projectWorkspaceModel.ts` & `apps/web/src/studio/shellModel.ts`**:
   - Add `"Waiting"` to `PROJECT_THREAD_GROUPS` and `STATUS_GROUP_ORDER`; wire `projectThreadGroup`, `buildThreadPaneGroups`, `threadsSummary`, `threadTone`, `threadStatusWord`, `runFailureReason` to the canonical engine.
3. **`apps/web/src/components/studio/shell/ThreadsPane.tsx`, `ThreadsPaneSummary.tsx`, `ThreadDependencyTimeline.tsx`, `shell.css`**:
   - Render `Waiting` section (`#sws-threads-waiting`), clickable multi-hop dependency chain chips, Idle sub-state badges + compact triage filter chips, and opt-in List/Timeline toggle.
4. **Cross-surface alignment**:
   - `apps/web/src/components/studio/shell/BoardThreads.tsx`, `BoardPane.tsx`, `ProjectWorkspaceSurface.tsx`: pass `delegation` + `attention` + `shells` to `BoardPane` -> `useBoardThreads`.
   - `apps/web/src/components/Sidebar.logic.ts`, `apps/web/src/studio/overviewModel.ts`, `apps/web/src/studio/threadSubagents.ts`, `apps/web/src/components/ChatView.tsx`, `apps/mobile/src/features/threads/threadListV2.ts`.
5. **Docs & Tests**:
   - Update `docs/studio/thread-status.md`.
   - Add `threadStatusEngine.test.ts`, `ThreadDependencyTimeline.test.tsx`, and update `projectWorkspaceModel.test.ts`, `shellModel.test.ts`, `ThreadsPane.test.tsx`, `BoardThreads.test.tsx`, `Sidebar.logic.test.ts`, `overviewModel.test.ts`, `threadListV2.test.ts`.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Keep the Dependency Timeline / Gantt view opt-in behind a compact List/Timeline toggle in the `ThreadsPane` toolbar (default `"list"`), reversible and zero clutter for default users.
- D-02: Never auto-resolve `ready_to_resolve` threads (merged PR or 100% plan progress without `lifecycleReceipt`); surface a clear cue and filter chip so settlement evidence invariants stay intact.
- D-03: Classify active `runtime.status === "waiting"` with dependency waits (`waitThreadId` or background/external wait) under `Waiting` rather than `Working`, separating active token generation from waiting on dependencies.

### Open
- none

## Tasks

### T-01 Canonical thread status engine and multi-hop dependency graph
- AC: AC-01, AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/package.json] | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadStatusEngine.test.ts

### T-02 Align web workspace models and ThreadsPane with 6 groups, dependency chains, and Idle cues
- AC: AC-01, AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPaneSummary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPaneSummary.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/projectWorkspaceModel.test.ts apps/web/src/studio/shellModel.test.ts apps/web/src/components/studio/shell/ThreadsPane.test.tsx

### T-03 Add opt-in Dependency Timeline (Gantt) view to ThreadsPane
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadDependencyTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadDependencyTimeline.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/ThreadDependencyTimeline.test.tsx apps/web/src/designTokens.guard.test.ts

### T-04 Align Board, Sidebar, Overview, Chat banner, and Mobile with canonical status engine
- AC: AC-03, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectThreadCards.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardWaitState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/BoardThreads.test.tsx apps/web/src/components/Sidebar.logic.test.ts apps/web/src/studio/overviewModel.test.ts apps/mobile/src/features/threads/threadListV2.test.ts

### T-05 Update docs, verify full test suite, typecheck, build, and headless browser screenshots
- AC: AC-07 | Files: [repositories/anton-abyzov/specwithcode/docs/studio/thread-status.md] | Test: pnpm --filter @specweave-studio/client-runtime typecheck && pnpm --filter @specweave-studio/web typecheck

### T-06 Address post-verify review findings (peer-wait running turns, settled child questions, cross-surface delegation, usage-limit tone, timeline & docs polish)
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: [repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPaneAskPills.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadDependencyTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadDependencyTimeline.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/thread-list-v2-items.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/home/HomeScreen.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/ThreadNavigationSidebar.tsx, repositories/anton-abyzov/specwithcode/docs/studio/thread-status.md] | Test: pnpm --filter @specweave-studio/client-runtime exec vp test run src/state/threadStatusEngine.test.ts
