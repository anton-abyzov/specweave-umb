# Verify — 1955-jarvis-m3-test-fixes

PASS · 2026-12-30T02:38:58.985Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (13s)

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
Ran 13 tests in 12.760s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.369s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
............recorded
.....
----------------------------------------------------------------------
Ran 17 tests in 0.106s

OK
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@3d71d049cac8 (45 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52663319742/job/162980171344
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@3d71d049cac8 (45 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52663319742/job/162980171344
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | (M3-01), (M3-02): "Try the mic" on the welcome screen can be used again after a try ends, fails or is refused. It never stays disabled or silent with no way back. (M3-02) A voice permission row stays visible after Allow and shows its real state (allowed, turned off in System Settings, blocked, not asked). It does not vanish when macOS grants it. |
| AC-03 | x (tasks) | met | (M3-03): Choosing a cloud speech choice does not force Apple Speech Recognition access first, unless Apple speech is really used; when it is the backup, the screen says so before asking. |
| AC-04 | x (tasks) | met | (M3-04): Settings and setup state which model does each job (plans and acts, hears, speaks). One job never shows two competing "Recommended" marks. Every recommendation is backed by a recorded measurement or capability check, and the reason is one click away. |
| AC-05 | x (tasks) | met | (M3-05), (M3-06): The app states plainly what a ChatGPT plan covers and what needs an OpenAI API key, per job, and never asks for a key for something the plan already covers. (M3-06) After "Agree and Continue" with a saved key, the key is used. The app does not ask for it again and does not fall back to Mac speech silently. |
| AC-07 | x (tasks) | met | (M3-07): Once enabled, the microphone stays on for the second and later requests and for answers to Persi Jarvis's questions, until the owner stops it (D-05). |
| AC-08 | x (tasks) | met | (M3-08), (M3-09): "GitHub" and "Persi" are recognized in spoken requests such as "Open GitHub releases page for Persi", without changing ordinary words. (M3-09) A request that names its target clearly (for example the Persi releases page) runs without an unnecessary question about which repository. |
| AC-10 | x (tasks) | met | (M3-10): Stage timings for a spoken request on the released build are measured against the reference product's documented behaviour, and each gap is either closed or recorded with its cause. |
| AC-12 | x (tasks) | met | (M3-12): A simple question gets one short reply in a bubble that fits its text, said once. "Can you hear me?" is answered at once with no screenshot. Persi Jarvis never asks in prose whether to send, pay or delete. The approval card states the step and, when it is known, its effect or why it asked. Approval stays a click on Approve on this Mac: a spoken "yes" never approves. No safety verdict, timer or OS prompt changes. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | antigravity@antonm5axproled | PR #1866 squashed to origin/main at 674cf1999a78cff1fd45862… |  |
| T-02 | done | codex@antonm5axproled | PR #1863 aca1ba419a20ca7df203f1e93f91f251715aedba. 127 focu… |  |
| T-03 | done | antigravity@antonm5axproled | PR #1859 squashed to origin/main at 786c2777c0; Round-5 Gem… |  |
| T-04 | done | antigravity@antonm5axproled | PR #1871 squashed to origin/main at 352ac36cab; Round-2 Gem… |  |
| T-05 | done | claude@antonm5axproled | PR https://github.com/anton-abyzov/persi/pull/1857 head 0d8… |  |
| T-06 | done | claude@antonm5axproled | PR 1860 squash fc3eb18e95 on main (head de21f705fa). Releas… |  |
| T-07 | done | claude@antonm5axproled | PR anton-abyzov/persi#1861 head de078d328d. Root cause from… |  |
| T-08 | done | claude@antonm5axproled | PR 1862 squash 0622c630fa on main: JarvisTerms.correct (nat… |  |
| T-09 | done | antigravity@antonm5axproled | PR https://github.com/anton-abyzov/persi/pull/1858 merged a… |  |
| T-10 | done | claude@anton-m5max-proled | test -s .specweave/increments/1955-jarvis-m3-test-fixes/rep… |  |
| T-12 | done | antigravity@antonm5axproled | PR #1869 merged to anton-abyzov/persi main at a0fd49ba60d3e… |  |
| T-13 | done | codex-m4-1955-consent | Merged anton-abyzov/persi#2000 as 7ef68edc475a53eac24bc1864… |  |

12/12 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
