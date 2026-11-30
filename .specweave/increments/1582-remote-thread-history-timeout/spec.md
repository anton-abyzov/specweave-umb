# A remote thread's earlier steps load calmly when its machine is slow

## Problem

On November 30, 2026 at about 4:12 PM EST the app on M5 viewed the m4 thread "Season dues page redesign" (EasyChamp, Fable 5.2). Under "Load earlier steps" it showed only: "Environment endpoint https://prod-1eb2a6d08a9bea51.spec-weave.com/api/orchestration/threads/thread%3Adelegated-task%3A.../history timed out after 6000ms." A toast at the same time said "m4 is slow to answer. 10 requests waiting longer than 15s."

Cause, from m4's own traces (`reports/m4-cause.md`): m4 was overloaded 42 to 50 minutes after a reboot. Load average was 101.6 and 106.9 (5 and 15 minutes, 16 cores); indexed reads of small tables took about 1 s at p50, and all SQL ran p50 137.6 ms, p95 6,557 ms. The request spent about 5 s before reaching m4 and was cancelled there after 956 ms, still in the session check. The thread is small (1,839 items, largest turn 203) and the server already pages history at 75 rows or 1 MB, so page size was not the problem.

What the app did wrong with it:

1. `packages/client-runtime/src/state/threadHistoryHttp.ts` gave an older-steps page 6 s, while the thread snapshot gets 20 s (`threadSnapshotHttp.ts` even says "Older turn pages wait for this deadline"). Older pages have no socket fallback, so a short deadline only drops work.
2. A timeout was not retried. One slow moment left the button in an error state.
3. The error text was the raw request error, with the relay URL and the encoded thread id, shown in the timeline.

## Scope

In: the client's "Load earlier steps" and "Load earlier turns" paths for any thread (local or remote): a longer deadline, retries for failures a retry can fix, a calm "slow" line while the page is late, a plain error with no URL after the last attempt, and the rows already shown kept throughout. The m4 log reading that confirms the cause.

Out: why m4's load reached 100 (the polling rates are a named follow-up in `reports/m4-cause.md`); the bounded snapshot's 6 s budget (m4 cancelled two `/bounded` requests at 6.1 s, but a failed bounded load falls back to the socket subscription, so the thread still opens; older pages have no such fallback); translating the final error lines (history errors were English-only before this change too).

## Acceptance Criteria

- [x] AC-01: An older-steps page gets a 20 s deadline, then up to two more attempts (30 s each, after 2 s and 5 s pauses) when the failure was a timeout, a transport failure or a gateway 5xx. A declared server answer, a refused credential and a rate limit are not retried.
- [x] AC-02: After 6 s without a page, and during retries, the history row keeps its disabled "Loading earlier steps…" button and says "The machine is slow to answer. Still loading…". The timeline's existing rows stay unchanged throughout.
- [x] AC-03: When every attempt fails, the row says "The machine took too long to send earlier steps. Try again in a moment." (or "Could not reach the machine…" for a transport failure), never a URL, and the button asks again from the same cursor.
- [x] AC-04: A page that arrives after a retry merges as before and clears the slow state.
- [x] AC-05: The m4 logs for 21:05 to 21:13 UTC on November 30 are read and the cause is stated with numbers.

## Approach

- `packages/client-runtime/src/state/threadHistoryRetry.ts` (new): attempt deadlines, pauses, slow threshold, which errors retry, and the calm messages.
- `packages/client-runtime/src/state/threads.ts` `loadEarlier`: attempt loop with the retry policy; re-reads the prepared connection each attempt; a child fiber marks the history `slow` after 6 s; a stale cursor ends the loop as a no-op; failures use `threadHistoryErrorMessage`.
- `packages/client-runtime/src/state/threadHistoryMerge.ts`: optional `slow` on `ThreadHistoryMeta`, dropped when a request settles.
- `packages/client-runtime/src/state/threadHistoryHttp.ts`: default deadline 20 s.
- `apps/web/src/components/ChatView.tsx`, `chat/MessagesTimeline.tsx`, `chat/MessagesTimeline.logic.ts`: pass `slow` to the history gap row and the "Load earlier turns" control, which show the slow line instead of an error.
- `apps/web/src/i18n/phrases/slowHistory/*.ts`: the slow line in eight languages.

Rejected: streaming the history page (the page is already bounded; the slow part is the machine, not the payload); a client cache of older pages (loaded pages already stay in memory for the open thread, and the window itself is cached); retrying forever (a slow machine would get the same request every few seconds).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: three attempts, 20 s then 30 s then 30 s, about 87 s in all, then a manual Try again. Retrying forever would keep load on an already busy machine.
- D-02: the slow line names "the machine" rather than its label; the timeline does not know the label and the toast above already names it.
### Open
- none

## Tasks

### T-01 Retry and calm state for older history pages
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadHistoryRetry.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threads.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadHistoryMerge.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadHistoryHttp.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threads-history-retry.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: `node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threads-history-retry.test.ts` and, from `apps/web`, `node ../../node_modules/vite-plus/bin/vp test run src/components/chat/MessagesTimeline.test.tsx src/i18n/i18n.test.ts`

### T-02 Confirm the cause on m4
- AC: AC-05 | Files: .specweave/increments/1582-remote-thread-history-timeout/reports/m4-cause.md | Test: m4 excerpts under `~/.specwithcode/m4/evidence/thread-history-timeout-2026-11-30/` on m4
