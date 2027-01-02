# Keep project, thread and panel switches responsive under load with slow paired machines

## Problem

On a loaded Mac, opening projects, threads and upper-right controls can feel unresponsive. A warning identifies overdue remote RPCs but does not establish whether they block the local machine. Prior work reduced shell size and retained pages. We need to measure visible interaction latency on that baseline.

## Scope

In scope are local navigation, project and thread selection, upper-right controls, peer isolation, window startup, image attachment, CPU and memory, database growth, history paging, worktree and filesystem effects, focused regressions and loaded headless evidence. Preserve checkout identity, remote ownership, cached pages, reconnect, auth, and missing-thread recovery. Keep existing memory and restart work with its owners.

## Acceptance Criteria

- [ ] AC-01: On the same loaded M5 profile, the identified slow interactions improve in repeated headless measurements with project, thread and panel timings reported separately.
- [x] AC-02: Local projects, threads and panels remain usable while a paired machine withholds replies past the warning threshold or goes offline. Visible local results precede peer recovery.
- [x] AC-03: A late peer cannot replace a newer choice, hide local results or redirect a machine-specific action. Remote data can recover when the peer returns.

- [x] AC-04: Measure time to first usable window and successful image attachment, report the gap to the 3× target per action, and identify what local resource pressure and peer behavior explain.

## Approach

Begin at the merged desktop and shell changes. Measure click to visible content with an isolated copy of the sanitized profile, including a separately controlled peer. Inspect local server timing, global shell readiness, project inventory and panel rendering. Narrow changes to work proved to block interaction, and record the precise file set before implementing. Use regression tests for ordering and render work, then repeat the same timed run.

Treat 3× as the continuing performance goal across releases. Report each shortfall and keep subsequent implementation increments focused on measured bottlenecks.

The first profile found recovery replaying old delivery attempts and cleanup scanning the historical item index. Use the outstanding delivery IDs under the same thread lock and the active-only index from migration 068. No schema or ownership changes.

The idle baseline recorded nine linked project reads in a burst every ten seconds on one machine. Group notification-only reads by environment on the same owner-restricted method. Keep the ordinary conversation query and compatibility with older peers. Verify disjoint projects, retries, hidden windows and independent peer progress.

## Decisions

### Asked
- none
### Defaulted
- Use the existing sanitized M5 dataset with isolated homes and controlled peer transport. Do not disturb live sessions or induce a network outage.
- December 29, 2026: signed 1.3.52 against 1.1.83, six valid pairs on the loaded M5 profile, fails AC-01 under the plan.json rule. The first large project click is slower (1002 to 1389 ms, 0/6) and the small project revisit is slower (71 to 84 ms, 1/6); the other seven slow interactions and launch to usable are faster in 6/6. AC-01 stays open until a build passes the same rule (`reports/signed-1352.md`).
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Measure baseline and isolate peer effects
- AC: AC-01, AC-02, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/before.json, .specweave/increments/1855-responsive-local-navigation/reports/measurement.md | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/before.json'))"

### T-02 Recover only outstanding deliveries and bound the periodic cleanup read
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LeakedNodeSettlement.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LeakedNodeSettlement.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts apps/server/src/orchestration-v2/LeakedNodeSettlement.test.ts

### T-03 Replay loaded interactions and check late peer recovery
- AC: AC-01, AC-02, AC-03, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/after.json, .specweave/increments/1855-responsive-local-navigation/reports/results.md, .specweave/increments/1855-responsive-local-navigation/reports/performance.svg, .specweave/increments/1855-responsive-local-navigation/reports/replay.mjs | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/after.json'))"

### T-04 Reduce background peer traffic and verify independent progress
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/coordinatorMessage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageRpc.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/CoordinatorMessageRpc.test.ts apps/web/src/components/CoordinatorStepNotifications.test.tsx apps/web/src/studio/useCoordinatorMessages.test.tsx

### T-05 Reduce thread list work when opening projects and panes
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/shellModel.test.ts apps/web/src/studio/projectWorkspaceModel.test.ts apps/web/src/components/studio/shell/ThreadsPane.test.tsx

### T-06 Verify local fleet reads during a stalled capability probe
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.load.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/RemoteWorkers.load.test.ts

### T-07 Preserve image removals during pending saves and avoid duplicate image restore
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/lib/durableComposerDrafts.test.ts

### T-08 Avoid rebuilding unchanged notification state on every navigation
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/ThreadNotificationCoordinator.test.tsx apps/web/src/components/ThreadNotificationCoordinator.badge.test.tsx

### T-09 Avoid walking pull request stacks for the sole visible link
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/threadPullRequests.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadPullRequests.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/threadPullRequests.test.ts apps/web/src/components/studio/shell/ThreadsPane.test.tsx

### T-10 Measure time to request and paint a real thread row and time to see and upload an image
- AC: AC-01, AC-02, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/rendering.md, .specweave/increments/1855-responsive-local-navigation/reports/rendering.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/rendering.json'))"

### T-11 Open the first project thread without suspending on the already imported chat module
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkerPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.threads.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectWorkspace.threads.test.tsx apps/web/src/components/studio/ProjectWorkspace.lifecycle.test.tsx

### T-12 Reconcile a saved image after restart with one preview and a metadata check
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDraftBindings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.restart.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/lib/durableComposerDrafts.test.ts apps/web/src/lib/durableComposerDrafts.restart.test.ts

### T-13 Keep in-flight notifications when the first linked project changes and share single-project reads
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/CoordinatorStepNotifications.test.tsx apps/web/src/studio/useCoordinatorMessages.test.tsx

### T-14 Exercise duplicate delivery attempts and a stale generation during recovery
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts

### T-15 Recheck the scheduled desktop release against the same loaded profile
- AC: AC-01, AC-02, AC-03, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/released.md, .specweave/increments/1855-responsive-local-navigation/reports/released.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/released.json'))"

Confirm the published build contains the reviewed merge. Use an isolated, headless copy without changing any installed app, account or active worker. Separate process launch, navigation, first and repeated rows, panels, thumbnail, upload completion and the peer cases. Record the remaining gaps against each original 3× target.

### T-16 Measure bundled server startup through first usable content before the scheduled release
- AC: AC-01, AC-02, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/launch.md, .specweave/increments/1855-responsive-local-navigation/reports/launch.json, .specweave/increments/1855-responsive-local-navigation/reports/launch.svg | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/launch.json'))"

Use fresh isolated copies of the same sanitized data. Measure the installed release's server and browser assets against the candidate bundle. Separate the process, authentication, first response, sidebar, composer, visible timeline, peer startup and harness scheduling. Record the difference between release and PR base explicitly. Exclude native presentation from this check and retain T-15 for the shipped desktop test.

### T-17 Keep deliveries alive across 64-project boundaries and share refresh work
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/CoordinatorStepNotifications.test.tsx apps/web/src/studio/useCoordinatorMessages.test.tsx

Address the second review. Verify changing project membership across slots cannot duplicate or interrupt in-flight alerts. Share refresh work only between readers of the same request in one environment. Preserve visibility changes, separate peer progress, legacy peers, refresh on return and retry after errors.

### T-18 Attribute shell costs in the loaded profile before any further server edits
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/history-cost.md, .specweave/increments/1855-responsive-local-navigation/reports/history-cost.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/history-cost.json'))"

Measure individual and paged shell reads against the independent sanitized seed. Compare results, indexes, historical and live rows, and costs per expression. Do not change the schema or any user data.

### T-19 Bound time spent on idle thread summaries in the server
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/orchestration-v2/ProjectionStore.test.ts

Use the existing live root index to skip idle child searches. Preserve the newest root's semantics even if an older one remains live. Compare real event-loop progress between pages and choose a smaller page or scheduler adjustment only when the stall measurement supports it. Cover query plans, stable order, mixed and finished root turns, individual lookups and paged reads.

### T-20 Verify server scheduling under load and review the alert and summary changes
- AC: AC-01, AC-02, AC-03, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/server-pauses.md, .specweave/increments/1855-responsive-local-navigation/reports/server-pauses.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/server-pauses.json'))"

Interleave isolated before and after production server builds on fresh copies of the same sanitized profile. Separate synchronous query duration, work between event-loop turns, total startup, session and compact snapshot latency. Record the review, remaining stalls and limits of attribution.

### T-21 Keep the settlement sweep from doing the skipped idle history work at sign-in
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/orchestration-v2/ProjectionStore.test.ts apps/server/src/orchestration-v2/ProjectionSettlement.test.ts

The first production comparison found a separate sweep taking 1.14 seconds just as the server offers login. Test whether the same active-root check prevents deferred work there. Preserve both the individual and all-thread reads, busy and receipt-only filtering, and the distinction between a live root and a stale earlier one. Repeat T-20 after the change, retaining the intermediate result.

### T-22 Read one run's items without walking the whole thread
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.shellSnapshotCache.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/orchestration-v2/ProjectionStore.test.ts apps/server/src/orchestration-v2/ProjectionSettlement.test.ts apps/server/src/orchestration-v2/ProjectionStore.shellSnapshotCache.test.ts

The loaded trace recorded a 430 ms walk to return two turn items. Specialize the single non-null entry in a run list, checking the query plan against the actual statement. Preserve all other predicates, thread ownership, runless and mixed lists, order, duplicate run IDs, type and status restrictions. Recheck first snapshot timing in T-20 with fresh before and after copies, separating the warm probe from the controlled result.

### T-23 Measure browser input delay and the first visible response in a loaded returning session
- AC: AC-01, AC-02, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/input.md, .specweave/increments/1855-responsive-local-navigation/reports/input.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/input.json'))"

Trace real browser pointer events through the supported headless preview on an isolated current production build, including active and hidden panel paths. Separate event wait, processing and the verified content paint estimate. Trace both placeholder feedback and uploaded image readiness. Record app and peer conditions, desktop isolation requirements and the timing method's limits. No changes to the app under review.

### T-24 Protect the other single-run and machine-load reads
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.shellSnapshotCache.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/orchestration-v2/ProjectionStore.shellSnapshotCache.test.ts

Measure round 3's remaining SQLite paths on the same sanitized profile. Bound singular and equivalent duplicate run IDs, without weakening intersections or changing empty, runless or mixed lists. Check real query plans, the latest native turn and active, waiting, queued and idle machine counts.

### T-25 Exercise alert ownership with the real shared query
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.integration.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCoordinatorMessages.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ConversationCoordinatorMessages.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/CoordinatorStepNotifications.integration.test.tsx apps/web/src/components/CoordinatorStepNotifications.test.tsx apps/web/src/studio/useCoordinatorMessages.test.tsx apps/web/src/components/studio/ConversationCoordinatorMessages.test.tsx

Exercise the real atom family and both foreground and background readers across the batch boundary, a hidden window, return and request changes. Reduce avoidable allocation inside notification readers while keeping the keyed owner, old-peer fallback, delivery lifetime and failure semantics.

### T-26 Verify the review follow-up under load
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/follow-up.md, .specweave/increments/1855-responsive-local-navigation/reports/follow-up.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/follow-up.json'))"

Record the controlled before and after probes, query plans and limits on coverage, including an active workload, with the review findings and regressions for the alert path.

### T-27 Check whether the first layout read causes extra work
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/layout.md, .specweave/increments/1855-responsive-local-navigation/reports/layout.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/layout.json'))"

Replay the same panel and project interactions with isolated diagnostic changes to the production renderer. Compare the whole visible result and layout passes. Reject any change that simply moves the work or presents an incorrect width or reading position.

### T-28 Trace the startup callers of history and shell reads
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/startup-reads.md, .specweave/increments/1855-responsive-local-navigation/reports/startup-reads.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/startup-reads.json'))"

Use an isolated production server copy with sanitized history to associate full and filtered shell reads, recovery and node replays with their callers. Measure the largest avoidable work. Test proposed changes against the original answers before modifying the reviewed code. Keep timing and attribution probes separate from shipping code.

### T-29 Avoid loading parent history for results already delivered
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts apps/server/src/orchestration-v2/ProjectionRecovery.test.ts

T-28 found 13 acknowledged results which all stopped after reading full parent history. Under the existing dispatch lock, consult the earlier transfers first. Retain the task, child, execution order, Stop, handoff and disposition rules. Exercise a genuinely newer result and detect repeat reads of parent nodes and messages through the real SQL path.

### T-30 Bound startup work when offering outstanding notifications
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts apps/server/src/orchestration-v2/ProjectionStore.test.ts apps/server/src/orchestration-v2/SteeringCompletion.integration.test.ts apps/server/src/orchestration-v2/ProviderContinuationService.test.ts

Trace the remaining delivery lookup under the same lock. Test and constrain the work to the reserved message and provider thread when the data supports it. Respect provider ownership through thread, node and child references. Keep active and failed mailbox steering, current generation and redelivery semantics. Preserve the in-memory projection behavior.

### T-31 Exercise queued load and changing notification batches
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.integration.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/web/src/components/CoordinatorStepNotifications.integration.test.tsx

Resolve the remaining test gaps identified in round four. Verify held, archived, waiting and duplicate queue candidates, including after SQLite analysis. Check request reuse after regrouping and an older peer or a retry using the shared atom. Only change shipping code for a demonstrated defect under a separately listed task.

### T-32 Measure the recovery changes and record the remaining delays
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/recovery.md, .specweave/increments/1855-responsive-local-navigation/reports/recovery.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/recovery.json'))"

Interleave fresh headless server launches on identical sanitized data before and after the implementation. Cover delivery decisions, stage durations, timer delay, OS contention and first compact response. Distinguish the prototype gains from the final builds and any remaining native release test.

### T-33 Seek the exact ID for a single delivery message or run
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/orchestration-v2/ProjectionStore.test.ts apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts apps/server/src/orchestration-v2/RunCompletionReads.test.ts apps/server/src/orchestration-v2/ProjectionRecovery.test.ts

T-32's first eight launches found that fetching one reserved message still costs about 12 ms. The captured plan orders an entire conversation to filter for one result. Use equality for singleton lists in the runs and messages reads without losing thread, role or run restrictions, order or empty and multiple ID behavior. Check both plans, run the recovery suite and repeat the load comparison under T-32.

### T-34 Establish a native offscreen desktop baseline before the next release
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/desktop-baseline.md, .specweave/increments/1855-responsive-local-navigation/reports/desktop-baseline.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/desktop-baseline.json'))"

Use an unmodified private copy of the earlier signed Mac package and isolated homes, fresh loopback ports, mock keychain and explicit offscreen mode. Verify the real Electron profile, service, window state and offscreen records before accepting timing data. Fail closed on any contact with a live session. Keep native startup separate from the server and web harness. Preserve the baseline and document differences for the scheduled T-15 comparison.

### T-35 Check a selected provider thread by direct ownership links
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.test.ts apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts

Round five found that a provider ID lookup with an indirect owner or a wrong parent still builds a whole-thread list. Check indexed membership for the selected row. Keep list and timeline reads unchanged. Exercise direct, node, subagent and unowned IDs with SQLite, in-memory parity where supported, and verify the indirect query plans on analyzed data.

### T-36 Avoid provider turn history when a mailbox steer has already ended
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/NotificationMailbox.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/DelegatedCompletionDelivery.test.ts apps/server/src/orchestration-v2/SteeringCompletion.integration.test.ts apps/server/src/orchestration-v2/ProviderContinuationService.test.ts

Use the existing undelivered mailbox rule. Skip turn reads when the run already qualifies, while preserving exact attempt filtering and retry behavior for a running steer. Trace SQL and check delivery decisions in an isolated test.

### T-37 Verify the round five follow-up and compare plans
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/mailbox.md, .specweave/increments/1855-responsive-local-navigation/reports/mailbox.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/mailbox.json'))"

Compare indirect matches, misses, direct hits and the status-guarded attempt path. Keep synthetic timings apart from desktop latency. Report the direct benefit and any remaining limits.

### T-38 Locate the largest remaining delay before the first local project
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/first-project.md, .specweave/increments/1855-responsive-local-navigation/reports/first-project.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/first-project.json'))"

Break down the isolated offscreen baseline and production server traces. Separate time before service readiness from the first thread list, route, data and paint delays. Profile the current server without attaching a renderer. Distinguish overlapping spans from serial work and pinpoint where historical data is still being read. Avoid attributing build or runtime differences to any single PR.

### T-39 Isolate editor discovery from initial session readiness
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/editor-discovery.md, .specweave/increments/1855-responsive-local-navigation/reports/editor-discovery.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/editor-discovery.json'))"

Measure first configuration on an authorized loopback WebSocket in isolated production server processes. Check whether slow editor discovery directly delays the initial config, distinguish cache hits from new probes and test whether a bounded initial wait with the existing late-editor snapshot can restore all actions. Keep one-shot configuration consumers and other fields intact. Report both the simulated and observed timings separately from real window startup.

### T-40 Verify the two remaining test gaps on the reviewed tree
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderOwners.probe.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/MailboxRetry.probe.test.ts, .specweave/increments/1855-responsive-local-navigation/reports/review-coverage.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderOwners.probe.test.ts apps/server/src/orchestration-v2/MailboxRetry.probe.test.ts

Exercise ownership through the typed SQLite store and plans with and without statistics. Check that a finished turn triggers a retry for a still-live run, and each of five terminal run states retries without a turn read. Keep production and the reviewed branch unchanged. Use temporary focused probes in the assigned worktree and preserve their source, hashes and test evidence in private scratch. Leave memory replay semantics alone unless a new production defect is proved.

### T-41 Identify the remaining first active history costs

- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/active-reads.md, .specweave/increments/1855-responsive-local-navigation/reports/active-reads.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/active-reads.json'))"

Measure the first active list that still precedes startup after the cleanup and telemetry changes. Compare repeated and fresh reads on private sanitized copies, determine which parts of the detailed thread query account for the time and test an equivalent read if justified. Keep authentication, permissions, data and releases unchanged. Distinguish a diagnostic that omits fields from a candidate that preserves every row and field.
### T-42 Separate local click delays from server work and paint
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/first-input.md, .specweave/increments/1855-responsive-local-navigation/reports/first-input.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/first-input.json'))"

Join the three existing signed offscreen launches to the private server and renderer traces. Contrast first choices with a revisit to the same thread or project. Identify delays before the input handler, while local reads are outstanding and after the content is present. Check clock alignment and missing spans, and distinguish an overlap from evidence that a dependency blocked the UI. Keep production code and live profiles untouched.
### T-43 Measure per-thread rules and project health reads on the current build
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/navigation-reads.md, .specweave/increments/1855-responsive-local-navigation/reports/navigation-reads.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/navigation-reads.json'))"

Use a private production server and authenticated loopback calls to isolate the rules lookup, project health check and file-change progress query. Record SQL volume and how much an overlapping local history read waits. Compare the first request with a repeat and separate database costs from UI and network time. No live application access or changes to the signed app.
### T-44 Measure first thread clicks on the two matching production builds
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/first-thread-comparison.md, .specweave/increments/1855-responsive-local-navigation/reports/first-thread-comparison.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/first-thread-comparison.json'))"

Use the same headless browser, isolated local server and sanitized data per run. Alternate the preceding build and competing-read fixes. Check trusted input and actual content, relate first-click delays to file classification and current folder checks, and separate repeat visits and full signed desktop results.
### T-45 Identify the scheduled desktop retest blocker
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/release-check.md, .specweave/increments/1855-responsive-local-navigation/reports/release-check.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/release-check.json'))"

Confirm whether the scheduled release carrying the first fixes was published. Inspect the failed check and rerun only the server boot fixture in a private home. Capture cleanup and child exit order. Keep any fix with its own task. Do not start or resume a release.
### T-46 Separate archive and folder waits from the first visible conversation
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/background-priority.md, .specweave/increments/1855-responsive-local-navigation/reports/background-priority.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/background-priority.json'))"

Use private production builds to measure the effect of delaying the archive request, folder validation, both and neither until the first thread is visible. Release every deferred request or end the fixture on timeout. Measure the first and later clicks and the total, preserve negative results and distinguish this diagnostic from an implementation.
### T-47 Identify the expensive work within archived summary reads
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/archive-costs.md, .specweave/increments/1855-responsive-local-navigation/reports/archive-costs.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/archive-costs.json'))"

Use the actual paged server SQL on a private copy of the sanitized profile. Compare the first and subsequent archive reads, attribute the extra work to specific queries or fields with controlled variants and query plans, and check content equality where a cheaper equivalent is available. Preserve original data, API behavior and project boundaries. Report whether delaying work or reducing it is justified.

### T-48 Track the remaining desktop memory and navigation checks from 1774
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/desktop-handoff.md | Test: test -s .specweave/increments/1855-responsive-local-navigation/reports/desktop-handoff.md

Reconcile the last worker handoff, integration review and measured memory ratios. Keep 1774 AC-04, T-03 and T-05 open pending the same-data Electron run and its memory target. Tie the four remaining correctness findings to their code paths. Keep the signed desktop test and isolated SQL experiment separate.

### T-49 Check whether first-click timing explains the released desktop regression
- AC: AC-01, AC-04 | Files: .specweave/increments/1855-responsive-local-navigation/reports/released.md, .specweave/increments/1855-responsive-local-navigation/reports/released.json, .specweave/increments/1855-responsive-local-navigation/reports/launch-timing.md, .specweave/increments/1855-responsive-local-navigation/reports/launch-timing.json, .specweave/increments/1855-responsive-local-navigation/reports/desktop.png, .specweave/increments/1855-responsive-local-navigation/reports/desktop-evidence | Test: node -e "const d=JSON.parse(require('node:fs').readFileSync('.specweave/increments/1855-responsive-local-navigation/reports/launch-timing.json'));require('node:assert/strict').equal(d.trials.length,12)"

Repeat the signed 1.1.83 and 1.1.87 launches on fresh sanitized 1774 copies. Interleave immediate clicks with a fixed three-second pause after the sidebar appears. Compare the first large project and first thread by build, timing and launch. Separate history reads, response-to-content time and concurrent work. Use the recorded frames to bound what the panel and image measurements can establish. Retain the original 3× targets, per-pair direction, exclusions and private reproduction evidence. Keep the desktop offscreen and leave active workers and installed builds alone.

### T-50 Find the cause of the two slower interactions in trial53
- AC: AC-01 | Files: .specweave/increments/1855-responsive-local-navigation/reports/slow-interactions-cause.md | Test: test -s .specweave/increments/1855-responsive-local-navigation/reports/slow-interactions-cause.md

Attribute the first large project click and the small project revisit, slower on 1.3.52 than 1.1.83, to specific work with server traces, CPU profiles and a source-level bench on fresh database clones. Record what was ruled out.

### T-51 Fit the header fold from the level shown
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/headerFold.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorTopBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/foldLevel.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/studio/shell/foldLevel.test.ts

Search from the current fold level instead of 0, reaching the same level with fewer forced layouts. Keep the data-fold values.

### T-52 Ask for archived threads once the coordinator is live
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectThreadInventory.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/archiveReadReady.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/studio/archiveReadReady.test.tsx

Hold the archive read until the coordinator is live, the project has none, the view needs archived rows or 1.5 s pass; count it as loading while held.

### T-53 Read the bounded thread snapshot by index seeks
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/084_SnapshotReadIndexes.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.snapshotWindowReads.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/dbCompact.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProjectionStore.snapshotWindowReads.test.ts

Replace OR filters over a live status and id lists with one index seek per condition and add the indexes in an index-only migration. Prove the same rows against the previous statements and time the cold read and the index build on the sanitized copy.

### T-54 Measure AC-01 on the first signed build with the fix
- AC: AC-01 | Files: .specweave/increments/1855-responsive-local-navigation/reports/signed-fix.md, .specweave/increments/1855-responsive-local-navigation/reports/signed-fix.json | Test: test -s .specweave/increments/1855-responsive-local-navigation/reports/signed-fix.md

Run the trial53 harness, unchanged, on the first scheduled signed release containing the fix against 1.1.83 with 6 valid A B B A pairs. AC-01 passes only if all 9 slow interactions meet its rule.
