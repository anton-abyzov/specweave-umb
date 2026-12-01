<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=../../../.specwithcode/m4/worktrees/specwithcode/android-thread-controls base=fcf92367b211b6eb66a3334b82429fa397d4dc25 head=eee5743fbfc1618ad1d5deaf4d41e93758c7988f at=2026-11-29T03:04:13.579Z -->
# Review: 1561 Android thread controls, round 4
Verdict: fix first
Reviewed PR #1073 at `eee5743fbfc1618ad1d5deaf4d41e93758c7988f` against its main merge parent `fcf92367b211b6eb66a3334b82429fa397d4dc25`.

## [high] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:243 clears the journal for an unresolved checkpoint handoff

With the phone unable to reach the source, ask a peer to continue its saved checkpoint. The destination can accept the transfer and then fail while completing it, returning `code: "failed", uncertain: true` (apps/server/src/handoff/HandoffReceiver.ts:227,1332). If the source's receipt lookup also fails, it keeps the hold and returns the original failure code (apps/server/src/handoff/HandoffTransferRunner.ts:389,424-437). The source's pull handler serializes the failure without the uncertainty flag (HandoffTransferRunner.ts:1394-1401). The peer trusts that typed body, including on HTTP 500 (apps/server/src/handoff/handoffPeers.ts:431-443), and forwards `failed` instead of converting it to `busy` (HandoffTransferRunner.ts:1348-1356). Android treats it as a proven refusal, clears the journal and permits another confirmation. A scratch fake-machine test fed Android that exact error shape and observed an empty journal and two `continueHere` requests. Server holds still protect execution in this scenario. Preserve the journal unless the response proves refusal before a transfer could have been accepted.

## [medium] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt:85 loses refusal-clear recovery after a process restart

A proven middleware refusal leaves a reservation when its clear fails, and only the current engine remembers the refusal (apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:260-274). If Android kills or restarts the process before another read or check, the durable reservation survives while the refusal is lost. Even after storage works again and the source reports ready, Refresh shows an unresolved handoff and Check is blocked. A scratch test reused the journal across engine recreation and reproduced both symptoms with one mutation request. Preserve a durable way to distinguish or reconcile a proven refusal after restart without resending the handoff.

## [medium] apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ThreadSheets.kt:150 removes Refresh when a reopened handoff has no returned thread

Lose the mutation response before Android gets a destination thread, reopen the handoff sheet, and let the online source's snapshot read fail. The new fallback returns a `handing-off` state and the read failure, with no continuation (apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:152-160). On a fresh sheet the conditional at line 150 leaves `uncertain` false and `error` null. The notice appears but Refresh only renders inside the error block at lines 236-256. Before this fallback, the thrown snapshot error exposed Refresh. Set the in-doubt state and expose Refresh whether or not a destination thread was returned.

## Verification

- The four Round 3 regression tests pass at the pinned head. The lease without a badge remains held, a destination-local `not_found` clears the journal, `busy` stays in doubt, a saved continuation stays openable when the status read fails, and a failed clear is retried within the same engine.
- The merge keeps main's paging window and scroll anchor, signed image loader with the reconnect key, and transcript thread-link routing. Both parents' Android test functions remain present. `git diff --check` passed against both parents.
- The exact-head source export passed 450 Android unit tests (wire 76, transport 84, sync 207, app 83), `:app:assembleDebug` and `:app:assembleDebugAndroidTest`. Both scratch reproduction tests passed. Connected-emulator execution, lint and release bundle were author-reported, and live transfer was not exercised.
- Build and unit tests: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r4.u0H9Iy/gradle.log`
- Reproductions: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r4.u0H9Iy/probe-results.xml`
