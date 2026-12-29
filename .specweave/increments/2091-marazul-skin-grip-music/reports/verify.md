# Verify — 2091-marazul-skin-grip-music

PASS · 2026-12-29T07:08:10.802Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (22s)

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
Ran 13 tests in 22.175s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.833s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.210s

OK
recorded
```

- Working directory: . (explicit)
### `bash /Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/receipt.sh` → exit 0 (0s)

```
branch head 35690cf064ecc1cd154719e16439d3f888172f01, checks ran on 5fa3f7c7ee52632b2d406ba392ca6a48ca3282a7 (only docs differ)
typecheck exit 0 2 s
audio exit 0 191 s
grip exit 0 108 s
seat exit 0 151 s
units exit 0 62 s
render exit 0 25 s
films exit 0 1 s
people exit 0 528 s
```

## Acceptance criteria

4/4 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | mixed | In the shots `asks` and `answers` of the opening at 1920x1080, pores, brows and stubble can be seen, and rain does not read as white dots. |
| AC-02 | x (tasks) | met | On four cars and the runabout, for Mara and Rio, every finger lies at most 5 mm inside and 4 mm off the rim, and each finger except the thumb goes round it by at least 110 degrees. |
| AC-03 | x (tasks) | met | With `TB_MUSIC_DIR` set, the menu, driving, the sea and a chase each play a fitting track, no track repeats before the others have played, and a build contains no track. |
| AC-04 | x (tasks) | mixed | The skin shader stays within 16 textures on WebGL2, and the frame time does not get measurably worse. |

### Accepted skips (not verified)

- AC-01 check `node tools/scene.mjs opening --shots asks,answers` — The 1920x1080 film shots were not rendered again after the merge with the newer lane; the owner stopped realism work. Accepted by Anton Abyzov at 2026-12-28T17:20:00Z; authorization: Relayed by the Tidebreak coordinator to the thread "Marazul 2072 continuation" on December 28, 2026: "Scope change from Anton (December 28): no more super-realism or complexity, and he wants to avoid another day or two of work. ... Start no new optional realism work in 2091. ... Then skip the optional items, keeping the existing work." (recorded by claude@anton-m5max-proled at 2026-12-29T07:07:26.063Z)
- AC-04 check `frame time comparison` — No frame time was measured before and after; the owner stopped realism work. The 16 texture limit is proven by check:units. Accepted by Anton Abyzov at 2026-12-28T17:20:00Z; authorization: Relayed by the Tidebreak coordinator to the thread "Marazul 2072 continuation" on December 28, 2026: "Scope change from Anton (December 28): no more super-realism or complexity, and he wants to avoid another day or two of work. ... Start no new optional realism work in 2091. ... Then skip the optional items, keeping the existing work." (recorded by claude@anton-m5max-proled at 2026-12-29T07:07:34.505Z)

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | Branch look/2091-skin-grip-music in tidebreak-run/game, cod… |  |
| T-02 | done | claude@anton-m5max-proled | Code at 5fa3f7c7. check:grip exit 0: deepest 5 mm inside th… |  |
| T-03 | done | claude@anton-m5max-proled | Code at 5fa3f7c7. check:audio exit 0, 29 passed, log /Users… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
