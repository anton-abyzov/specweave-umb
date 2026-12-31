# Live handoff compaction on the main development Mac

## Problem

Increment 2107 shipped the code that stores a handoff event's id lists once, and a command that compacts a copy of the app database. On a snapshot copy of the main development Mac's database the compacted file was 28.05 GiB against 49.95 GiB. The live database is unchanged and still holds the repeated lists, which grew by about 23 GiB a month. Nothing from 2107 was checked on an installed app: its tests ran in a checkout only.

Follow-up of 2107. Its report is `.specweave/increments/2107-handoff-payload-db-compaction/reports/compaction-result.md`, with the proposed live steps, risks and rollback.

## Scope

In: on the main development Mac, confirm the installed app runs a release with the 2107 change and applied migration 83; confirm it writes and reads a handoff event in the new format; a server start on a compacted database; the live compaction and swap with a rehearsed rollback; removal of the kept scratch files once the owner agrees. Out: other machines' databases (measure first, each machine its own decision); storing the handoff projection's lists once; a version guard against older builds.

Nothing in this increment starts before the owner answers D-01 and D-02. It changes a live database, so every live step needs the owner's word.

## Acceptance Criteria

- [ ] AC-01: The main development Mac runs a release that contains pull request 2246 of the app repository (`2089c0f303`; release 1.3.54 or newer), and its database lists migration 83 as applied. Shown with `persi db query`, not by opening the file.
- [ ] AC-02: A handoff event written by that installed app is stored in the new format (lists in the side table, a reference in the event) and the thread it belongs to resumes from it with the same content.
- [ ] AC-03: The owner's answers to D-01 and D-02 are recorded under Decisions before any live step runs.
- [ ] AC-04: The live compaction runs by the steps in 2107's report: app stopped, snapshot, `persi db compact-copy`, the command's own checks read and saved, swap, original kept under a new name. Free space before and after and the downtime are recorded.
- [ ] AC-05: After the swap the app starts on the compacted database, and a fixed set of reads (thread list, one long thread's timeline, one handoff resume, row counts per projection) matches the same reads taken before the swap.
- [ ] AC-06: The rollback is rehearsed or exercised once and its time recorded: the kept original is put back and the app starts on it.
- [ ] AC-07: The kept scratch files of 2107 (snapshot and compacted copy, 78 GiB) and the two scratch data folders holding APFS clones of them are removed only after the owner agrees, and the space that came back is recorded.

## Approach

Follow "Proposed live steps" in 2107's `reports/compaction-result.md`. The run needs about 25 minutes with the app stopped and at least 85 GiB free on the Mac's disk: about 50 for the snapshot and 32 for the copy. The Mac had far less than that free at the end of December 2026, so space comes first: the 78 GiB of kept files return only when the files and their clone folders are both removed.

Risks carried from 2107: an older build that opens a database with stored-once events warns about unknown migration 83 and reads empty id lists, and nothing stops it; a manual downgrade needs the pre-update backup. A server started on a copy of a real database could resume real turns, which is why 2107 did not start one.

## Decisions

### Asked
- none answered yet
### Defaulted (change any before sw-do)
- none
### Open
- D-01: Run the compaction on the main development Mac once a release with pull request 2246 is installed there? It needs about 25 minutes with the app stopped and 85 GiB free, so the kept scratch files and their clone folders (78 GiB) would be removed first. Asked on December 29, 2026 in 2107, not answered.
- D-02: May the first server start on a compacted database be the live swap itself, with the renamed original kept for rollback? The alternative is a server start on a throwaway copy first, which risks resuming real turns. Asked on December 29, 2026 in 2107, not answered.

## Tasks

### T-01 Confirm the installed release and migration 83
- AC: AC-01 | Files: .specweave/increments/2131-live-handoff-compaction/reports/installed-app.md | Test: `persi --version` and a `persi db query` on the migrations table, output saved in the report

### T-02 Confirm a new-format handoff event from the installed app
- AC: AC-02 | Files: .specweave/increments/2131-live-handoff-compaction/reports/installed-app.md | Test: `persi db query` for the newest `context-handoff.updated` event and its side-table rows, then resume that thread

### T-03 Record the owner's two decisions
- AC: AC-03 | Files: .specweave/increments/2131-live-handoff-compaction/spec.md | Test: both decisions appear under "Asked" with the owner's answer and date

### T-04 Free the space, then run the live compaction and swap
- AC: AC-04, AC-07 | Files: .specweave/increments/2131-live-handoff-compaction/reports/live-run.md | Test: the command's last lines (sizes, checks, "The input was only read") and `df` before and after, saved in the report

### T-05 Start on the compacted database and compare reads
- AC: AC-05 | Files: .specweave/increments/2131-live-handoff-compaction/reports/live-run.md | Test: the fixed reads before and after the swap, compared line by line

### T-06 Rehearse the rollback
- AC: AC-06 | Files: .specweave/increments/2131-live-handoff-compaction/reports/live-run.md | Test: the original put back, the app started on it, the time recorded
