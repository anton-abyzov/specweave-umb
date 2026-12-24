# Review: 1630 Apple Watch app, PR #1224, round 3
Verdict: fix first

Reviewer context: GPT-6.2 Sol on Codex reviewing Claude Fable 5.2's work. Reviewed head fdf860cf145c2e5e4ae6e6d4293a4d1d549ba7e1. Round 2's 7be46f9eb7b04992eff72d0886ba7d1aebef3746 is an ancestor. Scope was the 16 changed files and the call sites needed to verify the fixes.

## Findings

### [high] apps/ios/Watch/WatchStore.swift:274 A blocked retry clears the ID of an earlier send that may already have run

The machine accepts a watch command and its acknowledgment is lost. The wearer says it again while the iPhone is out of reach. The transport refuses this attempt before sending at apps/ios/Watch/PhoneLink.swift:42, and the store clears the ID for the ambiguous first attempt. The next retry after reconnecting uses a new ID and can run the command again. A scratch probe through the actual WatchStore observed two IDs reach a fake machine that deduplicates by ID. Preserve an existing ambiguous record through local and preflight refusals. Clear it when the outcome of the original machine command is known.

### [medium] apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:597 A successful coordinator retry leaves a duplicate Sending row on the iPhone

The machine accepts a message and the phone sees it in the chat, but the send RPC times out. When the watch retries, the iPhone creates a new optimistic coordinator row without a message ID. The original message is already in the set of known user items at apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:706. The server returns success from the durable event lookup at apps/server/src/project/ProjectCoordinatorAttachments.ts:73 without writing a second turn. The client excludes the original turn from reconciliation at apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:408. The new row stays Sending or matches a later same-text message. Use the stable coordinator message ID and check the current projection before adding a pending row. Direct-thread retries carry the stable ID at line 573, but also append before checking the projection and reconcile only on a thread update at line 379.

### [medium] apps/ios/Watch/WatchStore.swift:308 A stale running snapshot keeps the watch in Thinking after polling stops

The final fallback sets a caption, but SessionState.failed at apps/ios/SWCKit/Sources/SWCWatchCore/SessionPhase.swift:161 leaves the stale running flag in the conversation. The phase rules still select Thinking at line 187. The mark and label remain Thinking indefinitely, and the new caption is hidden when the iPhone is out of reach at apps/ios/Watch/SessionView.swift:84. The scratch probe verified that applying the exhaustion fallback preserves Thinking. Represent the end of polling in the phase state, and let a fresh run update replace it.

### [medium] apps/ios/Watch/WatchStore.swift:366 Two microphone starts can replace each other's recording

Two taps can reach the permission await before either sets Listening. If the newer call finishes first, the older call can subsequently reopen the recording file and replace the shared recorder at apps/ios/Watch/Recorder.swift:42 and :51, before the store checks its turn. The store leaves that stale call's recorder active at apps/ios/Watch/WatchStore.swift:370. A scratch probe controlled the completion order and observed turn 2 with the recorder opened by turn 1. Claim the microphone start before suspending and check ownership before touching the shared recorder or file.

## Round 2 disposition

| Item | Status and evidence |
| --- | --- |
| Draft sent behind an approval and double tap | **Closed.** apps/ios/Watch/WatchStore.swift:249 claims the send before suspension, and :261 checks session, approval, phase and draft after the wait. apps/ios/Watch/HeardView.swift:41 disables Send while claimed. The scratch probe observed zero dispatches after two taps and an approval during the wait. |
| Same utterance can run twice | **Still open.** See the high finding. Valid watch UUIDs map to stable command and message IDs at apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:549. Direct dispatch reads the durable receipt at apps/server/src/orchestration-v2/Orchestrator.ts:13667. The coordinator namespaces the command at apps/server/src/project/ProjectCoordinatorService.ts:532 and checks its durable events at apps/server/src/project/ProjectCoordinatorAttachments.ts:73. The bridge evicts a failed task at apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:122. Persistence across settings reload was reproduced. Reuse depends on matching target and words within five minutes at apps/ios/Watch/WatchStore.swift:265. |
| Thinking persists after a stalled subscription | **Still open.** apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:82 reloads the loaded same-target chat at most every 15 seconds. The exhaustion caption leaves the stale Thinking phase in place. |
| Invented Approve and Deny | **Closed.** apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:303 exposes only mapped, listed choices. The answer guard at :139 enforces them. |
| Live microphone behind an approval or closed chat | **Closed for the reported paths.** apps/ios/SWCKit/Sources/SWCWatchCore/SessionPhase.swift:104 clears listening on approval. apps/ios/Watch/WatchStore.swift:146, :182 and :426 cancel recording. The store checks ownership after permission at :369 and after recognition at :408. Concurrent starts still have the separate race above. |
| Approval with cut-off details | **Closed.** apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:303 makes an over-limit prompt phone-only, and :139 refuses an attempted answer. The focused test covers both checks. |
| Person-only MCP cards can be declined or cancelled from the watch | **Closed.** apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:303 limits choices to command, file-read and file-change. The focused test verifies that the guard at :139 rejects Decline and Cancel for the MCP card. |
| Speech can leave the iPhone despite the permission copy | **Closed.** apps/ios/App/WatchTranscriber.swift:36 refuses a recognizer without on-device support, and :41 requires local recognition. apps/ios/Watch/WatchStore.swift:415 switches to watch dictation on that refusal. |
| Late speaker completion can deactivate a recording | **Closed in source.** apps/ios/Watch/Speaker.swift:86 skips deactivation for the recording category set at apps/ios/Watch/Recorder.swift:40. Actual device audio remains unverified. |
| Speech callback and timeout lifecycle, previously marked plausible | **Still open for hardware verification.** The single-resume structure remains at apps/ios/App/WatchTranscriber.swift:42. No new fault was identified here. |

The other round 1 items were already closed in round 2 and were outside this review's scope. A watch-triggered reload can restart the thread subscription used by an open iPhone chat because both viewers share the session at apps/ios/SWCKit/Sources/SWCSync/AppModel.swift:961 and :975. The reload keeps the projection and resumes from its cursor at apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:117 and :239. The network nudge at apps/ios/SWCKit/Sources/SWCTransport/MachineConnection.swift:228 requires the socket to be absent. No additional user-visible reload failure was established.

## Verification

53 focused Swift tests passed using env -u GIT_CONFIG_COUNT swift test --filter 'WatchBridgeTests|SessionPhaseTests|VoiceText'. A Swift 6 scratch probe used the actual WatchStore, WatchSettings and session state with a fake link and recorder. The coordinator row finding was verified by tracing the live engine and server receipt paths. The author's default iPhone build and paired simulator round-trip receipts at this head were available. Physical watch, real Speech recognition and real machine delivery were outside this run. No code edits, commits, pushes or full suite run.

<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=../../../.specwithcode/m1/worktrees/specweave-umb/specweave-studio-3bc3e3e1/repositories/anton-abyzov/specwithcode base=af17018ee1b8cdd4619ecc567ace038fca037b82 head=fdf860cf145c2e5e4ae6e6d4293a4d1d549ba7e1 at=2026-12-04T00:57:10.669Z -->
