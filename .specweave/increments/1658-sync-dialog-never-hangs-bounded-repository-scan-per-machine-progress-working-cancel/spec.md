# Sync dialog never hangs: bounded repository scan, per-machine progress, working Cancel

## Problem

On November 24, 2026 the "Sync EasyChamp: m1 and m4" dialog sat on "Fetching on m1 and m4…" for 28 minutes, and every Project Link call for that project on m4 (memoryMerge x3, planExport x2) queued behind it, so the link looked dead too.

Evidence (m4 server trace, local time):

- `ws.rpc.projectSync.fetch` 12:51:02 to 13:19:30 (1708 s). Inside it `HandoffGit.discover` ran 1704 s and failed with `scan-limit`; its only git children took 110 to 297 ms. The whole 28 minutes was the filesystem walk of the project folder, done while holding the project's admission lock.
- `ProjectSync.status` ran the same walk at the same time, without the lock (1715 s).
- memoryMerge and planExport started 12:51:14 to 12:51:50 and all finished 13:19:26 to 13:19:33, the moment the lock was released.
- m4 was at load 67 (two parallel verify runs), server at about 98% CPU. No git process, no lock file, and GitHub answered `ls-remote` in under a second.

Product causes:

1. `HandoffGit.discover` makes two sequential filesystem calls (readLink, stat) per entry, up to 200,000 entries, with no time budget. On a busy machine that is tens of minutes.
2. `ProjectSync.repositories` runs that walk inside `admission.withLock` for fetch and run, so it blocks Project Link, handoff and folder copy for that project. status, fetch, inventory and run each walk again.
3. The dialog waits on both machines with no time limit and shows one line for both, so the person cannot tell which machine is slow.
4. Cancel only closes the dialog. The calls keep running on both machines and keep the lock.

## Scope

In: a faster, time-bounded repository scan for Sync; one scan per project folder shared by concurrent Sync calls; the dialog shows each machine's progress, gives up on a machine that has not answered within a backstop time, and Cancel interrupts the calls it made.

Out: the Sync design itself (fast-forward only, extras), handoff's own use of `discover` beyond the faster walk, the load on m4, and the slow `projects.coordinatorMessages` reads.

## Acceptance Criteria

- [x] AC-01: `HandoffGit.discover` reads each directory once with typed entries instead of a readLink and stat per entry, with the same results and the same fail-closed outcomes (scan-limit, unsafe-path for a link to a directory, missing-repository) as today.
- [x] AC-02: In Sync, a scan that runs past its time budget ends as the existing scan-limited result (root only, `scanLimited: true`), so the admission lock is held for at most the budget plus the git work, never tens of minutes.
- [x] AC-03: Concurrent Sync calls for the same project folder (status, fetch, inventory, run) share one scan instead of each walking the tree.
- [x] AC-04: While checking, the dialog shows each machine on its own line (fetching, then done or failed) and how long a slow one has taken.
- [x] AC-05: A machine that has not answered within the backstop time is shown as not answering, with Check again, and the other machine's result stays on screen.
- [x] AC-06: Cancel during the check interrupts the calls the dialog made; a server test shows an interrupted fetch releases the project's admission lock.
- [x] AC-07: New dialog text has entries in all eight `apps/web/src/i18n/phrases/sync` files.

## Approach

Server first, then the window.

1. `apps/server/src/fleet/handoffGit.ts`: one `readdir` with file types per directory; stat only entries that are links (to keep the link-to-directory refusal). Same limits and errors.
2. `apps/server/src/fleet/ProjectSync.ts`: wrap the Sync use of `discover` in a time budget that falls back to the existing scan-limited path, and coalesce concurrent scans per real root (in-flight sharing plus a short reuse window). Keep `discover` itself fail-closed for handoff.
3. `apps/web/src/components/studio/ProjectSyncDialog.tsx` and `apps/web/src/studio/projectSync.ts`: per-side progress in the checking stage, a backstop per machine, and interruptible calls whose interrupt Cancel and unmount trigger. Confirm the interrupt crosses the relay to the remote server.
4. i18n phrases for new text.

Risks: a too-short budget turns a large multi-repository project into a root-only Sync; the dialog already explains scan-limited folders, so measure the walk on a large real folder before picking the number. Machines on older versions still hang, so the window backstop stays.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Scan budget for Sync → 20 seconds, falling back to the existing scan-limited root-only sync (reversible constant).
- D-02 Window backstop per machine → 3 minutes, then "did not answer" with Check again (reversible constant).
### Open
- none

## Tasks

### T-01 Faster repository walk
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/fleet/handoffGit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/handoffGit.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/handoffGit.test.ts

### T-02 Bounded, shared scan for Sync
- AC: AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.scan.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/ProjectSync.scan.test.ts

### T-03 Cancel interrupts and releases the lock
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectSync.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/runtime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.scan.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/ProjectSync.scan.test.ts

### T-04 Per-machine progress and backstop in the dialog
- AC: AC-04, AC-05, AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectSyncDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectSyncDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/zh.ts] | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectSyncDialog.test.tsx
