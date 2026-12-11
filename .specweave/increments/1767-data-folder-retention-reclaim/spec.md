# Keep the app data folder small: backup pruner fix, worktree retention, Reclaim view

## Problem

The app's data folder `~/.specwithcode` grew to 372 GB on M4 (audit: `.specweave/reports/threads/2026-12-10-m4-specwithcode-disk-audit-retention-41c4e6-7b0347.md`, written on M4). Three gaps let it grow:

1. The pre-update database backup pruner has removed nothing since December 5 (91 GB, 6 copies of 15 GB). Receipt `update-1.1.19-…json` names a backup folder that became a symlink to `/Volumes/Work/specwithcode-db-backups/…`. `state_backup_references` (`scripts/studio-fleet/release_retention.py:232-234`) returns None for it, `prune_state_backups` then returns `[]`, and nothing records why. The pruner also runs only during an update.
2. The worktree sweep keeps a finished thread's worktree forever unless a person resolves or archives the thread, treats generated iOS and Gradle output as unique files, never prunes `node_modules` of an open but idle thread, and logs keep reasons only at debug. Scratch retention is off by default.
3. The 50 GB home-size warning only labels one Settings row. Nothing shows what each category holds or what is safe to remove.

## Scope

In: the pruner fix and an hourly prune; worktree, dependency and scratch retention rules with a logged reason for each skip; a Reclaim view in Settings > Storage. All in `repositories/anton-abyzov/specwithcode`.

Out: moving or renaming `~/.specwithcode`; shrinking the live database (a data migration); the audit's "idle 14 days with a failed run counts as finished" rule (it would remove a worktree bound to an open thread); dropping checks copies after 30 days; deleting anything on M4 by hand.

## Acceptance Criteria

- [ ] AC-01: A receipt that names a symlinked backup folder (not the Archive layout), a foreign path, or a copy whose `statev2.sqlite` is a symlink or missing no longer stops the scan. That name is held (never deleted), recorded as `{name, reason}`, and every other copy is pruned by the usual rule. A regression test builds the M4 case (non-Archive symlinked folder, 3 plain copies, one unread-failure copy) and proves the link and its target survive.
- [ ] AC-02: A receipt file that is a symlink, over the read limit or not valid JSON, or a receipts folder or root that is not a plain directory, still stops the scan (the pass also deletes copies no receipt names), and the stop is recorded with its reason (`stateBackupPruneError` in the receipt for the update passes; the JSON result for the hourly pass).
- [ ] AC-03: `state_backup_prune.py --prune --identity <id> [--plan]` keeps the 2 newest copies plus every held copy (unfinished or held rollback, unread failure), honors the one-hour guard, skips when the installation lock is busy, and prints JSON `{removed, kept, skipped, error}`. The server runs it hourly in the storage sweep and logs removed names at info and skipped entries and stops at warning. The script runs from the shipped `studio-updater` folder alone.
- [ ] AC-04: A worktree whose every bound thread is finished, resolved, archived or deleted is removed after 7 quiet days when each member's branch is merged or has no unpushed commits. The existing 2-day merged and resolved rules are unchanged. A worktree with uncommitted, untracked, unpushed or stashed work, or bound to an open thread, is never removed.
- [ ] AC-05: Generated build output (`DerivedData`, `.gradle`, `*.xcodeproj`, `Generated/`, `Info.plist` generated beside them, `build/` without media) does not block removal. Media and evidence (`*.png`, `*.mp4`, `*.xcresult`, and the like) outside `DerivedData` still block it. Newly allowed folders pass the same secret walk as the existing ones.
- [ ] AC-06: `node_modules` in a worktree is removed after 3 idle days, also when its thread is open but idle; never while a run, background task, terminal or process uses the folder.
- [ ] AC-07: Every worktree, dependency and scratch keep decision in an apply sweep is logged at info with its reason.
- [ ] AC-08: `scratchAfterDays` defaults to 14. A scratch folder older than the cutoff that holds media, is over 500 MB, or holds a repository with uncommitted, unpushed or stashed work (or whose Git check fails or times out) is offered and never deleted automatically.
- [ ] AC-09: `server.getStorageReclaim` returns, per category (worktrees, dependencies, backups, scratch): bytes held, bytes safe to remove, and the offered items with their reason. `server.runStorageReclaim {category}` removes only what a fresh server-side plan calls safe; an offered scratch item is removed only by name after the server re-checks it. Both sit behind a capability flag. Exception: the dependencies category reports no held size (a size walk of every `node_modules` would cost more than the row is worth); it reports the size a run would free.
- [ ] AC-10: Settings > Machines > Storage shows a Reclaim section (`#storage-reclaim`) when a machine's app folder is over its warning size: one row per category with held and safe sizes, one button per category with something safe, the offered items with a per-item Remove, and the backup pruner's stop reason when it has one. The "Over the warning size" status and the low-disk notice link to it.

## Approach

Two pull requests, so the 91 GB bug ships without waiting for the rule changes.

**PR A (T-01 to T-03): pruner and hourly run.**
- `release_retention.py`: `state_backup_references(home, report=None)` appends skips to `report['skipped']` and a stop to `report['error']`; per-entry cases hold the name and continue. `prune_state_backups(..., report=None)` passes it through and also records copies it leaves for holding foreign files.
- `state_backup_prune.py`: `prune_now(identity, home, plan)` and the `--prune` mode; `after_install` writes `stateBackupPruneSkipped` and `stateBackupPruneError`. `update.py` records the same for the pre-update pass.
- Three tests in `test-state-backup-prune.py` encode the old stop (`:285-296`, `:313-318`, `:319-325`). They are rewritten: the unknown link and the mismatched archive link now hold that one name and prune the rest; the foreign-basename case holds the same-named local folder.
- Shipping: a new `scripts/lib/studio-backup-prune.ts` list (the script's import closure, proven by running it from a folder holding only that list), copied by `scripts/studio-fleet/bundle.mjs` like `DISK_ROOM_FILES`. Server: `apps/server/src/homeUsage/backupRetention.ts` resolves and spawns it (pattern of `fleet/fleetDiskRoom.ts`), called from the hourly sweep.

**PR B (T-04 to T-09): retention rules and Reclaim.**
- `finishedWorktrees.ts`: additive `finished` rule (7 days); dependency prune threshold 3 days and open-idle case. New `worktreeGeneratedOutput.ts` for the wider allowlist (`worktreeCleanupWalks.ts` is at 1,202 lines). `worktreeCleanupSweep.ts`: keep log at info.
- `homeUsage/scratchRetention.ts` plus new `homeUsage/scratchOffers.ts`: media, size and Git guards; offers persisted beside `home-usage.json`. Default change and guards land in one commit.
- Contracts: `storageReclaim.ts`, two RPCs, capability `storageReclaim`. Server: `storageReclaim.ts` (`storageCleanup.ts` is at 1,487 lines; only a call is added there). Web: `StorageReclaimSection.tsx`, `lib/storageReclaim.ts`.

Rejected: raising the verified-install pass to keep 2 (conflicts with the owner's one-copy rule of November 5, 2026, and adds 15 GB per machine); skipping unreadable receipt files (the pass deletes copies no receipt names, so an unread receipt could lose a held copy); a new banner for folder size alone (increment 1234 decided size alone raises no notice).

Risks: a new plan reason literal may fail to decode on an older client, so the 7-day rule reuses an existing reason if decoding is strict. The scratch default reaches existing users whose stored value was stripped as equal to the old default.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Copies kept → the hourly pass keeps the 2 newest plus held copies; the verified-install pass keeps its current rule (this update's copy plus held). Reversible: one constant.
- D-02 7-day rule is additive → the existing 2-day merged and resolved rules stay.
- D-03 Scratch default 14 days applies to every machine, including ones that never set it; a machine that set a number keeps it.
- D-04 Two pull requests: pruner first.
### Open
- none

## Tasks

### T-01 Pruner holds and records unknown or symlinked references
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/release_retention.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/state_backup_prune.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-state-backup-prune.py | Test: cd repositories/anton-abyzov/specwithcode/scripts/studio-fleet && python3 -B test-state-backup-prune.py

### T-02 Hourly prune command and its shipped file list
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/state_backup_prune.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-state-backup-prune.py, repositories/anton-abyzov/specwithcode/scripts/lib/studio-backup-prune.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/runtime-package.test.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/bundle.mjs | Test: cd repositories/anton-abyzov/specwithcode/scripts/studio-fleet && python3 -B test-state-backup-prune.py

### T-03 Server runs the prune hourly and logs it
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/backupRetention.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/backupRetention.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/docs/studio/updates.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vp test run src/homeUsage/backupRetention.test.ts

### T-04 Seven-day rule, generated output, logged keep reasons
- AC: AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/finishedWorktrees.ts, repositories/anton-abyzov/specwithcode/apps/server/src/finishedWorktrees.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeGeneratedOutput.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeGeneratedOutput.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupWalks.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.safety.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vp test run src/finishedWorktrees.test.ts src/worktreeGeneratedOutput.test.ts src/worktreeCleanupWalks.test.ts src/worktreeCleanupSweep.test.ts src/worktreeCleanupSweep.safety.test.ts

### T-05 Dependencies pruned after 3 idle days, open but idle threads included
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/finishedWorktrees.ts, repositories/anton-abyzov/specwithcode/apps/server/src/finishedWorktrees.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.safety.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vp test run src/finishedWorktrees.test.ts src/worktreeCleanupSweep.safety.test.ts

### T-06 Scratch: 14-day default, offers for media, large folders and unsaved Git work
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/storageCleanupSettings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/scratchRetention.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/scratchOffers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/scratchOffers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/guard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/guard.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vp test run src/homeUsage/scratchOffers.test.ts src/homeUsage/guard.test.ts

### T-07 Reclaim contract and server
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/storageReclaim.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageReclaim.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageReclaim.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanupRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/server.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vp test run src/storageReclaim.test.ts src/storageCleanupRpc.test.ts

### T-08 Reclaim view in Settings
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StorageReclaimSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StorageReclaimSection.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/storageReclaim.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StorageSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StorageUsageBreakdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/LowDiskSpaceBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vp test run --project unit src/components/settings/StorageReclaimSection.test.tsx

### T-09 Docs and changelog
- AC: AC-04, AC-08, AC-10 | Files: repositories/anton-abyzov/specwithcode/docs/operations/worktree-cleanup.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: grep -n "7 quiet days" repositories/anton-abyzov/specwithcode/docs/operations/worktree-cleanup.md
