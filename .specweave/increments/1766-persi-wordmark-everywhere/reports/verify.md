# Verify — 1766-persi-wordmark-everywhere

PASS · 2026-12-29T05:01:42.450Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (11s)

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
Ran 13 tests in 11.154s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.497s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.148s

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
| AC-01 | x (tasks) | mixed | The kit folder holds outlined SVGs (no `<text>`, no stroke, no raster) for dark, light and mono wordmarks, the "/si" tab mark at 16, 32, 180 and 512 px, and a lockup with the E-rise icon, plus `contact-sheet.png` and a `README.md` listing each file and its use; the typeface is licensed for logo use and the contact sheet shows it beside the SF prototype. |
| AC-02 | x (tasks) | met | The app repository keeps the wordmark masters in `assets/brand/`, the generator writes the wordmark components from them, and the brand audit checks the components carry the master's path data. Also (was AC-03, folded in word for word on December 29, 2026): The desktop and web app show the per/si wordmark in the sidebar header, About and onboarding, in the right colours for light and dark themes; the browser tab shows the "/si" tile; the dock, launcher and store icons are unchanged. |
| AC-04 | x (tasks) | mixed | The tagline "One SI for all your work." and the hero "One SI for your day and your code." appear where the app, its marketing pages and package metadata state a tagline; no copy spells SI out, says "personal superintelligence" or claims Persi is smarter than its models. |
| AC-05 | x (tasks) | mixed | Installers carry the wordmark and tagline (DMG background, Windows installer images, Linux package description, CLI banner) and install ids, bundle ids and data folders are byte-identical to before; the release check added in #1502 still passes. |
| AC-06 | x (tasks) | met | The iPhone, Android and Expo apps show the wordmark in-app, and the listing sources in the repository carry the new subtitle, short description, description and keywords with no "SpecWithCode". |
| AC-07 | x (tasks) | mixed | No user-visible "SpecWithCode", "Spec With Code" or "formerly SpecWithCode" remains in the app, installers, shipped docs and store listing sources; "from the makers of SpecWeave" stays; a guard fails when one is added and passes on the allowlisted technical ids; the report gives the before and after count. |
| AC-08 | x (tasks) | mixed | The PR is reviewed by Gemini 4 Neon at extra high effort, blockers are fixed, required CI is green and the PR is merged. |
| AC-09 | x (tasks) | mixed | The App Store and Google Play updates with the new wordmark and listing are submitted from m1 in one submission with the open review fix, or the report names what blocks it. |

### Accepted skips (not verified)

- AC-04 check `no copy spells SI out` — Replaced by the owner's December 10, 2026 rule to explain SI once per surface; the undeployed apps/marketing page does not explain it. Accepted by Anton Abyzov, general direction relayed by the M5 project coordinator at 2026-12-29T04:48:58.476Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog ... exercise judgment in context, document any narrowed scope" (Anton, relayed by the M5 project coordinator, December 29, 2026; the board agent chose this criterion, Anton did not name it) (recorded by claude@anton-m5max-proled at 2026-12-29T04:48:58.479Z)
- AC-05 check `Windows installer images and CLI banner` — The Windows installer has no image and the CLI prints no banner. Accepted by Anton Abyzov, general direction relayed by the M5 project coordinator at 2026-12-29T04:48:59.001Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog ... exercise judgment in context, document any narrowed scope" (Anton, relayed by the M5 project coordinator, December 29, 2026; the board agent chose this criterion, Anton did not name it) (recorded by claude@anton-m5max-proled at 2026-12-29T04:48:59.003Z)
- AC-08 check `review at extra high effort` — The review files do not record the effort level. Accepted by Anton Abyzov, general direction relayed by the M5 project coordinator at 2026-12-29T04:48:59.652Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog ... exercise judgment in context, document any narrowed scope" (Anton, relayed by the M5 project coordinator, December 29, 2026; the board agent chose this criterion, Anton did not name it) (recorded by claude@anton-m5max-proled at 2026-12-29T04:48:59.654Z)
- AC-01 check `no stroke in the lockup files` — The lockups embed the app icon, which has strokes; the wordmark files have none. Accepted by Anton Abyzov, general direction relayed by the M5 project coordinator at 2026-12-29T04:49:08.310Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog ... exercise judgment in context, document any narrowed scope" (Anton, relayed by the M5 project coordinator, December 29, 2026; the board agent chose this criterion, Anton did not name it) (recorded by claude@anton-m5max-proled at 2026-12-29T04:49:08.312Z)
- AC-07 check `saved label on chats made before the rename` — Saved labels stay as recorded, so an old chat can still show SpecWithCode CLI. Accepted by Anton Abyzov, general direction relayed by the M5 project coordinator at 2026-12-29T04:49:09.347Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog ... exercise judgment in context, document any narrowed scope" (Anton, relayed by the M5 project coordinator, December 29, 2026; the board agent chose this criterion, Anton did not name it) (recorded by claude@anton-m5max-proled at 2026-12-29T04:49:09.351Z)
- AC-09 check `one submission with the review fix` — Apple approved 1.0.0 first, so 1.0.1 was a separate submission. Accepted by Anton Abyzov, general direction relayed by the M5 project coordinator at 2026-12-29T04:49:09.961Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog ... exercise judgment in context, document any narrowed scope" (Anton, relayed by the M5 project coordinator, December 29, 2026; the board agent chose this criterion, Anton did not name it) (recorded by claude@anton-m5max-proled at 2026-12-29T04:49:09.964Z)
- AC-05 check `tagline on the DMG background` — Both DMG backgrounds show the wordmark but not the tagline. Accepted by Anton Abyzov, general direction relayed by the M5 project coordinator at 2026-12-29T05:01:24.503Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog ... exercise judgment in context, document any narrowed scope" (Anton, relayed by the M5 project coordinator, December 29, 2026; the board agent chose this criterion, Anton did not name it) (recorded by claude@anton-m5max-proled at 2026-12-29T05:01:24.507Z)

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | Kit at ~/.specwithcode/m4/evidence/persi-brand/wordmark-fin… |  |
| T-02 | done | claude@antonm5axproled | Squash a9893995f: assets/brand masters, scripts/brand/persi… |  |
| T-03 | done | claude@antonm5axproled | Squash a9893995f: tagline and hero, DMG background, Linux m… |  |
| T-04 | done | claude@antonm5axproled | Squash a9893995f: iOS, Android and Expo wordmark, listing s… |  |
| T-05 | done | claude@antonm5axproled | Visible mentions before 5 counted plus 618 in exempted tree… |  |
| T-06 | done | claude@antonm5axproled | Review round 2 ship (reports/reviews/review-gemini-4-neon-2… |  |
| T-07 | skipped | claude@antonm5axproled |  | Store submissions are handed to the m1 thread, which holds … |
| T-08 | done | claude@anton-m5max-proled | grep -q c997dcc3-70e8-48f4-a2ea-2cd3a4a47a72 .specweave/inc… |  |

7/8 done · 1 skipped · 0 claimed · 0 blocked · 0 stale · 0 open

### Skipped

- T-07 — Store submissions are handed to the m1 thread, which holds signing: App Store Connect refuses a new version while iPhone 1.0.0 is in review (claude@antonm5axproled)
