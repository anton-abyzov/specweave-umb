<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=644daf9588bd3df60d73b8362413192e9c34322a at=2026-12-29T05:19:34.951Z -->
# Review: 1707 ElevenLabs reply voice fixes (PR #2209, round 2)
Verdict: ship · risk: low · 4 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (gemini-4-neon reviewing claude-opus-5-6 on commit 644daf9588bd3df60d73b8362413192e9c34322a, delta from a9f9df7e2d1f9cf5d0dbb144cf7cf0ab7a915e55)

## Summary

Both round 1 medium findings are resolved cleanly in `644daf9588bd3df60d73b8362413192e9c34322a`, with no new defects or regressions in the 4-file diff:

- Timer race test (`apps/ios/SWCKit/Sources/SWCVoice/ComputerVoiceSpeaker.swift:17,56-59` and `apps/ios/SWCKit/Tests/SWCVoiceTests/ComputerVoiceSpeakerTests.swift:165-194`): `sleepUntil` is an internal `@MainActor` hook matching `startPlayback`, captured by value in `timer` and defaulting to `Task.sleep(until: $0, clock: .continuous)`. `answerThatBeatsAnAlreadyWokenTimerSpeaksOnce` removes `Thread.sleep` and wall-clock sleeps, driving the ordering with `answer` and `wake` `CheckedContinuation`s and a `Speaking` double that keeps `request == id` active. It cannot hang (both tasks suspend on their continuations synchronously on `@MainActor`, `answer?.resume(returning: nil)` always reaches `speakLocally` and invokes `local.onSpeak`, and `wake?.resume()` always resumes the non-cancellable continuation to set `timerEnded = true`). It covers the race deterministically: `timer?.cancel()` marks `timer` cancelled while `sleepUntil` returns without throwing, so removing `!Task.isCancelled` (or `timer?.cancel()`) causes `timer` to run `speakLocally` a second time on `@MainActor` and fail `#expect(local.words == ["reply"])`.
- Desktop empty voice ID guards (`apps/web/src/components/studio/VoiceCall.tsx:346-347` and `apps/web/src/components/settings/HandsWelcome.tsx:646`): both now require only `voice.provider === "elevenlabs"` and a saved API key, matching the server's `DEFAULT_ELEVENLABS_VOICE_ID` fallback (`apps/server/src/voice/elevenLabsVoice.ts:16`). Invalid voice ID characters remain blocked by `ElevenLabsVoiceId` (`packages/contracts/src/settings.ts:1497-1500`) and `elevenLabsConfigFromSettings` (`apps/server/src/voice/elevenLabsVoice.ts:18`, mapped in `VoiceCall.tsx:114`). `HandsWelcome.tsx:1361` (`elevenLabsCheck`) hits `LIVE_AGENT_ROUTES.voiceSample` (`apps/server/src/liveAgent/LiveAgentHttp.ts:254`) and resolves an empty ID through the same server helper. `HandsWelcome.tsx:799` is a formatting-only line unwrap.
- Round 1 older low (`ComputerVoiceSpeaker.swift:98-100,112` `cancelCurrent()` leaving `player?.delegate` set): left untouched as noted, outside this fix.

## Findings

None.

## Checks run

- `git -C /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi diff a9f9df7e2d1f9cf5d0dbb144cf7cf0ab7a915e55..644daf9588bd3df60d73b8362413192e9c34322a` (4 files inspected)
- `swift test --package-path /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi/apps/ios/SWCKit --filter ComputerVoiceSpeakerTests` (8 tests in 1 suite passed in 0.315 s)
- `pnpm --dir /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi/apps/web exec vp test run src/components/studio/VoiceCall.test.tsx src/components/settings/HandsWelcome.test.tsx` (2 files, 147 tests passed in 3.37 s)
- `pnpm --dir /Users/anton/.specwithcode/m5/scratch/2026-12-29-1707-reply-voice/persi exec vp lint apps/web/src/components/studio/VoiceCall.tsx apps/web/src/components/settings/HandsWelcome.tsx` (0 errors; 28 pre-existing warnings on untouched lines)

Not run: full `SWCVoiceTests` or `SWCKit` suite, server tests (unchanged since round 1), full monorepo typecheck, Android Gradle tests, iOS Simulator or Watch UI verification, and live ElevenLabs API calls.

Nits: `VoiceCall.test.tsx` and `HandsWelcome.test.tsx` do not add a unit test explicitly exercising `elevenLabsVoiceId: ""` with a saved key.
