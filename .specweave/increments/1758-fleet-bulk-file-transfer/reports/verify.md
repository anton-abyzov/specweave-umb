# Verify — 1758-fleet-bulk-file-transfer

PASS · 2026-12-29T08:09:27.269Z · commands from config testing.commands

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
Ran 13 tests in 22.821s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (2s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 1.322s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (1s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.707s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@bb7300517047 (65 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52466825807/job/162335603370
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@bb7300517047 (65 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52466825807/job/162335603370
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A full-access thread can send a nested folder with multi-chunk files. Reject links, protected files and secrets. Never replace a different file. The limits of the single-file path hold for every file of a job: only the grant-holding machine drives it, sources and destinations stay inside the folders the thread and the grant reach, credential and app folders, `.git`, symlinks and secret-like files never move (each is counted as skipped with its reason), a chosen destination needs a full-access thread and a full-access grant of the owner's own machine, and a machine on an older version answers with "update it". |
| AC-02 | x (tasks) | mixed | Repeating a transfer verifies completed files by SHA-256 and sends missing files. Demonstrate interruption and integrity with synthetic data on two machines through Persi. |
| AC-03 | x (tasks) | met | `studio_file_transfer` with a folder path, in either direction, copies every regular file under it to `destinationPath/<relative path>` (or a new inbox folder), creates the folders, and ends with `status: "done"` and counts of files and bytes copied, already there, skipped and failed. A single file over 4 GB moves the same way. |
| AC-04 | x (tasks) | met | Every file is published only after the receiving machine's SHA-256 of what it wrote equals the SHA-256 of the source file; a mismatch keeps nothing under the final name and marks that file failed. A file whose size or modification time changed during the job is failed, not copied half old. |
| AC-05 | x (tasks) | met | Nothing is overwritten. A destination file that already exists with the same size and SHA-256 counts as already there; one that differs is reported as a conflict and left alone. |
| AC-06 | x (tasks) | met | A job survives a dropped link and a restart of either machine: calling again with the same `transferId`, or the same arguments, continues it, sends no file that is already verified, and continues a partly received file from its last saved piece. Partial data waits beside the final name on the destination volume, never on the internal disk for a path on another volume, and is removed when the job is finished or abandoned. |
| AC-07 | x (tasks) | met | A running job reports `filesDone`, `filesTotal`, `bytesDone`, `bytesTotal`, `bytesPerSecond` and the file in flight; a finished or interrupted one lists up to 20 failures and skips with their reasons. |
| AC-09 | x (tasks) | met | The `studio_file_transfer` description and the shipped orchestration instructions say that folders and large files go through it, how to continue a job, and that a folder outside the project (an external drive included) is reached by the owner adding it under the project's folders, never by SSH or an OS sharing setting. Settings search for "copy files", "move files to another machine", "external drive", "transfer folder" and "big file" returns the Machines row first, and the 1670 queries keep their first row. |

### Accepted skips (not verified)

- AC-02 check `two-machine-interruption` — No link was dropped between two real machines during the copy. Automated tests cover a dropped link, a restart and the resume. Not run on real machines, not verified there.. Accepted by Anton, general direction relayed December 29, 2026; clause picked by the agent that fixed 1758 at 2026-12-29T06:21:54.662Z; authorization: Anton adds: see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog (relayed by the M5 project coordinator, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T06:21:54.666Z)

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-02 | done | claude@anton-m5max-proled | reports/fleet-proof.md: M5 to m4, 308 of 308 files, SHA-256… |  |
| T-03 | done | codex@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-04 | done | codex@antons-macbook-m4max | PR #1625 at 0edc4f118707c06d7d500e4889fc47082bebbda6 merged… |  |
| T-05 | done | codex@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-06 | done | codex@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-07 | done | codex@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-… |  |
| T-08 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |

8/8 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
