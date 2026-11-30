# m4: "Load earlier steps" timed out on November 30, 2026

Source: read-only log thread on m4 ("m4 thread history timeout logs"). Raw traces and query outputs are on m4 in `/Users/antonabyzov/.specwithcode/m4/evidence/thread-history-timeout-2026-11-30/README.md`.

## What happened

- The history request reached m4 at 21:11:30.241Z and was cancelled 956 ms later, still inside `SessionStore.verify`: one session `SELECT` took 949 ms. It never reached the history query. About 5 s of the 6 s budget was spent before it reached m4, in the relay or in M5's own request queue; the split is not measurable.
- Two `/bounded` requests were cancelled at 6,103 and 6,104 ms on m4 itself.
- m4 had rebooted 42 to 50 minutes earlier. Load average was 101.6 (5 min) and 106.9 (15 min) on 16 cores. No update hold or restart in the window; no event-loop stall over 2 s in the captured traces (21:08:49 to 21:13:59Z).
- Indexed reads of small tables were slow: the session lookup (1,136 rows) p50 1,081 ms, max 9,598 ms over 979 calls; the project lookup (156 rows) p50 1,294 ms. All SQL: p50 137.6 ms, p95 6,557 ms.

## The thread is not the cause

1,839 turn items (8.6 MB, largest item 548 KB), 318 messages, 110 turns, 9,422 events (22.8 MB); largest turn 203 items. The server pages history at 75 rows or 1 MB, and the whole thread reads in under 100 ms out of process.

## Load seen at the same time (not isolated as the cause)

- `coordinatorMessages`: 2,235 calls in about 310 s (7 per second), p50 4.3 s.
- `/api/studio/fleet/remote-workers`: 1,428 calls (4.6 per second), p50 2.0 s; 587 of the 696 relay cancellations were this endpoint.
- 48 active runs on 28 threads, 924 turn items written in 8 minutes.
- The m4 app window at 99% CPU and 5.2 GB; post-reboot Spotlight and File Provider indexing (`fileproviderd` 144%, `mds_stores` 81%); 3 Android emulators.

## What the app changes (PR #1131)

The client gave an older-history page 6 s with no retry and showed the raw request error. It now waits 20 s, retries twice (30 s each) on a timeout, transport failure or gateway 5xx, says "The machine is slow to answer. Still loading…" after 6 s with the shown steps kept, and ends on a plain line without the URL.

## Open, not changed here

The `coordinatorMessages` and `remote-workers` polling rates on a loaded machine are worth their own look: they are the largest request sources in the window and most relay cancellations were `remote-workers`.
