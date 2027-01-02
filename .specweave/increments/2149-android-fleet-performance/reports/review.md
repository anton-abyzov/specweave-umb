# Android fleet review follow-up

The [first review](reviews/review-gemini-4-neon-1.md) covered `f0837b8c11df4ca94620a7ba3c9018a14981b69c` against `1da23e93ad5874406f213d22226c10bc76ca0059`. Gemini 4 Neon on Copilot at High found no critical or high issues. It identified 2 gaps in regression coverage and a low-severity clock edge case. The reviewer favored sharing a 50 ms deadline over immediate publication, and tracking referenced machines over excluding remote rows from caching.

## Independent checks

The Android tree produced by merging the reviewed revision with [#2281](https://github.com/anton-abyzov/persi/pull/2281) at `b4ee5e51a5` was `019d1f92ffe0118a6a51d9b5aeb32f0533090b88` in both checks. The repository-wide tree IDs differed. The two trees had no Android differences. The marker regression patch was tracked as [increment evidence](benchmark/two-sockets.patch), but the reviewer correctly identified that the public sync suite did not exercise the second socket.

## Changes in the follow-up

The follow-up is [`20c93d788c`](https://github.com/anton-abyzov/persi/commit/20c93d788c13657ba5cb261403c1d07deb070616). Its trial merge with the same reconnect changes was conflict-free.

- The marker-capable server test now withholds the second marker. It requires visible rows, an online but stale connection and a null timestamp until the second marker arrives. The legacy-server test reconnects without sending a single marker and requires a fresh timestamp.
- The cache tests move a target between a linked and an unrelated project on a machine hidden from the main list. The source reappears when the destination is hidden. A second test changes the remote roster name, nickname and color, compares every result to a new projection, and checks that unrelated rows retain their identity.
- A test set the synthetic clock to 1 second after a snooze expired, then 1 second before. The original cache reused a result computed in the future in the same minute. The initial run reported `ShellSummariesCacheTest > movingBackAcrossASnoozeInTheSameMinute FAILED` and `java.lang.AssertionError: expected:<Paused> but was:<Planned>`. A cached row now has a lower time bound as well as its next deadline. Both directions are checked in the existing snooze test.

[The six focused JVM suites](measurements/review-tests.csv) passed all 174 cases after the fix. The earlier 12-case run was a focused reproduction with the reconnect overlay. It is recorded separately and includes the expected failure. The 174 cases ran against the local follow-up without that overlay. The review verdict above applies to the first revision. It cannot stand in for a fresh review of the follow-up or for [physical device evidence](android.md).

## CI on the first revision

[PR #2291](https://github.com/anton-abyzov/persi/pull/2291) passed 14 jobs and skipped 17 at `f0837b8c11df4ca94620a7ba3c9018a14981b69c`. [Android](https://github.com/anton-abyzov/persi/actions/runs/53255066970) passed tests, lint, builds and smoke tests on API 34 and API 35 emulators. It skipped the signed release bundle. [Checks](https://github.com/anton-abyzov/persi/actions/runs/53255067040) passed the PR gate and [PR Labels](https://github.com/anton-abyzov/persi/actions/runs/53255067071) succeeded. There were no inline review threads.

## CI after the clock fix

On January 2, 2027, the [PR head](https://github.com/anton-abyzov/persi/commit/20c93d788c13657ba5cb261403c1d07deb070616) matched the tested local commit `20c93d788c13657ba5cb261403c1d07deb070616`. Across all 3 workflows, 14 jobs passed, 17 were skipped and none failed. The [PR gate](https://github.com/anton-abyzov/persi/actions/runs/53260473730) and [PR labels](https://github.com/anton-abyzov/persi/actions/runs/53260473664) passed. GitHub reported no inline review threads.

[Android](https://github.com/anton-abyzov/persi/actions/runs/53260473697) ran [unit tests, lint, a debug APK build and an unsigned release bundle build](https://github.com/anton-abyzov/persi/actions/runs/53260473697/job/164938101900). The smoke tests ran and passed on [API 34](https://github.com/anton-abyzov/persi/actions/runs/53260473697/job/164938101753) and [API 35](https://github.com/anton-abyzov/persi/actions/runs/53260473697/job/164938101564) emulators. The signed release job was skipped.

The [full checks run](https://github.com/anton-abyzov/persi/actions/runs/53266101155) passed on the revised head. It added 41 successful jobs, including the web and server checks skipped by the Android-only path filter. Three jobs were skipped and none failed. SpecWeave matched 55 passing checks to the clean commit for both required commands.

## AC-04 phone evidence and resume miss

The [physical Android 10 benchmark](android.md) completed 10 cold starts per build, with [#2281](https://github.com/anton-abyzov/persi/pull/2281) at `b4ee5e51a5` in both builds. The revised build reached all 19 current in a median 4.274 s, down from 43.841 s, ahead of the 20% target. The 20 launches had 19 distinct subscriptions each. The timing check rejects any all-current event earlier than the host’s minimum marker delay allows. Chat at 20 seconds waited behind catch-up only on the baseline. The separate JVM projection test omitted #2281.

The baseline reported a premature return at 27.787 s. Only 2 of 19 hosts resubscribed before that observation ended. Its valid resume time is missing, and the exact cause is unconfirmed. The revised build renewed 19 of 19 and reported 6.056 s in one run. That result cannot establish a comparative speedup. Both builds completed the silent-host trial with 18 current and a usable chat. The signed-in production app was left alone and the phone was released.

## Final review and merge

[PR #2291](https://github.com/anton-abyzov/persi/pull/2291) merged into main on January 2, 2027 as [`ee405d199e`](https://github.com/anton-abyzov/persi/commit/ee405d199e657813a122513bc6293eefaefb5074). All 7 Android files at the merge match the reviewed head byte for byte. This was a source merge. The phone kept its original signed release.

All 6 verification commands passed, covering 4 tasks and 4 criteria with no skips. The device checker explicitly recorded the missing baseline resume time. A [fresh deep review](reviews/review-gemini-4-neon-2.md) by Gemini 4 Neon on GitHub Copilot at High returned `ship` after verification. It found all 3 earlier concerns addressed. The verification root maps the registered repository to the assigned worktree. We checked their real paths, the head, both CI proofs and all 7 task paths before using the registered repository name in the review header. Its body, timestamp, author, reviewer, commit and verdict are unchanged.

### Independent checks and limits

Several line references in the review are offset. On the [reviewed revision](https://github.com/anton-abyzov/persi/commit/20c93d788c13657ba5cb261403c1d07deb070616), the socket identity check is at [line 1064](https://github.com/anton-abyzov/persi/blob/20c93d788c13657ba5cb261403c1d07deb070616/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt#L1064). [Lines 1124–1155](https://github.com/anton-abyzov/persi/blob/20c93d788c13657ba5cb261403c1d07deb070616/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt#L1124-L1155) schedule clock updates and coalesce passive events. The 50 ms interval is a requested delay. A busy engine can run the timer later. The [socket tests](https://github.com/anton-abyzov/persi/blob/20c93d788c13657ba5cb261403c1d07deb070616/apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt#L2294-L2325) start at lines 2294 and 2315. They compare different timestamps. A coarse clock could return equal times, and switching to a strict greater-than check would have the same limitation. The device result uses the drawn row. An asynchronous model observer can report later than drawing.

**Low-severity follow-up.** When a linked machine leaves the list but remains paired, [the cache retains paired machines](https://github.com/anton-abyzov/persi/blob/20c93d788c13657ba5cb261403c1d07deb070616/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt#L220) and [the next wake scans retained deadlines](https://github.com/anton-abyzov/persi/blob/20c93d788c13657ba5cb261403c1d07deb070616/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt#L177-L184). This can keep one old snapshot and a future refresh per hidden peer. The [base revision](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt#L153-L196) already retained those snapshots and deadlines. The new reference index shares the snapshot. Hidden rows are excluded, and returning machines must match the current key and time window. We kept this bounded policy in the measured revision. A follow-up can compare pruning to visible peers against the extra rebuilds on reappearance, with a test for removing and restoring a linked project before a snooze expires.
