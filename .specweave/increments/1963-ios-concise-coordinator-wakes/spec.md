# 1963 Remove internal report-backs from native iPhone Concise chat

## Problem
iOS renders local and remote worker notifications as gray text, including raw thread links. The previous fix addressed activity folding and missed notice rows.

## Scope
Native project coordinator transcript, visible items and queued messages. Audit the server and desktop contract. Keep source history and notification delivery intact.

## Acceptance Criteria
- [ ] AC-01: Both screenshot reports, local and legacy wakes, internal prompts, repeated notices and empty summaries disappear in Results only, including replay and older pages.
- [ ] AC-02: User words, answers, real failures, approvals, questions and device requests survive. Legitimate thread links open by title and Everything retains detail.
- [ ] AC-03: Record native iPhone before and after evidence, compare distribution and main, verify CI and independent review.

## Approach
Classify at mapping while wire provenance is present. Filter only the concise projection and reuse native link handling. Test synthetic local and remote histories at the same entry point as the live session.

## Decisions
Preserve ambiguous human text and non-routine notices. No changes to stored records, account settings or release routing.

## Tasks
### T-01 Filter coordinator receipts and render notice links
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TranscriptMapper.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/CoordinatorReceipts.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TimelineDetail.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/TranscriptRowView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/CoordinatorReceiptsTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter CoordinatorReceiptsTests

### T-02 Exercise native coordinator layout on the CI iPhone
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/Tests/PhoneWidthLayoutTests.swift | Test: Run the existing iPhone width job and inspect its coordinator images.
