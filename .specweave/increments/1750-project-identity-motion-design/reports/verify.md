# Verify — 1750-project-identity-motion-design

PASS · 2026-12-27T19:25:37.324Z · commands from config testing.commands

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
Ran 13 tests in 8.594s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.293s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.075s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@47455d9bb80b (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52157401450/job/161286056038
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@47455d9bb80b (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52157401450/job/161286056038
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | A project with no chosen icon and no favicon shows the generated mark: a tinted tile, one motif picked from the seed, and the same monogram and hue as before (seed `iconSeedTitle ?? title`, no existing project changes colour). The same name always gives the same mark. |
| AC-02 | x (tasks) | met | A project the app creates in a new folder writes the same mark to `assets/icon.svg`, tagged as app-generated. Automatic favicon discovery skips app-generated icons (the new tag and the old plain square), so existing app-created projects also show the live mark. A saved favicon, a `specweave-studio.json` iconPath and every other icon file still win. |
| AC-03 | x (tasks) | met | The mark costs nothing measurable: a pure, memoised function with no store state, no SVG filters and no `<defs>` ids; a headless fixture with the real `ProjectFavicon` renders 200 projects with no running animations, in light and dark at 1440 and 390 px, with screenshots saved to the increment's `reports/`. |
| AC-04 | x (tasks) | met | Anton sees a designed preview of the direction (html_render) and picks on a decision card; the pick is recorded under Decisions before any restyle code lands. The optional image-model project image is skipped: D-01 chose generated marks only, no image model. |
| AC-05 | x (tasks) | met | Motion: a status dot settles once when its state changes, the thread card around a dot lifts once when that dot turns to working, and a handover badge fades to its new state, as one-shot compositor animations (transform and opacity) started by one `MutationObserver`. Only dots and handover badges move; rows, bars and labels that carry a tone do not. Nothing animates on mount (a card that mounts already working does not lift), on scroll of history, for an unchanged value, in a hidden window or when more than 40 elements change at once (a reconnect that really changes up to 40 states animates them), and reduced motion shows the final state. A headless fixture, kept out of the repository under the test keep bar, asserts `document.getAnimations()` for each case. |
| AC-06 | x (tasks) | met | The restyle from the picked direction lands as the default palette in `shell.css` (brand neutrals) and a new `orbit.css` (elevation scale, one gold bar on the open row in the app's `--gold`, sidebar density); user themes keep working and the theme, boot and contrast tests pass. |
| AC-09 | x (tasks) | met | The composer footer follows the Orbit direction (D-01: restyle the composer footer, no new status bar), checked on the real composer in a headless fixture at wide and narrow widths. The default colours held outside CSS (`STUDIO_CODE_*_THEME_COLORS`, which also seeds new custom themes and `html_render` pages, plus the boot splash and the window background that the boot test ties to it) move to the Orbit neutrals together, with their pinned tests. Mobile keeps its own palette (`apps/mobile/src/lib/mobileDefaultPalette.ts`) until it is restyled as a whole. |
| AC-08 | x (tasks) | met | Each PR passes required CI, gets a Review-track review with findings settled, and is merged; the scheduled release ships it. |

### AC guidance warnings (non-blocking)

- AC-03 reads like delivery ceremony (screenshots / visual sign-off); keep ACs product-only and rely on the standard closure gate

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | PR 2127 merged as ecc097bb82; CI Checks success on the merg… |  |
| T-02 | done | claude@anton-m5max-proled | PR 2127 merged as ecc097bb82; CI Checks success on the merg… |  |
| T-03 | done | claude@anton-m5max-proled | Fixture run headless under the checks gate (not committed, … |  |
| T-04 | done | claude@anton-m5max-proled | Preview reports/preview/persi-design-directions.html publis… |  |
| T-05 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2133 merged a… |  |
| T-06 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2133 merged a… |  |
| T-07 | skipped | claude@anton-m5max-proled |  | D-01 chose generated marks only, so no image model route is… |
| T-08 | done | claude@anton-m5max-proled | PRs 2127, 2133, 2135 and 2136 reviewed on the Review track … |  |
| T-09 | done | claude@anton-m5max-proled | PR https://github.com/anton-abyzov/persi/pull/2135 merged a… |  |

8/9 done · 1 skipped · 0 claimed · 0 blocked · 0 stale · 0 open

### Skipped

- T-07 — D-01 chose generated marks only, so no image model route is built (claude@anton-m5max-proled)
