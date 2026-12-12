# Reconcile provider status and recorded usage reports

## Problem

M5 has recorded DeepSeek and Copilot turns, including turns with no counts. Transcript scans and current plan readings alone cannot explain that activity.

## Scope

Audit all local sources including Devin. Expose recorded totals and missing coverage separately from account limits. Leave routing, credentials, spend controls and data storage alone.

## Acceptance Criteria

- [ ] AC-01: Recorded turns contribute once per turn, missing counts remain visible and DeepSeek stays distinct from Claude.
- [ ] AC-02: Reports distinguish recorded activity from provider limits and balances. Shared Copilot quotas count once and distinct accounts remain distinct.
- [ ] AC-03: Reconcile M5 aggregates with local evidence and identify unavailable Devin and other readings without paid probes.

## Approach

Trace persisted usage through machine, delivered, project and Settings reports. Reuse existing readers and account identities. Test using synthetic records and compare with aggregate local queries.

## Decisions

Keep billing and quota separate from measured input plus output. Never infer past consumption from current balance.

## Tasks

### T-01 Verify recorded usage and repair coverage
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/, repositories/anton-abyzov/specwithcode/packages/contracts/src/ | Test: cd repositories/anton-abyzov/specwithcode && pnpm --dir apps/server exec vp test run src/usage/usageMachineReportCore.test.ts

### T-02 Show account and recorded coverage separately
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/features/usage/usageProviders.ts, repositories/anton-abyzov/specwithcode/apps/web/src/, repositories/anton-abyzov/specwithcode/packages/shared/src/, repositories/anton-abyzov/specwithcode/apps/server/src/usage/ | Test: cd repositories/anton-abyzov/specwithcode && pnpm --dir packages/shared exec vp test run src/providerUsageReading.test.ts

### T-03 Record reconciled evidence
- AC: AC-03 | Files: .specweave/increments/1816-provider-usage-report-coverage/reports/ | Test: test -s .specweave/increments/1816-provider-usage-report-coverage/reports/audit.md
