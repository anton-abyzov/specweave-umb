<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=../../../.specwithcode/m4/worktrees/specwithcode/android-thread-controls base=fcf92367b211b6eb66a3334b82429fa397d4dc25 head=a79e84bbef6ac6c836d88a853d297196987a612f at=2026-11-29T03:11:06.207Z -->
# Review: 1561 Android thread controls, round 5
Verdict: fix first

Reviewed PR #1073 at `a79e84bbef6ac6c836d88a853d297196987a612f`. Delta reviewed: `eee5743fb..a79e84bbe`.

## [high] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:243 permanently blocks phone handoff after a definite approval refusal

While the phone cannot reach the source and a peer has a saved checkpoint, choose Continue here for a thread waiting on an approval. The phone's replica check only verifies the checkpoint at LiveThreadControls.kt:284–292. The peer asks the source to move the thread (apps/server/src/handoff/HandoffMoves.ts:1008–1011). The source returns `HandoffModeError` with `code: "invalid", message: "Answer it first"` before it writes a transfer record or takes the hold (apps/server/src/handoff/HandoffTransferRunner.ts:880–888). The source serializes that code and message and the peer forwards both (HandoffTransferRunner.ts:1348–1356,1394–1401). The previous Android predicate released this reservation. The new predicate keeps it. After the user answers on the source and the phone reconnects, a ready source snapshot still renders “Handoff in doubt” (LiveThreadControls.kt:179–185). The journal blocks any new phone preflight at line 278, across process restarts. A scratch fake-machine test reproduced the blocked Check after the ready snapshot, with one Continue here call and zero preflight calls. Storage succeeds throughout.

Preserve the reservation for ambiguous replies. Carry an explicit refusal signal from the server branch that can prove the transfer did not start, and release the reservation on that signal. Other `invalid` replies can remain ambiguous.

## Round 4 reconciliation

- A forwarded `failed` reply keeps the reservation and blocks a second check. A destination-local `not_found` still releases it (LiveThreadControls.kt:239–243, LiveEngineTest.kt:935–946).
- A reopened sheet with badge `handing-off` and no returned thread now sets the in-doubt state and exposes Refresh (apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ThreadSheets.kt:150–154,237–256). Verified by source trace.
- The accepted restart limit concerns a failed journal clear and remains documented at apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt:84–88.

## Verification

- `git diff --check eee5743fb..a79e84bbe` passed. The reviewed head matched the PR head.
- Exact-head source export passed all 38 `LiveEngineTest` tests and `:app:assembleDebug`. The targeted fake-machine probe reproduced the regression separately. Gradle logs: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r5.PSvyUm/gradle.log` and `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r5.PSvyUm/probe.log`.
- The existing SpecWeave verification receipt reports PASS. The full Android suite, instrumentation APK build, lint and release bundle were author-reported. Live replica transfer and on-device sheet behavior remain unverified.
