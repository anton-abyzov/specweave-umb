# Batch app releases on a six-hour cadence

## Problem

SpecWithCode releases go out one per merge. The November 30 decision (1574) said "daily by default, faster on request", but `scripts/release/request-release.sh` dispatches Release macOS on every call and every agent session calls it after its merge. Measured on December 5, 2026 for the 30 days before it: 318 releases (10.6 a day, 29 on the busiest day), 452 Release macOS runs, 836 GB of release assets. Versions 1.1.44 to 1.1.52 were cut within 7 hours, one PR each.

Owner, December 5, 2026: "It's better to combine a couple of features or fixes in one release because it seems like we are releasing too often. ... I would prefer some kind of a cadence, maybe of releases, at least every 4 or 6 hours ... and maybe one at night."

Cost facts (sources in `reports/cost-facts.md`): the repository is public, so GitHub-hosted standard runners and release storage are free; the macOS build runs on the self-hosted M1 (`swc-release`), about 47 minutes per release. Money is not the problem. The cost is the M1 being busy about 260 hours a month, every machine being offered up to 29 updates a day, and a releases page nobody can read.

## Scope

In: the app repository's release request helper, the scheduled release workflow, their tests and docs; the umbrella manifest, runbook and `AGENTS.md` release line; the decision memory.

Out: the Release macOS, Release Windows and Linux and Release train workflows (how one release is built and promoted); version numbering; updater behaviour; a billing-scope token for exact dollar figures.

## Acceptance Criteria

- [ ] AC-01: A plain `request-release.sh --by NAME` dispatches nothing. It prints that `main` is released at the next scheduled window, names that time in UTC, names `--urgent`, and exits 0.
- [ ] AC-02: `request-release.sh --urgent "<reason>"` dispatches Release macOS now (or joins the waiting run), with the reason in the run title; an empty reason is refused, and no option is ever read as another option's value. `--wait` works with it as before.
- [ ] AC-03: `--wait` without `--urgent` dispatches nothing and exits 2 ("not released yet"), the same code `--released` uses.
- [ ] AC-04: The scheduled workflow runs four times a day (05:07, 11:07, 17:07, 23:07 UTC: midnight, 6 AM, noon and 6 PM Eastern standard time). It requests a release only when `main` holds unreleased commits and otherwise ends green. Its request joins a Release macOS run that waits for its turn, or queues one run behind a running release, so a window is never lost to a release in progress (changed in review round 1; it first skipped such a window).
- [ ] AC-05: A test fails when the windows the helper prints differ from the workflow's cron lines.
- [ ] AC-06: `docs/studio/release-train.md`, `docs/studio/releasing.md`, the app `AGENTS.md`, the umbrella runbook, manifest and `AGENTS.md`, and the decision memory state the cadence, what counts as urgent, and that agents do not request a release per merge.

## Approach

1. `scripts/release/request-release.sh`: three ways in. Plain: print the next window and stop. `--urgent REASON`: today's dispatch path, label `<by> urgent: <reason>`. `--scheduled`: today's dispatch path for the workflow, label `scheduled`. The window hours live in one constant, `RELEASE_WINDOW_HOURS_UTC`.
2. `.github/workflows/release-daily.yml`: keep the file name (run history, links), rename to "Release scheduled", four cron lines, call `--scheduled`.
3. `scripts/release/test-release-plan.py`: update the helper tests, add the plain, urgent, wait and cron-sync cases.
4. Docs in the app repository; then the umbrella manifest (`default_args` loses `--wait`), runbook and `AGENTS.md`.

Rejected: a 4-hour cadence (6 windows a day, and a release takes about 1.5 hours from window to Latest, so a third of the day would be spent releasing); nightly only (a morning fix would wait up to 24 hours, which is what pushed sessions to request per merge); a rate limit inside Release macOS (a request would look accepted and then do nothing; refusing at the helper says so at once); a queue file of pending requests (the schedule already releases everything `main` holds, so there is nothing to remember).

Risk: sessions mark everything urgent. The reason is required, lands in the run title, and the docs name the urgent cases.

## Decisions

### Asked
- none (the owner asked for the cadence to be chosen)
### Defaulted (change any before sw-do)
- D-01 Cadence: every 6 hours, four windows a day, the 05:07 UTC one (midnight Eastern) being the nightly. Skipped when nothing merged.
- D-02 Urgent means: a broken install or update, data loss, a security fix, a crash or a blocker for people using the app, or the owner asking for it now.
- D-03 Cron stays in UTC, so the windows move one hour in local time during daylight saving.
### Open
- none

## Tasks

### T-01 Record the cost facts
- AC: AC-06 | Files: .specweave/increments/1673-app-release-cadence/reports/cost-facts.md | Test: test -s .specweave/increments/1673-app-release-cadence/reports/cost-facts.md

### T-02 Helper: plain requests wait for the window, `--urgent` and `--scheduled` dispatch
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/release/request-release.sh, repositories/anton-abyzov/specwithcode/scripts/release/test-release-plan.py | Test: python3 -B scripts/release/test-release-plan.py

### T-03 Scheduled workflow: four windows a day
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/release-daily.yml, repositories/anton-abyzov/specwithcode/scripts/release/test-release-plan.py | Test: python3 -B scripts/release/test-release-plan.py

### T-04 App docs and AGENTS.md
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/docs/studio/release-train.md, repositories/anton-abyzov/specwithcode/docs/studio/releasing.md, repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/.github/workflows/release-macos.yml | Test: grep -q "urgent" docs/studio/release-train.md

### T-05 Umbrella manifest, runbook, AGENTS.md and decision memory
- AC: AC-06 | Files: .specweave/release/manifest.json, .specweave/release/README.md, AGENTS.md | Test: bash scripts/release/release-self-test.sh
