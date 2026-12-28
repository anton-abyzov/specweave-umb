<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=../../../.specwithcode/m1/worktrees/specweave-umb/specweave-studio-3bc3e3e1/repositories/anton-abyzov/specwithcode base=af17018ee1b8cdd4619ecc567ace038fca037b82 head=035f24b121b734901ae5100c68645649242ef624 at=2026-12-03T21:53:15.662Z -->
# Review: 1630 Apple Watch app, PR #1224
Verdict: fix first
Reviewer context: fresh cross-model review of Claude Fable 5.2's work by GPT-6.2 Sol. Reviewed 035f24b121b734901ae5100c68645649242ef624 against af17018ee1b8cdd4619ecc567ace038fca037b82. Risk: high.

## Confirmed

### [high] apps/ios/Watch/WatchStore.swift:146 Draft auto-sends while hidden by another card
Dictate and submit a draft, then receive an approval before the three-second countdown ends. SessionView.swift:15 replaces Heard and its controls with the approval, but sendHeard still sends the draft. Reproduced with the actual WatchStore and a fake phone link. Cancel the timer when Heard is covered or the session leaves the foreground. Check session identity, phase and auto-send settings at expiry, and restore explicit review when the card clears. The Heard screen also needs a visible Say Again or Discard action that cancels its timer before opening input (SessionView.swift:95).

### [high] apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:159 An already-open chat bypasses access revalidation
Open Percy, disable Percy, then request a snapshot. Reopening Percy is refused, yet the snapshot still returns the selected Percy conversation. Reproduced with AppModel and FixtureEngine. The same projection serves pushes and reachability resends. Revalidate all reads and pushes, close orphaned subscriptions, and send an invalidation so the watch clears the stale chat. Also use canonical eligible references for mutations. The project resolver at line 227 currently accepts linked member refs through ProjectSummary.contains, including a member that has no coordinator row of its own.

### [high] apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:58 Retrying an unacknowledged send can execute it twice
If the phone submits a message and its WatchConnectivity reply is lost, PhoneLink.swift:46 reports a generic failure and prompts a retry. Another send runs the engine again with fresh command IDs (LiveEngine+Sessions.swift:562 and :585). A repeated delivery of the same WatchCommand also executes twice. Carry a stable send ID through the phone and engine, reuse it on retry, and surface an unknown-delivery state until reconciled.

### [medium] apps/ios/Watch/WatchStore.swift:233 Stopping speech can reopen dictation
The Talking control interrupts the state, making it Ready. SystemSpeaker sends its cancellation through the same callback as natural completion (Speaker.swift:65), so the default hands-free setting immediately requests dictation. Reproduced the callback path with the actual WatchStore. Separate cancellation from completion and bind completion to the originating utterance/session.

### [medium] apps/ios/SWCKit/Sources/SWCWatchCore/SessionPhase.swift:64 Thinking can persist indefinitely
If the accepted send never produces an observed running update or a new reply, for example when a no-output run completes within the phone's coalescing window, the watch stays in Thinking. A scratch check reproduced the state with an unchanged idle conversation. Track a send's actual run or terminal outcome and add a bounded refresh/recovery path for missing updates.

### [medium] apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:205 Empty mapped choices can become invented approvals
TranscriptMapper.swift:98 drops unrecognized choices. When a server card offered only a newer choice, the bridge sees an empty array, invents Approve and Deny, and accepts either against its own projection at line 69. Preserve the difference between missing legacy options and an explicit or unsupported list. For the latter, expose no fallback actions and test both access and question cards with forged answers. Plain .access and .question rows already return zero choices and their answer guard refuses them.

### [medium] apps/ios/SWCKit/Sources/SWCWatchCore/VoiceText.swift:32 Automatic correction changes literal identifiers
A scratch check turned “Open work-tree and remove the literal git-hub key” into “Open worktree and remove the literal GitHub key.” The regex treats hyphens as spaces and the changed text auto-sends by default. Keep the raw text available, preserve literal tokens, and require an explicit send when correction changes text.

### [medium] apps/ios/App/SpecWithCodeApp.swift:26 The default iPhone app still starts the bridge
The default target includes all of App (project.yml:37) and always calls WatchLink.start. That starts observing the fleet and activates WatchConnectivity even when only the default iPhone project was generated. The package's watchOS declaration and SWCSync dependency compiled in the focused macOS run. Gate the companion behavior on the watch-enabled project and verify both generated app targets. Also use an exact WATCH=1 check in Makefile:14 so WATCH=0 leaves the watch target out.

### [medium] apps/ios/Watch/WatchStore.swift:85 The live simulator send hook uses the session selected after its wait
If -SWCWatchSay opens a coordinator that loads slowly and the user opens a thread during the wait, the deferred say uses the replacement session. A single pending string is cleared before the wait, so duplicate reachability events alone do not resend it, but the view task can re-arm it. Restrict this hook to simulator builds, capture the intended session, and consume the launch action once.

### [medium] apps/ios/Tools/watch.sh:48 A failing build can return success
Both build pipelines end in “|| true” (:48 and :75). If xcodebuild fails, watch-build reports success and roundtrip can proceed with previously built apps. Save the log, preserve xcodebuild's exit status and install only fresh artifacts.

### [low] apps/ios/Watch/FixtureLink.swift:89 Sample UI uses “Studio”
The fixture approval title and machine labels render “Studio” in screenshots despite AGENTS.md. Use fictional computer labels that preserve the product wording. No committed secrets or personal paths found in the diff. Focused bridge tests use a fixture engine and unique defaults suite.

## Plausible on device

- [medium] apps/ios/App/WatchLink.swift:57 If iOS returns an invalid background task ID, the engine was already activated and line 72 skips deactivation. Obtain the task first or roll back activation on failure. Exercise expiration, allocation failure and scene changes on a phone.
- [medium] apps/ios/Watch/WatchStore.swift:227 A code-only reply produces an empty string in SpokenText.forListening, confirmed in Swift. If the synthesizer does not call back for the empty utterance, Talking sticks. Skip empty utterances or finish them explicitly and test the audio callback path.
- [medium] apps/ios/Watch/WatchStore.swift:250 A complication launch delivered before the first snapshot drops the intent because talk() needs a coordinator. Keep the launch intent until a snapshot resolves it and test cold launch from a watch face.

## Verification

All 38 focused Swift tests passed (30 SWCWatchCore, 8 WatchBridge). Additional scratch probes confirmed hidden auto-send, stale authorization on snapshot, cancellation requesting dictation, unchanged idle Thinking, and literal rewriting. Swift 6 review found no direct data race in WatchSessionModel or the two delegate handoffs. The reply-handler wrapper transfers one callback for one invocation. The default iPhone target, simulator round trip and hardware behavior were not rerun in this review.
