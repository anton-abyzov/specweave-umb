# Verify — 2112-anymodel-dev-comparison-app

PASS · 2026-12-29T15:17:51.635Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (8s)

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
Ran 13 tests in 8.171s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.342s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.088s

OK
recorded
```

- Working directory: . (explicit)
### `npm --prefix apps/anymodel-dev test` → exit 0 (15s)

```
ok 12 - keyboard-only comparison, including a long answer and no consent to a model download
  ---
  duration_ms: 292.802125
  type: 'test'
  ...
# Subtest: a partial paid response does not retry, echo an upstream failure or hide the valid answer
ok 13 - a partial paid response does not retry, echo an upstream failure or hide the valid answer
  ---
  duration_ms: 329.05
  type: 'test'
  ...
# Subtest: guest history survives a trip to the calculator without putting a prompt in the address
ok 14 - guest history survives a trip to the calculator without putting a prompt in the address
  ---
  duration_ms: 320.012042
  type: 'test'
  ...
# Subtest: the public guest preview has no login bypass or provider grant
ok 15 - the public guest preview has no login bypass or provider grant
  ---
  duration_ms: 431.747291
  type: 'test'
  ...
# Subtest: a billed partial reply stays copyable, with the route limit explained and no automatic retry
ok 16 - a billed partial reply stays copyable, with the route limit explained and no automatic retry
  ---
  duration_ms: 301.129083
  type: 'test'
  ...
# Subtest: closing a delayed cloud save never marks a different verdict saved
ok 17 - closing a delayed cloud save never marks a different verdict saved
  ---
  duration_ms: 518.120958
  type: 'test'
  ...
# Subtest: a malformed sign-in destination is never opened
ok 18 - a malformed sign-in destination is never opened
  ---
  duration_ms: 179.39775
  type: 'test'
  ...
1..18
# tests 18
# suites 0
# pass 18
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11973.30175
```

- Working directory: . (explicit)
### `npm --prefix apps/anymodel-dev run proof:accessibility` → exit 0 (17s)

```

> proof:accessibility
> npm run build && node checks/accessibility.mjs


> build
> node bin/build.mjs

Built 10 public pages and 4 recorded tasks.
72 states, 0 with violations
```

## Acceptance criteria

7/7 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A decision brief distinguishes observed prices, UX, acquisition and infrastructure from unproven traffic, supplier economics and legal assumptions. It compares a gateway, a redirect and an independent tool with measurable launch criteria. |
| AC-02 | x (tasks) | met | A visitor can compare two distinct real models on the same prompt without an account or hosted inference charges. They can see download requirements first, cancel, recover from partial failure and compare supplied answers without downloading weights. |
| AC-03 | x (tasks) | met | Optional external requests use a visitor's own API access with clear billing and consent. Keys go only to the selected provider, never to our server, saved records, reports or URLs. |
| AC-04 | x (tasks) | met | A visitor can grade answers blind, reveal identities and timings, repeat a task, export a decision and carry a useful brief to Persi. Local records survive a refresh and can be removed. |
| AC-05 | x (tasks) | met | Configured Google sign-in verifies the provider response and binds a revocable private session to the correct account. Explicitly saved comparisons persist in an isolated database. Other accounts cannot read or change them. Missing configuration fails closed. |
| AC-06 | x (tasks) | met | Crawlable, canonical resources give developers original reproducible examples and a workload calculator. Persi links carry only approved campaign data. Private results never enter search, links or analytics. |
| AC-07 | x (tasks) | met | Keyboard, phone and desktop visitors can complete the core workflows. The site explains EasyChamp Inc., privacy, pricing, local versus hosted processing and account deletion without legacy product branding. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | codex@anymodel-m4 | test -s .specweave/increments/2111-anymodel-dev-comparison-… |  |
| T-02 | done | codex@anymodel-m4 | cd '/Users/antonabyzov/.specwithcode/m4/verify/specweave-um… |  |
| T-03 | done | codex@anymodel-m4 | cd '/Users/antonabyzov/.specwithcode/m4/verify/specweave-um… |  |
| T-04 | done | codex@anymodel-m4 | cd '/Users/antonabyzov/.specwithcode/m4/verify/specweave-um… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
