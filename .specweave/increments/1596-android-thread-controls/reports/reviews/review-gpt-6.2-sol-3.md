<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=../../../.specwithcode/m4/worktrees/specwithcode/android-thread-controls base=372852e14c0ce62b8d14e7939ff7853dbce40457 head=0f7542bd0a9ed407424a39906c50ffc471f89b43 at=2026-11-29T02:51:20.359Z -->
# Review: 1561 Android thread controls, round 3
Verdict: fix first
Reviewer context: independent review of PR #1073 at `0f7542bd0a9ed407424a39906c50ffc471f89b43` against rebase base `372852e14c0ce62b8d14e7939ff7853dbce40457`.

## [high] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:222 clears an unresolved transfer when handoff mode is off

Start a manual move with handoff mode off. The server allows manual checkpointing (apps/server/src/handoff/HandoffMode.ts:515) and takes the hold even in that mode (apps/server/src/handoff/HandoffTransferRunner.ts:930-941). Let the destination lose its answer after accepting the request. The source returns a typed error and retains the lease (HandoffTransferRunner.ts:424-437). The snapshot carries the lease (HandoffMode.ts:307-310), but its badge is null because apps/server/src/handoff/handoffState.ts:478 checks Off before checking the hold. The hold lives in the handoff record and the shell can still look active. Android drops the lease during decode (LiveThreadControls.kt:36), clears its journal and permits a new preflight. The fake-machine probe reproduced the cleared reservation and enabled preflight using that exact snapshot shape. The server's transfer checks still protect the source. Decode and check the lease and preserve the reservation while the transfer remains unresolved.

## [high] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:211 permanently blocks a definitively refused replica handoff

Let the replica be removed between the final incoming-checkpoint read and the mutation. The destination returns `not_found` before contacting the source or taking over (apps/server/src/handoff/HandoffMoves.ts:994-1011). Android records uncertainty, and subsequent checks stop at LiveThreadControls.kt:227 even after the replica is restored or the source reconnects. The fake-machine probe reproduced the blocked second check. Use an explicit pre-dispatch refusal signal for this path. The server also returns typed failures for ambiguous pulls, so clearing every typed error would be unsafe.

## [medium] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:133 hides the saved continuation if the source snapshot fails

After the destination returns a thread, leave the source websocket online but fail its snapshot read. Reopen the sheet. The snapshot error escapes before the journal is read at line 151, so the sheet offers Refresh but loses Open even though the saved continuation exists. The fake-machine probe verified the thrown read error and the still-present reference. Keep the saved Open action available on a snapshot error and display the failed status check alongside it.

## [medium] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:330 can lock a proven refusal after a failed journal clear

Reserve successfully, then let the journal write fail during the clear after a middleware refusal. The settings adapter restores the prior note as intended (apps/android/app/src/main/kotlin/com/specwithcode/android/app/ThreadControlPrefs.kt:35-44,73-76). The engine still reports a plain refusal. After storage recovers, Refresh sees the retained reservation at LiveThreadControls.kt:151 and has no path to reattempt the clear. Rechecked the failure path against the settings adapter and its failed-commit test. Keep the definitive outcome available so the clear can be retried without sending another mutation.

## Round 2 fixes and rebase

- The middleware's authorization error is returned before execution (apps/server/src/auth/RpcAuthorization.ts:576-578). Tests passed for that refusal, a typed refusal with a ready snapshot, a typed failure with a visible hold, and an ambiguous disconnect. The remaining refusal gaps are above.
- The settings test passed for rollback after a failed reserve and for preserving a failed clear. Normal journal reopen and source-confirmation reconciliation passed, with the snapshot failure gap above.
- The option ID, type and menu membership checks passed. The withheld output regression test passed at the 4,000,000-character content cap.
- The rebase retains main's fleet cache, roster and removal tests, and reuses main's permission helper for settings and handoff. Those Android tests passed. The remote main subsequently advanced to `fcf92367b211b6eb66a3334b82429fa397d4dc25`. PR #1073 currently reports `DIRTY`, and a read-only three-way merge shows conflicts in shared Android chat, transcript and fixture files. This is a later integration conflict.

## Verification

The exact-head source export passed 423 Android unit tests and `:app:assembleDebug`. Two scratch fake-machine tests reproduced the hidden lease, replica refusal and continuation read failures. The transport probe checked closure after the peer got a request, a call on an already closed socket, and a connection rejecting the frame. Source checks included the Round 2 diff, range-diff, and `git diff --check`. Author-reported connected-emulator, lint and release bundle results were outside this rerun. Live fleet transfer and device acceptance remain unverified.

- Build and unit tests: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r3.OoOUe2/gradle.log`
- Fake-machine probes: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r3.OoOUe2/probe.log`
- Transport probe: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r3.OoOUe2/transport-probe.log`
