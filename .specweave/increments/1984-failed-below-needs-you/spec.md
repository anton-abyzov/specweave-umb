# Failed thread group sits below Needs you with a 7-day fold

## Problem

In the Threads list the `Failed` group is fourth, below `Working` and `Waiting`. A run that just failed is the next thing a person has to act on after their own requests, yet in a busy project it sits under every thread that is still moving and is easy to miss. Moving the group up as it is would create the opposite problem: failed threads never age out (there is no server rule and none is wanted), so months-old failures would camp above `Working` for good.

Anton approved the change on December 20, 2026: `Failed` goes directly below `Needs you`, with a 7-day fold for old failures.

Read from the app at `463cfd508` (paths relative to `repositories/anton-abyzov/specwithcode`):

- One array decides the order: `CANONICAL_THREAD_GROUPS` in `packages/client-runtime/src/state/threadStatusEngine.ts:66-76`. `PROJECT_THREAD_GROUPS` (`apps/web/src/studio/projectWorkspaceModel.ts`) and `STATUS_GROUP_ORDER` (`apps/web/src/studio/shellModel.ts:404`) alias it, so the Threads pane, the sidebar's group-by-status and the `projectThreads` sort follow it.
- The pane shows 5 rows per group and "Show more" adds 10 (`THREAD_GROUP_PAGE`, `THREAD_GROUP_PAGE_STEP`, `shellModel.ts:505-506`); the render loop is in `apps/web/src/components/studio/shell/ThreadsPane.tsx`, which is already 1,961 lines.

## Scope

In: the new group order everywhere the canonical array is used; in the Threads pane only, a fold that keeps failures older than 7 days behind one "N older" line; unit tests; the two places in `docs/studio/thread-status.md` that state the order, plus a description of the fold; a headless screenshot.

Out, as follow-ups, not built here:

- A failed count or jump link in the pane's header summary.
- Continue and Resolve quick actions on failed rows, and "Resolve all older".
- Holding a thread out of `Failed` while an automatic retry is pending.
- A `Failed` section on iOS and Android (the native clients have none today).

Unchanged on purpose: `Failed` stays its own group and failures never enter `Needs you` or the "N need you" count (increments 1094, 1732 AC-01 and 1844; `docs/studio/thread-status.md`). No server rule: failed threads are never resolved, archived or hidden by age. The inbox order in `apps/web/src/components/Sidebar.tsx`, `SidebarProjectTree.logic.ts`, Board, Overview, `WAIT_GROUP_ORDER` in `packages/shared/src/threadLifecycleEvidence.ts` and all native clients are not touched.

## Acceptance Criteria

- [ ] AC-01: The group order is Needs you, Failed, Working, Waiting, Stopped, Planned, Unknown, Finished, Resolved in `CANONICAL_THREAD_GROUPS`, and so in `buildThreadPaneGroups`, the sidebar's group-by-status and the `projectThreads` sort. A failed thread still classifies as `Failed`, never `Needs you`, and the "N need you" count is unchanged.
- [ ] AC-02: In the Threads pane, a failed thread whose failure time is at most 7 days before `nowMs` is a row under `Failed`, with the existing cap of 5 rows and "Show more" adding 10. One exactly 7 days old is still a row; one millisecond older is not.
- [ ] AC-03: Failed threads older than that sit behind one line directly below the recent rows, reading "N older", folded by default. Pressing it shows them in place, with the same row cap and "Show more"; pressing it again folds them. Nothing else hides, resolves or archives them.
- [ ] AC-04: The `Failed` heading counts every failed thread, recent and older together, so it matches what the group held before the fold. The "N older" line names how many of them are behind it.
- [ ] AC-05: When every failure is older than 7 days the group still shows: its heading with the total, and the "N older" line, with no rows until it is opened. Folding the `Failed` group itself hides the "N older" line too.
- [ ] AC-06: A search, and the unplanned-only list (`openEverything`), show every failed thread as a row with no "N older" line, as today.
- [ ] AC-07: The failure time is the failed run's completion time. For a thread that is in `Failed` because a subagent stalled or its background work was lost, it is the latest activity among the stalled child and the live subagents below it (forks and threads already resolved, archived or deleted date nothing). When a stalled child is not loaded the thread has no usable time. It is never earlier than the activity time the pane sorts by, and a thread with no usable time, or a pane with no `nowMs`, is never folded. The clock is passed in, so tests fix it.
- [ ] AC-08: `docs/studio/thread-status.md` states the new order in its group table and its Threads pane row, and describes the 7-day fold.
- [ ] AC-09: A headless screenshot of the Threads pane shows `Failed` directly under `Needs you` with an "N older" line.

## Approach

All paths are under `repositories/anton-abyzov/specwithcode`. One pull request to `main`.

1. **Order.** Move `"Failed"` to second place in `CANONICAL_THREAD_GROUPS` (`packages/client-runtime/src/state/threadStatusEngine.ts`). Reorder the cosmetic bucket literal in `buildThreadPaneGroups` (`apps/web/src/studio/shellModel.ts`) to match. Update the three tests that pin the order.
2. **Fold model.** A new pure module `apps/web/src/studio/failedThreadFold.ts`:
   - `FAILED_FOLD_AFTER_MS` (7 days).
   - `failureTimeMs(thread, stalledChildren?)`: the time in AC-07.
   - `failureTimeResolver(shells, delegation)`: builds the lookup from a parent to its loaded stalled children once per render and returns the per-thread time function.
   - `foldOlderFailures(groups, { nowMs, showAll, timeOf })`: turns the pane's groups into the sections it draws. Every group passes through with `total` set; `Failed` keeps its recent threads and is followed by one extra section marked `older` that holds the rest. With `showAll`, without `nowMs`, or with nothing older, no extra section is made.
3. **Pane.** `ThreadsPane.tsx` maps over `foldOlderFailures(shownGroups, …)` instead of `shownGroups`. The older section goes through the same loop body, so it gets the same rows, cap and pager; only its bar differs (label "N older", its own open state, lighter style). The heading count reads `total`. The pager buttons move to a small `ThreadGroupPager.tsx` so the component does not grow.
4. **Docs and evidence.** `docs/studio/thread-status.md`; the screenshot from the `apps/web/tests/project-workspace` fixture.

Key decisions:

- The older threads are a second section through the same loop, not a second copy of the row markup. The row is about 450 lines of inline JSX in a file already over the 1,500-line rule; a copy would be wrong and a full extraction is a refactor of its own.
- The fold is a pane presentation. The sidebar's group-by-status gets the new order but no fold: the brief asks for the fold in the Threads pane, and the sidebar list has no per-group cap to fold into.
- The age test runs on the rows the pane is about to show, after the machine, agent and pull-request filters, so "N older" counts what the filter leaves.

Rejected: aging failures out on the server (never wanted); counting only recent failures in the heading (the count would drop while the threads still need a decision); remembering the open state across reloads (see D-04).

Risks:

- A stalled parent whose child is not loaded in this window cannot be dated, so it stays a row however old the stall is. Showing too much is the safer error.
- The pane's Timeline view keeps its own ranking (`Failed` after `Working` and `Waiting`): it shows at most 40 roots with no fold, so moving failures up there would push live chains out.
- `ThreadsPane.tsx` stays above 1,500 lines; this change does not add to it.

Proof limits: the screenshot comes from a fixture with fixed clocks, not a live project.

## Review

One adversarial review round by another model family on the pull request before merge (Review track). `claude-review` and `E2E Live (nightly)` do not block.

## Decisions

### Asked
- D-01 Move `Failed` directly below `Needs you`, with a 7-day fold so old failures do not sit above `Working` → approved (Anton, December 20, 2026, relayed by the coordinator).
### Defaulted (change any before sw-do)
- D-02 The `Failed` heading counts all failed threads; "N older" carries the folded part.
- D-03 The boundary is inclusive: a failure exactly 7 days old is still a row.
- D-04 The "N older" line starts folded in every new window and is not saved to `studio:project-threads-folded:v1`. That key stores groups a person folded; a default-folded line would need the opposite meaning.
- D-05 The failure time is never earlier than the pane's activity time, so a failed thread someone wrote to this week is not folded as old.
- D-06 A failure with no usable time is shown, not folded.
### Open
- none

## Tasks

### T-01 Failed is the second group
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadStatusEngine.test.ts apps/web/src/studio/shellModel.test.ts apps/web/src/studio/projectWorkspaceModel.test.ts

### T-02 Fold model for failures older than 7 days
- AC: AC-02, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/failedThreadFold.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/failedThreadFold.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/failedThreadFold.test.ts

### T-03 The pane draws the "N older" line
- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadGroupPager.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/ThreadsPane.test.tsx

### T-04 Docs state the order and the fold
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/docs/studio/thread-status.md | Test: cd repositories/anton-abyzov/specwithcode && grep -n "N older" docs/studio/thread-status.md

### T-05 Headless screenshot, pull request, review and merge
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mockData.ts, .specweave/increments/1984-failed-below-needs-you/reports/threads-pane-failed-below-needs-you.png | Test: test -s .specweave/increments/1984-failed-below-needs-you/reports/threads-pane-failed-below-needs-you.png
