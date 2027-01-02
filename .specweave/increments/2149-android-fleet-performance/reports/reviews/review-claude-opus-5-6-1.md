<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=openai depth=deep repo=repositories/anton-abyzov/specwithcode base=2b60f89d0098dc1d2e6edac90d971b45b8c660f1 head=20c93d788c13657ba5cb261403c1d07deb070616 at=2027-01-02T08:16:18.740Z -->
# Review: 2149 Android fleet performance (delivery check)
Verdict: ship · risk: low · 7 files · 2 findings (0 critical, 0 high, 1 medium, 1 low)
Reviewer context: new session, Claude Opus 5.6. The author is GPT-6.3-Astra (OpenAI), not Gemini Neon as the brief said.

- Reviewed commit: `20c93d788c13657ba5cb261403c1d07deb070616`. All 7 changed files are identical in merge commit `ee405d199e657813a122513bc6293eefaefb5074`.
- Base: `1da23e93ad5874406f213d22226c10bc76ca0059`.

## [medium] apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt:491 Android CI is red on the merge commit
Push run [53270154234](https://github.com/anton-abyzov/persi/actions/runs/53270154234) failed `Tests, lint and builds`: 857 tests, 1 failed. `aListedComputerWhoseRouteChangedReconnects` waited 10 seconds for the first `Connected` state. Lint, the debug APK and the unsigned bundle were skipped, so none of them has passed on the merge commit. Both emulator smoke tests were still running at 08:16 UTC.

The evidence points to an older intermittent failure. The same test failed at the same statement with the same exception in run [51905631132](https://github.com/anton-abyzov/persi/actions/runs/51905631132) on December 26, 2026, before this change. Repeated on M5, it passed 120 of 120 times on the parent commit and 120 of 120 on the merge commit. The intermittent failure did not reproduce, so the cause is not proven. The open PR #2281 changes this test's server address handling and may help.

Fix: re-run the failed job once the run finishes, and require lint and both builds to pass.

## [low] apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt:219 hidden machines keep cache entries
Already found by the Gemini review and accepted by the author. `retain` keeps entries for paired machines that are no longer shown, so one can trigger an extra refresh. It gives no wrong rows.

## Checked
- The cache key covers what `placement` and the handoff filter read. Sorting moved inside the cached result and keeps its order.
- `schedulePublish` has a fixed 50 ms deadline, and `publishNow` cancels it.
- 150 tests passed on the merge commit in `LiveEngineTest`, `ShellSummariesCacheTest`, `FleetPublicationTest` and `ConnectEngineTest`.
- `check.py --device-results` passed again on the recorded phone data. The phone was not touched.
