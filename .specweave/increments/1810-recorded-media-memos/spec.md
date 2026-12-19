# 1810 Recorded voice and video memos for iPhone and Watch

## Problem

Transcripts lose speakers, language switches and visual context.

## Scope

Opted-in recorded media only. Keep live voice, generic attachments and model defaults unchanged.

## Acceptance Criteria

- [ ] AC-01: ChatGPT subscription accepts original audio without API keys.
- [ ] AC-02: Signed uploads require consent, supported MIME and bounded sizes. No recording enters attachment history.
- [ ] AC-03: An ephemeral Astra turn receives localAudio and eight frames for video. Temporary media is removed on all exits.
- [ ] AC-04: Phone and Watch users can opt in, capture and review, fall back to local transcription and request a normal thread response with files.

## Approach

Use the existing signed POST for one ephemeral app-server analysis. Show the spoken or written answer and review its suggested request before handing it to the selected thread for tools and file output. Watch transfers a memo to the phone for the same review. Verify contracts, fake app-server, builds and hardware availability.

## Decisions

D-01 Anton approved the recorded exception to 1690 D-06. Live stays on GPT-Live.

D-02 Default to per-recording consent, on-device speech fallback and no permanent media attachment. Reject non-Mac video.

## Tasks

### T-01 Verify subscription
- AC: AC-01 | Files: reports/subscription.md | Test: M5 T-01 evidence

### T-02 Signed media tickets
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/assets.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/assets.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AttachmentUpload.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AttachmentUpload.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/attachment/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts | Test: assets.test.ts

### T-03 Ephemeral Astra
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/assets/recordedMemo.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/recordedMemo.test.ts | Test: recordedMemo.test.ts

### T-04 Mac video split
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/assets/memoVideo.ts | Test: split synthetic video

### T-05 Phone capture and review
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatAttachments.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/RecordedMemo.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineConnection.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineHTTP.swift | Test: iOS build

### T-06 Watch file relay
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/SettingsView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/PhoneLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/MemoView.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchMemo.swift | Test: Watch build

### T-07 Consent and routing
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/project.yml, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml, repositories/anton-abyzov/specwithcode/packages/shared/src/taskRouting.ts | Test: review microphone strings and routing

### T-08 Verify pinned protocol
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/effect-codex-app-server/scripts/generate.ts, repositories/anton-abyzov/specwithcode/packages/effect-codex-app-server/src/_generated | Test: compare pinned UserInput

### T-09 Isolate configured tools and preserve platform paths
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/assets/recordedMemo.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/recordedMemo.test.ts | Test: recordedMemo.test.ts and isolated app-server probe
