# 2095 Web test lint

## Problem

At app `ace1810cb`, full web lint reports 924 errors across 194 files. Of these, 86 Node import errors and 13 manual Effect runtime errors belong to tests outside 2094. These keep 1709 AC-11 open.

## Scope

Fix those 99 errors in test and fixture code. Preserve all test behavior and existing coverage. No changes to lint rules, dependencies, baselines, app behavior or the settings and alert files owned by 2094.

## Acceptance Criteria

- [ ] AC-01: The 26 project workspace scripts parse and use the required Node namespaces without changing asserted values, selectors, paths or browser options.
- [ ] AC-02: The four capacity and fleet test files use the test runtime and still exercise success and failure paths.
- [ ] AC-03: The remaining four test files follow both rules and preserve their assertions and cleanup.
- [ ] AC-04: Full web lint on the patch shows neither target rule failing in the 34 files. Record remaining errors separately. The affected unit tests, web typecheck, independent review and required PR checks pass.

## Approach

Use namespace imports and preserve bindings at each reference. Use the test-provided Effect runtime, with the same layers, failure checks and teardown. Compare against the post-merge web baseline. Keep unrelated diagnostics for separate work.

## Decisions

### Asked

- Anton approved full web cleanup without weakening AC-11.

### Defaulted

- Keep fixture and test changes separate from UI and permission boundary work so reviewers can compare assertions directly.
- GitHub reports no branch-required jobs for #2185. Check the full rollup, the aggregate PR Gate and all configured package, web and typecheck jobs on the reviewed commit.

### Open

- None.

## Tasks

### T-01 Use Node namespaces in workspace browser checks
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/aide-topics-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/background-work-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/badge-stability-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/blocked-attention-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/browser-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/coordinator-ask-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/deletion-worktrees-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/enter-send-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/environment-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/machine-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mention-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/needs-you-entry-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/overrides-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/recovery-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/recovery-race-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/remote-rename-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/resolution-resize-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/resolved-details-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/return-selection-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/review-routing-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/routines-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/starter-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/thread-cards-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/thread-title-width-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-check.mjs | Test: for f in apps/web/tests/project-workspace/aide-topics-check.mjs apps/web/tests/project-workspace/background-work-check.mjs apps/web/tests/project-workspace/badge-stability-check.mjs apps/web/tests/project-workspace/blocked-attention-check.mjs apps/web/tests/project-workspace/browser-check.mjs apps/web/tests/project-workspace/check.mjs apps/web/tests/project-workspace/coordinator-ask-check.mjs apps/web/tests/project-workspace/deletion-worktrees-check.mjs apps/web/tests/project-workspace/enter-send-check.mjs apps/web/tests/project-workspace/environment-check.mjs apps/web/tests/project-workspace/machine-check.mjs apps/web/tests/project-workspace/mention-check.mjs apps/web/tests/project-workspace/needs-you-entry-check.mjs apps/web/tests/project-workspace/overrides-check.mjs apps/web/tests/project-workspace/recovery-check.mjs apps/web/tests/project-workspace/recovery-race-check.mjs apps/web/tests/project-workspace/remote-rename-check.mjs apps/web/tests/project-workspace/resolution-resize-check.mjs apps/web/tests/project-workspace/resolved-details-check.mjs apps/web/tests/project-workspace/return-selection-check.mjs apps/web/tests/project-workspace/review-routing-check.mjs apps/web/tests/project-workspace/routines-check.mjs apps/web/tests/project-workspace/starter-check.mjs apps/web/tests/project-workspace/thread-cards-check.mjs apps/web/tests/project-workspace/thread-title-width-check.mjs apps/web/tests/project-workspace/usage-check.mjs; do node --check "$f" || exit 1; done

### T-02 Use the test runtime for fleet and capacity
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/capacity.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/capacityRequest.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/fleetFailure.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/fleetRequest.test.ts | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run --project unit src/studio/capacity.test.ts src/studio/capacityRequest.test.ts src/studio/fleetFailure.test.ts src/studio/fleetRequest.test.ts

### T-03 Preserve bootstrap, branch and credit tests with supported APIs
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/authBootstrap.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/sshBootstrap.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/BranchToolbarBranchSelector.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/explicitCreditSend.test.ts | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run --project unit src/authBootstrap.test.ts src/cloud/sshBootstrap.logic.test.ts src/components/BranchToolbarBranchSelector.test.tsx src/components/chat/explicitCreditSend.test.ts

### T-04 Compare the full web run, typecheck and verify the reviewed PR
- AC: AC-04 | Files: .specweave/increments/2095-web-test-lint/reports/verification.md | Test: gh pr checks 2185 --repo anton-abyzov/persi

### T-05 Restore desktop bearer test globals and cache on failure
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/authBootstrap.test.ts | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run --project unit src/authBootstrap.test.ts
