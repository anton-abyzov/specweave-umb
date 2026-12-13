# 1844 Match iPhone and Mac waiting items and trace model routing

## Problem

The phone groups every failed turn and every quiet held queue under Needs you. The Mac counts explicit requests, plans, open decisions and actionable usage stops. Old errors came back into view on December 12, 2026. A model retry and a blocked queue may look like the same problem.

## Scope

Compare the December 12 mobile sends and the midnight transition with stored run, request, attempt and decision history. Match the phone thread list and badge to the desktop rule for failures and holds. Preserve real asks, Stop, and the owner's model selections. Exclude live mutations, provider changes, credential changes and restarting work.

## Acceptance Criteria

- [ ] AC-01: An ordinary failure stays visible with its failure details and adds no request. A held queue keeps its status without raising attention.
- [ ] AC-02: A pending request, proposed plan, or unresolved personal decision still counts. A usage stop counts on its responsible machine until continued or resolved. A fenced copy or worker reporting to its lead cannot raise a duplicate limit stop.
- [ ] AC-03: Both clients agree on the same failed, stopped, held and recovered thread inputs. Model history distinguishes a manual selection from automatic fallback and a queued message from a request.

## Approach

Use the wire failure class, lineage, execution machine and current status in the Swift summary. Feed the existing group, badge, row and Watch paths. Extend the existing cross-client fixture and exercise desktop attention and provider routing tests. Reconstruct the incident with supported read-only queries. Keep private thread details outside the public repository.

## Decisions

### Asked

- None.

### Defaulted

- Reuse the desktop Idle group for ended failures, preserving the failure symbol, error and retry affordance. Leave the Board rules from 1691 untouched.
- Read per-project track overrides per lane. An existing selection can differ from today's first track entry.

### Open

- None.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Match phone attention and regress both clients

- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadAttention.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ShellSummaries.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/Logic.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/ThreadStatusMark.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/NavigationTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/ThreadListCasesTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ShellSummariesTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/docs/thread-list-parity.md, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadListCases.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadList.cases.json, repositories/anton-abyzov/specwithcode/.github/workflows/ios-device-layout.yml] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/threadListCases.test.ts packages/client-runtime/src/state/projectAttention.test.ts && swift test --package-path apps/ios/SWCKit --filter 'ActivityTests|LogicTests|ThreadListCasesTests|NotificationReconcileTests'

### T-02 Trace routing and distinguish quiet runs from waits

- AC: AC-03 | Files: [.specweave/increments/1844-iphone-mac-waiting-items/reports/incident.md] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/projectSettings.test.ts apps/server/src/orchestration-v2/ProviderFallbackWorker.wayBackSteer.test.ts apps/server/src/orchestration-v2/OrphanedRuns.test.ts
