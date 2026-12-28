# Verify — 1511-anymodel-referrals-reach-the-specwithcode-download

PASS · 2026-12-28T23:55:33.796Z · commands from config testing.commands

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
Ran 13 tests in 2.199s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.165s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.026s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specweave (config testing.ownerCommands)
### `npm run test:unit:fast` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specweave@b02b47c83889 (26 passing checks): https://github.com/anton-abyzov/specweave/actions/runs/52409256649/job/162116912199
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@4d1c746ea044 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52411416248/job/162127269568
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@4d1c746ea044 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52411416248/job/162127269568
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | `parseSiteEvent` accepts `{"v":1,"event":"referral_landing","platform":"other","source":"anymodel","page":"/code/"}`. It keeps a `source` of up to 32 characters matching `[a-z0-9._-]`, lowercased, and drops any other `source` value without rejecting the event. Existing events parse exactly as before. |
| AC-02 | x | met | The relay logs `source` on the `site_event` line when it is present. `docs/operations/relay-observability.md` lists the new event and field. |
| AC-03 | x | met | (Measured. Its live requirement was retired by 1512 on December 19, 2026; the owner settled this on December 28, 2026. See Current disposition.) On spec-weave.com, opening `/code/?utm_source=anymodel` sends one `referral_landing` with `source: "anymodel"`. Its later `download_click`, after moving to `/code/download/` within the same page session, carries `source: "anymodel"`. Without `utm_source`, the events are byte-for-byte as before. Do Not Track still suppresses every send. |
| AC-04 | x | met | The privacy page's description of site events mentions the campaign tag from the link followed (`utm_source`), and says it is not stored in the browser. |
| AC-05 | x | met | The relay deployed from `main` accepts the new event, shown by a live `wrangler tail` line with `source: "anymodel"` from a headless visit. A collector on M5 has recorded `site_event` lines for 7 days to `~/.specwithcode/m5/evidence/anymodel-funnel/`, and `count.sh` prints per-day totals of `referral_landing` and `download_click` by source. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | specwithcode PR #1001 merged as 53d30883e (commit 149a33186… |  |
| T-02 | done | claude@antonm5axproled | specweave PR #2329 merged as 8a6c149fc (commits 008b5adb9, … |  |
| T-03 | done | codex@antonm5axproled | bash ~/.specwithcode/m5/evidence/anymodel-funnel/count.sh →… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
