# 2094 Web lint errors blocking 1709

## Problem

The December 28, 2026 audit found 66 errors across 25 files in a subset of the web app. The full run exhausted memory. The PR gate does not check all web files, so 1709 AC-11 needs independent evidence.

## Scope

In scope are web lint errors in settings and usage alerts outside other owners' changes. Measure the full web app and report remaining errors by file, rule and ownership. Keep 1558, 1709, PR #2182 and other owners' active work separate. Leave rules, baselines, dependencies, app preferences and permissions unchanged. No install, merge, deployment or closure.

## Acceptance Criteria

- [ ] AC-01: A complete lint run identifies the pinned main commit, file count, warnings, errors and exit status. The scoped count can be reproduced separately.
- [ ] AC-02: The owned usage alerts and settings files have zero lint errors with existing rules. Actions, accessible names, focus, translated text and alert semantics survive.
- [ ] AC-03: The same full web check at the patch commit accounts for every remaining error. Web typecheck, focused, settings and guided tour tests show whether the patch regresses the pinned baseline.

## Approach

Use the existing provisioned m4 verification copy under the default checks gate, after verifying memory and lockfile identity. Pin main at `96693581b4a7444ef4c05e64fe2c0ac08bb17307`. Compare error paths with all open PRs and active claims. List individual files in T-02 before claiming it. Start with unshared files, reuse the shared Tooltip and supported variants, retain keyboard labels and theme semantics, and compare any overlapping hunks before editing. Record full results for both commits and request an independent review.

## Decisions

### Asked
- Keep #2182 independent. The linux-mini owner handles 1709 and its acceptance criteria.

### Defaulted
- Other PRs keep overlapping work unless the current patches establish disjoint edits. Report residual errors outside this scope.

### Open
- none

## Tasks

### T-01 Pin and inventory all web diagnostics
- AC: AC-01 | Files: .specweave/increments/2094-web-lint-errors/reports/baseline.md | Test: node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives apps/web --format=json

### T-02 Fix confirmed settings and usage alert errors
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/alerts apps/web/src/components/settings apps/web/src/components/studio/guidedTour

### T-03 Verify the patch and reconcile remaining owners
- AC: AC-03 | Files: .specweave/increments/2094-web-lint-errors/reports/verification.md | Test: node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives apps/web --format=json
