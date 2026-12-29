# Verify — 1709-models-settings-area

PASS · 2026-12-29T06:24:28.732Z · commands from config testing.commands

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
Ran 13 tests in 2.252s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.152s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.033s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@8ec7d3347a2f (55 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52458608194/job/162298690204
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/specwithcode@8ec7d3347a2f (55 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52458608194/job/162298690204
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-03 | x (tasks) | met | On a window at least 768 px wide the open area's pages list under it in the sidebar and the tab row is hidden; on a narrower window the tab row shows as before |
| AC-04 | x (tasks) | met | Usage shows the usage limits of the picked machine and links to the full Usage sheet |
| AC-06 | x (tasks) | met | In a track and in Sources, a row moves by drag (a lifted copy, a line where it will land, a spring settle, none when the system asks for reduced motion), by ⌥↑ and ⌥↓ (⌥⇧ for the top or bottom) and by Move to top, Move up and Move down in the row's menu; after each move a toast names the new position with Undo, and Undo restores the order before the move |
| AC-07 | x (tasks) | met | A track row shows its first source with its state (Ready, Limit until a time) and the other sources as small icons with a state dot; expanding them lists the sources in order with the same moves. Only the first source is saved per model, so moving another source to the top runs the model there (with Undo) and other moves say the rest follow the Sources order |
| AC-08 | x (tasks) | met | Under an "AI" heading the sidebar lists Models, Providers, Instructions, Integrations, Skills and Mods as their own entries (owner request, December 8, 2026); Agents is gone as an entry; Models opens the Tracks page, which starts with each provider's sign-in and usage, and lists Tracks, Defaults and Usage beside it; Instructions (`/settings/agents`) keeps global instructions and response style |
| AC-09 | x (tasks) | met | Default model and Text generation model move to Models > Defaults (`/settings/model-defaults`) with the same scope choices as before; search finds them there, and `/settings/agents#default-model`, `#text-generation` and `/settings/model-overview` open their new places; `/settings/models` and `/settings/providers` keep their addresses, search entries and deep links (kept from AC-01) |
| AC-10 | x (tasks) | met | Where Default model or Text generation model differ between machines, the row names each machine's value and offers "Use this on all machines" (one per value) and "This machine only" (switches the page to this machine); machines that are offline are named as not updated |
| AC-11 | x (tasks) | met | The guided tour, labels and new phrases are translated in all 9 languages; component tests cover the source chain with several sources per model and the machine-difference note with two machines; web typecheck, lint on the web files this increment's pull requests changed, and the settings and tour tests pass (kept from AC-05; the full web lint is 2094 AC-04) |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@minisforum#c9f9bd5929db | Merged as #1406, #1414, #2182 and #2204 (e11015a8f). On #22… |  |
| T-02 | done | claude@minisforum#c9f9bd5929db | Fresh Gemini 4 Neon review of the whole increment: round 1 … |  |
| T-03 | done | claude@minisforum#c9f9bd5929db | PR #1406, merge b023b7e1f. sortableOrder.logic.test.ts and … |  |
| T-04 | done | claude@minisforum#c9f9bd5929db | PR #1414, head e45938d18, merge 8c40e9979, on main. Web CI … |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
