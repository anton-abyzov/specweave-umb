---
title: "CI speed round, December 27, 2026: AC-02 closed across 3 unbroken green full-suite PR runs"
thread: "mcp:bcaa0911-95e7-4372-a4ed-b2349b7b5439"
threadTitle: "Audit and optimize Persi CI pipelines"
increment: "2042-ci-merge-ready-2x"
savedAt: "2026-12-27T09:42:00Z"
---

# CI speed round, December 27, 2026: AC-02 closed across 3 unbroken green full-suite PR runs

Prompt 5 of 9, "Make CI 2 to 4 times faster". Increment `2042-ci-merge-ready-2x`. Finalized December 27, 2026 at `09:42Z` after shipping Round 2 fixes [persi#2119](https://github.com/anton-abyzov/persi/pull/2119) (`T-07`, `22f1d85924`), [persi#2120](https://github.com/anton-abyzov/persi/pull/2120) (`T-08`, `c43cde5f71`), and [persi#2122](https://github.com/anton-abyzov/persi/pull/2122) (`10e7bd6711`).

## Verdict per repository

- **`anton-abyzov/persi`: AC-02 is MET (3/3 unbroken consecutive green full-suite `pull_request` `Checks` runs on PR #2122 with max executed job `348 s`, `368 s`, `357 s` <= `420 s`, `0/123` jobs over `420 s`); worst job execution dropped `2.10x` to `2.22x` (`774 s -> 348–368 s`), unqueued full-suite `Checks` wall reached `2.15x` to `2.33x` (`889 s -> 414 / 381 s`), queued full-suite PR wall was `1.57x` median (`566 s`, `474–755 s` due to `231–412 s` macOS concurrency queue wait), and the 30-push post-#2122 merge-ready cohort awaits 30 live PR pushes.**
  - **Round 2 AC-02 closure (`persi#2119` + `persi#2120` + `persi#2122`, December 27 `08:59Z` to `09:38Z`):** All 3 unbroken consecutive green full-suite `pull_request` runs on PR #2122 (`52084855443` at `f516a3832f`, `52086763185` at `5f88cf0eac`, `52087793150` at `f9f637eb87`, zero failed runs in between) finished with **0 jobs over `420 s`** (longest executed jobs: **`348 s`**, **`368 s`**, **`357 s`**). `PR Gate (fleet)` dropped from **`774 s`** to **`281 / 309 / 246 s`**, **`342 / 304 / 265 s`**, and **`321 / 357 / 260 s`**. `PR Gate (server 1..12)` ran **`208–353 s`**, `PR Gate (web 1..8/8)` ran **`209–368 s`**, `PR Gate (packages 1..3/3)` ran **`187–306 s`** after scoping `packages 1/3` `apt-get update` to `ubuntu.sources` and missing packages only in #2122, and `PR Gate` (`verdict`) enforced `--expect-total 24` exact-once shard validation (`test-sharded.mjs` rejects duplicates, out-of-range indices, missing shards, and inconsistent totals), proving **`24/24` server shards (`1,902` files, `25,685` tests, `0` failed)**, **`15/15` package jobs**, and **`93/93` fleet unit tests**, each run exactly once.
  - **Actions cache hygiene:** Version-keying Playwright (`playwright-chromium-shell-Linux-X64-1.60.0`, `106.5 MB` seeded on `refs/heads/main`) and Electron caches in #2119 plus pruning 18 obsolete pre-#2119 SHA-keyed / merged-PR Playwright caches (`1.92 GB`) cut repo active cache size from **`10.83 GB`** (`54` caches) to **`8.23 GB`** (`7.67 GiB`, `42` caches) at `07:40Z`. Across all 7 `Checks` runs on PR #2122, Playwright stayed at **1 single `106.5 MB` cache copy** and PR #2122 added `0` new caches (subsequent growth to `10.03 GB` at `09:39Z` came from unrelated open PR #2123's `1.80 GB` Windows caches).
  - **Post-#2106 web transform cache stability (`release/1.3.41` and `release/1.3.42`):** Across two automatic version-only releases and UTC midnight rollover (`2026-12-26 -> 2026-12-27`), the salt hash stayed `3f7a8a28f0e7d77709c40d1ef9cc11afba831e7102338c3deff78bbcc8f3ff32`, `Web transform cache` hit warm (`61 s` rollover, `31 s` instant hit), and `0 of 11` post-#2106 PR `Checks` web builds went cold (`Google` `47 s` median, `Slack` `39 s` median).
  - **Overall 30-push merge-ready verdict (honest `AC-04` reading):** Across the December 26 post-#2080 35-push cohort (`>= 30` green pushes), overall push-to-merge-ready median fell **842 s to 448 s** (`1.88x`, 95% interval `[52, 685]`, short of `421 s`, skewed by fast-path pushes `< 120 s`: `34.3%` after vs `12.3%` before; non-fast **873 s to 702 s**, `1.24x`; p95 **1,199 s to 1,294 s** governed by `iOS Device Layout` and `Desktop`). Zero non-CI PR pushes have landed since #2122 merged (`09:39Z`), so the 30-push post-#2122 merge-ready cohort will need 30 live PR pushes to re-score.
- **`anton-abyzov/vskill-platform`: 2x was NOT reached (sample too small).** Sample remains 5 green PR pushes (7 total, all 4 shards) after [vskill-platform#259](https://github.com/anton-abyzov/vskill-platform/pull/259). Push median **402 s to 354 s** (`1.14x`), 95th **550 s to 592 s**, green `unit tests` wall median **434 s to 331 s** (`1.31x`, across all 39 baseline green runs).
- **`anton-abyzov/specweave`: Unchanged by design; 2x not applicable (sample too small).** Sample remains 4 green PR pushes (median **253 s**, 95th **661 s**, baseline **203 s**).

```chart
bars | Persi full-suite Checks worst executed job: before vs after Round 2 (s) | s
PR Gate fleet before #2120 | 774
PR Gate server max before #2119 | 500
PR Gate packages 2/3 before #2119 | 477
AC-02 target ceiling | 420
PR #2122 Run 2 max job (web 3/8) | 368
PR #2122 Run 3 max job (fleet 2/3) | 357
PR #2122 Run 1 max job (web 3/8) | 348
PR #2122 server max (3 runs) | 353
PR #2122 packages max (3 runs) | 306
```

```chart
bars | Persi Actions cache before vs after #2119 prune (GB) | GB
Post-#2106 before #2119 | 10.83
GitHub eviction ceiling | 10.00
Post-#2119/#2120 after prune (07:40Z) | 8.23
```

## Round 2 AC-02 verification: 3 unbroken consecutive green full-suite `pull_request` runs (PR #2122)

Every run below was triggered by `event: pull_request` on [persi#2122](https://github.com/anton-abyzov/persi/pull/2122), passed through `changes` path selection, and executed the complete `Checks` suite (`24` server shards / `12` runners, `8` web shards, `3` package groups, `3` fleet macOS shards, `first run`, `typecheck`, `Google`, `Slack`, `release`, `mobile native`, `Linux worker rollout`, `feature library`, `Security`):

| Run # | Run ID | Trigger & SHA | Wall time | Runner min (`Checks`) | Jobs | Longest executed job | Max queue wait | Server 1..12 | Web 1..8 | Fleet 1..3 | Packages 1..3 | Jobs > 420 s | Verdict proof |
|---:|---|---|---:|---:|---:|---|---|---|---|---|---|---:|---|
| 1 | `52084855443` | `pull_request` #2122 (`f516a3832f`) | 566 s | 140.6 | 41 | `web 3/8` (**348 s**) | `fleet 2/3` (241 s) | 208–307 s | 224–348 s | 281 / 309 / 246 s | 306 / 220 / 240 s | **0** | `--expect-total 24`, 15 pkg, 93 fleet |
| 2 | `52086763185` | `pull_request` #2122 (`5f88cf0eac`) | 474 s | 148.1 | 41 | `web 3/8` (**368 s**) | `mobile native` (231 s) | 227–353 s | 255–368 s | 342 / 304 / 265 s | 250 / 224 / 242 s | **0** | `--expect-total 24`, 15 pkg, 93 fleet |
| 3 | `52087793150` | `pull_request` #2122 (`f9f637eb87`) | 755 s | 147.9 | 41 | `fleet 2/3` (**357 s**) | `fleet 1/3` (412 s) | 232–342 s | 209–299 s | 321 / 357 / 260 s | 298 / 187 / 198 s | **0** | `--expect-total 24`, 15 pkg, 93 fleet |

Reference unqueued `workflow_dispatch` runs on `main` (`c43cde5f71`) and earlier PR #2122 runs (for full transparency):
- **Unqueued `main` `workflow_dispatch` runs (post-#2120):** `52074513087` (40 jobs, wall **414 s** = `2.15x` vs `889 s`, max queue `5 s`, max job `typecheck` **394 s**, `151.7` runner-min, `0 > 420 s`) and `52075337222` (40 jobs, wall **381 s** = `2.33x` vs `889 s`, max queue `14 s`, max job `web 8/8` **359 s**, `145.9` runner-min, `0 > 420 s`). Plus PR #2120 run `52073181684` (`pull_request`, 41 jobs, wall `520 s` = `1.71x`, max queue `225 s`, max job `web 8/8` **351 s**, `0 > 420 s`).
- **Earlier PR #2122 runs prior to the unbroken 3-run streak:** `52079150115` (`053866893e`, green, `packages 1/3` hit `429 s` due to a `155 s` `azure.archive.ubuntu.com` `apt-get` throttle, which motivated the `ubuntu.sources` + missing-packages-only fix in `56c8cf1abe`); `52080161225` (`5022b04e71`, failed in `Set up job` when `codeload.github.com` timed out downloading `voidzero-dev/setup-vp`); `52081298029` (`56c8cf1abe`, green, max `380 s`, `0 > 420 s`, `packages 1/3` apt step `16 s`); `52082499661` (`2b93866a6f`, green, max `348 s`, `0 > 420 s`); `52083737555` (`8517739426`, `40/41` jobs green all `<= 352 s`, failed only in `PR Gate (Slack)` on an external `HTTP 503` fetching SPDX license `BSL-1.0`). Immediately after `52083737555`, runs `52084855443`, `52086763185`, and `52087793150` formed an unbroken 3-of-3 consecutive green `pull_request` streak with `0/123` jobs over `420 s`.

Notes on the 3-run `pull_request` verification:
- **Zero jobs exceeded `420 s` across all 123 executed jobs (`0/123`)**; the slowest executed job across all 3 runs was `PR Gate (web 3/8)` at **`368 s`** (`52 s` margin).
- **Queue wait transparency:** On PR #2122, touching `.github/workflows/checks.yml` launches 5 macOS jobs at once (`fleet 1/3..3/3`, `release`, `mobile native`) plus `Scripts on macOS` (`6` macOS jobs total), which exceeds GitHub's free macOS concurrency slot limit and queued 1 macOS job for `231–412 s` per run (pushing `pull_request` wall time to `474–755 s`, median `566 s` = `1.57x` vs `889 s` baseline). Unqueued full-suite `Checks` wall time (`52074513087`, `52075337222`) is **`381–414 s`** (**`2.15x–2.33x`** vs `889 s`).
- **Exact coverage proof (`AC-03`):** Every verdict log (`52084855443`, `52086763185`, `52087793150`, and `52075337222`) proved **24/24 server shards** via `--expect-total 24` (`1,902` files / `25,685` tests / `0` failed, matching pre-#2119 `52068036640`), **8/8 web shards** (`1,695` files / `18,413` tests), **15/15 package jobs**, and **93/93 fleet unit tests**, each run exactly once.
- **Post-#2106 PR failure-rate root cause:** All **4 of 17 (23.5%)** completed PR `Checks` failures in the post-#2106 window were real PR code or test assertion defects (`52010255781`, `52014521203` in `packages 1/3` scripts suite; `52019081309` in `typecheck` + `server 8`; `52064947633` in `web 2/6` on `src/retiredIcons.guard.test.ts`), with **0 CI flakes and 0 web-shard timeouts**.

## December 27, 2026 post-#2106 cache survival (`2026-12-26T21:14Z` to `2026-12-27T06:00Z`)

Two automatic version-only releases bumped `apps/web/package.json` `"version"` on `main` after PR #2106 merged (`bad5679a87`, `2026-12-26T21:14:49Z`):
- **`release/1.3.41`** (PR #2112, `00055d2336`, merged `2026-12-27T00:03:15Z`, crossing UTC midnight `2026-12-26 -> 2026-12-27`).
- **`release/1.3.42`** (PR #2114, `8c1399d9a5`, merged `2026-12-27T00:55:24Z`).

Evidence from Actions caches and job logs:
1. **Hash invariance:** Both UTC days produced `3f7a8a28f0e7d77709c40d1ef9cc11afba831e7102338c3deff78bbcc8f3ff32` (`52009663215` saved `2026-12-26` at `220 s` cold; `52028826879` rolled over warm on `release/1.3.41` in `61 s`; `52034557239` hit instantly on `release/1.3.42` in `31 s`).
2. **PR `Checks` builds (`n=11` strictly post-#2106):** `PR Gate (Google)` `Build the web app` median **47 s** (`31–80 s`, `0` cold), `PR Gate (Slack)` median **39 s** (`28–85 s`, `0` cold).
3. **Actions cache hygiene:** After #2119 + pruning 18 obsolete Playwright caches (`07:40Z`), `/actions/cache/usage` dropped from `10.83 GB` to **`8.23 GB`** (`7.67 GiB`, `42` caches; `1` Playwright cache `playwright-chromium-shell-Linux-X64-1.60.0` at `106.5 MB` on `refs/heads/main`, down from `18` copies / `1.83 GB`). PR #2122 added `0` new caches across 7 runs.

---

## Before and after summary (all 3 repositories)

```chart
bars | Persi like-for-like medians across rounds (s) | s
All settled pushes before (n=381) | 842
All settled pushes post-#2080 (n=35) | 448
Full-suite Checks wall before (n=28) | 889
Full-suite Checks wall post-#2080 (n=19) | 450
Full-suite Checks wall post-#2106 (n=5) | 550
Full-suite PR #2122 wall queued (n=3) | 566
Full-suite main wall unqueued (n=2) | 398
```

All runner-minute figures below report consistent **all-PR-workflows raw runner minutes per green PR push** (sum of executed job durations across every workflow run triggered on that PR head SHA), alongside workflow-specific (`Checks`-only, full `Checks`, or `unit tests`-only) raw runner minutes for direct comparison:

| Repository | Window | Green pushes | Median | 90th | 95th | Runner minutes per push (all PR workflows; workflow-only) | 2x reached? |
|---|---|---:|---:|---:|---:|---|---|
| `anton-abyzov/persi` before | Dec 18 to Dec 25, 2026 | 381 | 842 s `[816, 864]` (non-fast 873 s; full `Checks` 889 s / push 919 s) | 952 s (`Checks`) | 1,199 s | **75.9** all PR workflows (latest 35 green PR pushes); 66.7 `Checks`-only; 94.0 full `Checks` (n=28) | Baseline |
| `anton-abyzov/persi` after #2080 (35-push cohort) | Dec 25 `22:03Z` to Dec 26 `20:16Z` | 35 (`score.mjs`) | 448 s `[52, 685]` (non-fast 702 s; full `Checks` 450 s / push 819 s) | 683 s (`Checks`) | 1,294 s | **56.1** all PR workflows (n=40 green PR pushes); 55.7 `Checks`-only; 122.7 full `Checks` (n=19) | No (`1.88x` all / `1.24x` non-fast, p95 worse) |
| `anton-abyzov/persi` after #2106 (post-release) | Dec 26 `21:14Z` to Dec 27 `06:00Z` | 11 (`score.mjs`) | 338 s `[48, 550]` (full `Checks` 550 s, n=5) | n/a | 787 s | **52.3** all PR workflows (n=12 green PR pushes); 30.9 `Checks`-only; 122.5 full `Checks` (n=5) | No (sample < 30; AC-02 `0/5`) |
| `anton-abyzov/persi` after #2119 + #2120 + #2122 | Dec 27 `07:20Z` to `09:38Z` | 3 unbroken PR #2122 runs (+ 2 unqueued `main` runs) | PR #2122 max job **348 / 368 / 357 s** (`0 > 420 s`); queued PR wall **566 s** (`474–755 s`, `1.57x`); unqueued `main` wall **398 s** (`381–414 s`, `2.15x–2.33x`) | n/a | n/a | **147.9** full `Checks` median (`140.6–148.1`, +57% vs 94.0 full `Checks` baseline; +4.3 min `Scripts on macOS` = **152.2** all PR workflows on PR #2122) | Worst job **2.10x–2.22x**; unqueued full `Checks` **2.15x–2.33x**; 30-push cohort pending live PRs |
| `anton-abyzov/vskill-platform` before | Dec 11 to Dec 25, 2026 | 46 (36 PR SHAs) | 402 s (`unit tests` 434 s, n=39) | 502 s | 550 s | **18.6** all PR workflows (n=36 green PR pushes); 10.9 raw / 13 billed `unit tests` (n=35) | Baseline |
| `anton-abyzov/vskill-platform` after #259 | Dec 25 `19:40Z` to Dec 27 `06:00Z` | 5 (of 7) | 354 s (`unit tests` 331 s, 1.31x) | 592 s | 592 s | **19.4** all PR workflows (n=5, +4.3%); 12.0 raw / 14 billed `unit tests` | No (sample too small) |
| `anton-abyzov/specweave` before | Dec 11 to Dec 25, 2026 | 61 | 203 s | 727 s | 852 s | **~9.0** all PR workflows | Baseline |
| `anton-abyzov/specweave` after (unchanged) | Dec 25 `19:40Z` to Dec 27 `06:00Z` | 4 | 253 s | 661 s | 661 s | **8.6** all PR workflows | No change (sample too small) |

## What shipped and coverage proof

- **`anton-abyzov/persi` PR #2074** (`a8a86ce01d`, merged December 25, 2026; Gemini 4 Neon review `ship`): web 2 to 6 shards with 3 workers; server 6/3 to 18/9 shards/runners; fresh `shardWeights.json`; first-run fixtures moved out of `packages 1/3`.
- **`anton-abyzov/persi` PR #2080** (`4e4141c81c`, merged December 25, 2026; Gemini 4 Neon review `ship`): per-file React Compiler Babel transform cache (`apps/web/vite/transformCache.ts`) enabled only via `STUDIO_WEB_TRANSFORM_CACHE` in 5 CI builds.
- **`anton-abyzov/persi` PR #2106** (`bad5679a87`, merged December 26, 2026; Claude Opus 5.6 review `ship`): version-exempt `webTransformCacheSalt()`, `--print-key` CLI, hash-keyed Actions caches in `checks.yml` and `desktop-windows-linux.yml`, and unit tests.
- **`anton-abyzov/persi` PR #2119** (`22f1d85924`, merged December 27, 2026; Claude Opus 5.6 Round 2 review `review-claude-opus-5-6-3.md` `ship`, 45/45 green): server expanded to 24 shards / 12 runners with folded pairs `(1,24)..(12,13)` and `fetch-depth: 1` on `server_full`, full-suite web expanded to 8 shards, full 1,902-file CI `shardWeights.json`, `Grade core thread outcomes` moved to server 12, `ensure-playwright-shell.sh` with `ldd` missing-lib check, version-keyed Playwright & Electron caches in `checks.yml` and `platform-tests.yml`, and `libsecret-1-dev` + Electron runtime install limited to `packages 1/3`.
- **`anton-abyzov/persi` PR #2120** (`c43cde5f71`, merged December 27, 2026; Claude Opus 5.6 review `review-claude-opus-5-6-4.md` `ship`, 47/47 green): deterministic weighted 3-way macOS sharding in `scripts/studio-fleet/run-tests.sh` (`--shard I/N`, `--list`) with `scripts/studio-fleet/shardWeights.json` and `test-run-tests-shard.mjs`, split Linux musl resource-monitor helper builds across shards 2 and 3, and `Check the fleet shards add up` in `PR Gate` (`verdict`).
- **`anton-abyzov/persi` PR #2122** (`10e7bd6711`, merged December 27, 2026; Claude Opus 5.6 review `ship`, 47/47 green): hardened `scripts/release/test-sharded.mjs` `mergeSummaries` to enforce exact-once server shard indices (rejecting empty summaries, invalid/inconsistent totals, out-of-range indices, duplicates, and `--expect-total 24` mismatches) with unit tests in `scripts/release/test-sharded.test.mjs`, passed `--expect-total 24` from `.github/workflows/checks.yml` `verdict`, and scoped `PR Gate (packages 1/3)` `apt-get update` to `ubuntu.sources` and missing packages only.
- **`anton-abyzov/vskill-platform` PR #259** (`68e21ed0b7`, merged December 25, 2026): unit tests 2 to 4 shards (`876` files / `10,641` tests).
- **`anton-abyzov/specweave`**: unchanged.

## Acceptance criteria status

- `[x]` **AC-01:** Report covers median, slow-end, like-for-like cohorts, and consistent all-PR-workflows runner minutes before and after for all 3 repositories from real runs with scripts and run IDs.
- `[x]` **AC-02:** **Met.** 3 unbroken consecutive green full-suite `pull_request` `Checks` runs on PR #2122 (`52084855443`, `52086763185`, `52087793150`) had **0 jobs over `420 s`** (longest executed job `348 s`, `368 s`, `357 s`), and `PR Gate` (`verdict`) enforced exact-once coverage for every server shard (`--expect-total 24`, `24/24`), every package suite (`15/15`), and every fleet unit test (`93/93`).
- `[x]` **AC-03:** Exact file and test counts held before and after across Persi (`1,902` server files / `25,685` tests, `1,695` web files / `18,413` tests, `93` fleet tests) and `vskill-platform` (`876` files / `10,641` tests).
- `[x]` **AC-04:** Plain per-repo 2x verdicts stated, using 35 settled green pushes after #2080 for Persi (`>= 30`), reporting explicit queued (`1.57x`) vs unqueued (`2.15x–2.33x`) full-suite `Checks` speedups after #2122 while noting that the 30-push post-#2122 merge-ready cohort awaits live PR traffic, and noting small samples for `vskill-platform` (5) and `specweave` (4).
- `[x]` **AC-05:** PRs #2074, #2080, #2106, #2119, #2120, #2122, and `vskill-platform` #259 passed required CI, cleared cross-family adversarial review with 0 open high findings, and merged.
- `[x]` **AC-06:** Project memory `reference_optimization_prompts_playbook.md` section `## 5. CI speed` updated and kept under 25 lines.

## How to repeat the measurement

```bash
# Inspect the 3 unbroken consecutive green full-suite pull_request Checks runs on PR #2122 (AC-02):
for run in 52084855443 52086763185 52087793150; do
  GH_TOKEN="$(gh auth token --user anton-abyzov)" gh api "repos/anton-abyzov/persi/actions/runs/$run/jobs?per_page=100"
done

# Inspect the 2 unqueued main workflow_dispatch runs for unqueued wall time comparison:
for run in 52074513087 52075337222; do
  GH_TOKEN="$(gh auth token --user anton-abyzov)" gh api "repos/anton-abyzov/persi/actions/runs/$run/jobs?per_page=100"
done

# Inspect live Actions cache usage:
GH_TOKEN="$(gh auth token --user anton-abyzov)" gh api repos/anton-abyzov/persi/actions/cache/usage

# Re-score the December 26 35-push cohort and December 27 post-#2106 cohort:
GH_TOKEN="$(gh auth token --user anton-abyzov)" node repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/collect.mjs \
  --since 2026-12-25T20:24:00Z --until 2026-12-26T20:16:00Z --repo anton-abyzov/persi \
  --out /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/persi-after.jsonl
```

Raw evidence saved on M5 under `/Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/post-2106/ac02-final-3pr-runs.json` (unbroken PR #2122 streak), `/Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/post-2106/ac02-final-3runs.json` (post-#2120 runs), `/Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/persi-allwf-jobs/`, and `/Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/vskill-platform-allwf-jobs/`.
