# Verify — 1964-jarvis-unified-entry

PASS · 2026-12-28T23:55:23.443Z · commands from config testing.commands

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
Ran 13 tests in 1.828s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.160s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.034s

OK
recorded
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

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | Unified Persi Jarvis entry replaces the separate "Ask Persi" modal experience while preserving `ask-project-persi`, accessible controls, opt-in voice calls, manual unmute, and project-thread isolation from coordinator and private chats. |
| AC-02 | x | met | Asking `"what is this window?"` (or equivalent window/version questions) answers locally with the actual Persi version, visible project/machine/view context, real current typography/Jarvis settings, and supported actions without creating or posting to a project thread. |
| AC-03 | x | met | Asking `"how do I make the font bigger?"` (or equivalent how-to questions) explains exact manual steps (`Settings > App > Appearance > Typography` with current interface font size in the `12–20px` range, plus `View > Zoom In` / `Cmd+=`), never mutates settings, and never opens a project thread. |
| AC-04 | x | met | Explicit imperative commands (`"make it bigger"`, `"make the font bigger"`, `"make it smaller"`, `"reset font size"`, `"set font size to N"`) persist `fontSizeInterface` (via `updateStoredClientSetting` in web and `DesktopClientSettings` + renderer broadcast in desktop), confirm the effective value or `12–20px` bound, report write failures honestly, and never mutate on questions, quoted commands, multiline input, or unauthorized desktop modes (`Guide`/`Dry`/expired grant). |
| AC-05 | x | met | Explicit project work (such as inspecting files, fixing bugs, or running tasks) routes intentionally into the project thread with `runtimeMode: "approval-required"` and `interactionMode: "default"`, preserving all approval checks, worktree rules, and voice consent. |
| AC-06 | x | met | Desktop Persi Jarvis speculative planning skips all local grounded intents and speaks local answers via `"exact"` so local help/settings never trigger paid planner or GPT-Live calls. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | antigravity@antonm5axproled | packages/shared/src/liveAgent/jarvisAssistant.ts + jarvisAs… |  |
| T-02 | done | antigravity@antonm5axproled | ProjectAgent.tsx unified modal + readPersistedClientSetting… |  |
| T-03 | done | antigravity@antonm5axproled | Desktop liveAgentLoop.ts, jarvisPreferences.ts, liveAgentIp… |  |
| T-04 | done | codex@antons-macbook-pro | PR #1995 merged as a3ea09319d7234b35e5dccac9d576a6ef4a06263… |  |
| T-05 | done | codex@antons-macbook-pro | PR #2004 merged as c259f01102ba0eeaca1306ee193d8effb575b0c5… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
