---
title: "CI speed round, December 27, 2026: post-release re-measurement across 3 repositories"
thread: "mcp:bcaa0911-95e7-4372-a4ed-b2349b7b5439"
threadTitle: "Audit and optimize Persi CI pipelines"
increment: "2042-ci-merge-ready-2x"
savedAt: "2026-12-27T06:05:00Z"
---

# CI speed round, December 27, 2026: post-release re-measurement across 3 repositories

Prompt 5 of 9, "Make CI 2 to 4 times faster". Increment `2042-ci-merge-ready-2x`. Updated December 27, 2026 at `06:00Z` after PR #2106 (`T-06`) and two automatic version-only releases (`release/1.3.41` and `release/1.3.42`).

## Verdict per repository

- **`anton-abyzov/persi`: 2x was NOT reached, and AC-02 remains UNMET.**
  - **Post-#2106 / post-release verification (December 26 `21:14Z` to December 27 `06:00Z`):** The `T-06` web transform cache fix ([persi#2106](https://github.com/anton-abyzov/persi/pull/2106), `bad5679a87`) **worked as designed**. Across both `release/1.3.41` (crossing UTC midnight `2026-12-26 -> 2026-12-27`) and `release/1.3.42`, the salt hash stayed `3f7a8a28f0e7d77709c40d1ef9cc11afba831e7102338c3deff78bbcc8f3ff32`, `Web transform cache` on `main` restored yesterday's cache warm (`61 s` build on `1.3.41`, `0 s` rebuild / `31 s` total on `1.3.42`), and **0 of 11** post-#2106 PR `Checks` web builds went cold (`PR Gate (Google)` median **47 s**, `PR Gate (Slack)` median **39 s**).
  - **AC-02 after PR #2106 (5 strictly post-#2106 full-suite green `Checks` runs):** **`0 of 5` runs stayed `<= 420 s`** (max consecutive streak **0**; **1 of 5** / streak **1** excluding macOS `PR Gate (fleet)`). Full-suite `Checks` wall median was **550 s** (p95 `795 s`), longest-job median **500 s**, runner minutes median **122.5**. Remaining blockers over `420 s`: **macOS `PR Gate (fleet)` (`750 s`, `774 s`)**, **`PR Gate (server 8)` (`500 s`)**, **`PR Gate (packages 2/3)` (`477 s`)**, **`PR Gate (server 1)` (`464 s`, `426 s`)**, **`PR Gate (server 9)` (`436 s`)**, and **`PR Gate (server 7)` (`435 s`)**.
  - **Main post-#2080 35-push cohort (December 25 `22:03Z` to December 26 `20:16Z`):** Overall push-to-merge-ready median fell **842 s to 448 s** (`1.88x`, 95% interval `[52, 685]`, short of `421 s`), skewed by fast-path pushes (`< 120 s`: **12.3%**, 47/381 before vs **34.3%**, 12/35 after). Like-for-like: non-fast settled pushes **873 s to 702 s** (`1.24x`), full-suite `Checks` wall **889 s to 450 s** (`1.98x`, runner minutes **94.0 to 122.7**, +30%), full-suite push-level **919 s to 819 s** (`1.12x`), overall 95th **1,199 s to 1,294 s**. Post-#2106 `score.mjs` sample (11 green pushes, too small for a standalone 30-push verdict): median **338 s** `[48, 550]`, p95 **787 s** (non-fast 8/12 median **507.5 s**).
- **`anton-abyzov/vskill-platform`: 2x was NOT reached (sample too small).** Zero new PR pushes landed after December 26 `20:16Z`; sample remains 5 green PR pushes (7 total, all 4 shards) after [vskill-platform#259](https://github.com/anton-abyzov/vskill-platform/pull/259). Push median **402 s to 354 s** (`1.14x`), 95th **550 s to 592 s**, green `unit tests` wall median **434 s to 331 s** (`1.31x`, across all 39 baseline green runs).
- **`anton-abyzov/specweave`: Unchanged by design; 2x not applicable (sample too small).** Zero new PR pushes landed after December 26 `20:16Z`; sample remains 4 green PR pushes (median **253 s**, 95th **661 s**, baseline **203 s**).

```chart
bars | Persi T-06 post-release web build step duration (s) | s
Google cold pre-#2106 (n=23) | 210
Google warm post-#2106 (n=11) | 47
Slack cold pre-#2106 (n=25) | 195
Slack warm post-#2106 (n=11) | 39
Main cache build cold #2106 | 220
Main cache build release 1.3.41 | 61
```

```chart
bars | Persi post-#2106 full-suite Checks jobs exceeding 420 s (max s) | s
PR Gate fleet macOS | 774
PR Gate server 8 | 500
PR Gate packages 2/3 | 477
PR Gate server 1 | 464
PR Gate server 9 | 436
PR Gate server 7 | 435
AC-02 ceiling | 420
```

## December 27, 2026 post-#2106 and post-release verification (`2026-12-26T21:14Z` to `2026-12-27T06:00Z`)

### 1. Warm web-transform cache survival across two version-only releases (PROVEN)

Two automatic releases bumped `apps/web/package.json` `"version"` on `main` after PR #2106 merged (`bad5679a87`, `2026-12-26T21:14:49Z`):
- **`release/1.3.41`** (PR #2112, `00055d2336`, merged `2026-12-27T00:03:15Z`, crossing UTC midnight `2026-12-26 -> 2026-12-27`).
- **`release/1.3.42`** (PR #2114, `8c1399d9a5`, merged `2026-12-27T00:55:24Z`).

Key evidence from GitHub Actions caches and job logs:
1. **Hash invariance:** Both UTC days produced the exact same salt hash `3f7a8a28f0e7d77709c40d1ef9cc11afba831e7102338c3deff78bbcc8f3ff32`:
   - `web-transform-checks-Linux-X64-3f7a8a28...ff32-2026-12-26` (26.6 MB, saved `2026-12-26T21:20:34Z` by run `52009663215`, cold initial build `220 s`).
   - `web-transform-checks-Linux-X64-3f7a8a28...ff32-2026-12-27` (26.7 MB, saved `2026-12-27T00:05:40Z` by run `52028826879`).
2. **`release/1.3.41` merge (`52028826879`, `00:03:18Z`):** `Restore compiled web modules` hit `web-transform-checks-Linux-X64-3f7a8a28...ff32-2026-12-26` via the `...-${hash}-` prefix, ran `Build the web app` warm in **`1m 1s`** (`@rolldown/plugin-babel transform`: `47.8 s`, 3,617 calls vs `3m 1s` / `244 s` cold pre-#2106), and saved the `2026-12-27` key.
3. **`release/1.3.42` merge (`52034557239`, `00:55:27Z`):** `Look for today's compiled web modules` hit `web-transform-checks-Linux-X64-3f7a8a28...ff32-2026-12-27` immediately and finished in **`31 s`** (`0 s` build, `0 s` save). All 8 other post-#2106 `main` pushes on the same UTC day hit in `28 s` to `35 s`.
4. **PR `Checks` builds (`n=11` strictly post-#2106):** `PR Gate (Google)` `Build the web app` ran **47 s median** (`31 s` to `80 s`, `0` cold builds) and `PR Gate (Slack)` ran **39 s median** (`28 s` to `85 s`, `0` cold builds).
5. **Desktop cache note:** Zero `push` runs on `main` triggered `Desktop Windows and Linux` after PR #2106 merged (path-filtered to desktop files), so `web-transform-desktop-*` caches under the new hash-keyed name have not been seeded yet. The 3 PR desktop runs (`52010255771`, `52014521158`, `52015154457`, `21:19Z` to `22:02Z`) saw expected initial cache misses (`319 s` to `458 s` Windows, `348 s` to `442 s` Linux, `690 s` to `715 s` macOS) until the next desktop-path merge to `main`.

### 2. AC-02 re-measurement on post-#2106 full-suite green `Checks` runs (STILL UNMET)

Across all 32 SHAs in `persi-post2106.jsonl`, 31 include PR #2106 (`bad5679a87`) in their git ancestry (1 diverged SHA `4dad18bf5e`, run `52010782568`, had `PR Gate (fleet)` `785 s` and Linux max `server 6` `420 s`).

| Run ID | Created (UTC) | SHA | Wall | Runner min | Longest job | Longest Linux job | Jobs > 420 s |
|---|---|---|---:|---:|---|---|---|
| `52020479704` | `2026-12-26T22:48:47Z` | `aa2be49cde` | 550 s | 116.7 | `PR Gate (server 8)` 500 s | `PR Gate (server 8)` 500 s | `server 8` (500 s), `server 1` (464 s) |
| `52021332378` | `2026-12-26T22:56:26Z` | `c81e51114a` | 778 s | 131.6 | `PR Gate (fleet)` 750 s | `PR Gate (packages 2/3)` 477 s | `fleet` (750 s), `packages 2/3` (477 s) |
| `52022021631` | `2026-12-26T23:02:30Z` | `a6b1d54818` | 454 s | 118.1 | `PR Gate (server 7)` 435 s | `PR Gate (server 7)` 435 s | `server 7` (435 s), `server 1` (426 s) |
| `52023249013` | `2026-12-26T23:13:12Z` | `d9a6d5fa77` | 795 s | 132.6 | `PR Gate (fleet)` 774 s | `PR Gate (web 6/6)` 394 s | `fleet` (774 s) |
| `52027717843` | `2026-12-26T23:53:10Z` | `03fff4987d` | 465 s | 122.5 | `PR Gate (server 9)` 436 s | `PR Gate (server 9)` 436 s | `server 9` (436 s) |

- **AC-02 result (strictly post-#2106, n=5):** **`0 of 5` runs `<= 420 s`** (max consecutive streak **0**; **1 of 5** / streak **1** excluding macOS `fleet`). `PR Gate (Google)`, `PR Gate (Slack)`, `PR Gate (web 1..6/6)`, and `PR Gate (typecheck)` all stayed `<= 420 s` on every full-suite green run.
- **Post-#2106 stability, queue waits, and cache usage (strictly post-#2106):**
  - Completed PR `Checks` failure rate (excluding 3 cancelled, 1 in-progress): **4 of 17 (23.5%)** (`52010255781` and `52014521203` failed `packages 1/3`, `52019081309` failed `typecheck` + `server 8`, `52064947633` failed `web 2/6` on a real assertion in `src/retiredIcons.guard.test.ts`, duration `256.80 s`). **Web-shard timeouts remain ZERO (`0`).**
  - Queue waits `> 60 s`: **2 of 20** completed runs (**4 jobs**, max **296 s**), exclusively macOS jobs (`PR Gate (release)` `296 s` / `284 s`, `PR Gate (fleet)` `241 s` / `259 s`); **0 Linux jobs** queued `> 60 s`.
  - `score.mjs --against` on `persi-strict2106.jsonl` (11 green pushes, 16 settled): prints **`FAIL`** (exits `1`): `mergeReadyP50Seconds` `842 -> 338 s` `[48, 550]`, `mergeReadyP95Seconds` `1,199 -> 787 s`, `prRerunRate` `1.34% -> 0%`, `mainFailureRate` `3.15% -> 2.38%`, while `emptyRunsPerPush` (`0.09 -> 0.20`), `prFailureRate` (`5.03% -> 9.62%`), `releaseP50Seconds` (`1,234 -> 1,356 s`), and `releaseFailureRate` (`5% -> 25%`, 1 of 4: `Release Windows and Linux 1.3.41` failed on `Windows arm64`) regressed.
  - Repo Actions cache usage: **`10.83 GB`** (`10,831,582,400` bytes across 54 active caches, above the 10 GB eviction ceiling).

---

## Before and after summary (all 3 repositories)

```chart
bars | Persi like-for-like medians, before vs after #2080 (s) | s
All settled pushes before (n=381) | 842
All settled pushes after (n=35) | 448
Non-fast pushes before (n=334) | 873
Non-fast pushes after (n=23) | 702
Full-suite Checks wall before (n=28) | 889
Full-suite Checks wall after (n=19) | 450
Full-suite push-level before (n=28) | 919
Full-suite push-level after (n=19) | 819
```

| Repository | Window | Green pushes | Median | 90th | 95th | Runner minutes per push | 2x reached? |
|---|---|---:|---:|---:|---:|---|---|
| `anton-abyzov/persi` before | Dec 18 to Dec 25, 2026 | 381 | 842 s `[816, 864]` (non-fast 873 s; full `Checks` 889 s / push 919 s) | 952 s (`Checks`) | 1,199 s | 65.9 (mixed `Checks`, n=51); 94.0 (full `Checks`, n=28) | Baseline |
| `anton-abyzov/persi` after #2080 (35-push cohort) | Dec 25 `22:03Z` to Dec 26 `20:16Z` | 35 (`score.mjs`) | 448 s `[52, 685]` (non-fast 702 s; full `Checks` 450 s / push 819 s) | 683 s (`Checks`) | 1,294 s | 31.9 (all `Checks`, n=43); 122.7 (full `Checks`, n=19, +30%) | No (`1.88x` all / `1.24x` non-fast, p95 worse) |
| `anton-abyzov/persi` after #2106 (post-release) | Dec 26 `21:14Z` to Dec 27 `06:00Z` | 11 (`score.mjs`) | 338 s `[48, 550]` (full `Checks` 550 s, n=5) | n/a | 787 s | 122.5 (full `Checks`, n=5) | No (sample < 30; AC-02 `0/5`) |
| `anton-abyzov/vskill-platform` before | Dec 11 to Dec 25, 2026 | 46 | 402 s (`unit tests` 434 s, n=39) | 502 s | 550 s | 13 billed (`unit tests`) | Baseline |
| `anton-abyzov/vskill-platform` after #259 | Dec 25 `19:40Z` to Dec 27 `06:00Z` | 5 (of 7) | 354 s (`unit tests` 331 s, 1.31x) | 592 s | 592 s | 14 billed / 12.0 raw (`unit tests`); 24 billed / 19.4 raw (all PR workflows) | No (sample too small) |
| `anton-abyzov/specweave` before | Dec 11 to Dec 25, 2026 | 61 | 203 s | 727 s | 852 s | ~9 (all PR workflows) | Baseline |
| `anton-abyzov/specweave` after (unchanged) | Dec 25 `19:40Z` to Dec 27 `06:00Z` | 4 | 253 s | 661 s | 661 s | 8.6 (all PR workflows) | No change (sample too small) |

## Persi December 26 cohort split (commit ancestry of all 88 PR pushes)

Every pull request SHA in `persi-after.jsonl` (426 workflow runs, 88 PR SHAs, December 25 `20:24Z` to December 26 `20:16Z`) was classified by git ancestry against PR #2074 (`a8a86ce01d`, merged `2026-12-25T20:23:50Z`) and PR #2080 (`4e4141c81c`, merged `2026-12-25T22:03:13Z`), with 0 unknowns.

| Cohort | PR SHAs | `score.mjs` settled green | Push median (`score.mjs`) | Push 95th (`score.mjs`) | `Checks` green wall med / p95 | `Checks` full-suite wall med / p95 | `Checks` full runner-min med / p95 |
|---|---:|---:|---:|---:|---|---|---|
| Pre-#2074 (branches not rebased) | 7 | 3 | 485 s | 734 s | n/a | n/a | n/a |
| Post-#2074 / Pre-#2080 (`mid`) | 10 | 5 | 488 s | 1,061 s | 487 s / 1,051 s (n=5) | 894 s / 1,051 s (n=2) | 142.1 / 142.6 |
| Post-#2080 (December 26 window) | 71 | 35 | 448 s `[52, 685]` | 1,294 s | 409 s / 852 s (n=43) | 450 s / 852 s (n=19) | 122.7 / 146.8 |
| Combined Post-#2074 (`mid` + `post2080`) | 81 | 40 | 457 s `[397, 694]` | 1,265 s | 414 s / 871 s (n=48) | 455 s / 942 s (n=21) | 123.5 / 146.8 |

### Stability, failure rates, and queue times in the December 26 window (post-#2074)

- **`Checks` completed failure rate (excluding cancelled and unfinished):** rose from **49 of 557 (8.8%)** before (797 total runs, 238 cancelled, 2 unfinished) to **15 of 63 (23.8%)** post-#2074 (81 total, 17 cancelled, 1 unfinished) and **13 of 56 (23.2%)** post-#2080 (71 total, 14 cancelled, 1 unfinished).
- **`PR Gate (web *)` timeout failures with 3 workers: ZERO (`0`)** across all 81 post-#2074 runs and all 21 post-#2106 runs.
- **Server test timeouts:** 4 failed runs before and 4 after in the December 26 window (3 of 4 on one branch, `copiesElsewhere.test.ts` changed December 25); sharding is not proven to be the cause.
- **Queue times over 60 s (December 26 window):** 16 of 81 post-#2074 `Checks` runs had jobs wait more than 60 s (226 jobs total, max `792 s` in `mid`, `437 s` in `post2080`).

## What shipped and coverage proof

- **`anton-abyzov/persi` PR #2074** (`a8a86ce01d4fdab3706d6a30f426e01c9da439cc`, merged December 25, 2026; Gemini 4 Neon review round 1 `ship`): web 2 to 6 shards with 3 workers; server 6/3 to 18/9 shards/runners; fresh `shardWeights.json`; first-run fixtures moved out of `packages 1/3`. Coverage held: server 1,896 files / 25,504 tests, web 1,685 files / 18,319 tests.
- **`anton-abyzov/persi` PR #2080** (`4e4141c81c099294f641ea40dee24570112e452d`, merged December 25, 2026; Gemini 4 Neon review round 3 `ship`): per-file React Compiler Babel transform cache (`apps/web/vite/transformCache.ts`) enabled only via `STUDIO_WEB_TRANSFORM_CACHE` in 5 CI builds.
- **`anton-abyzov/persi` PR #2106** (`bad5679a874bb6ac166084ca5582a6b1fe391196`, merged December 26, 2026; Claude Opus 5.6 review `ship`, both low findings fixed in `9a56f80328`, 37/37 CI checks green): version-exempt `webTransformCacheSalt()`, `--print-key` CLI, hash-keyed Actions caches in `checks.yml` and `desktop-windows-linux.yml`, and unit tests.
- **`anton-abyzov/vskill-platform` PR #259** (`68e21ed0b7833bc29a5942643d9b81f0b957f37c`, merged December 25, 2026): unit tests 2 to 4 shards. Coverage held: 876 files / 10,641 tests.
- **`anton-abyzov/specweave`**: unchanged.

## Acceptance criteria status

- `[x]` **AC-01:** Report covers median, slow-end, like-for-like cohorts, and runner minutes before and after for all 3 repositories from real runs with scripts and run IDs.
- `[ ]` **AC-02:** **Not met.** Post-#2106 web transform caches stayed warm across `release/1.3.41` and `release/1.3.42` (`Google` `47 s`, `Slack` `39 s`), but **0 of 5** strictly post-#2106 full-suite green `Checks` runs stayed `<= 420 s` (max streak **0**; **1 of 5** / streak **1** excluding macOS `fleet`; December 26 post-#2080 cohort was 10/19, max streak 2). Remaining jobs exceeding `420 s`: macOS `PR Gate (fleet)` (`750 s` to `774 s`), `PR Gate (server 1/7/8/9)` (`426 s` to `500 s`), and `PR Gate (packages 2/3)` (`477 s`).
- `[x]` **AC-03:** Exact file and test counts held before and after across Persi and `vskill-platform`.
- `[x]` **AC-04:** Plain per-repo 2x verdicts stated, using 35 settled green pushes after #2080 for Persi (`>= 30`) and noting small samples for `vskill-platform` (5) and `specweave` (4).
- `[x]` **AC-05:** PRs #2074, #2080, #2106, and `vskill-platform` #259 passed required CI, cleared cross-family adversarial review with 0 open high findings, and merged.
- `[x]` **AC-06:** Project memory `reference_optimization_prompts_playbook.md` section `## 5. CI speed` updated and kept under 25 lines.

## How to repeat the measurement

```bash
# December 26 cohort (post-#2074 / post-#2080):
GH_TOKEN="$(gh auth token --user anton-abyzov)" node repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/collect.mjs \
  --since 2026-12-25T20:24:00Z --until 2026-12-26T20:16:00Z --repo anton-abyzov/persi \
  --out /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/persi-after.jsonl
node /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/recompute-report.mjs

# December 27 post-#2106 / post-release re-measurement:
GH_TOKEN="$(gh auth token --user anton-abyzov)" node repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/collect.mjs \
  --since 2026-12-26T21:14:00Z --until 2026-12-27T06:00:00Z --repo anton-abyzov/persi \
  --out /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/post-2106/persi-post2106.jsonl
node /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/post-2106/analyze-post2106.mjs

# Guardrail scorecard comparison (prints FAIL and exits 1):
node repositories/anton-abyzov/specwithcode/scripts/studio-ci-eval/score.mjs \
  /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/post-2106/persi-strict2106.jsonl \
  --against /Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/persi-score.json
```

All raw run records, ancestry maps, scorecards, analysis scripts, and per-job JSON caches live on M5 at `/Users/anton/.specwithcode/m5/scratch/2026-12-25-ci-2x/`:
- Baselines: `persi-runs.jsonl`, `persi-score.json`, `jobs/`, `jobs2/` (51 mixed / 28 full-suite `Checks` runs), `vskill-platform-runs.jsonl`, `specweave-runs.jsonl`.
- December 26 cohort: `persi-after.jsonl`, `persi-ancestry.json`, `persi-after-{pre2074,mid,post2074,post2080}.jsonl`, `persi-after-{post2074,post2080}-score.json`, `recompute-report.mjs`, `after-jobs/`, `vskill-platform-after.jsonl`, `vp-after-jobs/`, `specweave-after.jsonl`.
- December 27 post-#2106 cohort: `post-2106/persi-post2106.jsonl`, `post-2106/persi-strict2106.jsonl`, `post-2106/persi-strict2106-score.json`, `post-2106/ancestry-2106.json`, `post-2106/analyze-post2106.mjs`, `post-2106/jobs/` (63 runs), `post-2106/vskill-platform-post.jsonl`, `post-2106/specweave-post.jsonl`.
- Key post-#2106 run IDs: `main` initial hash cache `52009663215`, `release/1.3.41` warm rollover `52028826879`, `release/1.3.42` instant hit `52034557239`, full-suite green PR `Checks` (`52020479704`, `52021332378`, `52022021631`, `52023249013`, `52027717843`), `web 2/6` assertion failure `52064947633`, Desktop PRs (`52010255771`, `52014521158`, `52015154457`).
