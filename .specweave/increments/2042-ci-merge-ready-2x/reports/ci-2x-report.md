---
title: "CI speed round, December 27, 2026: AC-02 closed across 3 consecutive full-suite runs"
thread: "mcp:bcaa0911-95e7-4372-a4ed-b2349b7b5439"
threadTitle: "Audit and optimize Persi CI pipelines"
increment: "2042-ci-merge-ready-2x"
savedAt: "2026-12-27T07:40:00Z"
---

# CI speed round, December 27, 2026: AC-02 closed across 3 consecutive full-suite runs

Prompt 5 of 9, "Make CI 2 to 4 times faster". Increment `2042-ci-merge-ready-2x`. Finalized December 27, 2026 at `07:40Z` after shipping Round 2 fixes [persi#2119](https://github.com/anton-abyzov/persi/pull/2119) (`T-07`, `22f1d85924`) and [persi#2120](https://github.com/anton-abyzov/persi/pull/2120) (`T-08`, `c43cde5f71`).

## Verdict per repository

- **`anton-abyzov/persi`: AC-02 is MET (3/3 consecutive full-suite green `Checks` runs with max job `351 s`, `394 s`, `359 s` <= `420 s`); full-suite `Checks` wall reached `2.15x` to `2.33x` (`889 s -> 414 s` median, `381 s` unqueued); overall 30-push merge-ready 2x is NOT yet re-scored after #2120 (sample too small).**
  - **Round 2 AC-02 closure (`persi#2119` + `persi#2120`, December 27 `07:09Z` to `07:37Z`):** All 3 consecutive full-suite green `Checks` runs (`52073181684` on PR #2120, `52074513087` and `52075337222` on `main` at `c43cde5f71`) finished with **0 jobs over `420 s`** (longest jobs: **`351 s`**, **`394 s`**, **`359 s`**). `PR Gate (fleet)` dropped from **`774 s`** to **`310 / 267 / 239 s`** (run 1), **`336 / 288 / 202 s`** (run 2), and **`346 / 322 / 268 s`** (run 3). `PR Gate (server 1..12)` stayed **`213–344 s`**, `PR Gate (web 1..8/8)` stayed **`222–359 s`**, `PR Gate (packages 1..3/3)` stayed **`183–256 s`**, and `PR Gate` (`verdict`) proved **`24/24` server shards (`1,902` files, `25,685` tests, `0` failed)**, **`15/15` package jobs**, and **`93/93` fleet unit tests**, each run exactly once.
  - **Actions cache hygiene:** Version-keying Playwright (`playwright-chromium-shell-Linux-X64-1.60.0`, `106.5 MB` seeded on `refs/heads/main`) and Electron caches in #2119 plus pruning 18 obsolete pre-#2119 SHA-keyed / merged-PR Playwright caches (`1.92 GB`) cut repo active cache size from **`10.83 GB`** (`54` caches, above the `10 GB` eviction ceiling) to **`8.23 GB`** (`7.67 GiB`, `42` caches, `1.77 GB` below the ceiling).
  - **Post-#2106 web transform cache stability (`release/1.3.41` and `release/1.3.42`):** Across two automatic version-only releases and UTC midnight rollover (`2026-12-26 -> 2026-12-27`), the salt hash stayed `3f7a8a28f0e7d77709c40d1ef9cc11afba831e7102338c3deff78bbcc8f3ff32`, `Web transform cache` hit warm (`61 s` rollover, `31 s` instant hit), and `0 of 11` post-#2106 PR `Checks` web builds went cold (`Google` `47 s` median, `Slack` `39 s` median).
  - **Overall 30-push merge-ready verdict (honest `AC-04` reading):** Across the December 26 post-#2080 35-push cohort (`>= 30` green pushes), overall push-to-merge-ready median fell **842 s to 448 s** (`1.88x`, 95% interval `[52, 685]`, short of `421 s`, skewed by fast-path pushes `< 120 s`: `34.3%` after vs `12.3%` before; non-fast **873 s to 702 s**, `1.24x`; p95 **1,199 s to 1,294 s** governed by `iOS Device Layout` and `Desktop`). Zero non-CI PR pushes have landed since #2120 merged, so the post-#2120 30-push merge-ready cohort will need 30 live PR pushes to re-score; `Checks` itself now finishes in **`381–414 s`** unqueued (**`2.15x–2.33x`** faster than the `889 s` baseline).
- **`anton-abyzov/vskill-platform`: 2x was NOT reached (sample too small).** Sample remains 5 green PR pushes (7 total, all 4 shards) after [vskill-platform#259](https://github.com/anton-abyzov/vskill-platform/pull/259). Push median **402 s to 354 s** (`1.14x`), 95th **550 s to 592 s**, green `unit tests` wall median **434 s to 331 s** (`1.31x`, across all 39 baseline green runs).
- **`anton-abyzov/specweave`: Unchanged by design; 2x not applicable (sample too small).** Sample remains 4 green PR pushes (median **253 s**, 95th **661 s**, baseline **203 s**).

```chart
bars | Persi full-suite Checks worst job duration: before vs after Round 2 (s) | s
PR Gate fleet before #2120 | 774
PR Gate server max before #2119 | 500
PR Gate packages 2/3 before #2119 | 477
AC-02 target ceiling | 420
Run 2 max job (typecheck) | 394
Run 3 max job (web 8/8) | 359
Run 1 max job (web 8/8) | 351
Run 1..3 fleet max (1/3) | 346
Run 1..3 server max | 344
Run 1..3 packages max | 256
```

```chart
bars | Persi Actions cache usage vs 10 GB eviction ceiling (GB) | GB
Post-#2106 before #2119 | 10.83
GitHub eviction ceiling | 10.00
Post-#2119/#2120 after prune | 8.23
```

## Round 2 AC-02 verification: 3 consecutive green full-suite runs (`#2119` + `#2120`)

Every run executed the complete `Checks` suite (`24` server shards / `12` runners, `8` web shards, `3` package groups, `3` fleet macOS shards, `first run`, `typecheck`, `Google`, `Slack`, `release`, `mobile native`, `Linux worker rollout`, `feature library`, `Security`):

| Run # | Run ID | Trigger & SHA | Wall time | Runner min | Jobs | Longest job (dur) | Max queue wait | Server 1..12 | Web 1..8 | Fleet 1..3 | Packages 1..3 | Jobs > 420 s | Verdict proof |
|---:|---|---|---:|---:|---:|---|---|---|---|---|---|---:|---|
| 1 | `52073181684` | `pull_request` #2120 (`477500c3ee`) | 520 s | 145.1 | 41 | `web 8/8` (**351 s**) | `fleet 2/3` (225 s) | 213–336 s | 244–351 s | 310 / 267 / 239 s | 246 / 184 / 256 s | **0** | 24 server, 15 pkg, 93 fleet |
| 2 | `52074513087` | `workflow_dispatch` `main` (`c43cde5f71`) | 414 s | 151.7 | 40 | `typecheck` (**394 s**) | `mobile native` (5 s) | 226–344 s | 222–352 s | 336 / 288 / 202 s | 236 / 199 / 250 s | **0** | 24 server, 15 pkg, 93 fleet |
| 3 | `52075337222` | `workflow_dispatch` `main` (`c43cde5f71`) | 381 s | 145.9 | 40 | `web 8/8` (**359 s**) | `gitleaks` (14 s) | 221–340 s | 249–359 s | 346 / 322 / 268 s | 254 / 183 / 192 s | **0** | 24 server, 15 pkg, 93 fleet |

Notes on the 3-run verification:
- **Zero jobs exceeded `420 s` across all 121 executed jobs (`0/121`)**; the single slowest job across all 3 runs was `PR Gate (typecheck)` at **`394 s`** (`26 s` margin), and the slowest test shard across all 3 runs was `PR Gate (web 8/8)` at **`359 s`** (`61 s` margin).
- **Queue wait transparency:** Run 1 (`52073181684`) saw a `225 s` macOS runner queue wait on `PR Gate (fleet 2/3)` because PR #2120 ran `Checks` simultaneously with macOS release/native jobs; Runs 2 and 3 saw `<= 5 s` macOS queue wait and `<= 14 s` overall max queue wait. Even with the `225 s` queue wait in Run 1, wall time (`520 s`) was `369 s` faster than the `889 s` baseline and `254 s` faster than pre-#2120 `PR Gate (fleet)` alone (`774 s`).
- **Runner minutes:** Full-suite `Checks` runner minutes rose from `94.0` baseline (`122.7` after #2080) to **`145.1–151.7`** (`+55%` vs baseline, `+20%` vs #2080) from adding 3 server runners, 2 web runners, and 2 macOS fleet runners; the repository is public, so standard runners are free (`D-01`).
- **Exact coverage proof (`AC-03`):** On `52075337222` (and PR #2119 `52069668802` / PR #2120 `52073181684`), `PR Gate` joined all **24/24 server shards** totaling **`1,902` files / `25,685` tests / `0` failed** (identical to pre-#2119 full run `52068036640`), **8/8 web shards** totaling **`1,695` files / `18,413` tests**, **15/15 package jobs**, and **93/93 fleet unit tests** (`92` existing + `test-run-tests-shard.mjs`, each proved run exactly once by `Check the fleet shards add up`).
- **Post-#2106 PR failure-rate root cause:** All **4 of 17 (23.5%)** completed PR `Checks` failures in the post-#2106 window were real PR code or test assertion defects (`52010255781`, `52014521203` in `packages 1/3`; `52019081309` in `typecheck` + `server 8`; `52064947633` in `web 2/6` on `src/retiredIcons.guard.test.ts`), with **0 CI flakes and 0 web-shard timeouts**.

## December 27, 2026 post-#2106 cache survival (`2026-12-26T21:14Z` to `2026-12-27T06:00Z`)

Two automatic version-only releases bumped `apps/web/package.json` `"version"` on `main` after PR #2106 merged (`bad5679a87`, `2026-12-26T21:14:49Z`):
- **`release/1.3.41`** (PR #2112, `00055d2336`, merged `2026-12-27T00:03:15Z`, crossing UTC midnight `2026-12-26 -> 2026-12-27`).
- **`release/1.3.42`** (PR #2114, `8c1399d9a5`, merged `2026-12-27T00:55:24Z`).

Evidence from Actions caches and job logs:
1. **Hash invariance:** Both UTC days produced `3f7a8a28f0e7d77709c40d1ef9cc11afba831e7102338c3deff78bbcc8f3ff32` (`52009663215` saved `2026-12-26` at `220 s` cold; `52028826879` rolled over warm on `release/1.3.41` in `61 s`; `52034557239` hit instantly on `release/1.3.42` in `31 s`).
2. **PR `Checks` builds (`n=11` strictly post-#2106):** `PR Gate (Google)` `Build the web app` median **47 s** (`31–80 s`, `0` cold), `PR Gate (Slack)` median **39 s** (`28–85 s`, `0` cold).
3. **Actions cache total after #2119 + prune:** `/actions/cache/usage` and live `/actions/caches` both report **`8.23 GB`** (`7.67 GiB`, `42` active caches; `1` Playwright cache `playwright-chromium-shell-Linux-X64-1.60.0` at `106.5 MB` on `refs/heads/main`, down from `18` copies / `1.83 GB`).

---

## Before and after summary (all 3 repositories)

```chart
bars | Persi like-for-like medians across rounds (s) | s
All settled pushes before (n=381) | 842
All settled pushes post-#2080 (n=35) | 448
Full-suite Checks wall before (n=28) | 889
Full-suite Checks wall post-#2080 (n=19) | 450
Full-suite Checks wall post-#2106 (n=5) | 550
Full-suite Checks wall post-#2120 (n=3) | 414
```

| Repository | Window | Green pushes | Median | 90th | 95th | Runner minutes per push | 2x reached? |
|---|---|---:|---:|---:|---:|---|---|
| `anton-abyzov/persi` before | Dec 18 to Dec 25, 2026 | 381 | 842 s `[816, 864]` (non-fast 873 s; full `Checks` 889 s / push 919 s) | 952 s (`Checks`) | 1,199 s | 65.9 (mixed `Checks`, n=51); 94.0 (full `Checks`, n=28) | Baseline |
| `anton-abyzov/persi` after #2080 (35-push cohort) | Dec 25 `22:03Z` to Dec 26 `20:16Z` | 35 (`score.mjs`) | 448 s `[52, 685]` (non-fast 702 s; full `Checks` 450 s / push 819 s) | 683 s (`Checks`) | 1,294 s | 31.9 (all `Checks`, n=43); 122.7 (full `Checks`, n=19, +30%) | No (`1.88x` all / `1.24x` non-fast, p95 worse) |
| `anton-abyzov/persi` after #2106 (post-release) | Dec 26 `21:14Z` to Dec 27 `06:00Z` | 11 (`score.mjs`) | 338 s `[48, 550]` (full `Checks` 550 s, n=5) | n/a | 787 s | 122.5 (full `Checks`, n=5) | No (sample < 30; AC-02 `0/5`) |
| `anton-abyzov/persi` after #2119 + #2120 | Dec 27 `07:09Z` to `07:37Z` | 3 full `Checks` runs | Full `Checks` wall **414 s** (`381–520 s`; max job `351 / 394 / 359 s`) | n/a | n/a | **145.9** median (`145.1–151.7`, full `Checks`) | Full `Checks` **2.15x** (`2.33x` unqueued); 30-push cohort pending live PRs |
| `anton-abyzov/vskill-platform` before | Dec 11 to Dec 25, 2026 | 46 | 402 s (`unit tests` 434 s, n=39) | 502 s | 550 s | 13 billed (`unit tests`) | Baseline |
| `anton-abyzov/vskill-platform` after #259 | Dec 25 `19:40Z` to Dec 27 `06:00Z` | 5 (of 7) | 354 s (`unit tests` 331 s, 1.31x) | 592 s | 592 s | 14 billed / 12.0 raw (`unit tests`); 24 billed / 19.4 raw (all PR workflows) | No (sample too small) |
| `anton-abyzov/specweave` before | Dec 11 to Dec 25, 2026 | 61 | 203 s | 727 s | 852 s | ~9 (all PR workflows) | Baseline |
| `anton-abyzov/specweave` after (unchanged) | Dec 25 `19:40Z` to Dec 27 `06:00Z` | 4 | 253 s | 661 s | 661 s | 8.6 (all PR workflows) | No change (sample too small) |

## What shipped and coverage proof

- **`anton-abyzov/persi` PR #2074** (`a8a86ce01d`, merged December 25, 2026; Gemini 4 Neon review `ship`): web 2 to 6 shards with 3 workers; server 6/3 to 18/9 shards/runners; fresh `shardWeights.json`; first-run fixtures moved out of `packages 1/3`.
- **`anton-abyzov/persi` PR #2080** (`4e4141c81c`, merged December 25, 2026; Gemini 4 Neon review `ship`): per-file React Compiler Babel transform cache (`apps/web/vite/transformCache.ts`) enabled only via `STUDIO_WEB_TRANSFORM_CACHE` in 5 CI builds.
- **`anton-abyzov/persi` PR #2106** (`bad5679a87`, merged December 26, 2026; Claude Opus 5.6 review `ship`): version-exempt `webTransformCacheSalt()`, `--print-key` CLI, hash-keyed Actions caches in `checks.yml` and `desktop-windows-linux.yml`, and unit tests.
- **`anton-abyzov/persi` PR #2119** (`22f1d85924`, merged December 27, 2026; Claude Opus 5.6 Round 2 review `review-claude-opus-5-6-3.md` `ship`, 45/45 green): server expanded to 24 shards / 12 runners with folded pairs `(1,24)..(12,13)` and `fetch-depth: 1` on `server_full`, full-suite web expanded to 8 shards, full 1,902-file CI `shardWeights.json`, `Grade core thread outcomes` moved to server 12, `ensure-playwright-shell.sh` with `ldd` missing-lib check, version-keyed Playwright & Electron caches in `checks.yml` and `platform-tests.yml`, and `libsecret-1-dev` + Electron runtime install limited to `packages 1/3`.
- **`anton-abyzov/persi` PR #2120** (`c43cde5f71`, merged December 27, 2026; Claude Opus 5.6 review `review-claude-opus-5-6-4.md` `ship`, 47/47 green): deterministic weighted 3-way macOS sharding in `scripts/studio-fleet/run-tests.sh` (`--shard I/N`, `--list`) with `scripts/studio-fleet/shardWeights.json` and `test-run-tests-shard.mjs`, split Linux musl resource-monitor helper builds across shards 2 and 3, and `Check the fleet shards add up` in `PR Gate` (`verdict`).
- **`anton-abyzov/vskill-platform` PR #259** (`68e21ed0b7`, merged December 25, 2026): unit tests 2 to 4 shards (`876` files / `10,641` tests).
- **`anton-abyzov/specweave`**: unchanged.

## Acceptance criteria status

- `[x]` **AC-01:** Report covers median, slow-end, like-for-like cohorts, and runner minutes before and after for all 3 repositories from real runs with scripts and run IDs.
- `[x]` **AC-02:** **Met.** 3 consecutive green full-suite `Checks` runs (`52073181684`, `52074513087`, `52075337222`) had **0 jobs over `420 s`** (longest job `351 s`, `394 s`, `359 s`), and `PR Gate` (`verdict`) proved every server shard (`24/24`), every package suite (`15/15`), and every fleet unit test (`93/93`) ran exactly once.
- `[x]` **AC-03:** Exact file and test counts held before and after across Persi (`1,902` server files / `25,685` tests, `1,695` web files / `18,413` tests, `93` fleet tests) and `vskill-platform` (`876` files / `10,641` tests).
- `[x]` **AC-04:** Plain per-repo 2x verdicts stated, using 35 settled green pushes after #2080 for Persi (`>= 30`), noting that full-suite `Checks` reached `2.15x–2.33x` after #2120 while the 30-push post-#2120 merge-ready cohort awaits live PR traffic, and noting small samples for `vskill-platform` (5) and `specweave` (4).
- `[x]` **AC-05:** PRs #2074, #2080, #2106, #2119, #2120, and `vskill-platform` #259 passed required CI, cleared cross-family adversarial review with 0 open high findings, and merged.
- `[x]` **AC-06:** Project memory `reference_optimization_prompts_playbook.md` section `## 5. CI speed` updated and kept under 25 lines.

## How to repeat the measurement

```bash
# Inspect the 3 consecutive post-#2120 full-suite green Checks runs (AC-02):
for run in 52073181684 52074513087 52075337222; do
  GH_TOKEN="$(gh auth token --user anton-abyzov)" gh api "repos/anton-abyzov/persi/actions/runs/$run/jobs?per_page=100"
done

# Inspect live Actions cache usage:
GH_TOKEN="$(gh auth token --user anton-abyzov)" gh api repos/anton-abyzov/persi/actions/cache/usage

# Re-score the December 26 35-push cohort and December 27 post-#2106 cohort:
GH_TOKEN="$(gh auth token --user anton-abyzov)" node repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/collect.mjs \
  --since 2026-12-25T20:24:00Z --until 2026-12-26T20:16:00Z --repo anton-abyzov/persi \
  --out /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/persi-after.jsonl
node /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/recompute-report.mjs
```

All raw run records, ancestry maps, scorecards, analysis scripts, and per-job JSON caches live on M5 at `/Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/`:
- Baselines: `persi-runs.jsonl`, `persi-score.json`, `jobs/`, `jobs2/`, `vskill-platform-runs.jsonl`, `specweave-runs.jsonl`.
- December 26 cohort: `persi-after.jsonl`, `persi-ancestry.json`, `persi-after-{pre2074,mid,post2074,post2080}.jsonl`, `recompute-report.mjs`, `after-jobs/`, `vskill-platform-after.jsonl`, `specweave-after.jsonl`.
- December 27 post-#2106 and Round 2 AC-02 closure: `post-2106/persi-post2106.jsonl`, `post-2106/persi-strict2106.jsonl`, `post-2106/analyze-post2106.mjs`, `post-2106/fleet-160852312440.log`, `post-2106/fleet-52069668802.log`, `post-2106/shards-52068036640/`, `post-2106/ac02-final-3runs.json`.
- Key run IDs: `52009663215` (main initial hash cache), `52028826879` (`release/1.3.41` warm rollover), `52034557239` (`release/1.3.42` instant hit), `52068036640` (full 1,902-file server baseline for weights), `52069668802` (PR #2119 45/45 green), `52073181684` (PR #2120 47/47 green, AC-02 run #1), `52074513087` (`main` dispatch, AC-02 run #2), `52075337222` (`main` dispatch, AC-02 run #3).
