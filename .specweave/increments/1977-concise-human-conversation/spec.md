# Keep coordinator chatter out of Concise on desktop and mobile

## Problem

Release 1.3.14 and main can still show repeated activity buttons, coordinator findings with cm- identifiers, worker headers and delivery links in Results only.

## Scope

Coordinator presentation and regression tests across desktop, web, iOS and Android. Leave stored history, delivery, routing and release controls unchanged.

## Acceptance Criteria

- [ ] AC-01: No routine metadata-only disclosures, worker envelopes, incoming or outgoing peer cards, status links, raw record IDs, empty separators or gaps on initial history, reload, paging or live sync.
- [ ] AC-02: Keep real human text including routed messages, useful final answers, questions, approvals and user-relevant failures. Offer full detail on demand outside the shortest transcript.
- [ ] AC-03: Filter before visible counts and anchoring. Test mixed realistic records and compare released code separately from rollout.

## Approach

Use message provenance and structured fields before text. Keep one projection for live and restored rows and count only its visible output.

## Decisions

Hide routine exchanges completely. Retain the underlying event and explicit detail views. Preserve ambiguous human content. Show the receiver’s explicit user step or a problem subject without record IDs. Hide routine findings, replies and digests. Keep unrelated failures visible even within the same run.

## Tasks

### T-01 Web and desktop coordinator transcript
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectMoreMenu.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ConversationCoordinatorMessages.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ConversationCoordinatorMessages.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.render.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.test-fixtures.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/RelayedMessage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutedReplies.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorMessages.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorMessages.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMessageDisplay.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMessageDisplay.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/conciseCoordinatorHistory.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && bun run test coordinatorActivity coordinatorMessages ProjectWorkspace.render ProjectWorkspace.test projectCoordinatorMessageDisplay ConversationCoordinatorMessages ProjectMoreMenu

### T-02 iOS coordinator projection
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TranscriptMapper.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TimelineDetail.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/CoordinatorReceipts.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/CoordinatorReceiptsTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/TranscriptRowView.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/ && swift test --filter CoordinatorReceiptsTests

### T-03 Android coordinator projection
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/TranscriptMapper.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/TimelineDetail.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/Model.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/TranscriptFoldingTest.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/TranscriptMapperTest.kt | Test: cd repositories/anton-abyzov/specwithcode/apps/android && ./gradlew :sync:test --tests "*TranscriptFoldingTest" --tests "*TranscriptMapperTest"
