# Make the Persi desktop app at least 5 times more CPU-efficient with many tasks running

## Problem

With several tasks running, Persi makes the Mac hard to use and switching threads is slow. On December 24, 2026 the installed 1.3.29 on M5 (18 cores, 128 GB, load average 20 to 41 from other work) had used 686 minutes of CPU in the window process and 455 minutes in the server over about 16.5 hours: 69% and 46% of a core on average, with peaks above 200%.

A live JavaScript profile of that running app (40 s, no restart) names the cause for the first time. Earlier increments (1605, 1608, 1773, 1774, 1748, 1805, 1866, 1894, 1901) only had native samples, which cannot name JavaScript functions.

| Measured on the live window | Result |
|---|---|
| Main thread busy | 21.9 of 40.2 s (54%); every other thread of the process under 2% |
| React renders | 17.5 of the 21.9 s, all synchronous |
| `ThreadsPane` | 6.7 s |
| `StudioSidebar` | 2.7 s |
| `CoordinatorConversation` | 2.2 s |
| `ProjectWorkspaceSurface` | 1.6 s |
| Garbage collection | 1.3 s, on a 1.4 GB heap |
| Blocks of more than 200 ms | 22, together 18.4 s; the longest 4.6 s |
| WebSocket traffic | 19.9 MB in 40 s, 17 MB of it whole provider-status lists; every pushed event arrives twice |

Every small server event (about 1.3 a second) becomes one or more synchronous renders that recalculate everything for the project's 2,563 unarchived threads. All of it runs on one thread, so spare cores and memory do not help and a click waits for the block to end.

## Scope

In: the window's reaction to background updates (thread list, sidebar, coordinator page, project page, provider status), duplicate and oversized pushes, background polling, the matching server work, and heap sampling. Out: new features, visual changes, database migrations, provider processes, preview tabs that outlive a turn, iPhone and Android.

## Acceptance Criteria

- [ ] AC-01: On the same seeded workload (a project with about 2,500 unarchived threads, its page open, several tasks streaming), the window process uses at least 5 times less CPU per minute than 1.3.29. The measured ratio is reported whatever it is.
- [ ] AC-02: On that workload background updates cause no main-thread block over 200 ms in the median run, and the time from clicking a thread to its content showing (median and 95th percentile) is reported for both builds and is lower.
- [ ] AC-03: On that workload each server event reaches the window once, provider-status bytes per minute fall at least 5 times, and server CPU per minute is reported for both builds and is lower.
- [ ] AC-04: Statuses, groups, counts, attention, mention links and pull request chains are identical to the old calculation for generated thread sets, and a changed thread still shows its change.
- [ ] AC-05: JavaScript heap and process memory on that workload are not higher than in 1.3.29, and heap sampling stops by itself.
- [ ] AC-06: After the scheduled release the installed build on M5 is measured with the same tools as the 1.3.29 capture, and the before and after report is saved.

## Approach

1. Make each update cost what changed, not what exists: index lookups by key, keep each thread's derived facts with the thread object, and share one calculation between the components that need it.
2. Send each update once and only the part that changed.
3. Keep the user's own actions first: background updates are grouped and rendered as interruptible work, never in front of a click.
4. Move or cache repeated server work (model identity, worktree scans, provider status comparison).

The benchmark runs both builds headless on the same seeded scratch data and replays the same event stream, so the ratio compares like with like. Rejected: raising process priority or adding workers without cutting the work, because the profile shows the same answer being recalculated.

Risks: a cached value that misses an input shows a stale status. Every cache is keyed by the immutable object it derives from, and AC-04 compares it with the old calculation.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Kind of release → the scheduled one; no urgent request (Anton's standing rule).
### Open
- none

## Tasks

### T-01 Record the before state and build the benchmark
- AC: AC-01, AC-02, AC-03, AC-05 | Files: .specweave/increments/2030-persi-desktop-cpu-5x/reports/before.md | Test: test -s .specweave/increments/2030-persi-desktop-cpu-5x/reports/before.md

### T-02 Thread list work per update follows the change
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/threadPullRequests.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vitest run src/components/studio/shell

### T-03 One attention calculation for sidebar and project page
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectAttention.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/client-runtime exec vitest run src/state/projectAttention.test.ts

### T-04 Coordinator page keeps prepared messages
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/plainThreadMentions.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vitest run src/studio/plainThreadMentions.test.ts

### T-05 One subscription and small provider-status updates
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/session.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/client-runtime exec vitest run src/rpc

### T-06 Measure both builds, review and deliver
- AC: AC-01, AC-02, AC-03, AC-05, AC-06 | Files: .specweave/increments/2030-persi-desktop-cpu-5x/reports/results.md | Test: test -s .specweave/increments/2030-persi-desktop-cpu-5x/reports/results.md
