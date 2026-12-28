# Hill-climb Persi restart, update, load time and disk reclaim

## Problem

Anton reports that Persi on a Mac is slow to come back after a restart or an update, worst after a long gap between updates and on large profiles, and that the app's folders take a lot of disk. He also wants the desktop and iPhone apps to open fast on the home page, on coordinators and on long threads, and to come back to where he was reading.

Evidence gathered on m3 on December 16, 2026 (read-only):

- The live home `~/.specwithcode` is 17 GB. The largest parts: `m3/userdata` 6.6 GB (of which `machine-handoffs/git` 4.5 GB, `statev2.sqlite` 1.0 GB, `knowledge` 349 MB, `logs` 456 MB), `install` 2.7 GB, `m3/incoming` 2.3 GB (repeated 222 MB provider tarballs, 31 of 33 entries older than 7 days), `release-staging` 2.0 GB, `backups` 1.2 GB.
- Code maps with `path:line` evidence: `reports/map-restart-update-disk-retention.md`, `reports/map-ui-load-mobile.md`.
- The server answers nothing, readiness probe included, until its whole startup finishes (`apps/server/src/server.ts:1264-1270`). The HTTP shell snapshot that every cold window loads first runs in `BEGIN IMMEDIATE` on the write connection (`apps/server/src/orchestration-v2/http.ts:111`), while the socket path already uses a read snapshot (`apps/server/src/ws.ts:1316-1318`).
- A restored or deep-linked thread waits for a 1.6 MB ChatView chunk that only starts loading after the splash drops (`apps/web/src/routes/_chat.tsx:8-10,221-223`).
- The desktop reading position lives in an in-memory map (`apps/web/src/components/chat/timelineScrollAnchoring.ts:171-185`): a reload or restart lands the reader at the end of the thread. iOS keeps neither drafts nor reading position across process death (`apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift:175-182`, `Chat/ChatView.swift:47,70`).
- The existing load bench seeder crashed on main (import cycle) and its fixture projects were classified as automated, so the bench could not run.

Retention facts (verified, `path:line` in the map report):

- A resolved, archived, merged or closed chat's worktree is kept for 2 quiet days: the hard-coded `WORKTREE_REOPEN_WINDOW_DAYS = 2` (`apps/server/src/finishedWorktrees.ts:53-54`), changed from 6 hours on December 4, 2026 (`c89fff033`). The clock is the newest of created, last user message and last run times, not the archive time (`apps/server/src/worktreeCleanupRules.ts:69-79`).
- Finished but unresolved and pushed: 7 days. `node_modules` in a kept worktree: pruned after 3 idle days. Orphans: 6 h after a merged PR, 24 h after a closed PR.
- Overrides: global `storageCleanup` keys in `settings.json` and per-project `worktreeCleanup` (`off` or custom rules); the strictest rule wins across projects sharing a folder. The 2, 7 and 3 day windows have no setting.
- Exclusions: unfinished runs, process or terminal cwd in the folder, locks, dirty or untracked files, unpushed or reflog-only commits, stashes, nested repositories, large media; facts are re-read under the workspace lease before removal. Only the folder is removed (`git worktree remove`, never forced); branches stay.
- A deleted chat's worktree is kept forever by default (`worktreeOnDelete` false).
- Thread history is a separate system: `archivedThreadHistoryAfterDays` 2 drops an archived thread's event log (messages and titles stay), `deletedThreadHistoryAfterDays` 7, `threadHistoryDays` 7 folds raw events. It never touches files.

## Scope

In: an A/B benchmark harness that adapts the claude-api skill's hill-climb loop (fixed eval, baseline, train and held-out split, one change per round, keep only measured wins) to restart, load and reclaim metrics; the measured candidates that pass it; the reading-position fix on desktop; a reclaim benchmark on synthetic homes and the reclaim changes that pass it; iOS checks that run without Xcode, and exact routed checks for the ones that need it.

Out: live restarts, live updates or deleting anything in a real home; database migrations; changing the 2-day window or `worktreeOnDelete` defaults without Anton's decision; paid API use (the method is adapted, the metrics are timings and bytes, so no model is called); a manual release.

## Acceptance Criteria

- [ ] AC-01: `scripts/studio-bench/hillclimb/restart-load.mjs` measures two or more server bundles on one seeded fixture with a cold server restart per sample in ABBA order and reports server ready, home first content and interactive time, cold and warm long-thread deep link, mid-thread restore time and drift, reading position after reload, draft survival after reload and the home chat count, with paired 95% intervals; a verdict needs 6+ pairs and a 5% effect. Train scales are `small` and `default`; `large` (about 3,200 threads) is held out for the final check.
- [ ] AC-02: a reclaim benchmark builds a synthetic home (merged clean, dirty, unpushed, process-bound, deleted-chat and override-protected worktrees, handoff repositories, incoming transfer files) and reports reclaimed bytes, wall time and CPU time, and fails when anything protected is removed.
- [ ] AC-03: every retained desktop change shows a `better` verdict on a train scale and no `worse` verdict on the held-out `large` scale, with the home chat count, restore and draft checks unchanged or improved; rejected candidates are recorded with their numbers.
- [ ] AC-04: on desktop the reading position survives a reload (`restore_reload_ok` from 0 of N at baseline to N of N) with no increase in restore drift.
- [ ] AC-05: every retained reclaim change frees measured bytes on the synthetic home with every safety invariant passing, respects global and per-project overrides, and never runs against a live home in tests.
- [ ] AC-06: the iOS SWCKit tests that run with Command Line Tools pass for the changed code, and checks that need Xcode or a simulator are listed with the pushed ref, the commands and the machine requirement as a proof limit.
- [ ] AC-07: the pull request passes required CI and a Gemini 4 Neon review, and merges; `reports/hillclimb-report.md` gives before and after numbers per round, labelled headless or device.

## Approach

Harness first (T-01, T-02), then rounds. Each round changes one thing, builds an immutable server bundle in the verification copy (`specweave-studio checks copy`), and runs the A/B harness against the frozen baseline bundle (`887c599ad`). Wins must clear the A/A noise floor; the held-out `large` scale runs only on the final candidate set.

Desktop candidates, in order: HTTP shell snapshot on the read snapshot connection (`apps/server/src/orchestration-v2/http.ts`); preload the thread view when the first route is a thread (`apps/web/src/routes/_chat.tsx`, `apps/web/src/main.tsx`); persist the reading position per thread (`apps/web/src/components/chat/timelineScrollAnchoring.ts`). Startup work in layer construction (`ManagedWorkspaceStartup`) only if the fixture shows its cost.

Reclaim candidates: retention for stale incoming transfer files and finished handoff repositories, each gated on bindings, unpublished work and references; never by age alone.

iOS: persist drafts and the reading anchor per chat, measured with SWCKit tests under Command Line Tools; launch timing routed to a Mac with Xcode.

Risks: noise on a shared, loaded m3 (load average about 3.5): mitigated by ABBA order, A/A runs and the 5% bar. The shared checkout stays on one branch; builds run in the verification copy.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The 2-day reopen window and `worktreeOnDelete` default stay as shipped; the report proposes changes for Anton to decide.
- D-02: No Claude API calls: the claude-api hill-climb method is adapted to timing and byte metrics, so there is no spend.
- D-03: Fixture projects are marked as the person's own (`origin: "user"`) and startup archiving is off in the fixture, so the shell carries every seeded thread.
### Open
- none

## Tasks

### T-01 A/B restart and load harness
- AC: AC-01 | Files: scripts/studio-bench/hillclimb/lib.mjs, scripts/studio-bench/hillclimb/restart-load.mjs, apps/server/integration/loadBenchSeed.ts, apps/server/integration/fixtures/loadBenchFixture.ts | Test: node scripts/studio-bench/hillclimb/restart-load.mjs --build A=<baseline> --build B=<baseline> --scale small --samples 6 --out <evidence>

### T-02 Reclaim benchmark on a synthetic home
- AC: AC-02 | Files: scripts/studio-bench/hillclimb/reclaim.mjs, scripts/studio-bench/hillclimb/reclaimFixture.mjs | Test: node scripts/studio-bench/hillclimb/reclaim.mjs --out <evidence>

### T-03 Shell snapshot on the read connection
- AC: AC-03 | Files: apps/server/src/orchestration-v2/http.ts | Test: A/B harness on small and default

### T-04 Preload the thread view on a thread route
- AC: AC-03 | Files: apps/web/src/routes/_chat.tsx, apps/web/src/main.tsx | Test: A/B harness thread_cold_fmc_ms

### T-05 Keep the reading position across reloads
- AC: AC-04 | Files: apps/web/src/components/chat/timelineScrollAnchoring.ts, apps/web/src/components/chat/MessagesTimeline.tsx | Test: A/B harness restore_reload_ok; vp test run timelineScrollAnchoring

### T-06 Reclaim retention changes
- AC: AC-05 | Files: apps/server/src/storageCleanup.ts, apps/server/src/fleet/MachineHandoffStore.ts | Test: reclaim benchmark plus focused unit tests

### T-07 iOS drafts and reading anchor
- AC: AC-06 | Files: apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift, apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift | Test: swift test --package-path apps/ios/SWCKit --filter Draft

### T-08 Held-out check, review, merge, report
- AC: AC-03, AC-07 | Files: .specweave/increments/1889-restart-load-reclaim-hillclimb/reports/hillclimb-report.md | Test: A/B harness on large; gh pr checks
