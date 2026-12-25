<!-- specweave review: reviewer=gpt-6.3-astra model=gpt-6.3-astra family=openai author=claude depth=standard repo=../../../.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced base=85a529ecfb1365eecf8622fa74462171cfdb296a head=15b21893bef8bf6d31a11897cdd36cb6a47835d8 at=2026-12-25T08:42:07.619Z -->
# Review: Persi PR 2052
Verdict: ship
Reviewer context: fresh session, GPT-6.3 Astra reviewing Claude Opus 5.6.

Reviewed `85a529ecfb1365eecf8622fa74462171cfdb296a..15b21893bef8bf6d31a11897cdd36cb6a47835d8`. Two files. No high findings.

## [medium] `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/ShellSnapshotCache.ts:222` Equal counters let an older read replace a newer one

Exact read A starts at 0 ms. B starts at 20 ms with the same counters and finishes first. A finishes last. Both comparisons use >=, so A replaces B and moves the stored read time back to 0. After a write at 30,005 ms, a 30-second sweep at 30,010 ms refreshes even though B was still within budget. A late refresh can also replace a newer full read and restore its older base time. This costs extra work. A zero-age caller still rejects both after the write.

Use a monotonic read-start ordinal to break ties when both counters match. Keep the reset guard. At `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/ShellSnapshotCache.test.ts:319` the test advances both counters. Repeat it without either increment and assert that the second object stays cached. Cover a backward clock step too.

## [low] `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/ShellSnapshotCache.ts:283` Repeated leader cancellations can starve a waiter

A waiter joins A. A is interrupted. Before the waiter resumes, B starts a read. The waiter joins B and B is interrupted. Repeat with a new leader each time. The waiter never gets to lead, even if its own read would succeed. This requires continuing cancellations. Writes alone cannot cause it.

Bound interruption retries per waiter and fall back to a private full read after the shared retry. The test at `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/ShellSnapshotCache.test.ts:352` yields once before interruption. If followers start after cancellation, they can pass through ordinary cache reuse. Synchronize on followers actually waiting before interrupting the leader.

## Checks

All 12 tests in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/ShellSnapshotCache.test.ts` passed. Only this file ran. The busy-write test checks one shared refresh and a later caller seeing the next write.

Traced the thread list, management service, cleanup sweep, projection refresh, event writer and purge. Once the commit callback runs, a read begun during the transaction fails the commit comparison for later callers. A transaction still open at arrival may be absent. The database commit and the callback are separate steps at `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/EventSink.ts:308`. The cache alone cannot guarantee visibility in that interval.

Reset detaches old flights and bars late stores. Existing waiters can receive a pre-reset result. A failed joined read propagates its failure. A stale flight's failure permits a fresh attempt. The five-minute reuse and ten-minute refresh-base comparisons remain intact. I found no retry loop from continuous writes or a single interruption.
