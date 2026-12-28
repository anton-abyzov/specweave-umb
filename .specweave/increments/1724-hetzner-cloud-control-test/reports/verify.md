# Verify — 1724-hetzner-cloud-control-test

PASS · 2026-12-28T15:28:19.234Z · commands from config testing.commands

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
Ran 13 tests in 11.644s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.510s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.097s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by checks-run receipt 377464c15cdd897068a0b975e0db917a8a79701b.json on clean HEAD 377464c15cdd
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@377464c15cdd (47 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52317162111/job/161803141232
```

- Working directory: . (explicit)
### `test -s .specweave/increments/1724-hetzner-cloud-control-test/reports/findings.md` → exit 0 (0s)

```
(no output)
```

- Working directory: . (explicit)
### `test -s .specweave/increments/1724-hetzner-cloud-control-test/reports/live.md` → exit 0 (0s)

```
(no output)
```

- Working directory: . (explicit)
### `grep -q 'contains PR 1516' /Users/anton/.specwithcode/m4/scratch/2026-12-28-1724-close/run.out && grep -q 'Test Files  87 passed (87)' /Users/anton/.specwithcode/m4/scratch/2026-12-28-1724-close/run.out && grep -q 'exit 0' ~/.specwithcode/m4/scratch/2026-12-28-1724-close/run.err` → exit 0 (0s)

```
(no output)
```

- Working directory: . (explicit)
### `git -C repositories/anton-abyzov/specwithcode merge-base --is-ancestor 099df1757 origin/main` → exit 0 (0s)

```
(no output)
```

## Acceptance criteria

7/7 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | Document provisioning, transport, credential locations and controller trust with source evidence. |
| AC-02 | x | met | Record a real server, successful pairing, the EasyChamp Claude thread result and a separate control receipt from each controller. |
| AC-03 | x | met | Compare provider reach, API, regions and prices and evaluate generic VPS support. |
| AC-04 | x | met | Obtain Anton’s keep or delete decision after the live test. |
| AC-05 | x | met | A cloud VM joins the fleet on any offered size (2 GB floor), joins after a wake if it never joined, and retries its invitation. |
| AC-06 | x | met | A VM that joins allows the creating machine's workers with no code or click; failures keep it running and retry every minute. |
| AC-07 | x | met | On a machine with no desktop app, the managing machine's fleet key may approve a device code (approve only), so M5 can open the VM, sign in to Claude there and share it (Anton approved this rule on December 10, 2026). |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | reports/findings.md design and provider comparison HEAD 5fc… |  |
| T-02 | done | claude@anton-m5max-proled | reports/live.md through 096f50b2e: M5 and m4 threads OK, ow… |  |
| T-03 | done | claude@anton-m5max-proled | PR 1516 merged 099df1757, CI 25 green on 684925ac0; reports… |  |
| T-04 | done | claude@anton-m5max-proled | PR 1516 merged 099df1757; live approve 06:09:33 UTC Dec 11 … |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
