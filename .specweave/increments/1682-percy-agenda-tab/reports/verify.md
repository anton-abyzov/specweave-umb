# Verify — 1682-percy-agenda-tab

PASS · 2026-12-29T04:59:15.194Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (21s)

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
Ran 13 tests in 20.785s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 1.273s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.169s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@4d1c746ea044 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52411416248/job/162127269568
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@4d1c746ea044 (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52411416248/job/162127269568
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | `routineAgenda` puts each routine in exactly one group by the rules in Approach, with `now` and the time zone pinned in tests: a failed enabled routine, a failed finished one-time routine, a deferred or retrying routine, a routine whose run outcome is unknown, and an enabled timed routine whose next run was due on an earlier day and is not running go to To check; a next run today (or due earlier today, or due on an earlier day and still running) or a last run today goes to Today, so the 08:00 briefing stays under Today after it ran; days +1 to +7 go to This week; day +8, manual, webhook, paused (also when its last run failed), finished one-time and unreadable next runs go to Later and repeats, unless they ran today. |
| AC-02 | x (tasks) | met | Inside a group rows follow the defined order, empty groups are left out, no routines returns no groups, and the This week edge is right on March 14, 2027 and November 1, 2026 (clock changes in America/New_York). |
| AC-03 | x (tasks) | met | On the personal assistant the tab reads "Agenda" and keeps id `sws-pane-tab-scheduled` and `aria-controls="sws-pane-scheduled"`; on any other project the tab still reads "Routines". |
| AC-04 | x (tasks) | met | On the personal assistant the pane heading is "Agenda" and rows sit in `[data-agenda-group]` blocks in the order check, today, week, later, with no block for an empty group; when a linked copy shows a second "here" list, that list is grouped the same way and its rows act on this machine. Without `personal` (a code project's pane and Project settings > Routines) the heading is "Routines", there is no `[data-agenda-group]`, and rows sit in one flat list. |
| AC-05 | x (tasks) | met | In the grouped view Run now, Pause or Enable and Thread act on the right routine and machine, a routine without a thread shows no Thread button, and the template picker and quick form still save a routine. |
| AC-06 | x (tasks) | met | When Run now ends with an unknown outcome the row moves to To check with its "I checked the previous run" notice, and keyboard focus stays on that row's button; the same holds when Pause moves a row to another group. |
| AC-07 | x (tasks) | met | On the personal assistant a routine with both a next run and a last run shows "Next" and "Last ran"; on other projects it shows "Next" only, as today. |
| AC-08 | x (tasks) | met | The headless fixture check opens the Agenda tab on `?personal&routines`, finds the group labels "This week" then "Later and repeats", saves desktop (1440px) and phone (390px, no sideways scroll) screenshots, and logs no page errors. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | PR 1354 merged as 6e85486fee, first tag v1.3.49. Tests reru… |  |
| T-02 | done | claude@anton-m5max-proled | PR 1354 merged as 6e85486fee, first tag v1.3.49. Tests reru… |  |
| T-03 | done | claude@anton-m5max-proled | PR 1354 merged as 6e85486fee, first tag v1.3.49. Tests reru… |  |
| T-04 | done | claude@anton-m5max-proled | PR 1354 merged as 6e85486fee, first tag v1.3.49. Tests reru… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
