# Verify — 2151-device-pairing-target-isolation

PASS · 2027-01-02T08:12:13.579Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (15s)

```
test_absent_and_idempotent (__main__.SafetyTests.test_absent_and_idempotent) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests.test_dirty_and_untracked_preserved) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests.test_existing_empty_and_atomic_race_preserved) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests.test_final_readback_detects_descendant_and_staging) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests.test_incomplete_runtime_and_release_never_pass) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests.test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests.test_missing_or_diverged_upstream_is_preserved) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests.test_new_and_legacy_clones_fetch_and_track_future_feature) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests.test_offline_bundle_and_bad_digest) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests.test_remote_drift_preserves_old_checkout) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests.test_scoped_transport_preserves_identity_and_rejects_redirects) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests.test_unpushed_commit_preserved) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests.test_unsafe_paths_urls_and_symlinks) ... ok

----------------------------------------------------------------------
Ran 13 tests in 14.713s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.440s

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
Verified by green GitHub CI on anton-abyzov/specwithcode@4b51d649e1b0 (34 passing checks): https://github.com/anton-abyzov/persi/actions/runs/53267293873/job/164960040713
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@4b51d649e1b0 (34 passing checks): https://github.com/anton-abyzov/persi/actions/runs/53267293873/job/164965827457
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Only the requested machine's own focused, visible desktop owner can open an automatic approval dialog. Remote, disconnected, unknown and non-approvable hosts stay quiet even if selected for ordinary alerts. |
| AC-02 | x (tasks) | met | A local prompt stays on its host across remote activity and election changes. Expiry, disconnect, host replacement, loss of focus and failed or superseded reads cannot present a stale request or transfer input. |
| AC-03 | x (tasks) | met | A trusted user can still deliberately review the named remote host in Settings. Later affects only displayed requests on the addressed host, survives refresh according to capability, and never grants or denies access. |
| AC-04 | x (tasks) | met | Repeated Allow, Deny and dismissal gestures cannot issue conflicting writes. Mounted views reconcile a settled answer on that host. A refusal or failure permits recovery without a false success. |
| AC-05 | x (tasks) | met | Only an explicit valid answer on the correct host can admit a waiting key there on retry. Pending, denied, wrong-host and self approvals cannot confer access. A second host requires its own approval. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex-pairing | 71382e5f8. 72 server tests and 8 offline Android transport … |  |
| T-02 | done | codex-pairing | 7c809d2db. 155 web tests in 11 files. Rechecked frozen dial… |  |
| T-03 | done | codex-pairing | 7f6764125. Four scenarios at each revision, masked images, … |  |
| T-04 | done | codex-pairing | 7f6764125. All 23 host tests passed including the remote pr… |  |
| T-05 | done | codex-pairing | 444dc80b6. Four regressions failed before the fix. All 47 h… |  |
| T-06 | done | codex-pairing | 4b51d649e. Both release notes retained. 9 identical files. … |  |

6/6 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
