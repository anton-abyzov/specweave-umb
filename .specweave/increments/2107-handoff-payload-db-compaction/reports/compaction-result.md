# Compaction result: handoff id lists stored once

Tasks T-02 to T-04 of increment 2107, December 29, 2026, on the main development Mac. No live database was opened, changed or compacted. Everything ran on a copy made with `persi db snapshot`. The snapshot and the compacted copy are both kept.

## Result

```chart
bars | App database, snapshot copy | GiB
Before | 49.95
After compaction | 28.05
```

The compacted copy is 21.90 GiB smaller (44 %). The run took 10 minutes 16 seconds and needs 31.9 GiB free where the output is written. Nothing was removed: every event reads back byte for byte the same.

The code is in pull request 2246 of the app repository (open, not merged).

## The exact databases

| File | Role | Size | State |
|---|---|---|---|
| `<data folder>/userdata/statev2.sqlite` | The live app database | 49.9 GiB, growing | Not touched. Read only through `persi db query` for its size |
| `snapshot-2026-12-29.sqlite` in the task's scratch folder | Copy made by `persi db snapshot` in 11 min 44 s | 49.95 GiB | Kept, read-only. Same size, modified time and inode before and after every run |
| `compacted-2026-12-29.sqlite` in the same folder | Output of the copy command | 28.05 GiB | Kept |
| Two scratch data folders holding APFS clones of those two files | For the released build's read-only CLI | No extra disk space | Kept |

The scratch folder is `m5/scratch/2026-12-29-2107-db-compaction/` under the data folder. The other database files the app keeps are listed in `database-inventory.md`; none of them is involved.

## What is retained, rewritten, added and removed

| Rows | In the compacted copy |
|---|---|
| 24,131 `context-handoff.updated` events with a list of 1 KiB or more | Rewritten. The two id lists are replaced by `[]` and a reference; 45,620 lists, 22.50 GiB, moved out |
| 8,975 handoff events with small or no lists | Retained as they were |
| 1,169,340 other events | Retained, same sequence numbers |
| 71 other tables, 3.17 million rows, including every projection | Retained, same rowids |
| `context_handoff_payload_parts` | Added: 1,669 distinct lists, 1.35 GiB |
| One row in the migration history | Added: migration 83, so an older build logs that it does not know it |
| Removed | Nothing |

In an installed app the pull request changes only how new handoff events are stored. It rewrites no existing row, deletes nothing and runs no compaction by itself.

## Verification

Done by the copy command itself, before it publishes its output:

- `PRAGMA integrity_check` is ok.
- The schema equals the input's, plus the new table.
- 72 tables, 4,368,940 rows: every row equals its input row, column by column, type and bytes.
- 1,202,446 events: every payload, after its lists are put back, equals the input payload byte for byte.
- 1,669 parts: each matches its SHA-256 and length.
- The input's size, modified time and inode are unchanged, and no file appeared beside it.

Done with the released build (version 1.3.49) through its bundled CLI, read-only, on scratch data folders holding a clone of each file:

| Read | Snapshot | Compacted |
|---|---|---|
| `quick_check` | ok | ok |
| Row count of each of the 72 tables | | Equal, except the one added migration row |
| Thread list: 7,010 rows, 23.8 MB, and a digest of the first 200 | | Equal |
| Timeline of the longest thread: 29,620 items, 447 MB, digest of ids and sizes | | Equal |
| The largest handoff row as a resume reads it: 3.7 MB, 22,858 and 22,860 ids | | Equal |
| Handoff projection: 8,202 rows, 1.97 GB | | Equal |
| Event log: 1,202,446 events, last sequence 5,202,485 | | Equal |

One part of AC-05 was not done as written. I did not start a released server on a copy of the real database. Such a server would hold the records of real threads on the same Mac and could try to recover their turns or run its cleanup. The released CLI's read-only queries on a scratch data folder cover the same reads without that risk. A server start on the compacted file belongs to the live run, where it is the app's own database.

Tests in the pull request: 10 for storage, 14 for the copy command, 231 nearby server tests and the update helper's 101 self-tests pass.

## Risks

1. **An older build on a compacted database.** A build without migration 83 opens the file and decodes stored-once events without error, but sees empty id lists in them. Handoff delivery reads the projection, which is full, so nothing changes unless that build rebuilds projections from events. It logs that migration 83 is unknown. After a compaction, do not go back to an older build on that file; go back to the kept original instead.
2. **A missing part stops reads.** If a row of the new table were lost, every read that crosses the event that refers to it fails with the sequence and hash. That is deliberate: no silent empty list. The copy command checks every part before it publishes.
3. **Disk space.** The run needs the output size plus headroom: 31.9 GiB here. The snapshot needs the database size once more if the file system cannot clone.
4. **Downtime.** A live run needs the app stopped for the copy: about 10 minutes for the copy and its checks on this Mac, more on a slower disk.
5. **Growth is not fixed by compaction alone.** Handoff events grew 23 GiB in one month. The new write path stops that for new events; old events stay large until a compaction.
6. **Not covered.** Windows has no check for processes holding the input, so the command refuses there. The handoff projection (1.85 GiB) still stores its lists whole. Each delivery still writes about two events per run that change little.

## Rollback

The input of a compaction is never changed, so it is the rollback.

- Keep the original file (the app database as it was when the app was stopped) beside the new one, under a name with the date, for at least 14 days and until the owner says it can go.
- To go back: stop the app, move the compacted file aside, put the original back under its name, start the app. Events written after the swap exist only in the compacted file, so a rollback after the app has run loses that work unless it is done at once. Decide within the first start: if the app's checks pass, stay; if not, go back before using it.
- Going back needs no particular build: the original has no stored-once events.

## Proposed live steps, for the owner to approve or refuse

Nothing below has been done. Each machine is its own decision.

1. Merge pull request 2246 after review, and let the app update itself to a build that contains it, on every machine that will open the database. From then on new handoff events are small. No existing data changes.
2. On the main development Mac, check free space: at least 35 GiB.
3. Quit Persi on that Mac, and confirm no process has the database open.
4. Run `persi db compact-copy <data folder>/userdata/statev2.sqlite <data folder>/userdata/statev2.compacted.sqlite`. Today the command refuses the live database path by design. For this step it needs either a small approved change (accept the live path when the service is stopped and no process holds the file) or a plain file copy taken while the app is stopped as the input. I recommend the second: it needs no new code.
5. Read the command's last lines: sizes, the checks and "The input was only read".
6. Move the original to `statev2.sqlite.before-compact-<date>` and the compacted file into its place. Remove nothing.
7. Start Persi. Check the thread list, open one long thread, resume one chat that has a handoff.
8. Keep the original for 14 days, then ask the owner before removing it.
9. Other machines: repeat steps 2 to 8 on each, only after the first one has run for a few days.

The alternative is to do nothing after step 1: the database stops growing by about 23 GiB a month, and the 21.9 GiB already used stays.

## Evidence

In the scratch folder: `compact-copy-dry-run.txt`, `compact-copy-run.txt` (every step with its time), `released-reads.sh`, `released-reads-snapshot.txt`, `released-reads-compacted.txt`, and the T-01 files.
