<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=../../../.specwithcode/m1/worktrees/specweave-umb/specweave-studio-3bc3e3e1/repositories/anton-abyzov/specwithcode base=af17018ee1b8cdd4619ecc567ace038fca037b82 head=7be46f9eb7b04992eff72d0886ba7d1aebef3746 at=2026-12-04T00:43:25.029Z -->
# Review: 1630 Apple Watch app, PR #1224, round 2
Verdict: fix first
Reviewer context: GPT-6.2 Sol, fresh cross-model review of Claude Fable 5.2's changes at 7be46f9eb7b04992eff72d0886ba7d1aebef3746.

## Round 1

1. **Still open, high** — apps/ios/Watch/WatchStore.swift:208, :247. Phase checks, countdown cancellation, manual-first defaults and Say Again/Discard are in place. When the chat is still loading, `say` waits before consuming the draft. An approval can cover it during that wait, and two taps can start two sends with different IDs. The scratch probe observed two sends after applying the approval. Claim the draft before suspending and recheck the session, draft and approval immediately before dispatch.
2. **Closed** — apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:143, :229, :301. Phone-side projection revalidates the chat, closes invalid sessions and requires a project's own reference. The focused regression test passes.
3. **Still open, high** — apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:89, :135; apps/ios/Watch/WatchStore.swift:254, :267; apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:557, :585, :793. Duplicate delivery to a live phone bridge joins the same Task. In-flight machine retries reuse a command ID. If the machine commits and all machine acknowledgments time out, the phone returns a refusal. The watch saves its retry ID only for a WatchConnectivity failure, so saying the words again allocates fresh machine IDs and can run twice. Ending the watch session, restarting the phone or evicting the entry also breaks the promise. Pass the utterance ID through to the durable machine command and message IDs, and retain/reconcile ambiguous sends across sessions.
4. **Closed** — apps/ios/Watch/Speaker.swift:75, :79; apps/ios/Watch/WatchStore.swift:76. Cancellation has its own callback and skips hands-free restart.
5. **Still open, medium** — apps/ios/Watch/WatchStore.swift:281; apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:75, :149. A no-output send with no observed run gets the new fallback, and a fresh run or reply clears the old error. Reopening the same chat returns the phone's cached session without calling its engine refresh. If the watch sees running, then the phone's machine subscription stalls, 30 stale reads leave Thinking indefinitely. Call the existing engine refresh for a same-target poll and show a status when polling exhausts its budget.
6. **Still open, medium** — apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:275; apps/ios/SWCKit/Sources/SWCSync/TranscriptMapper.swift:98. The inherited iPhone fallback still invents actions for a list with only unknown options. A watch-only fix is to show “Answer on iPhone” for every empty mapped list. Preserving the legacy default requires using raw option presence before mapping.
7. **Closed** — apps/ios/SWCKit/Sources/SWCWatchCore/VoiceText.swift:36. The reported literal cases pass and rewritten drafts require a tap.
8. **Closed** — apps/ios/App/SpecWithCodeApp.swift:26; apps/ios/project-watch.yml:13; apps/ios/Makefile:14. The watch runtime is gated; the author's default-build receipt shows zero watch symbols and no Watch folder.
9. **Closed** — apps/ios/Watch/FixtureLink.swift:32; apps/ios/Watch/WatchStore.swift:120, :250. Simulator-only args and the send wait bind to the opened session.
10. **Closed** — apps/ios/Tools/watch.sh:47, :74. Build failures exit nonzero and roundtrip requires a reply.
11. **Closed** — apps/ios/Watch/FixtureLink.swift:69, :97. Sample machine text uses “Mac mini.”

The three round 1 plausible cases are addressed in source: background ID checked before activation (apps/ios/App/WatchLink.swift:58), empty speech ends explicitly (apps/ios/Watch/WatchStore.swift:398), and cold complication intent waits for a coordinator (apps/ios/Watch/WatchStore.swift:95, :424).

## New confirmed findings

### [high] apps/ios/Watch/WatchStore.swift:359 An approval can hide a live microphone
When a card arrives during recording, SessionState.swift:178 changes the phase to Needs You without clearing listening. WatchStore.swift:390 only plays a haptic. The pause callback then hits the phase guard and skips recorder teardown. A chat-closed push also skips teardown (WatchStore.swift:140). The scratch probe reproduced both with the actual store and a fake recorder. The real recorder has a 12-second cap, but these paths skip its file and audio-session cleanup. Cancel recording and invalidate pending recognition on every exit; recheck after the permission await and drop stale completion callbacks.

### [high] apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:284 Approve remains enabled when the request details are cut off
A multi-line command over 2,000 characters loses its tail even in Show Details (apps/ios/Watch/ApprovalCardView.swift:84). The person can approve a command whose final operation they cannot inspect, contrary to AC-04. Show “Answer on iPhone” when the request cannot be shown in full, and enforce that in the bridge answer path.

### [medium] apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:238 Person-only MCP cards can be declined or cancelled from the watch
Access requests and questions correctly have zero choices. Claude and Codex person-only MCP forms and URL cards are approval rows that offer Decline and Cancel (apps/server/src/provider/ClaudeMcpElicitation.ts:209; apps/server/src/provider/CodexMcpElicitationCard.ts:279). The bridge exposes and dispatches both. The server allows declines under its person-only rule (apps/server/src/orchestration-v2/CardAnswerGate.ts:147), so this can dismiss a phone-only form even though it cannot submit it. Restrict Watch decisions to supported tool approvals or carry the raw card classification through and refuse phone-only cards in the bridge.

### [medium] apps/ios/App/WatchTranscriber.swift:36 Voice permission copy omits Apple network recognition
If a locale lacks on-device recognition, the request can send audio to Apple's recognizer, while apps/ios/project-watch.yml:34 tells the wearer the recording goes only to the iPhone. The code adds no third-party speech endpoint. Disclose Apple's network processing in the watch flow, or require on-device recognition and offer watch dictation when unavailable. [Apple Speech documentation](https://developer.apple.com/documentation/speech/sfspeechrecognizer/supportsondevicerecognition?changes=_3&language=objc)

## Plausible on device

- **Medium** — apps/ios/Watch/Speaker.swift:79, :85 and apps/ios/Watch/Recorder.swift:40. Both share AVAudioSession. A late speech cancellation callback can deactivate the newly started recording. Give one owner control of audio-session transitions and tie callbacks to the originating utterance. Verify on hardware.
- **Low** — apps/ios/App/WatchTranscriber.swift:41. The lock allows only one final, error or timeout resume. Recognition retains the task until the detached timeout, and cancellation crosses the SDK boundary via an unchecked Sendable wrapper. No double-resume path found. Exercise final/error/timeout and real permission denial on hardware.

## Verification

56 focused Swift tests passed. A scratch Swift 6 probe using the actual WatchStore and fake link/recorder reproduced the duplicate dispatch and both recorder cleanup misses. The author's 1,093-test log, default-build receipt and sample paired-simulator receipt were available. Hardware, real Speech recognition and real machine delivery were not rerun. The microphone-denial path opens watch dictation; phone Speech denial shows the reason and uses watch dictation on the next tap. The bridge rejects empty recordings and recordings over 60,000 bytes. No code changes, commits or pushes.
