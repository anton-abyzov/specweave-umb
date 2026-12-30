# Review: 1606 Simpler machine Allow, round 3
Verdict: fix first
Reviewer context: fresh Codex session reviewing Claude Fable 5.2 work. PR #1207 at `4bfdd2f07ab9586c2c6c45dea743922741c501be`. Round 2 head `e1c35843a5dfc585c0ea813bf794ebf6517ae81e` is an ancestor. Reviewed the four changed files and traced the affected paths against `origin/main`. One medium finding and two carried low findings.

## Round 2 dispositions

1. **Closed, high.** When the incoming wrapper is absent, both control searches are scoped to that wrapper and focus lands on Connection details. The regression test leaves an enabled outgoing Add present and asserts panel focus and zero calls to confirm or grant. See `apps/web/src/components/settings/MachinesSettings.tsx:897` and `apps/web/src/components/settings/MachinesSettings.test.tsx:1268`. Outgoing Set up… and Change… still target their own wrapper when their controls exist. Set up… requires an eligible Add or worker control. In the normal inventory path, Change… gets the workers row alongside the advertised worker grant. If that control disappears, the panel is the safe focus target because there is no outgoing step to focus.
2. **Closed for the one-second read loop, medium.** The same end on successive snapshots backs off to four further reads and stops. The hook test checks the intervals and the final stop. The new finding below covers what happens to other ends after the stop.
3. **Closed for a single failed read, medium.** A read that leaves the previous snapshot in place still has a retry armed. The hook test checks that the retry fires without a re-render and that replacing the snapshot with an expired grant cancels the remaining retry. See `apps/web/src/components/settings/useGrantExpiryRefresh.test.ts:92`.
4. **Still open, low.** The translated toast title can wrap an English error body. For example, the fallback body at `apps/web/src/components/settings/IncomingWorkerSetup.tsx:368` is passed straight to the toast at `apps/web/src/components/settings/MachinesSettings.tsx:1268`. Translate application-authored errors at their source so that the inline and toast copies match, and preserve remote diagnostics. Follow-up.
5. **Still open, low.** The inline alert at `apps/web/src/components/settings/IncomingWorkerSetup.tsx:443` and the toast at `apps/web/src/components/settings/MachinesSettings.tsx:1265` can both announce the same error. On the machine card, keep both messages visible and let the toast announce the error. Retain the inline alert for the join card. Follow-up. I checked the markup. Screen-reader output was outside this review.

## [medium] apps/web/src/components/settings/useGrantExpiryRefresh.ts:68 An exhausted grant suppresses reads for every later end

The scheduler only tracks the earliest timestamp. Once its retries run out, there is no timer for a second grant, even if the second grant ends much later and the server would answer correctly by then. For example, with the client clock 20 minutes ahead, an earlier grant can exhaust its budget after 12 minutes and 36 seconds of client time while the server still reports it active. Keep Settings visible and a second grant due 44 minutes later still appears active after it ends on the server. The same failure follows a transient outage that lasts through the first grant's retry window. The stale line clears when another event independently refreshes the snapshot.

I mounted the actual hook with two active coordinators and advanced a fake clock. Five reads returned fresh snapshots with the first end still active. At the later grant's deadline, the read count was still five and there were no pending timers. I also replaced the first coordinator with a different coordinator reporting the same timestamp. It inherited the exhausted count because the record at `apps/web/src/components/settings/useGrantExpiryRefresh.ts:52` uses the timestamp alone.

Track eligible deadlines by coordinator and effective end, and select the next due deadline across all eligible grants. Exhausting one retry budget must leave the others schedulable. Prune entries for grants that have ended or changed. Add a regression with two distinct ends and a second case for a replacement coordinator with the same end.

## Verification

- All 59 tests passed across the three requested files. The focused run emitted two existing route-file warnings. `git diff --check origin/main...4bfdd2f07` passed. The four round-three files are under 1,500 lines.
- A separate fake-clock probe confirmed the long timeout rearms at the platform cap, reads once at the end plus one second, then clears the pending retry on unmount. The checked-in cap test covers only the delay helper.
- Visibility and timer events can both invalidate the same grant-read atom at `apps/web/src/studio/fleet.ts:718`. A close overlap can restart one pending read and cost a redundant request. This is a read-side issue with the next bounded attempt available. Grant changes use a separate action at `apps/web/src/studio/fleet.ts:744`. The overlap did not warrant a separate finding.
- Full suites and browser testing were outside this review. No live grant or access setting was changed.

Verdict: changes needed
