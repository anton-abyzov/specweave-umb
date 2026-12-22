# Remove routine coordinator clutter on desktop and iOS

## Problem

Worker receipts, empty turns and progress can surround the actual answer. A phone running build 74 also predates the coordinator fixes.

## Scope

Project coordinator transcript presentation on desktop and iOS. Preserve history, action cards, detailed modes and reply length settings. No Board or provider changes.

## Acceptance Criteria

- [ ] AC-01 Results only hides repeated report receipts, standalone activity, elapsed time and routine progress during live append and reload. Preserve human messages, answers, links, actions and failures.
- [ ] AC-02 Long history stays bounded or linear. Capture desktop and native evidence and test detailed modes.
- [ ] AC-03 Verify review, CI, merge, release and each target's installed build and behavior separately.

## Approach

Filter before windowing and Swift row layout. Use message provenance and narrow whole-row matches, keep raw data intact. Exercise the showcase between two batches of receipts.

## Decisions

Keep explicit conversation detail independent from reply length. Use a Release build for each paired phone and preserve application data.

## Tasks

### T-01 Desktop transcript and replay
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMessageDisplay.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMessageDisplay.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vp test run src/studio/projectCoordinatorMessageDisplay.test.ts src/studio/coordinatorActivity.test.ts

### T-02 iOS transcript and replay
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/CoordinatorReceipts.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TimelineDetail.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TranscriptMapper.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/CoordinatorReceiptsTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter 'TranscriptFoldingTests|CoordinatorReceiptsTests'

### T-03 Verify delivery
- AC: AC-03 | Files: .specweave/increments/1992-concise-coordinator-results/reports/delivery.md | Test: test -s .specweave/increments/1992-concise-coordinator-results/reports/delivery.md

### T-04 Preserve worker transport and human boundaries after review
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMessageDisplay.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMessageDisplay.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/conciseHistory.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/conciseHistory.test.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/CoordinatorReceipts.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/CoordinatorReceiptsTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/web && ./node_modules/.bin/vp test run src/studio/projectCoordinatorMessageDisplay.test.ts src/components/chat/conciseHistory.test.ts && cd ../ios/SWCKit && swift test --filter CoordinatorReceiptsTests
