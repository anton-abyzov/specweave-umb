# Persi performance, repository GitHub accounts and worktrees from T3 Code 0.1.17

## Problem

Theo's [announcement](https://x.com/theo/status/2134132514877030684) describes 2,562 changes. The [release](https://github.com/pingdotgg/t3code/releases/tag/v0.1.17) truncates its list. Persi's machine-wide GitHub choice cannot distinguish repositories. Previous audits through 1474 and benchmarks in 1619 predate this release.

## Scope

Review the complete tagged range and subsequent main commits through the audit snapshot. Compare against Persi main and previous work. Implement applicable improvements independently, with priority on identity, latency and safe worktrees. Preserve licenses, notices and branding.

## Acceptance Criteria

- [ ] AC-01 Every release and follow-up commit has a source, PR where present, disposition and evidence. Reconcile all announcement items and active owners.
- [ ] AC-02 Repository account selection distinguishes API, Git transport and authorship. Test linked worktrees, multiple remotes, concurrent operations, mismatches and unchanged defaults in isolated fixtures.
- [ ] AC-03 Measure before and after on the same fixture. Verify worktree creation, switching and cleanup preserve user changes.
- [ ] AC-04 Integrate remaining applicable changes with regression evidence, focused tests, builds and headless UI proof where relevant.
- [ ] AC-05 Independent Review track, required CI, merge and normal release verification recorded.

## Approach

Index tag history by commit and changed paths. Trace behavior to Persi code and tests. Collect baseline evidence before changes. Split implementation by subsystem and coordinate overlapping ownership.

## Decisions

Use synthetic credentials only. No global account switch, real auth changes, billing changes or manual release. Preserve explicit local choices and fail closed on conflicting identity.

## Tasks

### T-01 Reconcile release, follow-ups and prior work
- AC: AC-01 | Files: reports/coverage.tsv, reports/audit.md | Test: python3 reports/check.py

### T-02 Route repository identity
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/, repositories/anton-abyzov/specwithcode/apps/server/src/git/, repositories/anton-abyzov/specwithcode/apps/server/src/pullRequest/, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/sourceControl

### T-03 Measure and improve worktree and latency paths
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/git/, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/, reports/measurements.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/git

### T-04 Integrate other applicable findings by audited subsystem
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/, repositories/anton-abyzov/specwithcode/packages/, reports/audit.md | Test: node apps/server/scripts/cli.ts build

### T-05 Verify delivery
- AC: AC-05 | Files: reports/delivery.md | Test: specweave verify 1965
