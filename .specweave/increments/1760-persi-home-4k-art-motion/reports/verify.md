# Verify — 1760-persi-home-4k-art-motion

PASS · 2026-12-10T16:54:54.262Z · commands from config testing.commands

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
Ran 13 tests in 8.852s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.402s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.092s

OK
recorded
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm test` → exit 0 (1s)

```

> persi-site@0.1.0 test
> vitest run


 RUN  v5.1.2 /Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site


 Test Files  1 passed (1)
      Tests  34 passed (34)
   Start at  11:54:44
   Duration  205ms (tests 75%, import 13%, transform 10%, worker 1%)
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run lint` → exit 0 (2s)

```

> persi-site@0.1.0 lint
> eslint
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run build` → exit 0 (2s)

```
  Collecting page data using 15 workers ...
  Generating static pages using 15 workers (0/117) ...
  Generating static pages using 15 workers (29/117) 
  Generating static pages using 15 workers (58/117) 
  Generating static pages using 15 workers (87/117) 
✓ Generating static pages using 15 workers (117/117) in 453ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├   /[locale]
│ ├ ● /de
│ ├ ● /es
│ ├ ● /fr
│ └ ● [+3 more paths]
├   /[locale]/compare
│ ├ ● /de/compare
│ ├ ● /es/compare
│ ├ ● /fr/compare
│ └ ● [+3 more paths]
├   /[locale]/compare/[slug]
│ ├ ● /de/compare/t3-code
│ ├ ● /de/compare/orca
│ ├ ● /de/compare/bb
│ └ ● [+27 more paths]
├   /[locale]/download
│ ├ ● /de/download
│ ├ ● /es/download
│ ├ ● /fr/download
│ └ ● [+3 more paths]
├ ○ /compare
├   /compare/[slug]
│ ├ ● /compare/t3-code
│ ├ ● /compare/orca
│ ├ ● /compare/bb
│ └ ● [+2 more paths]
├ ○ /download
├ ○ /manifest.webmanifest
├   /og/[locale]/[file]
│ ├ ● /og/en/home.png
│ ├ ● /og/en/download.png
│ ├ ● /og/en/compare.png
│ └ ● [+53 more paths]
├ ○ /robots.txt
└ ○ /sitemap.xml


○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)
```

- Working directory: . (explicit)
### `npm --prefix repositories/anton-abyzov/persi-site test` → exit 0 (0s)

```

> persi-site@0.1.0 test
> vitest run


 RUN  v5.1.2 /Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/persi-site


 Test Files  1 passed (1)
      Tests  34 passed (34)
   Start at  11:54:49
   Duration  223ms (tests 80%, import 12%, transform 7%, worker 1%)
```

- Working directory: . (explicit)
### `npm --prefix repositories/anton-abyzov/persi-site run lint` → exit 0 (2s)

```

> persi-site@0.1.0 lint
> eslint
```

- Working directory: . (explicit)
### `npx --prefix repositories/anton-abyzov/persi-site tsc --noEmit -p repositories/anton-abyzov/persi-site` → exit 0 (1s)

```
(no output)
```

- Working directory: . (explicit)
### `npm --prefix repositories/anton-abyzov/persi-site run build` → exit 0 (2s)

```
  Collecting page data using 15 workers ...
  Generating static pages using 15 workers (0/117) ...
  Generating static pages using 15 workers (29/117) 
  Generating static pages using 15 workers (58/117) 
  Generating static pages using 15 workers (87/117) 
✓ Generating static pages using 15 workers (117/117) in 391ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├   /[locale]
│ ├ ● /de
│ ├ ● /es
│ ├ ● /fr
│ └ ● [+3 more paths]
├   /[locale]/compare
│ ├ ● /de/compare
│ ├ ● /es/compare
│ ├ ● /fr/compare
│ └ ● [+3 more paths]
├   /[locale]/compare/[slug]
│ ├ ● /de/compare/t3-code
│ ├ ● /de/compare/orca
│ ├ ● /de/compare/bb
│ └ ● [+27 more paths]
├   /[locale]/download
│ ├ ● /de/download
│ ├ ● /es/download
│ ├ ● /fr/download
│ └ ● [+3 more paths]
├ ○ /compare
├   /compare/[slug]
│ ├ ● /compare/t3-code
│ ├ ● /compare/orca
│ ├ ● /compare/bb
│ └ ● [+2 more paths]
├ ○ /download
├ ○ /manifest.webmanifest
├   /og/[locale]/[file]
│ ├ ● /og/en/home.png
│ ├ ● /og/en/download.png
│ ├ ● /og/en/compare.png
│ └ ● [+53 more paths]
├ ○ /robots.txt
└ ○ /sitemap.xml


○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | With Reduce motion on and no saved choice, the hero shows a visible control that starts the full animation, and it is absent in full motion. |
| AC-02 | x (tasks) | met | The star source is at least 1600 px and Lighthouse reports no `image-size-responsive` failure on the home page. |
| AC-03 | x (tasks) | met | Sky plates and the foreground are delivered from 4K sources, sized for 2x screens, and each provider body sits on a rendered orb with its official logo file unchanged. |
| AC-04 | x (tasks) | met | `npm test`, lint, typecheck, build and `scripts/gates.mjs` pass; mobile Lighthouse performance stays at 90 or more in full and calm modes. |
| AC-05 | x (tasks) | met | Before and after screenshots and a headless scroll recording are in `reports/`, with a credit log of every Higgsfield job. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | persi-site PR #8 merged as 870fecd; live reduce-motion visi… |  |
| T-02 | done | claude@antonm5axproled | persi-site 870fecd; Higgsfield jobs in reports/higgsfield-j… |  |
| T-03 | done | claude@antonm5axproled | reports/gates/GATES.md all gates pass at 7bfb96d (mobile pe… |  |

3/3 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
