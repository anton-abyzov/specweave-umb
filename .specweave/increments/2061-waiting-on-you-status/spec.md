# Fix blocker detection and Waiting on you status

## Problem

A completed walkthrough shows an open decision because the negative verdict includes a scope.

## Scope

Report verdicts, carried decisions, client status, report callouts and reporting instructions. Preserve real cards and separate dependency waits.

## Acceptance Criteria

- [ ] AC-01: Qualified negatives including the raw walkthrough produce no open decision on fresh or existing threads, while mixed requests survive.
- [ ] AC-02: Explicit resolution clears a prior decision, unrelated replies preserve it, and agents omit empty blocker labels.
- [ ] AC-03: The banner, Needs you bucket and report callout agree for negative and actionable reports.

## Approach

Extend the shared report parser used by server and web. Exercise projection replay and the headless workspace fixture.

## Decisions

### Asked
- None
### Defaulted
- Preserve increment 1737 carry until explicit resolution or dismissal.
### Open
- None

## Tasks

### T-01 Align report verdicts, instructions and projections
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.reportedBlocker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadStatusCases.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/openDecision.test.ts | Test: cd repositories/anton-abyzov/specwithcode && pnpm exec vp test run packages/shared/src/reportDocument.test.ts

### T-02 Match native stale shell readers to shared scenarios
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/threadStatusCases/02.json, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadAttention.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/StatusReport.kt | Test: cd repositories/anton-abyzov/specwithcode && pnpm exec vp test run apps/web/src/studio/threadStatusCases.test.ts

### T-03 Resolve review findings on mixed requests and native parity
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.test.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadAttention.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/StatusReport.kt, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadStatusCases.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadStatusCases/*.json | Test: cd repositories/anton-abyzov/specwithcode && pnpm exec vp test run packages/shared/src/reportDocument.test.ts apps/web/src/studio/threadStatusCases.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts

### T-04 Preserve login requests and ignore quoted settlements
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportDocument.test.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadAttention.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/StatusReport.kt, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadStatusCases.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadStatusCases/08.json | Test: cd repositories/anton-abyzov/specwithcode && pnpm exec vp test run packages/shared/src/reportDocument.test.ts apps/web/src/studio/threadStatusCases.test.ts

### T-05 Align closure proof with the six web checks
- AC: AC-03 | Files: .specweave/config.json | Test: node -e "const checks=Object.values(require('./.specweave/config.json').testing.ciProofChecks['repositories/anton-abyzov/specwithcode'])[0]; for(let i=1;i<=6;i++)require('node:assert')(checks.includes('PR Gate (web '+i+'/6)'))"
