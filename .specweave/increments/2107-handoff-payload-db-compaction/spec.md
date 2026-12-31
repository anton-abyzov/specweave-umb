# Store handoff payloads once and compact the app database

## Problem

The app's database on the main development Mac was 47 GiB on December 28, 2026 (increment 2102, `reports/baseline-disk-footprint-m5.md`). The 2102 baseline sampled it and estimated that about 25 GiB is the same context handoff payload written again on every `context-handoff.updated` event. That number is an estimate from a sample: no per-table size was read and nothing was compacted. The owner approved preparing the fix as its own increment on December 29, 2026, with these limits: measure on an isolated snapshot first, preserve originals, do not compact a live database, do not delete unrecoverable data, install nothing and change no access. The concrete result comes back to the owner before any such action.

## Scope

In: a measurement of the real saving on a snapshot copy; the code change that stores a handoff payload once; a compaction path that works on a copy, with verification and rollback; a report. Out: compacting or migrating any live database, on any machine; deleting any snapshot or original; the other data folder rules of 2102.

## Acceptance Criteria

- [x] AC-01: A report names every database file the app keeps (path pattern, purpose, size on the measured Mac) and gives, from a `persi db snapshot` copy, the bytes per table or event type, the bytes held by repeated handoff payloads, and the number of distinct payloads.
- [x] AC-02: The report states for each kind of row whether the change retains it, rewrites it or removes it, which reader (projection, replay, export, another machine's sync) uses it, and what could not be recovered after a compaction.
- [x] AC-03: New `context-handoff.updated` events store the payload once and refer to it afterwards. Replay, projections, handoff resume and sync with a machine on the previous version give the same result as before, shown by tests that fail on the current code where behaviour changes. Narrowed on December 29, 2026: sync with a machine on the previous version rests on a reading of the code, not on a test with two versions.
- [x] AC-04: A compaction run on a snapshot copy produces a new file and never writes to its input. The report gives the measured size before and after, the run time, and the free disk space the run needs.
- [x] AC-05: The compacted copy passes `PRAGMA integrity_check` and returns the same result as the uncompacted snapshot for a fixed set of reads (thread list, one long thread's timeline, one handoff resume, row counts per projection) through the released build's read-only CLI on a scratch data folder. Narrowed on December 29, 2026: the original also required the copy to open in an isolated instance of the released server; that server start was not run and is carried by the follow-up below.
- [x] AC-06: The report gives a rollback procedure for a future live run (the file that is kept, how it is put back, how long it is kept) and the risks, and ends with the exact live steps proposed, for the owner to approve or refuse. No live database is changed in this increment.

## Approach

1. **Measure (T-01).** Take a snapshot with `persi db snapshot <file>` into a scratch folder (never open `userdata/statev2.sqlite*` directly). Check free space first: the snapshot is about the size of the database. Read sizes with `dbstat` on the copy, group handoff payloads by hash, and write the inventory. If the measured saving is small (under 5 GiB), stop after the report and recommend closing.
2. **Store once (T-02).** Find where `context-handoff.updated` is appended and what reads the payload. Keep the event contract readable by the previous version, since machines update at different times. New code goes in new modules; several files near there are close to the 1,500-line limit.
3. **Compact a copy (T-03).** Extend the existing path in `apps/server/src/cli/db.ts`, which already makes a clone first. Input is read-only; output is a new file. Refuse to run against a path that a running service has open.
4. **Verify and report (T-04).** Compare the compacted copy with the snapshot using the isolated released-build check (bundled CLI and server on a scratch data folder, headless). Write the report with databases, data retained and removed, measured saving, risks, verification and rollback.

Rejected: `VACUUM` on the live file (needs the service stopped and is not reversible without a backup); deleting old events by age (removes history the owner has not agreed to lose).

Risks: a snapshot of a 47 GiB file needs that much free space twice during compaction; an older app version on another machine must still read new events; dropped duplicate payloads are gone from the compacted file, so the uncompacted file is the only rollback.

## Decisions

### Asked
- D-01 Prepare this as its own increment → yes, measure on an isolated snapshot first, preserve originals, no live compaction, report before any such action (owner, December 29, 2026).
### Defaulted (change any before sw-do)
- D-02 Where the snapshot lives → a scratch folder on the same Mac, kept until the owner decides on the live run.
- D-03 Saving below which the work stops after the report → 5 GiB.
### Open
- D-04 Whether and when to run the compaction on a live database, and on which machines → not decided. Moved unanswered to the follow-up named below; nothing in this increment depends on it.

## Scope narrowed on December 29, 2026

This increment closes on its code-and-test scope: the measurement on a snapshot copy, the store-once change, the copy-only compaction command, and the report. Checked criteria mean exactly that, with these limits.

- For AC-03: replay and projections are covered by tests in pull request 2246 of the app repository. Handoff resume is covered through the handoff projection rows, which those tests show to be byte for byte the same, and by the server tests that already existed; the pull request has no separate resume test. "Sync with a machine on the previous version" is covered by the review's reading of the code (machines never exchange raw event rows; `reports/reviews/review-gemini-4-neon-1.md`), not by a test with two versions.
- For AC-05: no released server was started on the compacted copy, because the copy holds the records of real threads on the same Mac and a server could resume their turns or run its cleanup. `PRAGMA integrity_check` ran inside the copy command. The released 1.3.49 CLI, a build from before the change, ran `quick_check` on both files and read them with equal results; the handoff resume read was the largest handoff projection row. The criterion text above is narrowed to what ran.
- An older build on a database with stored-once events opens it with a warning about unknown migration 83 and reads empty id lists; there is no version guard. A manual downgrade needs the pre-update database backup restored (`reports/compaction-result.md`, Risks and Rollback).

Not run in this increment, by scope and by the owner's limits. None of it is claimed as verified:

- Installing a release that contains pull request 2246 on any machine. Release 1.3.54, published on December 30, 2026 at 00:04 UTC, contains it (its tag `v1.3.54` has `2089c0f303` as an ancestor). No machine was updated to it as part of this increment; the main development Mac ran 1.3.49 when this was written.
- Migration 83 applied by an installed app, on any machine.
- A handoff event written and read back in the new format by an installed app.
- A server start on a compacted database.
- The live compaction and swap on the main development Mac, and its rollback.
- Any other machine's database: none was measured.
- Removing the two kept scratch files (snapshot and compacted copy, 78 GiB) and the two scratch data folders that hold APFS clones of them. The space comes back only when both are removed. They stay until the owner decides.

## Follow-up

Named follow-up: **Live handoff compaction on the main development Mac**. Its draft is `reports/follow-up-live-compaction-draft.md`. It is created as its own increment with `specweave create-increment` when this one closes, because a new increment number must be pushed in the same step. It carries every line of the "not run" list above and the two owner decisions that were asked and not answered: whether to run the compaction on that Mac, and whether the first server start on a compacted database may be the live swap itself.

## Tasks

### T-01 Measure the database on a snapshot copy
- AC: AC-01, AC-02 | Files: [.specweave/increments/2107-handoff-payload-db-compaction/reports/database-inventory.md] | Test: test -s .specweave/increments/2107-handoff-payload-db-compaction/reports/database-inventory.md

### T-02 Store a handoff payload once
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/persistence/contextHandoffPayloadParts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/OrchestrationEventStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/083_ContextHandoffPayloadParts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/ContextHandoffPayloadStorage.test.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/additive_migrations.py] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/persistence/ContextHandoffPayloadStorage.test.ts

### T-03 Compact a copy, never the input
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/cli/db.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/dbCompact.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/dbCompact.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopySchema.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopyVerify.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/liveDatabaseSnapshot.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerSpawnSites.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/dbCompact.test.ts

### T-04 Verify the compacted copy and report
- AC: AC-05, AC-06 | Files: [.specweave/increments/2107-handoff-payload-db-compaction/reports/compaction-result.md] | Test: test -s .specweave/increments/2107-handoff-payload-db-compaction/reports/compaction-result.md
