# Verify — 1558-full-reset-reminders-at-2-days-and-1-day-on-desktop-and-phone-with-a-use-it-hint

PASS · 2026-12-28T17:23:36.478Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (3s)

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
Ran 13 tests in 2.720s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.174s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.041s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@0c5a32ebda3d (46 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52344932012/job/161903317443
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@0c5a32ebda3d (46 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52344932012/job/161903317443
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A pure schedule names, for each available full-reset credit, the stage due now: `48h` from 48 h before expiry, `24h` from 24 h before expiry, nothing in the last hour or after expiry. A credit first seen inside 24 h gets only the `24h` stage. Redeemed, expired and non-full-reset credits never get a stage. |
| AC-02 | x (tasks) | met | The hint reads facts only. With weekly use at or above 20% and the weekly window resetting after the credit expires, it says the credit expires before the weekly reset and that using it refills the limit now. With weekly use under 20%, or when the weekly window resets before the credit expires, it says the credit can be kept or will expire unused only if not needed. With no weekly reading it says nothing. |
| AC-03 | x (tasks) | met | The server runs the schedule on every provider snapshot change and once a minute, with no client connected, honouring `quotaAlertsEnabled`. Each `(account, credit id, stage)` is sent at most once per machine, recorded in `<stateDir>/full-reset-reminders.json`, which survives a restart. |
| AC-04 | x (tasks) | met | Each due stage is published to the relay as an environment-signed notice. The relay sends one APNs alert per notice id per user to the user's iOS devices that have notifications on, even when three machines on one account publish the same notice. Title and body are capped and never contain the account email. The push carries no redeem action. |
| AC-05 | x (tasks) | met | The app shows one desktop notification per credit and stage (`48h`, `24h`) with the same wording and hint, from the machine that speaks for the account, and the Usage banner shows the hint next to the existing confirmed Use reset button. The old single `full-reset\|<id>` notice no longer fires a third notification. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@minisforum#c9f9bd5929db | PR #2182, merge 0c5a32ebd. Under 20% weekly use the reminde… |  |
| T-02 | done | claude@minisforum#c9f9bd5929db | PR #1050, merge 396d347d3e. Relay deploy run 46197994925 su… |  |
| T-03 | done | claude@minisforum#c9f9bd5929db | PR #2182, merge 0c5a32ebd. A due reminder with a balance ov… |  |
| T-04 | done | claude@minisforum#c9f9bd5929db | PR #1050, merge 396d347d3e. resetExpiry.test.tsx proves one… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
