# Verify — 2107-handoff-payload-db-compaction

PASS · 2026-12-31T03:49:43.109Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (23s)

```
test_absent_and_idempotent (__main__.SafetyTests) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests) ... ok

----------------------------------------------------------------------
Ran 13 tests in 23.209s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.454s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.130s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by checks-run receipt b710b8f764f1b93598d774f5aab106449bcd3cef.json on clean HEAD b710b8f764f1
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by checks-run receipt b710b8f764f1b93598d774f5aab106449bcd3cef.json on clean HEAD b710b8f764f1
```

## Acceptance criteria

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | A report names every database file the app keeps (path pattern, purpose, size on the measured Mac) and gives, from a `persi db snapshot` copy, the bytes per table or event type, the bytes held by repeated handoff payloads, and the number of distinct payloads. |
| AC-02 | x | met | The report states for each kind of row whether the change retains it, rewrites it or removes it, which reader (projection, replay, export, another machine's sync) uses it, and what could not be recovered after a compaction. |
| AC-03 | x | met | New `context-handoff.updated` events store the payload once and refer to it afterwards. Replay, projections, handoff resume and sync with a machine on the previous version give the same result as before, shown by tests that fail on the current code where behaviour changes. Narrowed on December 29, 2026: sync with a machine on the previous version rests on a reading of the code, not on a test with two versions. |
| AC-04 | x | met | A compaction run on a snapshot copy produces a new file and never writes to its input. The report gives the measured size before and after, the run time, and the free disk space the run needs. |
| AC-05 | x | met | The compacted copy passes `PRAGMA integrity_check` and returns the same result as the uncompacted snapshot for a fixed set of reads (thread list, one long thread's timeline, one handoff resume, row counts per projection) through the released build's read-only CLI on a scratch data folder. Narrowed on December 29, 2026: the original also required the copy to open in an isolated instance of the released server; that server start was not run and is carried by the follow-up below. |
| AC-06 | x | met | The report gives a rollback procedure for a future live run (the file that is kept, how it is put back, how long it is kept) and the risks, and ends with the exact live steps proposed, for the owner to approve or refuse. No live database is changed in this increment. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | Snapshot of the M5 database taken with `persi db snapshot` … |  |
| T-02 | done | claude@anton-m5max-proled | PR anton-abyzov/persi#2246 at `1598209277`, PR Gate green (… |  |
| T-03 | done | claude@anton-m5max-proled | PR anton-abyzov/persi#2246 at `1598209277`, PR Gate green. … |  |
| T-04 | done | claude@anton-m5max-proled | Compacted a snapshot copy only: 49.95 GiB to 28.05 GiB, 21.… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
