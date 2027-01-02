# 1952 Improve Concise mode across desktop and mobile

## Problem
Empty coordinator replies with run IDs render identical links. A trailing empty message can displace an answer.

## Scope
Conversation presentation on desktop, iOS and Android. Exclude Board, thread status and storage.

## Acceptance Criteria
- [ ] AC-01 Six routine runs produce one contextual disclosure, a finding stays visible and later work starts another. Blank events add nothing.
- [ ] AC-02 Preserve answers, requests, failures, changes, attachments, ordered detail and full mode during updates and reload.
- [ ] AC-03 Native clients group adjacent work without crossing content. Narrow layouts retain controls.

## Approach
Project adjacent activity from loaded steps. Use stable disclosure keys and existing detail destinations. Exercise live and restored histories and capture fixture evidence.

## Decisions
Keep writing style independent of transcript detail. Preserve uncertain prose.

## Tasks
### T-01 Group coordinator work
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity*.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/Coordinator*.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.render.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm test src/studio/coordinatorActivity.test.ts
### T-02 Align native activity
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TimelineDetail.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/TimelineDetail.kt, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/*Transcript*.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/*Transcript*.kt | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter Transcript
### T-03 Apply the shared transcript contract to thread activity
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/transcriptDetail.cases.json, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.activityDiffs.test.tsx, repositories/anton-abyzov/specwithcode/docs/transcript-detail.md | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm test src/components/chat/transcriptDetailCases.test.ts src/components/chat/MessagesTimeline.logic.test.ts
### T-04 Correct review findings on request visibility, receipts and native boundaries
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity*.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/Coordinator*.tsx, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TimelineDetail.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/TranscriptFoldingTests.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/TimelineDetail.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/TranscriptFoldingTest.kt | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm test src/studio/coordinatorActivity.test.ts src/components/studio/ProjectWorkspace.render.test.tsx
### T-05 Preserve card order and attachment replies and fix readonly types
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorActivity.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.render.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm test src/components/chat/MessagesTimeline.logic.test.ts src/components/studio/ProjectWorkspace.render.test.tsx
