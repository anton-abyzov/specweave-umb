<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=../../../.specwithcode/m4/worktrees/specwithcode/android-thread-controls base=97e53fad9450f1ee069c5b8edcba320826c66ff6 head=0a76ae24d344b2cf190aab5d03407e69a0bb644c at=2026-11-29T02:34:19.356Z -->
# Review: 1561 Android thread controls, round 2
Verdict: fix first
Reviewer context: GPT-6.2-Sol on Codex reviewing Claude Opus 5.5. PR #1073, exact head `0a76ae24d344b2cf190aab5d03407e69a0bb644c`, base `97e53fad9450f1ee069c5b8edcba320826c66ff6`.

## [blocker] apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:291 journals a definite refusal as an uncertain transfer

Pass preflight, then have the source reject the handOff RPC with an EnvironmentAuthorizationError. Server middleware rejects this before invoking the handler (apps/server/src/auth/RpcAuthorization.ts:576-578). Android retains the reservation, shows “Handoff in doubt,” and refuses every subsequent check at line 199, even after access is back and the source says “ready.” Returning the safe preflight refusal before the source hold has the same problem (apps/server/src/handoff/HandoffTransferRunner.ts:834-850). The fake-machine probe returned the typed authorization failure, then a ready snapshot, and reproduced the lock. A socket closing after acquisition at line 256 can also leave the reservation when register throws before the request frame (apps/android/transport/src/main/kotlin/com/specwithcode/transport/RpcSocket.kt:128,172-175). Release the reservation for proven non-dispatch or definitive refusal. Keep it for genuinely ambiguous results.

## [important] apps/android/app/src/main/kotlin/com/specwithcode/android/app/ThreadControlPrefs.kt:43 leaves a phantom reservation after a failed disk write

When the settings volume runs out of space, SharedPreferences applies the note to memory before commit returns false. Android then reads that note at apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:259-260 and says a request is pending, though the failed reserve sent zero frames. Freeing disk space leaves the in-process note blocking the thread. The failing-store test leaves the map empty and misses this behavior. Line 36 also discards failed clear writes, so a note cleared in memory can reappear on restart. Reverified against the settings adapter and the [Android SharedPreferences implementation](https://android.googlesource.com/platform/frameworks/base/%2B/HEAD/core/java/android/app/SharedPreferencesImpl.java). Distinguish a failed save from a duplicate reservation and keep the journal's readable state consistent with the persistence result.

## [important] apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ThreadSheets.kt:134 loses the returned continuation when the sheet is recreated

After the destination returns a thread while the source is unreachable, rotate the phone or close and reopen the sheet before tapping Open. The reference exists only in Compose remember state. A fresh sheet reads the journal at apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:155-157, which returns no destinations or continuation. In the original sheet, Refresh also leaves `uncertain` set even when the source now confirms the move (ThreadSheets.kt:226-230). Preserve and reconcile the returned reference across sheet recreation while keeping the no-retry guard. Reverified by tracing the sheet state and the journal data read on entry.

## [important] apps/android/app/src/main/kotlin/com/specwithcode/android/ui/newthread/NewThreadViewModel.kt:93 sends obsolete option values after catalog refresh

Pick a select option, then refresh the same model with the same descriptor ID and a narrower choice list that removes the pick. The model survives by ID, but the old value survives too. No menu row can show the removed choice as selected, and Start still sends it in modelSelection (apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSessions.kt:521-535). A descriptor changing type also keeps a value of the old type. Reverified against the UI selection and launch payload. Validate type and choice membership against the refreshed descriptor.

Nits: apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:345 checks the 4,000,000-character limit before appending a full page. The fake-machine probe returned 4,194,304 characters before the desktop pointer using server-sized ASCII pages. Clamp the appended text to the remaining budget.

## Round 1 responses and verification

1. The app-scoped journal serializes reservations for the same source thread. The two-confirmation test observed one handOff frame.
2. A successful synchronous commit is required before dispatch. The fake failing-store test covers the false return, with the production memory/disk mismatch above.
3. The returned continuation reaches the active sheet. Recreation and refresh leave the gap above.
4. Socket-acquisition timeout now happens before reservation. The post-acquisition pre-send failure window remains.
5. Same-ID model selection survives refreshed descriptors. The option filter only validates IDs.
6. Failed text is prepended to newer input, matching iOS. The focused draft test passed.
7. Reads use the row's source IDs, output offsets and one revision, with a bounded-response fallback. The paging test passed, including its revision mismatch case.
8. The bundled increment fixture uses a generic machine description. The existing fake machine label is also present on the base. The public diff check found no new personal paths or credential strings.

The pinned source export passed 67 focused unit tests, debug lint, and the R8 release bundle build. The shrunk bundle contained all 22 provider PNGs and the fallback icon. Two additional fake-machine probes reproduced the refusal lock and page cap overshoot. No live fleet handoff or native acceptance was exercised.

Build log: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r2.8WQ38g/gradle.log`
Probe log: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r2.8WQ38g/probe.log`
