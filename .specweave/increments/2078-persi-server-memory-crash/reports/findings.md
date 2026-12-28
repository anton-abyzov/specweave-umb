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

## What made the handoffs large

A second read-only CLI query selected five full-thread summaries by insertion order per thread, restricted to rows last updated before the first failure. Only ordinal, counts and byte lengths left SQLite. These sizes reflect the surviving records and can undercount changes since the abort.

| Sample | First summary | Middle summary | Last summary | Bytes in the last summary's two omitted-ID lists |
| --- | ---: | ---: | ---: | ---: |
| First thread, 164 full summaries | 84,356 | 2,841,275 | 3,080,158 | 3,045,964 (98.9%) |
| Second thread, 173 full summaries | 64,768 | 2,572,203 | 3,434,092 | 3,401,856 (99.1%) |

In the first thread, the last sampled summary held 15,594 IDs in each list. In the second thread, the last held 21,068 in history and 21,069 in delivery. This is the main source of bytes in those samples. The percentages describe those two summaries only.

The history budget caps the selected messages. It still records the identifier of each omitted message. Full recovery builds another summary from the eligible transcript, and the delivery receipt repeats the omitted IDs so a resumed session can avoid replay. This rebuilds coverage from the transcript on each recovery. Prior summaries are not recursively embedded. If recoveries and transcript size both grow linearly with turns, the cumulative stored IDs can grow quadratically. These samples establish repeated storage, not a measured growth law.

The relevant code at `247c6eb76f` is in `apps/server/src/orchestration-v2/ContextHandoffBudget.ts` (lines 364–370), `apps/server/src/orchestration-v2/ContextHandoffService.ts` (lines 470–534) and `apps/server/src/orchestration-v2/ContextHandoffDelivery.ts` (lines 270–296). A separate storage change could share immutable coverage by reference. Retaining the distinction between delivered items and omissions matters for recovery. No rows were changed or pruned.

## Other reads during recovery

Counting every projection call overstates the exposure. `getThreadRecords` skips handoffs unless its field list asks for them. The restart continuation, runtime recovery, stale-run watchdog, background-work wake, provider fallback and context-overflow recovery code use scoped reads. The orchestrator also exposes a full projection method. Its existence alone does not mean every command loads the whole thread.

Full reads do remain. The following are examples under `apps/server/src/` at the reviewed head.

| Caller | When it can load a full projection |
| --- | --- |
| `orchestration-v2/UsageLimitRecoveryWorker.ts` (324, 345, 377, 1237) | Checking a pending request, stopped run, credit detour or account-change dispatch |
| `orchestration-v2/ThreadManagementService.ts` (520) and `orchestration-v2/LimitHandoffAdapter.ts` (111) | Enabling auto-resume or adding a handoff note |
| `project/CoordinatorMessageReceiver.ts` (916, 988, 1043) and `project/CoordinatorMessageOutbox.ts` (558) | Checking a coordinator wake, reconciling a pending message or looking up a run |
| `project/ProjectLink.ts` (564) and `orchestration-v2/ThreadLaunchService.ts` (1530) | Restoring coordinator turns after a disconnect or checking a thread launch |

These paths can still materialize large bodies, including on recovery. The incident evidence does not establish that any particular one ran for a large thread at the instant of either abort. The next place to narrow reads is the usage-limit worker, where three of the four lookups inspect only runs.
