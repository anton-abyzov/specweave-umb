# Persi 1.3.44 server crashes on December 27, 2026

Two server children exhausted the JavaScript heap. The desktop parent stayed up and restarted each child. The strongest explanation is overlapping reads of large handoff histories during provider recovery and window reconnection.

## Evidence

Local macOS reports matched the server child stderr by PID and elapsed process time. The same desktop parent owned both. The desktop recorded two backend failures and scheduled two restarts.

| Time (EST) | Child age | Last post-scavenge heap | Evidence |
| --- | ---: | ---: | --- |
| 1:13:04 PM | 3,910 s | 3,625.6 MB | SQLite converted text rows to V8 strings on the main thread |
| 1:13:43 PM | 38 s | 3,629.1 MB | A second heap abort during recovery |

Both children reported `MarkCompactCollector: young object promotion failed` and `JavaScript heap out of memory`. The first main-thread stack included `StatementSync::All`, `ColumnToValue` and `NewFromUtf8`. The faulting worker name alone does not identify an allocator. The second stack does not establish the same allocation site.

The backend logged three unbounded handoff reads and a window handoff read in the seven seconds before **each** abort. The last full reads finished at 1:13:03.622 PM and 1:13:42.414 PM EST. The same execution that logged a fresh-session fallback also logged repeated reads. A second large thread attempted a resume during recovery.

A read-only CLI aggregate linked the resume run IDs to their threads. Counting only surviving rows last updated before 1:13:04 PM EST gives 883 handoffs (413,433,366 bytes) and 448 (403,626,763 bytes). Of those, 881 and 436 respectively target runs now marked completed. These are retrospective counts. No crash-time heap snapshot or statement bindings establish the live object mix.

## Code and earlier incidents

The projection store is identical at release `b30034c929` and the initial development base `936311364c`. Both full-history queries and the extra startup reads already existed on December 9, 2026 at `72fbcd2a15`. Turn startup read every handoff body, including old history and delivery ID arrays, before deciding which to send. The pre-delivery recheck repeated the read. Window queries included every ready handoff, even after delivery, before stripping those fields for transport. SQLite returned all strings together and schema decoding created further objects. Thread history reads and other live work also consume memory.

This is a server read amplification gap. The window failures in increment 1748 and the window work in 1774 and 2030 concern different processes. The December 10 restart findings summarized in 1748 include broken pipes and renderer failures. Neither explains two explicit backend heap failures. The query pattern predates those recent window changes. The evidence does not identify when workloads first became large enough to exhaust the server heap.
