# Verify — 1073-show-only-active-projects-in-pickers

PASS · 2026-12-13T10:48:26.352Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (17s)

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
Ran 13 tests in 16.879s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.640s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.135s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by checks-run receipt checks-7fb339ae8.json on clean HEAD 7fb339ae80a8
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (3072s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/6t/17b25tcj3mg9mwb5pr4m90xr0000gn/T/tmp.84wO1AVvtI

Running the server suite as 6 shards; logs in /var/folders/6t/17b25tcj3mg9mwb5pr4m90xr0000gn/T/tmp.84wO1AVvtI
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       629.2    274    3164        0
2      0      1076.7    287    4139        0
3      0      1294.8    288    3641        0
4      0       847.3    288    3981        0
5      0       900.2    289    3753        0
6      0      1147.3    290    3743        0
Server shards: passed in 3071.3s
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Every ordinary picker offers only active, non-archived, non-automated, non-scratch projects. Code Review is covered. |
| AC-02 | x (tasks) | met | Persisted/deep-linked excluded selections are unavailable and cannot route new work. The selected excluded project remains visible as unavailable; explicit management remains functional. |
| AC-03 | x (tasks) | met | Distinct environment/project identities remain distinct, including same-name and same-remote registrations, with useful machine labels. |
| AC-04 | x (tasks) | met | Tests cover explicit/inferred automation, archive, scratch, eligible personal/code kinds, missing metadata, mixed groups, classification changes, stale/deleted selections and every audited surface. Responsive headless screenshots verify real controls. |
| AC-05 | x (tasks) | met | Pushed exact head passes fresh-context review and required CI; the existing sole release owner coordinates merge, deployment and actual installed acceptance. Receipts distinguish each gate. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@antons-macbook-m4max | Audited exact source, v1.0.76/v1.0.77 helpers, installed1.0… |  |
| T-02 | done | codex@antons-macbook-m4max | 8523e1732221e5fdd2a52c16ce1585ed46eb5f5b;234 focused tests … |  |
| T-03 | done | codex@antons-macbook-m4max | 8523e1732221e5fdd2a52c16ce1585ed46eb5f5b;234 tests, apps/we… |  |
| T-04 | done | codex@antons-macbook-m4max | PR710 merged d582aa8fb6147f3f8c007a8d3ca75d51c258619d at R4… |  |
| T-05 | done | codex@antons-macbook-m4max | Installed1.0.85 d9a2e72ce34f:10 actual installed-bundle hea… |  |
| T-06 | done | codex@antons-macbook-m4max | 6932fc3fc5f1f30004ad4fb4b50f398a83731a10;17 native selectio… |  |
| T-07 | done | codex@antons-macbook-m4max | 627a3dc962db8b705345c3a90e2768911ff91b87;253 focused tests,… |  |
| T-08 | done | codex@antons-macbook-m4max | 20d0eee6c28865976eafea559f435d128879eab9;258 focused tests,… |  |
| T-09 | done | codex@antons-macbook-m4max | App head 5b4726daed: all 258 focused tests across 17 files … |  |
| T-10 | done | codex@antons-macbook-m4max | App head a10974456f93dcbfc74bf430a265305cf040c96d: 83 focus… |  |
| T-11 | done | codex@macbookpro-685 | cd '/Users/antonabyzov/.specwithcode/m1/worktrees/specweave… |  |

11/11 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
