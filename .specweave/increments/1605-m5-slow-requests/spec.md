# M5 slow to answer: the service spawns fewer Git processes and re-reads less while the machine is busy

## Problem

On M5 (18 cores, 128 GB, app 1.1.17) the window showed "M5 is slow to answer. 28 requests waiting longer than 15s." on December 2, 2026 at 2:10 PM EST. The visible requests were `handoffMode.snapshot`, `projects.threadIncrementProgressRead` and `server.getBackgroundPolicy`.

Evidence saved before the logs rotated: `~/.specwithcode/m5/evidence/m5-slow-requests-2026-12-02/` (11 service trace files covering 1:31 PM to 2:15 PM, the desktop trace, the window history, a 10 s stack sample of the service and a 5 s sample of the window).

What the evidence shows:

- **The handlers were not slow.** `handoffMode.snapshot` and `server.getBackgroundPolicy` ran in 0 to 1 ms in the service, yet the window waited 60 to 133 s for them. Every kept service span for these calls starts within 5 s of the window's answer, so the wait is before the handler starts.
- **The service's one event loop had no spare time.** Its own stall record at 2:10:55 PM reads utilization 1.00 with only 3.3 s of CPU (0.8 s user, 2.5 s system) and 35,552 involuntary context switches in the sample. The 10 s stack sample has the main thread 12% idle and 15% inside `posix_spawn`. Requests on the window's socket are taken in order, so cheap calls waited behind everything else. Loopback HTTP calls in the same minutes, which do not share that queue, took 0.9 s at p50 and at most 15 s.
- **The machine was busy.** Load average was 31 to 38 on 18 cores (other threads' typechecks at 200 to 350% CPU, a screen recording, Chrome). A busy machine makes each process start slow, and the service starts them from its event loop.
- **The app itself asks for too much.** Per minute, from the sampling counters between 2:04 PM and 2:14 PM: about 630 Git processes, 5,134 SQL statements, 229 authenticated HTTP reads of `/api/studio/fleet/remote-workers`, 180 to 280 `projects.coordinatorMessages` calls, 321 shell batches and 106 `projects.threadIncrementProgressRead` calls. Of the kept Git spans, 54% come from pull request lookups (`ThreadPullRequestServiceV2.synchronize` and the settlement sweep, once a minute for every open thread) and 45% from Git status streams, which the window reopens for about 43 worktrees at once every 30 to 60 s.
- **It is chronic, not one event.** Time lost to gaps over 0.5 s between service spans was 20 to 35 s a minute from 1:31 PM to 1:51 PM, 2 to 9 s from 1:55 PM to 2:03 PM, and 10 to 25 s from 2:04 PM to 2:12 PM. The 2:04 PM onset is before the code review's brand audit started (about 2:06 PM), and the worst period was half an hour earlier. The audit added load to a machine already over its limit; it did not cause the stall.
- **The window is saturated too.** Its main thread was 98% busy in the 5 s sample and it holds 5.8 to 6.3 GB. That is the same symptom as 1305 AC-03 and is not fixed here.

Each pull request lookup starts at least four Git processes before it can check its cache: the remote list, the branch's upstream, the remote's default branch and the remote's URL. The first and third are facts of the repository's shared config that change rarely, and they are read again for every worktree of the same repository.

Earlier work: 1185 (the same warning on M4, November 2: batched note reads) and 1305 (M4 slowness, November 12: indexer loop, trace volume, idle sessions, two slow queries, the check gate). Increment 1582 named in the request is not in this project's knowledge index or increment folder, so it was not read.

Added by the owner on December 2 at 2:36 PM: when one machine is slow, the others should keep working. A slow machine may delay its own data and its sync, with a quiet note, and nothing else. A code audit found nine places where the service or the window waits for every machine before answering for any (`reports/m5-slow-requests.md`, "One slow machine, other machines").

## Scope

In: the service reads a repository's remote names and its remote's default branch once per repository for a short time instead of once per pull request lookup; a script that reads per-minute rates from the service traces, with the December 2 numbers as the baseline; the investigation report with the remaining causes ranked and sized.

Also in: coordinator messages and the cross-machine thread list no longer wait for a machine that does not answer; the remaining cross-machine waits are ranked in a proposal with the order of work.

Out (proposals in the report, each its own change): the Git status stream's roughly ten processes per status and the mass reopen from the window; the double 10 s poll of remote workers; the background coordinator message poll that cancels its own request; per-row increment progress reads and the missing file cache behind them; shell batches built once per subscriber; the watchdog's wide candidate query; the window's own CPU and memory; starting processes off the event loop. No change to the repository notice at thread start (increment 1604): the running build (1.1.17) does not contain it.

## Acceptance Criteria

- [ ] AC-01: A second `branchPullRequest` call for the same branch starts no process for the remote list and none for the remote's default branch, and two worktrees of one repository share those answers.
- [ ] AC-02: A remote added with the app (`ensureRemote`) is seen by the next lookup, and one added outside the app is seen within 30 s.
- [ ] AC-03: On a scratch repository with 40 worktrees, one pass of pull request lookups starts at least 40% fewer Git processes than before the change, with the same answers.
- [ ] AC-04: `scripts/perf/trace-rates.py` prints per-minute counts of Git processes by operation, SQL statements and RPC calls from a folder of service trace files, and the December 2 baseline is saved in the increment's reports.
- [ ] AC-05: The report separates app faults from the busy machine, gives before and after numbers, and lists each remaining cause with its measured rate and expected gain.
- [ ] AC-06: A coordinator message to a machine that answers is delivered while every call to another machine hangs, a sender waits only for the machine it wrote to, and messages to one machine keep their order.
- [ ] AC-07: The cross-machine thread list returns the other machines' threads, marked partial, 20 s after one machine stops answering.
- [ ] AC-08: The report lists every place found where one slow machine holds up another, says for each whether it is tested, read from code or measured, and proposes the order of work with the expected gain.

## Approach

- `apps/server/src/vcs/GitVcsDriverCore.ts`: two caches keyed by the repository's shared `.git` folder, beside the existing `defaultBranchCache` and `originExistsCache`. Remote names live 30 s, the remote's default branch 5 minutes (the value the status path already uses). Both are dropped by `invalidateStatusStaticCaches`, which the driver already calls after operations that change remotes. A folder that is not a repository falls back to the direct read.
- `apps/server/src/vcs/GitVcsDriver.ts`: `cachedRemoteNames` and `cachedDefaultBranchName` on the driver. `resolveDefaultBranchName` stays uncached for the worktree cleanup, which decides what may be removed.
- `apps/server/src/git/GitManager.ts`: `branchPullRequest` uses both, and the status details' default-branch check uses the cached read too. The remote URL read that verifies the repository's identity on every call is untouched: it is a deliberate guard.
- `scripts/perf/trace-rates.py`: reads `trace.sampling.summary` records plus kept spans, so sampled-out spans are counted.
- `apps/server/src/project/CoordinatorMessageOutbox.ts`: one lock per destination instead of one for all; `flush` runs destinations at once; `send` flushes its own destination. Serialization and order per machine are kept.
- `apps/server/src/mcp/toolkits/orchestrator/federatedProjectThreads.ts`: a 20 s limit per member on another machine, then `unavailable` and a partial result; members read all at once.
- Tests use a machine whose calls never return, so the proof does not depend on how busy the test machine is.
- Rejected: skipping the status re-read when a stream reopens within 30 s (nothing re-reads later, so a status could stay stale for as long as the thread stays open); a longer pull request sweep interval (a merged pull request would show up to five minutes late); caching the remote URL (weakens the identity guard).
- Risk: a remote added or a default branch changed outside the app is seen up to 30 s or 5 minutes late by pull request lookups.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Fix the causes proven here, largest first, and put redesigns in the report → the coordinator's stated default.
- D-02 Remote names 30 s, default branch 5 minutes → same staleness the status path already accepts.
- D-03 The window's CPU needs a profile from its inspector, which needs the owner's approval → reported, not done.
- D-04 The window's first-load gate, the `/api/studio/fleet` live checks, the machine probe's missing limit and the "leave work" check asking every machine are proposed, not changed → each changes what a screen shows or has no test harness yet; the report gives the order.
### Open
- none

## Tasks

### T-01 Remote names and default branch are read once per repository
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriverCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriverCore.repositoryFacts.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/gitProcessCount.testHarness.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/vcs/GitVcsDriverCore.repositoryFacts.test.ts

### T-02 Measure a pass over 40 worktrees before and after
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/git/GitManager.test.ts -t "40 worktrees"

### T-03 Trace rate script and the December 2 baseline
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/perf/trace-rates.py, .specweave/increments/1605-m5-slow-requests/reports/baseline-2026-12-02.txt | Test: python3 repositories/anton-abyzov/specwithcode/scripts/perf/trace-rates.py --self-test

### T-04 Investigation report
- AC: AC-05 | Files: .specweave/increments/1605-m5-slow-requests/reports/m5-slow-requests.md | Test: test -s .specweave/increments/1605-m5-slow-requests/reports/m5-slow-requests.md

### T-05 Coordinator messages: one lock per destination
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageOutbox.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/CoordinatorMessageOutbox.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/CoordinatorMessageOutbox.test.ts

### T-06 Cross-machine thread list: a limit per machine
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/federatedProjectThreads.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/federatedProjectThreads.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/orchestrator/federatedProjectThreads.test.ts

### T-07 Cross-machine section and proposal in the report
- AC: AC-08 | Files: .specweave/increments/1605-m5-slow-requests/reports/m5-slow-requests.md | Test: grep -q "One slow machine, other machines" .specweave/increments/1605-m5-slow-requests/reports/m5-slow-requests.md
