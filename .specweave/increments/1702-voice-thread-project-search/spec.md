# Voice search for threads and projects

## Problem
Remembering what a conversation did is easier than remembering its title. Exact phrase matching misses descriptions like “the thread where we fixed the iPhone notifications last week.”

## Scope
Desktop and native iPhone finders, Watch finder and daily questions, Siri on a locked iPhone, and their existing search and voice services.

## Acceptance Criteria
- [ ] AC-01 Desktop finders accept editable speech using composer dictation. Closing a finder stops its recording.
- [ ] AC-02 Spoken sentences and short queries retrieve relevant threads from their titles and messages and projects from their names or related work. Paraphrases and time clues distinguish distractors.
- [ ] AC-03 iPhone users can dictate into existing project and thread finders using native composer speech support.
- [ ] AC-04 Exact typed searches, visibility boundaries, navigation and unsupported microphone fallback continue to work.
- [ ] AC-05 Evidence includes ranked examples with distractors, a headless desktop interaction, native checks, independent review and green required PR checks.

- [ ] AC-06 With Talk while locked enabled, a daily question or find request can enter through Siri without opening a finder. The answer names the best match or asks one clarifying question. Disabled or expired access gives a recovery instruction.
- [ ] AC-07 Apple Watch offers quick questions and concise answers by default, including when playback is muted. A user can still request detail.

- [ ] AC-08 Watch recognition completes or offers a bounded retry with system dictation. General Talk never silently selects an unrelated project. Live voice setup explains the default and lets the owner manage their own machine key.

## Approach
Use the existing desktop dictation bridge and iPhone SpeechDictation. Use identical retrieval for typed and spoken queries. Extend the existing scoped search instead of indexing private conversations in another service. Keep exact matches and expose the original transcript for correction.

## Decisions
### Defaulted
- In a finder, dictation edits the query and users select a result. In Ask Persi, a completed voice question goes to the selected assistant.
- Evaluate ranking with synthetic thread histories and frozen dates.

## Review
Adversarial design and implementation review by Gemini 4 Neon. Check cold start, lock state, consent, lost connectivity, ambiguity and time to first useful response.

## Voice cost and destination
Built-in is the default. Speech uses the Apple client, and the answer uses the owner’s configured agent. Optional live audio uses the machine owner’s separate OpenAI API key and budget. The watch and phone receive status only. General Talk uses the selected recipient or Persi and prompts for a choice when neither is available.

## Tasks

### T-01 Retrieve related thread content
- AC: AC-02, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadSearch*, repositories/anton-abyzov/specwithcode/packages/shared/src/*Search*, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vp test run src/orchestration-v2/ThreadSearch.test.ts

### T-02 Desktop voice and finder results
- AC: AC-01, AC-02, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/**, repositories/anton-abyzov/specwithcode/apps/web/tests/** | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vp test run src/components/Sidebar.logic.test.ts

### T-03 Native iPhone voice and finder results
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/** | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter Search

### T-04 Daily questions from the Lock Screen and Apple Watch
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/Intents/, repositories/anton-abyzov/specwithcode/apps/ios/Watch/, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/, repositories/anton-abyzov/specwithcode/apps/server/src/ | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && make test-core && make watch-build && cd ../server && pnpm exec vp test run src/voice/live/VoiceBridge.test.ts

### T-05 Recover stalled dictation and pin the Watch destination
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Watch/HomeView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchSettings.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/PhoneLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/SessionView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/WatchStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchTranscriber.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWatchCoreTests/ | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter WatchRecognition

### T-06 Set up optional paid live voice
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/, repositories/anton-abyzov/specwithcode/packages/client-runtime/, repositories/anton-abyzov/specwithcode/apps/web/src/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vp test run -t 'live voice key' --passWithNoTests=false

### T-07 Rank within permitted projects
- AC: AC-02, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadSearch*, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/ | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vp test run src/orchestration-v2/ThreadSearch.test.ts
