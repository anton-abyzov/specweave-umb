# Video review and editing on iPhone Duo and all iPhones

## Problem

A message attachment plays in AVKit on iPhone. An agent's movie path does not open in the file viewer. Comparing versions, timing a comment and making a new cut require leaving the phone. Riley Brown's January 2 post describes voice and the space available on Duo. The separate V2 walkthrough and Persi desktop editor show the comparison and review flow.

## Scope

Bring review and non-destructive editing to native iPhone, including small screens and both Duo displays. Open videos from messages and machine replies through the existing signed media routes. Keep original playback, machine boundaries, the thread's reading anchor and voice sessions. No new service, automatic sends, cross-device draft sync, store submission or version bump.

## Acceptance Criteria

- [ ] AC-01: A movie attachment or supported machine movie link opens in the app. A missing or unsupported source has a way back. No arbitrary local file opens from a remote path.
- [ ] AC-02: Reviewers can play, drag to a time, step through frames and compare versions at the same time, then solo a choice. Only the selected cut has sound.
- [ ] AC-03: Reviewers can trim the ends and remove an interior range, undo an edit, preview the retained sequence and export a separate movie without modifying the source.
- [ ] AC-04: A reviewer can add, inspect, seek, change and remove timed notes, captions and overlays, see visual cues on the timeline, and copy a version-specific brief. The exported cut includes visual text and excludes private notes.
- [ ] AC-05: A compact phone and folded Duo put controls within reach. Opening the Duo gives room beside the video without resetting the playhead, choice, edits or reading position. Closing with unfinished changes protects them.
- [ ] AC-06: The report separates Riley's actual sources, public iPhone, internal beta, desktop release and newer code, plus simulator results and remaining device and release checks.

## Approach

Use Weave host links, the existing signed movie/attachment lookup and a single SwiftUI editing session above chat. Keep a source-time edit list per version, map it into composition time for playback and export with AVFoundation. Preserve base audio and orientation. Keep the model above adaptive layout changes. Exercise focused package tests, native UI and a real simulated hinge transition on m4. Save evidence outside the public app checkout.

## Decisions

### Defaulted

- Keep a single native player/editor on phone and Duo. A web embed would need separate session and file access.
- Give the reviewer explicit control of sharing the cut and copying directions. No background delivery to an agent.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Build source-time edits and movie output
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoEdit.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoRender.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VideoEditTests.swift | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter VideoEditTests

### T-02 Open, compare and edit in the adaptive viewer
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoAttachmentViews.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoReview.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoReviewSession.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatAttachments.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/HostFileLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownMedia.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureArtifacts.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/VideoReviewUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VideoReviewTests.swift | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter VideoReviewTests

### T-03 Verify release boundaries, layouts and review
- AC: AC-05, AC-06 | Files: .specweave/increments/2157-iphone-video-review-editor/reports/verification.md | Test: test -s .specweave/increments/2157-iphone-video-review-editor/reports/verification.md

### T-04 Document editing and the simulator check

- AC: AC-01, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: grep -q 'Edit video' repositories/anton-abyzov/specwithcode/apps/ios/README.md

### T-05 Reopen a saved version and keep the edit prompt

- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoEdit.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoReview.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoReviewSession.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VideoEditTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/VideoReviewUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/README.md | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter VideoEditTests

### T-06 Check render identity

- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoRender.swift | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter VideoEditTests

### T-07 Fix connected movie export, comparison clocks and editing recovery from review

- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureArtifacts.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoRender.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoEdit.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoReviewSession.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoReview.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoAttachmentViews.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownMedia.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VideoReviewTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VideoEditTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/VideoReviewUITests.swift | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter 'VideoReviewTests|VideoEditTests'

### T-08 Validate the caption or overlay exactly as it will be rendered

- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoReview.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/VideoEditTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/VideoEdit.swift | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter VideoEditTests
