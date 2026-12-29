# Verify — 2107-library-review-followups

PASS · 2026-12-29T06:39:17.830Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (2s)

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
Ran 13 tests in 2.290s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.151s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.035s

OK
recorded
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm test` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi-site@5c46ad383648 (1 passing check): https://github.com/anton-abyzov/persi-site/actions/runs/52460284940/job/162287259953
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run lint` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi-site@5c46ad383648 (1 passing check): https://github.com/anton-abyzov/persi-site/actions/runs/52460284940/job/162287259953
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run build` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi-site@5c46ad383648 (1 passing check): https://github.com/anton-abyzov/persi-site/actions/runs/52460284940/job/162287259953
```

- Working directory: repositories/anton-abyzov/specweave (config testing.ownerCommands)
### `npm run test:unit:fast` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specweave@6b301013b228 (11 passing checks): https://github.com/anton-abyzov/specweave/actions/runs/52456904719/job/162278849431
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@eb85eef86924 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52459632865/job/162300376879
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@eb85eef86924 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52459632865/job/162300376879
```

## Acceptance criteria

3/3 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | The guides, index and catalog reflect the current Mac defaults, phone onboarding, machine setup and sharing controls. Guide links resolve. |
| AC-02 | x (tasks) | met | A green proof links to a successful required job or status when available and otherwise to the commit checks. Unrelated or skipped jobs never supply the link. Failures, pending jobs and missing required coverage still reject proof. |
| AC-03 | x (tasks) | met | The site's generated guide data reproduces the corrected app source at the recorded revision. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@minisforum#ad586aa7f6c0 | node repositories/anton-abyzov/specwithcode/scripts/library… |  |
| T-02 | done | codex@minisforum#ad586aa7f6c0 | gh api repos/anton-abyzov/specweave/actions/jobs/1622762320… |  |
| T-03 | done | codex@minisforum#ad586aa7f6c0 | node repositories/anton-abyzov/persi-site/scripts/sync-docs… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
