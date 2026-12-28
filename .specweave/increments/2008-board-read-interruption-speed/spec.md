# Persi Board loads reliably and quickly, without a fiber interruption error

## Problem

On December 23, 2026 the EasyChamp Board on m4 showed "The board could not be read: All fibers interrupted without error" and no cards. The Board is also slow, and it costs CPU while nobody looks at it.

Measured on M5 at app commit `26866cb3bc` against the real umbrella project (1,331 entries in the increments folder, 188 open increments, 110 worktrees, load average 28 to 54):

- Cold read: 13.3 s wall, 5.1 s CPU, about 52,000 `stat`, 33,000 `realpath` and 17,000 file reads.
- Unchanged read: 1.2 to 5.1 s wall, 0.8 to 1.3 s CPU, 33,722 `stat` and 18 Git processes.
- Eight readers at once: 9.9 s wall, 9.0 s CPU. Nothing is shared.
- The auto-start sweep (`BoardAutoStartService`) does the same full read every 15 seconds for each project with an active coordinator, with no Board open.

Causes, from the code:

1. **The message.** When an RPC session closes, Effect's RPC client completes every pending call with an interrupt (`effect/src/rpc/RpcClient.ts:292-301`). `createEnvironmentQueryAtomFamily` waits for the next session on typed transport errors only, so the interrupt settles as the query's failure and `Cause.squash` turns it into that text. A slow Board is the call most likely to be pending when a session closes.
2. **Restarted reads.** `BoardPane` refreshes every 30 seconds even while a read is pending, which interrupts it and starts again. A Board slower than 30 seconds never finishes.
3. **Repeated work.** Each read looks at two files per worktree per open increment, and asks Git for the same checkouts' commits.
4. **Cache limit.** Parsed metadata is kept for 20,000 files in insertion order. A project past that re-reads everything on every read.
5. **Project switch.** `BoardPane` keeps its last reply in state and is not keyed by project, so another project's cards can stay on screen.

## Scope

In: the environment query runtime, the web query message, `BoardPane`, and the Board's server reader (`IncrementCopies.ts`, `ProjectBoard.ts`, `reviewBranch.ts`).

Out: which column a card lands in, card meaning, Board cleanup (thread "Verify and finish outstanding project board work"), the CLI review, game analytics, native iOS and Android clients, the sweep's interval.

## Acceptance Criteria

- [ ] AC-01: A query whose request is interrupted because its session closed keeps loading and answers from the next session. It never settles as a failure.
- [ ] AC-02: A request interrupted while its session stays up is asked again a bounded number of times, then fails with a plain message. Typed failures and defects still show at once, unchanged. The words "All fibers interrupted without error" are not shown by any web environment query.
- [ ] AC-04: The Board's timer does not restart a read that is still pending. A read pending for 2 minutes is asked again.
- [ ] AC-05: Switching project never shows the previous project's cards, notices, search or counts. A real failure shows its message with Try again. When cards are already shown, they stay, with a line saying the Board could not be updated.
- [ ] AC-07: Concurrent reads of one project share one pass over its copies. A read that starts after a Board move never joins a pass that began before it.
- [ ] AC-08: An unchanged read at the measured scale, measured as back-to-back reads, does at least 70% fewer file checks and starts no Git process for review heads in ordinary checkouts. At the Board's 30-second refresh the reduction is reported separately and is not held to 70%. A project with more than 20,000 worktree copies does not re-read unchanged files.
- [ ] AC-09: A worktree copy untouched for 10 minutes may be up to 60 seconds late on the Board list. Opening or moving a card always reads the current files.
- [ ] AC-11: Before and after latency and CPU, the focused tests, and a headless screenshot are saved in `reports/`.

AC-03, AC-06 and AC-10 were folded into AC-02, AC-05 and AC-08 on December 28, 2026, word for word, to fit the cap of 8 criteria that `specweave verify` enforces. No requirement was dropped; the other numbers are unchanged.

AC-08 changed on December 28, 2026, by Anton's decision. It first said "an unchanged read" with no cadence, and the 70% target was checked at the Board's 30-second refresh too. There it cannot pass while AC-09 holds: AC-09 has each of about 13,000 quiet worktree copies checked once a minute, so a read at the 30-second refresh averages at least about 18,400 file checks (45% fewer), against a 70% target of 10,117. Measured on December 27, 2026: 5,197 checks back to back (85% fewer) and 20,179 on average at the 30-second refresh (40% fewer). AC-09 keeps its 60-second limit. Evidence: `reports/ac-08-measurement.md`.

## Approach

All paths are under `repositories/anton-abyzov/specwithcode`. One pull request to `main`.

1. **Query runtime.** In `packages/client-runtime/src/state/runtime.ts`, an interrupt-only cause from `execute` is not the query's failure. If the session changed, wait: the connection change re-runs the query. If it did not, ask again after 250 ms, 1 s and 2 s, then fail with `EnvironmentRpcUnavailableError`. Interruption of the query's own fiber is untouched, because its handlers do not run.
2. **Board pane.** `BoardPane` wraps its body in a component keyed by environment and project. The timer skips a pending read.
3. **Shared pass.** `ProjectBoard.ts` keeps the running "open copies and choose" pass by planning root; concurrent readers join it. No time-based reuse. A move drops it.
4. **Quiet worktree copies.** Each worktree's copies are held per project and worktree, so they leave with the worktree instead of hitting one shared limit. A copy whose files were last changed (by `mtime` and `ctime`) more than 10 minutes ago is checked again after 30 to 60 seconds, spread out. Reads of one increment always check.
5. **Review heads.** `boardReviewHeads` reads the checked-out commit from Git's files, as the reader already does for the remote branch, and runs Git only when they do not answer.

Rejected: a time-based cache of the whole Board (stale after a move or an edit); file watchers over 110 worktrees (more moving parts than the problem needs); hiding the message in the web only (the Board would load forever or stay empty).

Risks: the shared query runtime serves every web and mobile read, so the change is limited to interrupt-only causes and tested there.

## Tasks

### T-01 Interrupted requests recover in the query runtime
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/runtime.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/runtime.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/query.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/query.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/runtime.test.ts apps/web/src/state/query.test.ts

### T-02 Board pane: pending reads, project switch, honest errors
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/board.css | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/BoardPane.test.tsx

### T-03 Server: shared pass, quiet copies, review heads without Git
- AC: AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ThreadIncrementProgress.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewBranch.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/IncrementCopies.test.ts apps/server/src/project/ProjectBoard.test.ts apps/server/src/project/ProjectBoardIncrement.test.ts

### T-04 Measurements, screenshot, review and merge
- AC: AC-11 | Files: .specweave/increments/2008-board-read-interruption-speed/reports/ | Test: test -s .specweave/increments/2008-board-read-interruption-speed/reports/before-after.md
