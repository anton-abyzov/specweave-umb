# Apple Watch live voice and personal vocabulary

## Problem

Watch live requests bypass the desktop dictionary. A raw partial transcript can split a name across fragments. Phone locking also depends on pending iOS work in 1795.

## Scope

Add local corrections to Watch live delegation, measure text accuracy and delay, investigate device and delivery status. Leave 1795 ownership, credentials, spend and release scheduling intact.

## Acceptance Criteria

- [ ] AC-01: A user can opt in per voice machine. Existing dictionaries stay private by default and retain secret filtering.
- [ ] AC-02: Watch terms apply once after settling, including split phrases and follow-ups. Preserve raw evidence, replay protection and non-Watch behavior. Compare fixtures and processing time.
- [ ] AC-03: Record Apple limits, TestFlight evidence, interruption, reconnect and lock test outcomes with physical gaps explicit.

## Approach

Share validated terms, index phrases once per call and keep the dictionary out of provider instructions. Exercise the unmerged iOS branch separately.

## Decisions

### Asked
- None.

### Defaulted
- Only matching corrected text enters the normal request path. No dictionary sync or live provider calls in tests.

### Open
- Physical acceptance depends on a compatible phone and Watch build.

## Tasks

### T-01 Opt in to Watch vocabulary on the voice Mac
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/desktopVoice.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/packages/shared/src/voiceVocabulary.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/voice/vocabulary.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/voice/vocabularyStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/voice.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceSettings.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/desktop && pnpm exec vp test run src/voice/vocabulary.test.ts

### T-02 Correct settled Watch requests and measure costs
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/VoiceBridge.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveSession.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/liveConversation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/watchVocabulary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/watchVocabulary.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/instructions.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vp test run src/voice/live

### T-03 Verify the lock and audio paths
- AC: AC-03 | Files: .specweave/increments/1823-watch-live-vocabulary/reports/watch.md | Test: test -s .specweave/increments/1823-watch-live-vocabulary/reports/watch.md
