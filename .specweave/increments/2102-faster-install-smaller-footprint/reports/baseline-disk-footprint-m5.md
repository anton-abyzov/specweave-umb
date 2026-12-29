---
title: Baseline disk footprint of Persi on M5
date: December 28, 2026
increment: 2102-faster-install-smaller-footprint
method: read-only (du, stat, git with GIT_OPTIONAL_LOCKS=0, persi db query); nothing deleted, moved or changed
---

# Baseline disk footprint of Persi on M5

## Summary

`du -skx ~/.specwithcode` reports **1,782,377,400 KB = 1,699.8 GiB** on December 28, 2026, against more than 118 GB on December 9, 2026. Application Support (`~/Library/Application Support/SpecWithCode`) is 2.6 GiB (1.6 GB on December 9).

That figure is apparent allocation and overcounts. The whole Data volume reports 1.6 TiB used (`df -h ~`), while `du` of this one folder alone is 1.66 TiB. The overcount comes from APFS clones: pnpm imports packages by clone (sampled 400 files over 200 KB in a worktree's `node_modules`, all with link count 1), and copies of game lanes and checks copies are likely clones too. `du` cannot tell clone-shared blocks from unique ones, so freeing a cloned `node_modules` frees less real disk than its `du` size. All GiB below are apparent `du` sizes (KB / 1,048,576).

About 88 % of the bytes (1,488 GiB) sit in `m4/`, `m5/` and `worktrees/`: agent scratch, game lane copies and chat worktrees. The app database is 47.1 GiB on its own.

Scratch and raw outputs: `/Users/anton/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/` (`disk/*.txt`, `worktrees-classified.tsv`, `thread-worktrees.jsonl`, `classify_worktrees.py`).

## 1. Sizes

Commands: `du -skx <entry>` for every top-level entry, run in parallel with output to `disk/top-<entry>.txt`; `du -skx ~/.specwithcode` to `disk/TOTAL.txt`; then `du -skx <entry>/*` for every entry over 1 GiB.

```chart
stack | ~/.specwithcode by top-level entry (apparent) | GiB
m4 (agent scratch and evidence) | 570.7
m5 (agent scratch, game lanes, evidence) | 511.0
worktrees | 406.1
userdata | 96.5
verify (checks copies) | 59.5
everything else | 56.0
```

| Entry | GiB | Second level, largest parts |
|---|---|---|
| `m4` | 570.7 | `scratch` 551.3 (221 folders; one game campaign folder 352.4), `evidence` 21.9 |
| `m5` | 511.0 | `<game lanes>` 280.8 (`lanes` 239.2, 65 lanes; Unreal `build`, `Intermediate`, `DerivedDataCache` 88.6), `scratch` 148.4 (113 folders), `evidence` 72.4, `<game test folder>` 5.1, `tools` 3.3, `private` 1.2 |
| `worktrees` | 406.1 | `specweave-umb` 197 folders, `specwithcode` 22 folders, `persi-site` empty |
| `userdata` | 96.5 | `statev2.sqlite` 47.1 (50,564,931,584 bytes; WAL 9.4 MiB), `providers` 31.5 (all `antigravity`), `transfers` 12.3, `backups` 2.3, `attachments` 1.6, `logs` 0.73, `browser-artifacts` 0.47, `knowledge` 0.37 |
| `verify` | 59.5 | 21 copies; game copy 33.6 (its `.git` 29.9), `persi` 11.6, `farstick` 4.0 |
| `evidence` | 21.6 | 53 folders |
| `scratch` | 19.1 | 227 folders, largest 3.5 |
| `previews` | 4.9 | `codex-compat` 1.7, `persi-hands-tools` 1.3 |
| `tools` | 2.6 | `codex` 0.74 (two versions: 0.156.1 0.30, 0.172.0 0.43), `antigravity-acp-external` 0.66, `gcloud` 0.45 |
| `runtime` | 1.1 | `node/node-v22.20.0-darwin-arm64` only; no `runtime/versions` on M5 |
| `voice` | 0.63 | one model, `parakeet-tdt-0.6b-v3-int8` |
| `review-*`, `2035-*` temp folders | 0.44 | seven folders from December 24-25 |
| `backups` | 0.33 | `desktop-app-updates` |
| `projects`, `caches`, `checks-receipts`, `artifacts`, `reports`, `bench`, `locks` | 0.15 | `checks-receipts` 866 entries, 4.6 MiB |
| `updates` | 0.00 | one JSON file; no downloaded installers |

Outside the data folder:

| Path | Size |
|---|---|
| `~/Library/Application Support/SpecWithCode` | 2.6 GiB (`Partitions` 1.3, `Cache` 0.95, `Code Cache` 0.26, `IndexedDB` 0.07) |
| `~/Library/Application Support/Electron` | 56 MiB |
| `~/Library/Caches/com.specweave.studio` | 80 KiB |
| `~/Library/Caches/com.specweave.studio.ShipIt` | 636 KiB |
| `~/Library/Caches/studio-updater` | 0 |
| `~/Library/Application Support/Caches/*updater*` | folder does not exist |
| `~/Library/Caches/persi-studio`, `swc-1583`, `persi-1904-check`, `persi-demo`, `persi-lb-check` | 4.1 GiB together; agent scratch placed in Caches (`persi-studio/cap` 1.1), not app caches |
| `~/Library/Logs/<Persi or SpecWithCode>` | none; app logs live in `~/.specwithcode/userdata/logs` |
| `~/.specweave-studio` | does not exist |

### Database contents (read through `persi db query` only)

`PRAGMA page_count` 12,345,493 × `page_size` 4,096; `freelist_count` 0; `auto_vacuum` 0. So all 47.1 GiB is live data, not free pages a VACUUM could return.

`orchestration_events` reaches sequence 5,075,344. Rows older than about 7 days are mostly gone (windows of 10,000 sequences before December 23 hold 50-76 KB in total), which matches the 7-day horizon of `ThreadHistoryRetention`. The recent rows are large. Sampling one 10,000-sequence window every 100,000 sequences from 3,600,000 to 5,000,000 (December 23-28) gave 11 MB to 938 MB of payload per window, mostly `context-handoff.updated` events. In the newest 10,000 rows, 322 such events hold 393 MB, about 1.2 MB each.

Estimate: about 28 GiB of event payload from December 23-28, about 90 % of it `context-handoff.updated`. This is an extrapolation from 15 sampled windows with high variance; a full `dbstat` scan of 47 GiB was not run to keep the query bounded.

Commands: `persi db query "PRAGMA page_count"`, `"SELECT max(rowid) FROM <table>"`, `"SELECT count(*) n, sum(length(CAST(payload_json AS BLOB))+length(CAST(metadata_json AS BLOB))) ... FROM orchestration_events WHERE sequence BETWEEN <lo> AND <lo>+9999"`.

## 2. Classes of bytes

### Rebuildable directories across the folder

`find -x ~/.specwithcode -path ./userdata -prune -o \( -name node_modules -o -name .git -o -name dist -o -name build -o -name .next -o -name .turbo -o -name target -o -name Intermediate -o -name DerivedDataCache ... \) -type d -prune -print` found 3,444 directories; each sized with `du -skx` (`disk/heavy-dirs-du.txt`).

| Kind | GiB | Where |
|---|---|---|
| `node_modules` | 493.5 | worktrees 251.8, `m4/scratch` 186.5, `m5/scratch` 38.6, `verify` 10.6 |
| `dist` | 80.9 | `m4/scratch` 57.8, worktrees 18.8 |
| `build` | 48.0 | `m5/<game lanes>` 32.3, `evidence` 6.8, `m4/scratch` 6.4 |
| `.git` (folders) | 47.3 | `verify` 36.3, `m4/scratch` 10.0 |
| Unreal `Intermediate` + `DerivedDataCache` | 56.8 | `m5/<game lanes>` 56.3 |

### (a) Worktrees

219 folders, 406.1 GiB. `node_modules` is 251.8 GiB (62 %), build output (`dist`, `build`, `.next`, `target`) about 20.5 GiB (5 %), `.git` folders 0.1 GiB (worktrees share the main repository's objects).

All 219 were checked, not a sample. Per worktree: `GIT_OPTIONAL_LOCKS=0 git status --porcelain --ignore-submodules=all`, `git rev-list --count HEAD --not --remotes` (the same for nested repositories under `repositories/anton-abyzov/*`), the PR state of every branch from `gh pr list --state all` on both repositories, and thread binding from `persi db query "SELECT json_extract(payload_json,'$.worktreePath') ... FROM orchestration_v2_projection_threads"` (3,162 threads name a worktree path; "live" means not archived and not deleted).

| Group | Count | GiB |
|---|---|---|
| Folder has no `.git` at all (left behind after the git worktree was removed; holds ignored dependencies and agent outputs) | 127 | 160.3 (90.1 of it dependencies and build output) |
| Git worktree, clean, nothing unpushed | 27 | 60.7 |
| … of which PR merged or closed | 16 | 28.9 |
| … of which also no live thread | 1 | 0.9 |
| Git worktree, uncommitted or untracked files only | 41 | 80.6 |
| Git worktree, unpushed commits (top or nested) | 24 | 104.5 |
| Git worktrees bound to a live thread | 70 | 121.6 |
| Git worktrees with no PR for any branch | 30 | 123.2 |

Every one of the 127 folders without `.git` is named by some thread; 33 of those threads are not archived. Four have dirty or unpushed nested repositories. By folder mtime: 6 under 1 day, 9 at 1-3 days, 25 at 3-7 days, 87 at 7-30 days.

The strict "merged or closed, clean, nothing unpushed, no live thread" set is 1 worktree, 0.9 GiB. Most merged worktrees stay bound to threads that were never archived (48 dirty plus 15 clean, 153.5 GiB).

### (b) Scratch and checks copies

Ages by top-folder mtime (a folder's mtime changes only when its direct children change, so this understates recent use inside deep trees):

| Root | Folders | 0-1 d | 1-3 d | 3-7 d | 7-30 d | 30+ d |
|---|---|---|---|---|---|---|
| `scratch` (app scratch root) | 227 | 25 / 3.0 GiB | 23 / 6.1 | 30 / 2.0 | 135 / 7.5 | 14 / 0.6 |
| `m4/scratch` | 221 | 28 / 365.6 | 21 / 31.3 | 118 / 104.7 | 48 / 50.4 | 6 / 0.7 |
| `m5/scratch` | 113 | 35 / 119.4 | 18 / 8.9 | 47 / 20.0 | 10 / 0.2 | 3 / 0.0 |
| `m5/<game lanes>` | 24 | 1 / 0.0 | 9 / 19.7 | 14 / 261.1 | 0 | 0 |
| `verify` (checks copies) | 21 | 4 / 15.4 | 5 / 34.9 | 2 / 4.0 | 10 / 5.2 | 0 |

### (c) Old app versions and update downloads

`runtime` holds one Node (`node-v22.20.0-darwin-arm64`, 1.1 GiB) and a restart marker. `updates` holds one JSON file. `backups/desktop-app-updates` is 0.33 GiB. ShipIt cache 636 KiB, `studio-updater` 0. No electron-updater download folder exists. Nothing to gain here on M5.

### (d) Caches, previews, artifacts, voice, tools

`caches` 3.8 MiB, `previews` 4.9 GiB (21 folders, two with their own `node_modules` 1.4 GiB), `artifacts` 0.2 MiB, `userdata/browser-artifacts` 0.47 GiB, `voice` 0.63 GiB (one model), `tools` 2.6 GiB (one older Codex copy, 0.30 GiB). Agent caches in `~/Library/Caches/persi-*` and `swc-1583`: 4.1 GiB.

### (e) Logs and traces

`userdata/logs` 0.73 GiB: `provider` 0.51 GiB; `server.trace.ndjson` 10 MiB × 11 files; `desktop.trace.ndjson` 10 MiB × 11 files; `server-child.log` 6.1 MiB. The server trace rotates every 5-10 minutes, so the 11 files cover about 80 minutes (16:29 to 18:57 local for the desktop trace, 17:36 to 18:57 for the server trace).

### (f) Backups and database snapshots

`userdata/backups/personal-link`: one 2.3 GiB join database from November 26, 2026 plus a 548-byte manifest. No `backups/pre-*` copies present. `backups/desktop-app-updates` 0.33 GiB.

### (g) Evidence, reports, bench

`evidence` 21.6, `m4/evidence` 21.9, `m5/evidence` 72.4: 115.9 GiB together, of which 2.6 GiB in folders older than 30 days. `reports` 0.2 MiB, `bench` 0.1 MiB. `userdata/attachments` 1.6 GiB. `userdata/transfers` 12.3 GiB in 229 folders, 11.4 GiB of it older than 7 days.

## 3. Existing cleanup at `origin/main` (`66dab9b`)

Paths are under `repositories/anton-abyzov/specwithcode/apps/server/src/` unless shown in full.

**Schedule (one worker for all passes).** First sweep 5 minutes after start (`storageCleanup.ts:146`), then hourly (`storageCleanup.ts:1328`). Resolving a chat, a merged PR or low disk also trigger a sweep, at least 2 minutes apart (`storageCleanup.ts:154`). Hourly order: chat worktrees, leftover downloads, orphan worktrees, merged clones and verify dependencies, browser artifacts, rotated logs, DB backups, then the home measurement with scratch retention (`storageCleanup.ts:1084-1136`). Manual: "Clean up now" (`storageCleanup.ts:1058-1110`) and Settings > Machines > Storage > Reclaim (`storageReclaim.ts:120`).

| Feature (increment or PR) | Rule | Where | Default | Leaves alone |
|---|---|---|---|---|
| Finished chat worktrees (1370, 1616) | Resolved, archived or merged chats after 2 quiet days (`finishedWorktrees.ts:53`); finished but unresolved after 7 days if pushed (`:61`, `:710`); deleted chats at once if `worktreeOnDelete` | `finishedWorktrees.ts` | `removeResolvedWorktrees` and `worktreeOnMerge` on (`packages/contracts/src/storageCleanupSettings.ts:30`, `:67`); `worktreeOnDelete`, `worktreeUnchanged` off; `worktreeAfterDays` null | Uncommitted (`:383`) or untracked files (`:387`), other branch, nested repo (`:736`), unpushed (`:727`), reflog-only commits (`:744`), stash, lock (`:438`), running chat (`:430`), open PR (`:518`), ignored files that may hold data (`:400`), media over 1 GB or 2,000 files (`:68`), anything unknown |
| Dependencies of kept finished worktrees (1616) | `node_modules` pruned after 3 idle days (spec says 2) | `finishedWorktrees.ts:65` | on with the worktree rules | Worktrees of unfinished chats |
| Orphan worktrees (1370) | No owning thread: after 1 idle day, 6 hours once merged | `orphanWorktrees.ts:12`, `:18` | on; at most hourly (`storage-cleanup.json`) | Skipped when another instance shares the folder (`storageCleanup.ts:530`) |
| Merged clones and idle clone dependencies (1314) | Clone of a registered repo, `.git` older than 2 hours, HEAD merged, clean, nothing unpushed, no stash, no linked worktree, no live user or open file; dependencies of kept clones after 24 hours idle | `mergedCloneSweep.ts:6-35` | `removeMergedClones` true (`storageCleanupSettings.ts:59`) | Anything without a `.git` folder; scans the home folder to depth 3 but skips `verify`, `userdata`, `locks` (`:366`) |
| Checks copies (`verify/*`) | `node_modules` after 24 hours idle under `heavy-checks.lock`; leftover git packs after 6 hours | `verifyDependencyPrune.ts:58`, `staleGitPacks.ts:39` | on | The copies themselves, never removed (1767 lists "drop after 30 days" as out of scope) |
| Scratch retention (1767) | A folder goes when every entry is older than `scratchAfterDays` and nothing owns it; media, large or Git-dirty folders are offered, not deleted | `homeUsage/scratchRetention.ts`, `scratchPrune.ts:26-27`, `homeUsage/guard.ts:209-251` | 14 days, minimum 7 | Only the layout's `scratchDir` (`~/.specwithcode/scratch`); `m4/scratch`, `m5/scratch`, `m5/<game lanes>` are outside it |
| DB backups (1767, PR #1529) | `state_backup_prune.py --prune` keeps the two newest, any a rollback needs, 1-hour guard | `homeUsage/backupRetention.ts` | on | `backups/personal-link` join copy |
| Old app versions | Keeps active, one rollback, newer, any named by a process | `cloud/runtimeVersionRetention.ts`, `serverRuntimeStartup.ts:852` | on for managed installs | M5 has no `runtime/versions` |
| Rotated logs | `*.log.N`, `*.ndjson.N` after 14 days | `storageLogRetention.ts`, `storageCleanupSettings.ts:41` | on | Live logs; rotation is size-based (10 MiB × 10) |
| Browser artifacts | after `browserArtifactsAfterDays` | `storageCleanupSettings.ts:33` | off (null) | everything by default |
| Thread history in the DB | Deleted threads purged after 7 days, archived threads lose events after 2 days, other threads' events folded after 7 days | `orchestration-v2/ThreadHistoryRetention.ts:1-62` | on | Frees pages but never shrinks the file (auto_vacuum 0); `persi db compact` (`cli/db.ts:262`) does VACUUM, manual and only with Persi stopped |
| #2034 leftover processes | Kills leftover processes every 10 minutes after 2 idle hours, own data only | `resourceTelemetry/LeftoverProcesses.ts:39` | on | Frees no bytes |
| #2082 hourly clean-up | Reads worktree owners once per hourly pass | `storageCleanupOwners.ts` | on | Speed change only |
| 1131, 1234, 1499 | Storage accounting and notice wording; read-only backup investigation; the join DB copy | — | — | No sweep |

No rule was found for: `checks-receipts`, `transfers` (quick search only), `previews`, `tools` version copies, `voice`, `evidence`, `m4/` and `m5/` agent folders, folders without `.git` in `worktrees/`, Unreal caches, the agent folders in `~/Library/Caches`.

### Evidence it ran on M5

The sweep runs. In the 80 minutes of server trace on disk there are 36 `StorageCleanup.sweep` spans (event-triggered about every 2 minutes, likely by the low-disk trigger: the volume is 90 % full), 36 `WorktreeCleanupSweep.run`, one `StorageCleanup.cleanOrphanWorktrees`, one `StorageCleanup.cleanMergedClones` and three `WorktreeCleanupSweep.applyDependencyPrune` (7.9-9.7 s each, no event naming what was removed). `userdata/storage-cleanup.json` records `orphanSweepAt` December 28, 2026, 23:03 UTC.

It reclaimed nothing that the logs show. Outcomes logged in that window:

| Event | Reason | Count |
|---|---|---|
| `storage cleanup kept worktree` | untracked | 143 |
| `merged clone sweep kept` | a linked worktree or submodule (`.git` is not a folder) | 98 |
| `storage cleanup kept worktree` | changes | 39 |
| `storage cleanup kept worktree` | running | 35 |
| `storage cleanup kept worktree` | no-rule | 18 |
| `storage cleanup kept worktree` | recent / in-use / unknown / inspection limit | 13 / 11 / 9 / 7 |
| `verify copy dependency prune kept` | inside the 24 h idle period | 3 |

Zero lines for `removed orphan worktree`, `removed a finished worktree's dependencies`, `removed an old scratch folder`, `database backup prune removed`, `storage reclaim ran`. No table stores reclaimed bytes, and "Clean up now" returns `removedBytes` without saving it (`storageCleanup.ts:1418`), so earlier reclaims cannot be measured. The 80-minute trace window is the main limit of this evidence.

Settings on M5 (`userdata/settings.json`): only `storageCleanup.worktreeOnMerge = true` is set; everything else is default.

Command: `cat ~/.specwithcode/userdata/logs/server.trace.ndjson* | python3 -I <span and event summariser>`; `grep -c "<message>"` for each message the code logs.

## 4. Gap and candidate rules

Byte classes no rule covers, or that the rule keeps:

| Class | GiB | Why it stays |
|---|---|---|
| `m4/scratch` + `m5/scratch` | 699.7 | Outside the scratch root; merged-clone sweep keeps non-clones |
| `m5/<game lanes>` game lanes | 280.8 | No rule; Unreal caches 88.6 |
| Worktree `node_modules` + build output in git worktrees | 182.7 | Dependency prune only for finished chats; 143 "untracked" keeps |
| Worktree folders without `.git` | 160.3 | Neither worktree nor clone sweep sees them |
| Evidence (three folders) | 115.9 | Measured only |
| DB `context-handoff.updated` events | about 25 (estimate) | Inside the 7-day horizon; file never shrinks |
| `verify` copies | 59.5 | Copies never removed; game `.git` 29.9 |
| `userdata/transfers` | 12.3 | No rule found |

Ranked candidates (all sizes apparent `du`; real freed disk is lower where APFS clones share blocks, mainly `node_modules`):

| # | Rule | Frees on M5 today | Safety check | Reversible |
|---|---|---|---|---|
| 1 | Drop `node_modules` and build output (`dist`, `build`, `.next`, `.turbo`, `target`) from any worktree idle 3 days, whatever its chat state, when no turn runs there and no process holds a file (`lsof`) | 144.4 (95.6 unbound, 39.8 bound to a non-archived thread, 9.0 in folders without `.git`) | Only gitignored directories of these names; never tracked files; no running turn or process | Yes: `pnpm install` and a rebuild |
| 2 | Same for worktree folders without `.git` regardless of age, then offer the rest of the folder | 81.1 more (90.1 total); the remaining 70.2 offered, not deleted | Folder has no `.git` and no nested repo with changes; no running turn; agent outputs (media, reports) are offered | Dependencies yes; offered files only with consent |
| 3 | Unreal `Intermediate`, `DerivedDataCache`, `build` in game lanes idle 3 days | 85.6 | No editor or build process in the lane; lane idle 3 days | Yes, at the cost of a long rebuild |
| 4 | Store a context handoff payload once, not on every `context-handoff.updated`; then a one-time `persi db compact` | about 25 (estimate) | Code fix plus compaction with the app stopped (existing `cli/db.ts` path makes a clone first) | Compaction is one-way for dropped event payloads; projections keep what the UI reads |
| 5 | Extend scratch retention and the 24-hour dependency prune to every scratch root (`m4/scratch`, `m5/scratch`, `<machine>/scratch`) | 21.5 dependencies today; grows to about 225 when the current game campaign goes idle (estimate) | Existing owner, process and Git checks | Dependencies yes; folders by the existing 14-day rule with offers |
| 6 | Checks copies: share objects with the source repository (`git clone --reference` or alternates) and drop copies idle 30 days | up to 36.3 of `.git` (estimate); 5.2 in copies idle 7-30 days | `heavy-checks.lock`, no process in the copy | Yes, `persi checks copy` recreates |
| 7 | Remove completed `transfers` older than 7 days | 11.4 | Transfer settled, file landed at its destination | No, unless the sender still has it |
| 8 | Older `tools/codex` version, `previews` dependencies, `review-*` temp folders | 2.1 | No process uses them | Yes |

Rules 1 to 4 add up to about 336 GiB apparent, 20 % of today's 1,700 GiB. Rules 1 to 8 reach about 407 GiB (24 %). Half of the folder is not reachable today with rules that never remove unique work: 525 GiB of `m4/scratch` and `m5/scratch` changed in the last 3 days (one active game campaign folder is 352 GiB), and 116 GiB is evidence. Measured against real disk rather than `du`, the share is likely different in either direction, because the clones that inflate `node_modules` also inflate the total.

## Not measured

- `userdata/providers/antigravity` (31.5 GiB) below its first level: the permission system refused `du` inside it.
- Unique (non-clone) bytes per folder: macOS has no tool that reports APFS clone sharing; only the volume total (`df`) is real.
- DB size per table: `dbstat` would read all 47 GiB; sampled instead.
- Earlier reclaim amounts: logs cover about 80 minutes and no reclaim record exists.
- Transfer retention was checked by a quick code search only.
- Idle age uses folder mtime, not the newest file inside, so it can call a busy folder idle or the reverse.
