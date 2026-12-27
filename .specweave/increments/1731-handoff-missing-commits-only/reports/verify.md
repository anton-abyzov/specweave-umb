# Verify — 1731-handoff-missing-commits-only

PASS · 2026-12-09T09:08:07.718Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (9s)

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
Ran 13 tests in 9.226s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.350s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.086s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@b0069ecac2d3 (13 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/48261312457/job/148175870357
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@b0069ecac2d3 (13 passing checks): https://github.com/anton-abyzov/specwithcode/actions/runs/48261312457/job/148175870357
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | The source sends each repository's canonical origin with the negotiation. A destination whose repository at the same relative path has that origin answers as today. |
| AC-02 | x (tasks) | met | When the repository at that path on the destination has another origin (or there is none), the destination finds its own checkout of that origin inside the linked project folder and answers with that checkout's path and the commits it holds there. The source uses the answered path for every frame of that member, for single-repository threads and for worktree sets. Covered by a test with the real topology: source project folder is repository A with member B added; destination project folder is an umbrella holding A and B at nested paths. |
| AC-03 | x (tasks) | met | When the destination has no checkout of that origin in the project, or more than one, nothing is bundled or sent and the refusal names the repository and the machine, for example "M5's copy of this project has no checkout of github.com/anton-abyzov/specweave." A whole foreign history is never written into another repository. |
| AC-04 | x (tasks) | met | Before answering, a destination that lacks the base commit fetches from its own `origin` (bounded, never failing the negotiation) and answers again. A thread whose base commit is on origin sends only its checkpoint and unpushed commits. |
| AC-05 | x (tasks) | met | A bundle larger than one frame travels in parts of at most 8 MB to a destination that names the capability, is verified by size and SHA-256 there, and lands exactly as a one-frame bundle does. A part that fails can be sent again; an abandoned upload is removed. The ceiling is 2 GB per repository. |
| AC-06 | x (tasks) | met | A destination without the capability still gets the 64 MB refusal, and it says that updating SpecWithCode there lifts it. Machines on the previous release interoperate in both directions for bundles under 64 MB (the `previousRelease` and compat fixtures stay green; new wire fields are optional). |
| AC-07 | x (tasks) | met | The handoff check reports a size without writing a bundle to disk when the estimate is over one frame, and reports "over the limit" only when the transfer would really be refused. |
| AC-08 | x (tasks) | met | A source on this release talking to a destination from before it, with no commit in common, refuses instead of bundling the whole history, and says the repository may be a different one there or that machine needs an update. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | PR 1433 merged as 11fcac53f; 24 of 24 CI checks green on b0… |  |
| T-02 | done | claude@antonm5axproled | PR 1433 merged as 11fcac53f; 24 of 24 CI checks green on b0… |  |
| T-03 | done | claude@antonm5axproled | PR 1433 merged as 11fcac53f; 24 of 24 CI checks green on b0… |  |
| T-04 | done | claude@antonm5axproled | PR 1433 merged as 11fcac53f; 24 of 24 CI checks green on b0… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
