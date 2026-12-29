# Verify — 1627-verified-mods-catalog

PASS · 2026-12-29T00:53:45.406Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (8s)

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
Ran 13 tests in 8.399s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.398s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.084s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@fbbd66a22576 (37 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52336493457/job/161873647654
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@fbbd66a22576 (37 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52336493457/job/161873647654
```

- Working directory: repositories/anton-abyzov/vskill-platform (config testing.ownerCommands)
### `npm test` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/vskill-platform@1c3200787fbf (10 passing checks): https://github.com/anton-abyzov/vskill-platform/actions/runs/52416245529/job/162140445380
```

## Acceptance criteria

6/6 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | `https://verified-skill.com/mods` lists every catalog mod with its name, one-line description, permissions and scan verdict, and `/mods/<slug>` shows the same plus the SHA-256, the source and an "Install in Persi" link; both are in the sitemap and the navigation. |
| AC-02 | x | met | `GET /api/v1/mods` and `GET /api/v1/mods/<slug>` return the catalog as JSON; the slug route includes `mod.json`, the module source and a SHA-256 equal to the app's hash of the same bytes. |
| AC-03 | x | met | A mod is listed only when the tier 1 pattern scan and the script scan pass on its files and its manifest validates; the build fails for a mod that does not, and the page shows the tier 2 verdict when one exists. |
| AC-04 | x | met | The catalog holds at least 15 starter mods, each of which passes `specweave-studio mods validate` and runs in the sandbox verify script without an error. |
| AC-05 | x | met | Opening `studio://install-mod?slug=<slug>&sha256=<hash>` in the desktop app downloads that mod from verified-skill.com, refuses it when its hash differs from the link's, stores it as pending and shows the approval card; nothing runs until a person approves. |
| AC-06 | x | met | A link whose slug is unknown, whose host is not verified-skill.com or whose download exceeds the mod size limits ends with a plain message and writes nothing. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | PR #230 merged as b3d3af941 at reviewed head f42f415b1; 9 o… |  |
| T-02 | done | claude@anton-m5max-proled | PR #230 merged as b3d3af941; /mods, /mods/<slug>, /api/v1/m… |  |
| T-03 | done | claude@anton-m5max-proled | PR #1270 merged as a113ffb74 at reviewed head 8df5b932e; Ge… |  |
| T-04 | done | claude@anton-m5max-proled | PR #2156 merged as 5e6fb66bf at head fbbd66a22; Gemini 4 Ne… |  |
| T-05 | done | claude@anton-m5max-proled | curl -fsS https://verified-skill.com/api/v1/mods \| node -e… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
