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

The [full checks run](https://github.com/anton-abyzov/persi/actions/runs/53266101155) was dispatched on the revised head to include the web and server jobs skipped by the Android-only path filter. The first review covered the previous commit. Final review follows verification of the revised increment.

## AC-04 phone evidence and resume miss

The [physical Android 10 benchmark](android.md) completed 10 cold starts per build, with [#2281](https://github.com/anton-abyzov/persi/pull/2281) at `b4ee5e51a5` in both builds. The revised build reached all 19 current in a median 4.274 s, down from 43.841 s, ahead of the 20% target. The 20 launches had 19 distinct subscriptions each. The timing check rejects any all-current event earlier than the host’s minimum marker delay allows. Chat at 20 seconds waited behind catch-up only on the baseline. The separate JVM projection test omitted #2281.

The baseline reported a premature return at 27.787 s. Only 2 of 19 hosts resubscribed before that observation ended. Its valid resume time is missing, and the exact cause is unconfirmed. The revised build renewed 19 of 19 and reported 6.056 s in one run. That result cannot establish a comparative speedup. Both builds completed the silent-host trial with 18 current and a usable chat. The signed-in production app was left alone and the phone was released.
