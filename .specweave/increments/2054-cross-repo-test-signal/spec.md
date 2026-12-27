# Audit low-value tests across four repositories

## Problem

The previous Persi audit excluded three sibling repositories. Empty placeholders count as passes and identical inputs can disguise missing coverage. A second pass must preserve incident and safety checks.

## Scope

Audit Persi after #2074, then SpecWeave, vskill and vskill-platform. Reuse 1744's rubric. Limit code changes to tests. Leave workflows, production code and release operations with their owners.

## Acceptance Criteria

- [x] AC-01: The report records all four base revisions, suite counts, timing and flake evidence, and names a survivor or rationale for each removal.
- [x] AC-02: Each changed repository passes focused checks, independent review and required hosted CI before merge.
- [x] AC-03: Record comparable after measurements, limitations and a repeat recommendation in the report and section 6 of the optimization playbook.

## Approach

Compare callback bodies within their enclosing scope and inspect inputs, mock setup, test history and slow runs. Keep different rows, incident and safety guards. Test the marketplace default by omitting its value. Use hosted CI for full suites.

## Decisions

Use a separate increment because 1744 explicitly excludes the sibling repositories. Treat a repeated callback with distinct table inputs as distinct coverage.

## Tasks

### T-01 Capture the baseline and removal ledger
- AC: AC-01 | Files: reports/audit.md | Test: test -s .specweave/increments/2054-cross-repo-test-signal/reports/audit.md

### T-02 Remove empty checks and duplicates and test the real default
- AC: AC-02 | Files: repositories/anton-abyzov/specweave/tests/integration/core/status-sync/, repositories/anton-abyzov/specweave/tests/unit/core/workflow/workflow-orchestrator.test.ts, repositories/anton-abyzov/specweave/tests/unit/core/living-docs/living-docs-sync.test.ts, repositories/anton-abyzov/specweave/tests/unit/validation/increment-structure-validation.test.ts, repositories/anton-abyzov/specweave/tests/unit/increment-utils.test.ts, repositories/anton-abyzov/specweave/tests/unit/utils/find-project-root.test.ts, repositories/anton-abyzov/specweave/tests/unit/cli/helpers/init/plugin-enabler.test.ts, repositories/anton-abyzov/vskill/src/commands/add.test.ts, repositories/anton-abyzov/vskill/src/eval-server/__tests__/skill-updates-route.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/__tests__/data-db-first.test.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/stats/__tests__/trust-stats.test.ts | Test: test -s .specweave/increments/2054-cross-repo-test-signal/reports/verification.md

### T-03 Compare results and update the playbook
- AC: AC-03 | Files: reports/results.md | Test: test -s .specweave/increments/2054-cross-repo-test-signal/reports/results.md
