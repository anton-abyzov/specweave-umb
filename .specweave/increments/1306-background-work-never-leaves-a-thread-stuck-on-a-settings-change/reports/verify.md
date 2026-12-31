# Verify — 1306-background-work-never-leaves-a-thread-stuck-on-a-settings-change

PASS · 2026-12-29T08:40:04.044Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (10s)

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
Ran 13 tests in 9.640s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.323s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.081s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@a32d84fbe72b (31 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52481646682/job/162363365016
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@a32d84fbe72b (31 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52481646682/job/162363365016
```

## Acceptance criteria

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A turn refused because background work blocks a folder, permission or tool change fails with code `background_work_blocks_change`, and its message names the work, for example: Claude is still running subagent "Build redesigned Machines join card". |
| AC-02 | x (tasks) | met | That failure's card is titled "Background work is still running", never "Provider error", in the timeline and in the thread banner. |
| AC-03 | x (tasks) | met | While the work runs, the card offers one action, "Stop background work and continue", which stops the work and then continues the failed run. It shows no Switch model. Once the work has ended the action is Continue. |
| AC-04 | x (tasks) | met | The quiet note for a waiting model or effort change names the work: Effort xhigh applies when subagent "Build redesigned Machines join card" finishes. |
| AC-05 | x (tasks) | met | The model picker of a settled Claude thread that still hosts background work shows a note naming the work and saying that a model or effort change applies when it finishes. Threads without such work, and other providers, show none. |
| AC-06 | x (tasks) | met | On a turn whose saved selection waits, the prompt keeps the effort keyword the live process opened with; the new one is sent with the first prompt of the next process. An Ultrathink a person picks is not a saved selection (D-04): it goes with that one message at once, on web, desktop, iPhone and Android, and the saved effort stays as it was. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | cli@antons-macbook-m4max | cd ~/.specwithcode/m4/scratch/2026-11-11-background-work-se… |  |
| T-02 | done | cli@antons-macbook-m4max | cd ~/.specwithcode/m4/scratch/2026-11-11-background-work-se… |  |
| T-03 | done | cli@antons-macbook-m4max | cd ~/.specwithcode/m4/scratch/2026-11-11-background-work-se… |  |
| T-04 | done | cli@antons-macbook-m4max | cd ~/.specwithcode/m4/scratch/2026-11-11-background-work-se… |  |
| T-05 | done | claude@anton-m5max-proled | cd /Users/anton/.specwithcode/m4/scratch/2026-12-29-1306-ul… | AC-01 proven on the PR head; all verify commands green |
| T-06 | done | claude@anton-m5max-proled | gh pr view 2214 -R anton-abyzov/persi --json state --jq .st… | PR 2214 merged as 7ae6598230; review round 3 ship at 3cca56… |
| T-07 | done | claude@anton-m5max-proled | gh pr view 2226 -R anton-abyzov/persi --json state --jq .st… | PR 2226 merged; round 2 review ship at a32d84fbe |

7/7 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
