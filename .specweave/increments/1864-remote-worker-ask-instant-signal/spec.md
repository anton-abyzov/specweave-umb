# Remote worker ask: instant signal, request kind, own alert, then drop the coordinator wake

## Problem

Increment 1863 made a worker's ask count once, in the thread that holds it, and counts a worker on another machine under the project that started it. Four things were left out there (its AC-07):

- The follower first sees a remote ask only when its 120 s `studio_thread_wait` times out, so the pill and count can appear up to about two minutes late (then 15 s to confirm).
- It reads only `pendingRequestCount`, so the pill says "Needs you" instead of "Approve", "Answer" or "Sign in".
- A remote worker that finishes with an open **Blockers** decision goes `idle`; if its thread is not loaded on this machine nothing counts that decision.
- The coordinator is still woken for each remote ask. The wake no longer relays, but it costs a coordinator turn. It stays only because an unloaded remote worker has no desktop alert of its own.

Evidence: `apps/server/src/fleet/RemoteWorkerFollower.ts` (`waitsOnPerson`, `noteWaitingOnYou`, `waitMs: 120_000`), `packages/client-runtime/src/state/projectAttention.ts` (`remoteAsks`).

## Scope

In: the follower's signal, the remote ask's kind and alert, the finished worker's open decision, removal of the wake. Out: changes to how loaded threads are counted, phone apps.

## Acceptance Criteria

- [ ] AC-01 A remote worker's pending request reaches the launching machine within 10 s of being raised, against a machine on the current release and, with the old lag, against one that predates the change.
- [x] AC-02 The follower records the request's kind; the pill and the count's tooltip name it.
- [x] AC-03 A remote worker that finished with an open Blockers decision is counted under the launching project until that decision closes, whether or not its thread is loaded here.
- [ ] AC-04 A remote ask whose thread is not loaded here raises one desktop alert that opens the thread on its machine, under the project's notification level.
- [ ] AC-05 After AC-04, the coordinator wake for a waiting remote worker is removed; the run-finished wake stays.

### Deferred (December 29, 2026)

- AC-01: proven with fixtures and a fake clock only. The run against two real machines, one of them on an older release, has not been done. By the code's timings, a new request reaches the launching machine about 5 s after it is raised; the app reads that list every 10 s, so the pill can appear up to about 15 s after it.

- AC-04: proven with fixtures only. A real desktop alert, and the click that opens the thread on its machine, have not been checked.

- AC-05: not started (T-04). D-01 removes the wake only after the alert in AC-04 has shipped.

Evidence: `reports/evidence.md`.

## Approach

1. Remote side: let `studio_thread_wait` return early when the thread's pending requests change (new optional argument, so an older caller is unaffected), carrying the request kinds and the thread's `reportedBlocker`.
2. Follower: store `pendingKinds` and `openDecision` on the remote worker row; expose both in `StudioFleetRemoteWorker`.
3. Client: `remoteAsks` carries the kind; a finished follower with `openDecision` is a remote ask; `ThreadNotificationCoordinator` alerts for a remote ask.
4. Remove `remoteWorkerWaitingOnYou` and its wake.

Risks: mixed versions across machines (keep the polling path as fallback); alert duplicates when the thread later loads (dedupe on environment and thread id).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Wake removal → last, only after the alert in AC-04 ships (carried from 1863 D-03).
### Open
- none

## Tasks

### T-01 Early return from the remote wait with request kinds and open decision
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadManagementService.test.ts

### T-02 Follower stores the kind and a finished worker's open decision
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkerFollower.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkerStore.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/studioFleet.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/RemoteWorkerFollower.test.ts

### T-03 Client counts and alerts for a remote ask with its kind
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPaneAskPills.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/projectAttention.test.ts

### T-04 Remove the waiting wake
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkerFollower.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/remoteWorkerMatching.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/RemoteWorkerFollower.test.ts
