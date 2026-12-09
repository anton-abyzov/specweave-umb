# Verify — 1738-persi-dev-site

PASS · 2026-12-09T21:15:57.880Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (14s)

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
Ran 13 tests in 14.277s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 1.217s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.137s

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
      Tests  29 passed (29)
   Start at  16:15:42
   Duration  429ms (tests 82%, import 10%, transform 7%, worker 1%)
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run lint` → exit 0 (8s)

```

> persi-site@0.1.0 lint
> eslint
```

- Working directory: repositories/anton-abyzov/persi-site (config testing.ownerCommands)
### `npm run build` → exit 0 (7s)

```
  Collecting page data using 15 workers ...
  Generating static pages using 15 workers (0/117) ...
  Generating static pages using 15 workers (29/117) 
  Generating static pages using 15 workers (58/117) 
  Generating static pages using 15 workers (87/117) 
✓ Generating static pages using 15 workers (117/117) in 1145ms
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

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | `anton-abyzov/persi-site` exists as a private GitHub repository, is cloned at `repositories/anton-abyzov/persi-site`, and no commit in it carries an AI attribution or trailer. `npm run build` (Next.js current stable, Node 22), `npm run typecheck` and `npm run lint` pass, every route is statically generated, and `npm run build:export` produces a static `out/` folder with the same pages. A PR is open with CI (build, typecheck, lint, tests) green, one review round by Gemini 4 Neon is run, blockers are fixed and the PR is merged. |
| AC-02 | x (tasks) | met | The URL map is `/code/` → `/`, `/code/download/` → `/download/`, `/code/compare/` → `/compare/`, `/code/compare/<x>/` → `/compare/<x>/` for t3-code, orca, bb, claude-code-desktop and codex-app, with trailing slashes; English is unprefixed and the other six locales live under `/<locale>/`. The download page links to the current release of `anton-abyzov/specwithcode` without a hardcoded version in the Mac link, states the signing status as the source does, and every download URL answers 200 after redirects at check time. |
| AC-03 | x (tasks) | met | Every route has a title, description, self-canonical, Open Graph and Twitter metadata and a generated 1200x630 OG image per page and locale; `sitemap.xml` lists indexable pages with hreflang alternates and x-default; `robots.txt` points to it. A page whose locale copy is not translated shows English with a visible notice, carries `noindex, follow`, and is left out of the sitemap and of every hreflang set; a test fails if an untranslated page is indexable. JSON-LD on the home page has Organization and SoftwareApplication for Persi, with price 0 USD and the operating systems the download page states; it validates as JSON and matches the visible page. |
| AC-04 | x (tasks) | met | Provider logos are copied from `apps/web/src/components/ProviderLogoMarks.tsx` at a recorded commit; Weave tokens come from `design/weave/weave.css` at a recorded commit with a checksum test; gold is used for no text. Every page has a light and a dark theme built from the Weave tokens: the system setting decides by default, a header switch saves the choice, a saved choice is applied before the first paint, and Lighthouse passes its thresholds in both themes (owner decision, December 9, 2026). |
| AC-05 | x (tasks) | met | Headless Lighthouse 13 on home and `/compare/orca/` at mobile and desktop against `next start`: SEO 100, Accessibility 100 (or at least 95 with the gaps listed), Best Practices at least 95, Performance at least 90 on mobile; LCP, CLS and INP (or TBT where INP is not measured in the lab) are recorded. First-load JS per route is recorded, and GSAP is not in the initial chunks of any route (it loads only inside the scroll island after hydration and idle). |
| AC-06 | x (tasks) | met | With JavaScript off and with `prefers-reduced-motion: reduce` the home page shows every section's text and art; there are zero console errors at 1440 and 390; screenshots at both widths are in `reports/`. |
| AC-07 | x (tasks) | met | Security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors) are served by `next start` and declared for Vercel; `DEPLOY.md` covers linking the repository, the Cloudflare DNS records with proxy off, and the later 301 table. |
| AC-08 | x (tasks) | met | The home page is the round 2 design prototype, ported from its data and engine by one re-runnable sync (night-to-day layered sky, metal glyph, orbit, harness and long-tail beats, machines constellation, Mac and iPhone pair, round 2 copy, gold accent on active markers), without the prototype's review switches; the logo is the E-rise brand kit (accepted December 9, 2026) for the header mark, favicon, app icons and OG mark, swappable with one command; mobile Lighthouse Performance on the home page is at least 95 in both themes (owner, December 9, 2026). |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && npm run typechec… |  |
| T-02 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && npm test → exit … |  |
| T-03 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && npm test && node… |  |
| T-04 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && node scripts/che… |  |
| T-05 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && node scripts/che… |  |
| T-06 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && node scripts/gat… |  |
| T-07 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && npm test 2>&1 \|… |  |
| T-08 | done | claude@antonm5axproled | PR https://github.com/anton-abyzov/persi-site/pull/1 merged… |  |
| T-09 | done | claude@antonm5axproled | cd repositories/anton-abyzov/persi-site && npm test 2>&1 \|… |  |

9/9 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
