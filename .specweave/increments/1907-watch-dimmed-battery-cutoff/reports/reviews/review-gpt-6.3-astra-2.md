<!-- specweave review: reviewer=gpt-6.3-astra model=gpt-6.3-astra family=openai author=antigravity depth=standard repo=../../specwithcode/specweave-studio-524206eb base=7dd1f3c73efc6ac9732a671c4859a4aa784ced97 head=59dd8686a0d86deb59257512a1ff3206c7824544 at=2026-12-17T17:06:40.340Z -->
# Review: 1907 Watch dimmed battery cutoff, PR #1744 round 2
Verdict: fix first · risk: high · 3 files · 2 findings (1 high, 1 medium)
Reviewer context: independent session, GPT-6.3 Astra reviewing Gemini 4 Neon

Reviewed `7dd1f3c73efc6ac9732a671c4859a4aa784ced97..59dd8686a0d86deb59257512a1ff3206c7824544`.

## [high] /Users/antonabyzov/.specwithcode/m1/worktrees/specwithcode/specweave-studio-524206eb/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift:311 Stale audio can reopen capture after the quiet cutoff

A lost interrupt advances the generation at line 273. A probe returning only old audio passes the nonempty check and invokes the resume callback at line 316. The loop discards every audio event at line 203. The callback calls resumeAfterLink at `/Users/antonabyzov/.specwithcode/m1/worktrees/specwithcode/specweave-studio-524206eb/apps/ios/Watch/WatchLiveView.swift:116`.

I reproduced this with a 500 ms quiet limit, a lost interrupt (WCErrorDomain 7007) and an audio-only retry reply. Recovery switched off at 725 ms, followed by a normal end at 740 ms without any delivered audio. Check for deliverable events using the original generation before resuming. Extend the lost-interrupt test with an overdue reply and assert that recovery stays paused through hangup.

Evidence: `/tmp/watch1907-review.PXenkpwD/probe.log`.

## [medium] /Users/antonabyzov/.specwithcode/m1/worktrees/specwithcode/specweave-studio-524206eb/apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift:308 A discarded final probe bypasses quiet termination

I forced the first exchange and four retries to fail transiently, then changed the dimmed scene to inactive at 9.9 s with a 10 s quiet limit and 15 s recovery budget. The fifth probe returned empty at 10.62 s. The revision guard continued past the last attempt, so line 325 threw the earlier link error. The channel emitted phoneUnreachable with endedWristDown false. Check for quiet expiry before throwing the exhausted recovery error, including on a discarded final reply.

Evidence: `/tmp/watch1907-review.PXenkpwD/revision.log`.

## Round 1 checks

The ordinary overdue empty reply and backoff cases pass. The startup ordering fix synchronizes the scene before both start paths at `/Users/antonabyzov/.specwithcode/m1/worktrees/specwithcode/specweave-studio-524206eb/apps/ios/Watch/WatchLiveView.swift:29` and line 38. Permanent pacing coverage at `/Users/antonabyzov/.specwithcode/m1/worktrees/specwithcode/specweave-studio-524206eb/apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift:170` exercises dimmed polling and brightening. Line 33 checks the production 10 s threshold.

All 24 WatchLiveChannelTests passed in an isolated Swift build. The two extra probes used the compiled channel and simulated phone replies. No physical microphone, simulator build or device installation was verified in this review.

Test log: `/tmp/watch1907-review.PXenkpwD/test.log`.
