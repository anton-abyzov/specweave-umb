# Unified thread and board status alignment

## Problem

Across Persi's six-machine fleet, open threads still collapse into an opaque `Idle` bucket (481 Idle reported fleet-wide; 103 threads with recorded open reasons on M5 still reading `Idle`). A read-only audit of `linux-mini` (`v1.3.8`, 247 open threads: 91 root, 156 subagent) and `origin/main` (`0622c630f`, post PR #1843 and PR #1848) confirmed four root causes:

1. **Recorded open reasons are invisible on thread shells.** `OrchestrationV2AppThread.lifecycleReceipt` (obligations, pending goal obligations, and pending delivery gates) is never projected onto `OrchestrationV2ThreadShell` in `ProjectionStore.ts` (`threadShellFromProjection` and `shellFromState`). Every open thread with recorded obligations (6 root threads on `linux-mini`, 103 fleet-wide per M5) falls straight into `Idle` on Threads, Board, Sidebar, Overview, and Mobile.
2. **Distinct non-running states collapse into `Idle`.** Never-started placeholders (`latestRun === null && itemCount === 0`, 2 root / 28 subagent on `linux-mini`), snoozed/paused threads, failed runs (23 subagent), stopped/interrupted runs (3 root / 2 subagent), expired/superseded/unknown receipts, and completed-without-receipt threads (20 root / 52 subagent) all land in `Idle` instead of explicit states.
3. **Scoped completion and archived children.** Top-level scoped MCP workers whose `lifecycleReceipt` verifies `push`, `merge`, `deliverable`, and `verification` with justified `deployment: not_applicable` (e.g. worker threads whose assignment stops at merge) cannot surface as scoped ready-to-resolve without weakening `allowsDeploymentExemption`, and archiving a subagent child does not dispose its `pending` parent `completionDelivery` (blocking deferred resolution on parent threads).
4. **Cross-surface drift and remaining 1732 round-4 defects.** Board (`BoardThreads.tsx`, `projectBoardModel.ts`, `BoardCard.tsx`), Sidebar (`Sidebar.tsx`, `Sidebar.logic.ts`), Overview (`overviewModel.ts`), and Mobile (`threadListV2.ts`, `HomeRouteScreen.tsx`, `ThreadNavigationSidebar.tsx`) diverge from the canonical engine. In particular, Mobile passes subagent-filtered `useNavigationThreadShells()` into `activeDelegatedParentKeys()`, making delegated-work detection dead in production; Overview maps non-owner usage-limit failures to `"Ready"`; Sidebar omits `coordinatorIds`/`nowMs`/`unreachable`; the engine has a raw `"another thread"` fallback, a loose OOM regex, and a timeline `liveMinMs` squeeze from old `Needs you` roots.

### Live `linux-mini` Read-Only Bucket Split (`v1.3.8`, December 18, 2026)

| Bucket | Open Root (34) | Open Subagent (127) | Total Open Unsettled (161) |
|---|---:|---:|---:|
| Running | 1 | 0 | 1 |
| Recorded open obligations (shown as Idle today) | 6 | 0 | 6 |
| Receipt present, no obligations (scoped N/A, expired, or blocked) | 2 | 22 | 24 |
| Stopped / interrupted | 3 | 2 | 5 |
| Failed | 0 | 23 | 23 |
| Planned (never started, no run) | 2 | 28 | 30 |
| Finished, no delivery receipt | 20 | 52 | 72 |

(Plus 57 settled root threads and 29 settled subagent threads = 247 non-archived threads total.)

## Scope

**In:**
- Project a bounded, optional `lifecycleSummary` onto `OrchestrationV2ThreadShell` from `thread.lifecycleReceipt` and `thread.lifecycleRevision` identically in `threadShellFromProjection` and `shellFromState`, preserving wire backward compatibility for older clients and carrying raw currency timestamps (`runId`, `acceptanceRevision`, `recordedAt`, `validUntil`) for client-side freshness evaluation.
- Dispose a subagent's `pending` (never `claimed`) parent `completionDelivery` when the child subagent thread is archived via `thread.archive`, without touching live database rows.
- Define one unified canonical status model (`CanonicalThreadState`, `CANONICAL_THREAD_GROUPS`, `canonicalStateToGroup`, `classifyCanonicalThreadStatus`) shared across Threads, Board, Sidebar, Overview, and Mobile without assuming 1:1 thread-to-increment mapping.
- Replace the opaque `Idle` catch-all group with explicit semantic states and groups: `Needs you` (concrete user action only, requiring `needsUserOutput === true` on current receipts), `Working`, `Waiting` (with parsed thread links, chain, root cause, and owner from live dependencies and recorded open obligations/pending gates), `Failed`, `Stopped` (preserving Stop), `Planned` (planned and snoozed/paused), `Unknown` (offline/unreachable host, `unknown` obligation, or expired/superseded receipt), `Finished` (`Finished, not resolved` plus display-only `Ready to resolve` including per-thread scoped completion when `deployment` is `not_applicable` with all other gates verified), and `Resolved`.
- Fix Mobile `threadListV2` delegated-work detection (use full `useThreadShells()`) and project unified canonical statuses and recorded open reasons onto Mobile list items.
- Fix all five remaining 1732 round-4 findings (Overview non-owner `limited`, Sidebar `activeDelegatedParentKeys` options, peer-tool fallback label, timeline `liveMinMs`, tightened OOM regex).
- Add anonymized regression fixtures (zero real thread IDs, titles, or machine names), update `docs/studio/thread-status.md`, run read-only live aggregate verification against `linux-mini` DB and installed `v1.3.8`, and capture headless browser screenshot evidence.

**Out:**
- Widening server-side auto-settlement `allowsDeploymentExemption` for non-subagent threads (remains a display-only scoped `Ready to resolve` cue requiring explicit user Resolve unless a future server-owned launch scope is approved).
- Any live database mutations, mass thread edits, or touching live `userdata/statev2.sqlite*` files directly.
- Auto-resolving unverified threads or open obligations.
- Forcing a manual app release (merges ship on the 6-hour `main` release train).

## Acceptance Criteria

- [ ] AC-01: `OrchestrationV2ThreadShell` carries an optional, size-bounded `lifecycleSummary` (raw `runId`, `acceptanceRevision`, `requestedAt`, `recordedAt`, `validUntil`, gate statuses only, <= 3 obligations + `obligationCount`, <= 3 pending goal obligations + `goalObligationCount`, truncated text <= 200 chars) emitted identically by `threadShellFromProjection` and `shellFromState`, backward-compatible with older clients, and refreshed on shell stream `thread.updated` when a receipt is written.
- [ ] AC-02: `classifyCanonicalThreadStatus` exposes fine-grained `CanonicalThreadState` (`needs_you`, `working`, `waiting`, `failed`, `stopped`, `planned`, `paused`, `unknown`, `finished`, `resolved`) and one shared `canonicalStateToGroup` mapping replacing the catch-all `Idle` bucket across Threads, Board, Sidebar, Overview, and Mobile without assuming 1:1 thread-to-increment mapping.
- [ ] AC-03: Recorded open obligations and pending delivery gates on current receipts move threads out of `Idle`/`Finished` into `Waiting` (with extracted peer thread link, dependency chain, root cause, and owner), `Needs you` (strictly when `needsUserOutput === true`), `Stopped` (`kind: "stopped"`), or `Unknown` (`kind: "unknown"` or expired/superseded receipt); Stop is preserved and obligations are never auto-resolved.
- [ ] AC-04: Per-thread scoped completion (`kind: "code"` with verified `push`, `merge`, `deliverable`, `verification` and justified `deployment: not_applicable`) renders as display-only `Ready to resolve` (never weakening server `allowsDeploymentExemption` or auto-resolving), and archiving a subagent child disposes its `pending` (not `claimed`) parent `completionDelivery` without conflating nested work.
- [ ] AC-05: Threads and Board render consistent canonical statuses, tones, wait chains/owners, and explicit `Planned`/`Paused`/`Failed`/`Stopped`/`Unknown`/`Finished` distinctions across 0-increment, 1-increment, and multi-thread-per-increment scenarios, while Overview and Sidebar reflect the same canonical rules (fixing non-owner `limited` and Sidebar `activeDelegatedParentKeys` options).
- [ ] AC-06: Mobile `threadListV2` computes delegated parent keys from full `useThreadShells()` (not subagent-filtered navigation shells) and renders unified canonical statuses including recorded open reasons, `Stopped`, `Planned`/`Paused`, `Unknown`, `Failed`, `Waiting`, and strict `Needs you`.
- [ ] AC-07: Remaining engine defects are fixed (peer-tool fallback returns `"Waiting on another thread"`, timeline `liveMinMs` excludes stale `Needs you` roots, OOM detection rejects unrelated `"RAM 2GB free; SIGKILL"` strings), `docs/studio/thread-status.md` is updated, and anonymized regression fixtures plus read-only live aggregate verification against `linux-mini` DB / `v1.3.8` and headless browser screenshots pass with zero live DB edits.

## Approach

1. **Contracts, Shared Summary, and Server Projection (T-01):**
   - Define `ThreadLifecycleSummary`, `ThreadLifecycleObligationSummary`, and `ThreadLifecycleGateStatuses` in `packages/contracts/src/threadLifecycleEvidence.ts` and add optional `lifecycleSummary` to `OrchestrationV2ThreadShell` in `packages/contracts/src/orchestrationV2.ts`.
   - Implement deterministic `summarizeLifecycleReceipt(receipt, lifecycleRevision)` in `packages/shared/src/threadLifecycleEvidence.ts` (truncating strings, capping obligations/goal obligations at 3 each sorted by urgency, preserving counts and raw currency metadata, omitting `reference`/`rationale`).
   - Populate `lifecycleSummary` identically in `threadShellFromProjection` and `shellFromState` in `apps/server/src/orchestration-v2/ProjectionStore.ts`.
   - In `apps/server/src/orchestration-v2/Orchestrator.ts`, when `thread.archive` archives a subagent child thread, dispose any `pending` (never `claimed`) `completionDelivery` for that child on its parent thread via the existing disposal path.
   - Add tests verifying projection parity (`threadShellFromProjection` === `shellFromState`), wire size bounds, older-client decode compatibility, shell stream refresh on `thread.metadata-updated`, and child archive disposal (`pending` disposed, `claimed` preserved).

2. **Canonical Status Engine and Client Runtime (T-02):**
   - Pass `lifecycleSummary` through `presentThreadShell` onto `EnvironmentThreadShell` in `packages/client-runtime/src/state/models.ts`.
   - Upgrade `packages/client-runtime/src/state/threadStatusEngine.ts` with `CanonicalThreadState`, `CANONICAL_THREAD_GROUPS` (replacing `Idle` and merging `Offline` into `Unknown` with explicit labels), `canonicalStateToGroup`, client-side receipt currency evaluation (`nowMs` vs `validUntil`, `runId` and `acceptanceRevision` matching latest executed run, newer failed/stopped run outranking older receipt), peer thread ref extraction from obligation `owner`/`nextEvent` into `buildThreadDependencyGraph`, scoped `deployment: not_applicable` display-only `readyToResolve`, and the three engine r4 fixes (peer-tool label, `liveMinMs`, OOM regex).
   - Cover every state transition, group mapping table, Stop preservation, strict `needsUserOutput === true`, and anonymized live-shape fixtures in `threadStatusEngine.test.ts`.

3. **Web Surfaces: Threads, Board, Sidebar, Overview (T-03):**
   - Align `projectWorkspaceModel.ts`, `shellModel.ts`, `ThreadsPane.tsx`, `BoardThreads.tsx`, `BoardCard.tsx`, `projectBoardModel.ts`, `boardWaitState.ts`, `Sidebar.tsx`, `Sidebar.logic.ts`, `overviewModel.ts`, and `shell.css` / `board.css` onto `classifyCanonicalThreadStatus` and `canonicalStateToGroup`.
   - Update `ThreadsPane` headings (`Finished, not resolved`, `Planned & paused`, `Unknown & offline`) and triage pills (`Ready to resolve` / `Unverified` inside `Finished`), render recorded obligation owner/root-cause/chain chips, and ensure Board cards show exact canonical thread states and wait reasons without assuming 1:1 increments.

4. **Mobile Consistency (T-04):**
   - Update `apps/mobile/src/features/home/HomeRouteScreen.tsx` and `apps/mobile/src/features/threads/ThreadNavigationSidebar.tsx` to supply full `useThreadShells()` alongside navigation threads so `activeDelegatedParentKeys` runs over all shells.
   - Update `apps/mobile/src/features/threads/threadListV2.ts` and `thread-list-v2-items.tsx` to derive row status and labels from `classifyCanonicalThreadStatus` (supporting recorded obligations, `stopped`, `planned`, `paused`, `unknown`, `failed`, `waiting`, strict `needs_you`).

5. **Documentation, Live Aggregate Verification, and Visual Evidence (T-05):**
   - Update `docs/studio/thread-status.md` with the unified status table, lifecycle shell summary, and cross-surface mapping.
   - Run a read-only verification script classifying a live `specweave-studio db query` export from `linux-mini` against installed `v1.3.8` vs the new canonical engine, plus headless browser verification capturing screenshots in `.specweave/increments/1957-thread-board-status-alignment/reports/`.

### Risks
- Large receipts could bloat shell payloads if uncapped; mitigated by hard caps (<= 3 obligations, <= 3 goal obligations, <= 200 char text, gate statuses only).
- Existing tests asserting `"Idle"` or `"Offline"` group names need deliberate updates to match the unified taxonomy without hiding regressions.
- Public repository privacy: all committed test fixtures must use anonymized IDs, titles, and machine names.

## Decisions

### Asked
- none (all requirements explicitly specified by Anton and reconciled with advisor review)

### Defaulted (change any before sw-do)
- D-01: Keep `allowsDeploymentExemption` unchanged on the server; surface scoped `deployment: not_applicable` as display-only `Ready to resolve` with one-click Resolve instead of widening auto-settle policy (reconciled with advisor; reversible).
- D-02: Compute receipt currency (`validUntil`, `runId`, `acceptanceRevision`) on the client against `nowMs` rather than baking a stale `current` boolean on the server shell (reconciled with advisor; reversible).
- D-03: Replace the opaque `Idle` group with explicit semantic groups (`Needs you`, `Working`, `Waiting`, `Failed`, `Stopped`, `Planned`, `Unknown`, `Finished`, `Resolved`), hiding empty groups automatically so active views stay compact while every former-Idle state is immediately distinguishable (reversible).
- D-04: Strict `Needs you` from recorded receipts requires `needsUserOutput === true` on a current receipt; `user_action` without `needsUserOutput: true` maps to `Waiting` (reconciled with advisor; reversible).

### Open
- none

## Tasks

### T-01 Project bounded lifecycleSummary onto thread shells and dispose archived child pending delivery
- AC: AC-01, AC-04 | Files: [repositories/anton-abyzov/specwithcode/packages/contracts/src/threadLifecycleEvidence.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadLifecycleEvidence.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadLifecycleEvidence.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.lifecycleSummary.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.test.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run packages/shared/src/threadLifecycleEvidence.test.ts packages/contracts/src/orchestrationV2.test.ts apps/server/src/orchestration-v2/ProjectionStore.lifecycleSummary.test.ts apps/server/src/orchestration-v2/Orchestrator.lifecycle-receipt.test.ts`

### T-02 Upgrade canonical thread status engine and client-runtime shell model
- AC: AC-02, AC-03, AC-04, AC-07 | Files: [repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/models.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/shell.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run packages/client-runtime/src/state/threadStatusEngine.test.ts packages/client-runtime/src/state/models.test.ts`

### T-03 Align Web Threads, Board, Sidebar, and Overview onto unified canonical status mapping
- AC: AC-02, AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectBoardModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/boardWaitState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run apps/web/src/studio/projectWorkspaceModel.test.ts apps/web/src/studio/shellModel.test.ts apps/web/src/studio/projectBoardModel.test.ts apps/web/src/studio/overviewModel.test.ts apps/web/src/components/Sidebar.logic.test.ts apps/web/src/components/studio/shell/ThreadsPane.test.tsx apps/web/src/components/studio/shell/BoardIncrementView.test.tsx apps/web/src/designTokens.guard.test.ts`

### T-04 Fix Mobile delegated-work shell input and align threadListV2 onto canonical status
- AC: AC-02, AC-03, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/thread-list-v2-items.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/ThreadNavigationSidebar.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/home/HomeRouteScreen.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/home/HomeScreen.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.test.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run apps/mobile/src/features/threads/threadListV2.test.ts`

### T-05 Update documentation, verify against live aggregate and v1.3.8, and capture visual evidence
- AC: AC-05, AC-06, AC-07 | Files: [repositories/anton-abyzov/specwithcode/docs/studio/thread-status.md, .specweave/increments/1957-thread-board-status-alignment/reports/live-aggregate-verification.md] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode exec vp test run packages/client-runtime/src/state/threadStatusEngine.test.ts apps/web/src/studio/shellModel.test.ts apps/mobile/src/features/threads/threadListV2.test.ts`
