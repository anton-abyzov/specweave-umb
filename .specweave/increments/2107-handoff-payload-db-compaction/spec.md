# Store handoff payloads once and compact the app database

## Problem

The app's database on the main development Mac was 47 GiB on December 28, 2026 (increment 2102, `reports/baseline-disk-footprint-m5.md`). The 2102 baseline sampled it and estimated that about 25 GiB is the same context handoff payload written again on every `context-handoff.updated` event. That number is an estimate from a sample: no per-table size was read and nothing was compacted. The owner approved preparing the fix as its own increment on December 29, 2026, with these limits: measure on an isolated snapshot first, preserve originals, do not compact a live database, do not delete unrecoverable data, install nothing and change no access. The concrete result comes back to the owner before any such action.

## Scope

In: a measurement of the real saving on a snapshot copy; the code change that stores a handoff payload once; a compaction path that works on a copy, with verification and rollback; a report. Out: compacting or migrating any live database, on any machine; deleting any snapshot or original; the other data folder rules of 2102.

## Acceptance Criteria

- [ ] AC-01: A report names every database file the app keeps (path pattern, purpose, size on the measured Mac) and gives, from a `persi db snapshot` copy, the bytes per table or event type, the bytes held by repeated handoff payloads, and the number of distinct payloads.
- [ ] AC-02: The report states for each kind of row whether the change retains it, rewrites it or removes it, which reader (projection, replay, export, another machine's sync) uses it, and what could not be recovered after a compaction.
- [ ] AC-03: New `context-handoff.updated` events store the payload once and refer to it afterwards. Replay, projections, handoff resume and sync with a machine on the previous version give the same result as before, shown by tests that fail on the current code where behaviour changes.
- [ ] AC-04: A compaction run on a snapshot copy produces a new file and never writes to its input. The report gives the measured size before and after, the run time, and the free disk space the run needs.
- [ ] AC-05: The compacted copy passes `PRAGMA integrity_check`, opens in an isolated instance of the released server on a scratch data folder, and returns the same result as the uncompacted snapshot for a fixed set of reads (thread list, one long thread's timeline, one handoff resume, row counts per projection).
- [ ] AC-06: The report gives a rollback procedure for a future live run (the file that is kept, how it is put back, how long it is kept) and the risks, and ends with the exact live steps proposed, for the owner to approve or refuse. No live database is changed in this increment.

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
- D-04 Whether and when to run the compaction on a live database, and on which machines. For the owner, after the report.

## Tasks

### T-01 Measure the database on a snapshot copy
- AC: AC-01, AC-02 | Files: [.specweave/increments/2107-handoff-payload-db-compaction/reports/database-inventory.md] | Test: test -s .specweave/increments/2107-handoff-payload-db-compaction/reports/database-inventory.md

### T-02 Store a handoff payload once
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/persistence/contextHandoffPayloadParts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/OrchestrationEventStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/083_ContextHandoffPayloadParts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/ContextHandoffPayloadStorage.test.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/additive_migrations.py] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/persistence/ContextHandoffPayloadStorage.test.ts

### T-03 Compact a copy, never the input
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/cli/db.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/dbCompact.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/dbCompact.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopySchema.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopyVerify.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/liveDatabaseSnapshot.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerSpawnSites.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/dbCompact.test.ts

### T-04 Verify the compacted copy and report
- AC: AC-05, AC-06 | Files: [.specweave/increments/2107-handoff-payload-db-compaction/reports/compaction-result.md] | Test: test -s .specweave/increments/2107-handoff-payload-db-compaction/reports/compaction-result.md
