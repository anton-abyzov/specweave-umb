# Verify — 2102-faster-install-smaller-footprint

PASS · 2026-12-29T09:00:10.932Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (12s)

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
Ran 13 tests in 12.063s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.331s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.087s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@ae5ad315cd32 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52484380028/job/162373804220
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@ae5ad315cd32 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52484380028/job/162373804220
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | The baseline per OS (download size, installed size, update bytes, update time, data folder size) is recorded in four reports under `reports/`, each with the commands used. |
| AC-02 | x | met | (was AC-02) The desktop build and the server bundle print the size of every artifact and its unpacked tree on every platform leg. An entry more than 3 % over a checked-in baseline fails a pull request build and is a warning in any other build (D-07). (was AC-06) Every update writes one record (from and to version, bytes downloaded, full or differential, and the time of each phase: download, verify, stop of running work, swap, backend ready, window ready) to a file that keeps the last 50 updates, on macOS, Windows and Linux. |
| AC-03 | x | met | (was AC-03) The macOS and Linux server tarballs are at most 90 MB to download (168.5 MB today) and at most 260 MB unpacked (561 MB today), with no `.map` file and no native module for another platform, and `verify-bundle` and the CLI smoke test pass. (was AC-04) Against 1.3.49, the macOS DMG is at most 200 MB and the installed app at most 475 MB; the Windows x64 installer and the Linux amd64 deb are each at least 8 MB smaller, counting the Windows files shipped three times (about 9 MB installed) and the unused musl or gnu library on Linux (11.5 MB installed); the built-app checks and the desktop smoke test pass on every platform. |
| AC-04 | x | met | (was AC-05) On macOS an update between adjacent releases downloads at most 45 % of the zip's bytes, the updater cache holds at most one base zip, a missing or corrupt base falls back to a full download, and a newer download replaces an older one that was never installed. A test drives the real `MacUpdater` against a local HTTP server with two zips and their blockmaps and counts the bytes served. |
| AC-05 | x | met | (was AC-07) After the person confirms Restart, stopping running work is bounded by the interactive budget (15 s deadline; 29.2 s median on M5 today under the 70 s default budget) in a test with 5 running turns and 3 terminals, every stopped run continues after the restart, and nothing is stopped before the person confirms. (was AC-08) CI measures and prints the update time for the Windows installer, the AppImage on x64 and the deb on arm64, next to the existing deb x64 proof, without making release jobs required that were not required before. The deb uses zstd if the packager supports it and the measured install is faster; otherwise the reason is recorded under Decisions. |
| AC-06 | x | met | (was AC-09) The report names, from M5's server trace, why the existing 3-day dependency prune removed nothing, and the rule is widened only where that reason is not a safety check. `node_modules` and generated output already on the `worktreeGeneratedOutput` allowlist are removed from a worktree idle for 3 days through the existing staged removal (open-file check, snapshot check, no link out, secret and nested-repository walk, media keeps the folder). The chat idle check stays (no run, pending question, approval, background task or queued turn), and a change to the Git index or HEAD restarts the 3 days. `build/` and `out/` are never removed wholesale. Tracked and untracked non-ignored files are never touched. A dry run on M5 lists at least 100 GiB apparent, and the free-space change is measured on one worktree. (was AC-10) Folders in `worktrees/` without `.git` lose only `node_modules` that pass the same staged verification, and only when no nested repository in the folder has changes or unpushed commits. What remains is offered in Settings > Machines > Storage > Reclaim, never deleted without consent. A resumed chat whose dependencies were removed is told to reinstall them. |
| AC-07 | x | met | (was AC-11) Scratch retention and the dependency prune cover every machine scratch root (`<machine>/scratch`) as well as `scratch`, with the existing owner, process, media and Git checks. (was AC-12) Checks copies idle for 14 days are removed (`persi checks copy` recreates them) and new copies share Git objects with their source repository; settled transfers older than 7 days are removed only when the file is confirmed at the destination and no open thread or resumable handoff refers to it; old `tools/` versions, update zips in `backups/desktop-app-updates` and leftover `review-*` temp folders older than 7 days are removed when no process uses them. |
| AC-08 | x | met | (was AC-13) Each cleanup pass records what it removed and its apparent bytes, labelled as apparent, and Storage shows the total over the last 30 days. Real reclaimed space is measured once, as the free-space change of a controlled run on M5, for the final report. (was AC-14) The final report gives before and after numbers per OS for download size, installed size, update bytes and update time, and the disk space reclaimed on M5. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | test -s .specweave/increments/2100-faster-install-smaller-f… |  |
| T-02 | done | claude@anton-m5max-proled | PR 2200 merged; CI printed sizes on macOS, Windows and Linu… |  |
| T-03 | done | claude@anton-m5max-proled | PR 2200 merged; updateTimingRecord.test.ts 19 passed; Gemin… |  |
| T-04 | done | claude@anton-m5max-proled | PR 2202 open, CI green (53 checks) on 0b4a909159, commit 12… |  |
| T-05 | done | claude@anton-m5max-proled | PR 2202 open, CI green on 0b4a909159, commit fd29e806bd. Lo… |  |
| T-06 | done | claude@anton-m5max-proled | PR 2202 open, CI green on 0b4a909159, commit 38638e9986. Lo… |  |
| T-07 | done | claude@anton-m5max-proled | PR 2202 open, CI green on 0b4a909159, commit 1d913fc1ea. In… |  |
| T-08 | done | claude@anton-m5max-proled | PR 2202 open, CI green on 0b4a909159, commit 25610eefe0. 5 … |  |
| T-09 | done | claude@anton-m5max-proled | PR 2202 open, CI green on 0b4a909159, commit 6b07a224ef. Ne… |  |
| T-10 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2201, 45 chec… |  |
| T-11 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2201, 45 chec… |  |
| T-12 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2201, 45 chec… |  |
| T-13 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2201, 45 chec… |  |
| T-14 | done | claude@anton-m5max-proled | reports/before-after.md: 1.3.49 against 1.3.51 per OS, down… |  |
| T-15 | skipped | claude@anton-m5max-proled |  | The legacy helper still runs Live Control and the project c… |

14/15 done · 1 skipped · 0 claimed · 0 blocked · 0 stale · 0 open

### Skipped

- T-15 — The legacy helper still runs Live Control and the project call display, so it stays. (claude@anton-m5max-proled)
