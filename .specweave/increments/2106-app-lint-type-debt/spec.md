# Clear the app's known type errors and the lint errors outside the web app

## Problem

Increment 1800 asked that the app's full lint and full typecheck pass. They do not, and the errors are older than 1800: on December 12, 2026 its base commit `6d9ee5c3f` and its own commit gave the same 35 type errors, and lint gave 2,149 error lines before and 2,136 after.

- **Types:** `scripts/studio-verify/typecheck-baseline.txt` at app commit `4d1c746ea0` allows 87 known errors in 42 entries, all in `apps/server`. The pull request gate fails only on new ones.
- **Lint:** the pull request gate does not run the full lint. The web app is measured in 2094 (859 errors on December 28, 2026). Nobody has counted the rest since December 12.

## Scope

In: the server type errors in the baseline file; lint errors in every folder except `apps/web`.

Out: `apps/web` lint, which 2094 AC-04 owns; test and fixture errors in PR #2185; changes to lint rules.

## Acceptance Criteria

- [ ] AC-01: `scripts/studio-verify/typecheck-baseline.txt` has no entries, and `npm run typecheck` exits 0 on `main`.
- [ ] AC-02: A full lint run on a named `main` commit reports zero errors outside `apps/web`, with no rule switched off to get there.

## Approach

Count first, then fix in small pull requests, one folder at a time. Shrink the baseline file in the same pull request that removes an error, so the gate keeps each gain. Full runs go through `persi checks run`.

Risk: many small edits in files other threads are changing. Check open pull requests before each folder.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 P3: the pull request gate already stops new type errors.
- D-02 Split from 1800 AC-08 on December 29, 2026, the way Anton moved the web lint from 1709 to 2094 on December 28, 2026.
### Open
- none

## Tasks

### T-01 Count the lint errors outside the web app
- AC: AC-02 | Files: .specweave/increments/2106-app-lint-type-debt/reports/baseline.md | Test: the report names the commit, the command, the exit code and the errors per folder

### T-02 Remove the known server type errors
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src, repositories/anton-abyzov/specwithcode/scripts/studio-verify/typecheck-baseline.txt | Test: cd repositories/anton-abyzov/specwithcode && bash scripts/studio-verify/typecheck-gate.sh && npm run typecheck

### T-03 Fix the lint errors outside the web app
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server, repositories/anton-abyzov/specwithcode/apps/desktop, repositories/anton-abyzov/specwithcode/apps/mobile, repositories/anton-abyzov/specwithcode/packages, repositories/anton-abyzov/specwithcode/scripts | Test: cd repositories/anton-abyzov/specwithcode && npm run lint reports no error outside apps/web
