# Hide routine mobile coordinator activity in Results only

## Problem

TestFlight build 74 predates #1917. Current iOS and Android also keep edit tools, plan updates and internal agent waits that the web coordinator omits.

## Scope

Project and personal coordinator conversations on mobile, including direct coordinator thread links. Preserve normal threads, full detail, human messages, decisions, explicit requests and meaningful failures. No status category or release changes.

## Acceptance Criteria

- [ ] AC-01 Native coordinator Results only removes routine tool, task list and agent activity before paging on replay and live updates.
- [ ] AC-02 Human text, answers, explicit actions and failures stay accessible. Full detail and ordinary thread behavior stay unchanged.
- [ ] AC-03 Compare desktop and mobile web, verify simulator rendering and report installed build separately.

## Approach

Use the chat destination to apply coordinator-only filtering at the existing native projection boundary. Check the shared web renderer at phone and desktop widths.

## Decisions

Preserve actionable proposed plans, requests and errors. Filter emitted todo lists, tool attempts including retries, and non-failed agent status rows. Keep explicit error rows and failed agents. Keep raw history intact.

## Tasks

### T-01 iOS projection and regression coverage
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TimelineDetail.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/TranscriptFoldingTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter 'TranscriptFoldingTests|CoordinatorReceiptsTests'

### T-02 Android projection and regression coverage
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/TimelineDetail.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatViewModel.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/TranscriptFoldingTest.kt | Test: cd repositories/anton-abyzov/specwithcode/apps/android && ./gradlew :sync:test --tests "*TranscriptFoldingTest" --tests "*TranscriptMapperTest" :app:compileDebugKotlin
