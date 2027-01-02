# Verify — 1754-safeguard-refusal-not-blocking

PASS · 2026-12-27T18:05:09.081Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (7s)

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
Ran 13 tests in 7.412s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.278s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.075s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@1a1e091421a6 (35 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52147577499/job/161253872018
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@1a1e091421a6 (35 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52147577499/job/161253872018
```

## Acceptance criteria

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | A Claude turn whose latest top-level assistant frame has `stop_reason` `refusal` fails with class `provider_error`, code `safeguard_refusal`, `retryable: false` and the declined-message sentence, not "Claude gave up after repeated API errors." |
| AC-02 | x | met | A failure with that code is not continuable (`isContinuableProviderFailure` is false, so no "Continue where you left off" replay), and the Auto routing escalation does not resend the task on another model. |
| AC-03 | x | met | The status page does not count a thread whose latest failure is a safeguard refusal as a provider error. |
| AC-04 | x | met | When any earlier run on the provider thread's current native session ended in a safeguard refusal, the next turn opens a fresh native session, and the history handed to that provider thread leaves out its declined runs. Refusals stored before this change (code `api_error` beside the CLI's refusal sentence) are read the same way. Earlier history stays, and nothing is deleted from the app's records. |
| AC-05 | x | met | The coordinator card for this failure leads with "The model declined this message.", offers no retry of the declined message, and still offers Switch model. |
| AC-06 | x | met | The `cyber-security` coordinator on M5 answers again with its history intact. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2126 merged a… |  |
| T-02 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2126 merged a… |  |
| T-03 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2126 merged a… |  |
| T-04 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2126 merged a… |  |
| T-05 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2126 merged a… |  |
| T-06 | done | claude@anton-m5max-proled | db query on December 27, 2026: 11 runs completed since Dece… |  |

6/6 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
