# Why the 3-day dependency prune removed nothing on M5

Task T-10 of increment 2102, measured on December 28, 2026.

## Short answer

The prune works only on worktrees a chat records, and only on `node_modules`. On M5 almost all `node_modules` sat in worktrees no chat records any more. The pass that handles those folders prunes dependencies only when the work is finished, and writes no log line when it keeps one. So 112 GiB of installs were never looked at, and nothing said why.

No safety check was wrong. The rule was too narrow.

## Source

The server trace on M5 (`server.trace.ndjson`), sweeps between 17:42 and 19:11 on December 28. It holds a keep record for 218 worktree folders. Sizes are apparent sizes from the baseline disk walk of the same day (`baseline-disk-footprint-m5.md`). Folders in the worktree roots hold 251.8 GiB of `node_modules` in 109 folders.

## Reasons and counts

The last recorded reason per folder:

| Reason the pass gave | Folders | Folder size, GiB | `node_modules`, GiB | Safety check? |
|---|---|---|---|---|
| No record in the trace: a Git worktree no chat records | 19 | 122.1 | 112.2 | No. The rule never reached them |
| "It has no worktree." (a folder without `.git`) | 102 | 44.4 | 0 | No. Nothing to prune there |
| "No Git-ignored node_modules in it." | 59 | 59.9 | 0 | No. It holds 9.8 GiB of generated output the rule did not cover |
| "Used within the last 3 days, or when is unknown." | 27 | 118.7 | 91.2 | Yes |
| "It is outside the app's worktree folders." (scratch) | 18 | | | No. Scratch was out of scope |
| "An agent session works in it." | 5 | 12.3 | | Yes |
| "A process works in it." | 3 | 6.6 | | Yes |
| "Open-file holders could not be verified, or a process holds a file in it." | 3 | 17.5 | | Yes |
| "A worktree in it is locked or its registration cannot be trusted." | 1 | 12.1 | | Yes |

The 19 unrecorded worktrees are the finding. Their chats were deleted or archived away. 16 of them had been idle for 9 to 12 days. They hold commits on no remote and have no pull request, so the orphan pass rightly keeps the folders. It also kept their installs, because it prunes dependencies only for finished work.

The baseline counted "127 folders without `.git` holding 90.1 GiB of dependencies". That number mixes two things: 102 folders with no worktree left and no `node_modules`, and 25 worktree sets whose members hold 84.9 GiB of `node_modules`. The sets are covered by the rows above.

## What changed

Only rows that are not safety checks were widened:

1. Worktrees no chat records now lose Git-ignored `node_modules` and allowlisted generated output after 3 idle days. Commits, changed files, untracked files and the folder stay.
2. Generated output on the existing allowlist goes from chat worktrees too. `build/`, `out/`, `.cache`, `Generated` and `*.xcodeproj` never go. Media in a `dist` or cache folder keeps that folder.
3. Linked worktrees in scratch folders are covered, in every machine's scratch folder.
4. A folder without `.git` that a chat records loses only `node_modules`, and only when every repository in it is clean, pushed and has no stash. The rest is offered in Settings > Machines > Storage > Reclaim.
5. A change to the Git index or HEAD, or an edit to a changed or new file, restarts the 3 days.
6. Every folder the idle pass keeps is logged with its reason.

The rows marked "Yes" are unchanged. The four chat worktrees kept for a lock, an untrusted registration or unverifiable open files still keep 29.6 GiB of installs.

## Dry run on M5

`persi storage idle --json`, December 28, after the changes. It removes nothing. Sizes are apparent: files a volume shares between copies count in full.

```chart
bars | Idle rule dry run on M5 | GiB apparent
Unrecorded worktrees (14 folders) | 88.7
Scratch worktrees (2 folders) | 6.1
Generated output in chat worktrees (38 folders) | 17.0
```

That is 111.8 GiB. With the one worktree already pruned for the measurement below, the list was 118.5 GiB. AC-09 asked for at least 100 GiB apparent, so the dry run meets it.

Two limits on that number:

- The 17.0 GiB of generated output is an upper bound. 14.1 GiB of it is `dist` folders, and a `dist` that holds media stays. The check runs when the folder is set aside, not in the plan.
- The command also listed 4 chat worktrees with 29.6 GiB of installs. The service keeps them on a safety check, so they are not counted.

Folders the dry run kept, by reason: 125 hold nothing rebuildable, 62 were used within 3 days, 10 gave no Git answer, 5 have a process working in them, 3 belong to an unfinished chat, 1 has uncommitted changes in a nested repository and 1 has commits on no remote in a nested repository.

Compared with the baseline list: every folder marked for pruning is an unrecorded worktree, a scratch worktree or a chat worktree with generated output only. None is a folder the baseline marked as in use.

## Measured free space

One unrecorded worktree, idle since December 16, with 6 commits on no remote:

| | Value |
|---|---|
| Removed, apparent | 6.71 GiB (17 `node_modules` folders, `.generated`, `dist-electron`) |
| Kept by the media check | 2 `dist` folders |
| Free space gained (`df` before and after) | 564 MiB |
| HEAD, unpushed commits, tracked files, status | Unchanged |

The disk gained 8 % of the apparent size. On this Mac pnpm copies files from its store as APFS clones. A clone has its own name and link count, but shares its blocks with the store and with every other checkout that installed the same package. Removing one worktree's `node_modules` frees only the blocks nothing else shares.

The dry run cannot predict this. It also counts the bytes in files with a single hard link: 142.7 of the 143.7 GiB it listed. That figure helps where a package manager hard-links from its store (pnpm on Linux), and it shows the files here are clones, not links. Only a measured run gives the real gain.

So the apparent total is not what the disk gets back. Expect about a tenth of it from this rule, until the pnpm store itself is pruned (`pnpm store prune`). That is a follow-up, not part of this change. The 30-day total in Settings is the apparent size too, and says so.

## Other rules, dry run on M5

| Rule | Would remove | Apparent |
|---|---|---|
| Scratch retention, main scratch folder | 67 folders | 2.34 GiB |
| Scratch retention, two machine scratch folders | 19 folders | 1.52 GiB |
| Old tool version | 1 | 0.30 GiB |
| Update downloads older than 7 days | 2 | 0.34 GiB |
| Checks copies idle 14 days | 0 of 16 | A heavy check held the lock during the dry run, so every copy stayed |
| Leftover review folders | 0 of 4 | All changed within 7 days |

Transfers are left alone. A received file's folder is its final place, nothing records that it was read, and the state is kept in memory only, so the code cannot prove a transfer is settled.
