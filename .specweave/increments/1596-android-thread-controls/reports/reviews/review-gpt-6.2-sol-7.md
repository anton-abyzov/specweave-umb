<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=../../../.specwithcode/m4/worktrees/specwithcode/android-thread-controls base=fcf92367b211b6eb66a3334b82429fa397d4dc25 head=7672c1374c1d5d9081a820e0ced23fbcdfdadcf9 at=2026-11-29T03:25:31.705Z -->
# Review: 1561 Android thread controls, round 7
Verdict: ship

PR #1073 at `7672c1374c1d5d9081a820e0ced23fbcdfdadcf9`. Reviewed `d4dce9dfa..7672c1374` against AC-05 and the iPhone handoff contract.

## [medium] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:476 Refresh can finish a failed Forget

Return a destination thread while the source has yet to confirm the move. Make the journal erase fail when the person confirms Forget, so the sheet reports “The phone could not save that. Free some storage and try again.” After storage recovers, tap Refresh status. The failed Forget added the thread to `refusedHandoffs` at line 253. The refresh calls `settleRefusal` at line 146 and erases both the note and the saved destination before reading the source. If the source still says ready, the sheet drops the destination's Open action and enables another check. A scratch fake-machine probe reproduced the erase with a single handoff RPC. The prior confirmation authorized local removal, so this is a mismatch between the reported failure and what Refresh does. Keep retrying a proven refusal's clear separately from a failed manual Forget.

## [low] apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ThreadSheets.kt:259 Forget is offered without a phone reservation

Open a thread whose initial status read fails before any move is attempted. The catch at line 181 sets `error` while `uncertain` stays false. The generic error block at line 239 still offers Forget, and confirming it clears an empty journal and repeats the failing read. The same action is offered when only the source holds a transfer, including immediately after a successful local Forget if that hold is still present. The dialog promises another check, but the source hold still suppresses destinations. Verified through the sheet render conditions and the source-hold return at LiveThreadControls.kt:169. Show Forget only while the phone has a reservation to remove.

## Earlier findings

- A rejected websocket send and a socket closed at registration release the note. A close of an outstanding call preserves it. RPC authorization failure comes from the middleware before either mutation handler starts.
- The indefinite phone locks from definitive typed refusals, a missing replica, and an approval required on the source now have the same explicit recovery. Once the person checks the machines, Forget removes the local note and its saved continuation. A previously failed clear that survived a restart can also be forgotten once storage is writable. A hold on the source remains authoritative.
- The forwarded disconnect, ambiguous replica failure and empty source snapshot no longer clear a pending phone note. The lease check still protects a source hold without a badge. Saved continuations and Refresh remain available while the phone is in doubt. A successful Forget followed by a successful status read discards the old preflight and shows the current source state.
- No unsafe automatic release found in the reviewed delta. The two findings above are nonblocking.

## Verification

- The PR head matched the pinned commit. `git diff --check d4dce9dfa..7672c1374` passed.
- Exact-head scratch export passed 37 LiveEngine tests, 14 RpcSocket tests and `:app:assembleDebug`. The initial export omitted two build inputs. Both were restored from the pinned commit before the passing run.
- The separate scratch probe reproduced the failed-Forget behavior. The sheet was reviewed in source. Full Android checks and 8 connected tests were author-reported. A live cross-machine handoff was not exercised.
- Build and unit test log: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r7.nrkSpI/gradle-final.log`
- Probe log: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r7.nrkSpI/probe.log`
