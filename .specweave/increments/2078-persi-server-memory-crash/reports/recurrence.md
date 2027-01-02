# December 27, 2026 recurrence in Persi 1.3.44

The third abort came from the Node backend. The best supported contributor was a provider session that filled up on a long thread. Recovering it read historical handoffs twice and the transcript twice. The first version of [PR #2134](https://github.com/anton-abyzov/persi/pull/2134) changed the handoff reads. Commit [`dfc937c476`](https://github.com/anton-abyzov/persi/commit/dfc937c476bfe9a3845339556be620fa1eaefd35) also changes both transcript reads. No evidence identifies the exact allocation that would have prevented this particular abort.

## Observed failure

The macOS report at 6:09:39 PM EST names the child. Its process identity, desktop parent, elapsed time in the final GC record and backend lifetime agree. It was the replacement backend from the two afternoon failures. It lived about 4 hours 56 minutes. Both final mark-compact attempts left 3,701.7 MB in use. The child reported `Allocation failed - JavaScript heap out of memory`. The crashing stack includes `node::OOMErrorHandler`, `v8::String::NewFromUtf8`, `ColumnToValue` and `StatementSync::All`. V8 failed to allocate a string while SQLite was returning rows. There is no heap profile or JavaScript stack at the fatal allocation. Retention over the preceding hours is possible.

## Inferred caller

The last four matching slow statements completed on the same server fiber as a failed native resume. A warning with the run ID and reason `native_session_full` links that sequence to one long thread. The server trace independently contains the matching pair of historical reads between turn startup and handoff preparation. Two earlier completed sequences, around 6:02:41 and 6:04:09 PM EST, place the same pattern under `orchestrationV2.providerTurnStart.start`. The final outer span and last transaction never completed.

| December 27, 2026, EST | Observed operation | Duration |
| --- | --- | ---: |
| 6:09:32.306 PM | Run requested | |
| 6:09:32.790 PM | All handoff payloads by thread in row order | 355 ms |
| 6:09:33.983 PM | History by thread and eligible item types, ordered by ordinal and item ID | 309 ms |
| 6:09:34.787 PM | Native session full. A new handoff for this run bears this timestamp. | |
| 6:09:35.144 PM | Same history query shape | 357 ms |
| 6:09:37.660 PM | Same handoff query shape | 1,178 ms |

On [the installed version's store](https://github.com/anton-abyzov/persi/blob/b30034c929eee9bd9cbb69acb46d99c6103ddf1f/apps/server/src/orchestration-v2/ProjectionStore.ts), the handoff statement is `SELECT payload_json FROM orchestration_v2_projection_context_handoffs WHERE thread_id = ? ORDER BY rowid ASC`. The history statement reads `payload_json` from `orchestration_v2_projection_turn_items` for the thread and 12 item types, with no run restriction for the full history.

[The startup service](https://github.com/anton-abyzov/persi/blob/b30034c929eee9bd9cbb69acb46d99c6103ddf1f/apps/server/src/orchestration-v2/ProviderTurnStartService.ts) explains the order. It loads the startup context, checks for invalid native history, prepares a fresh-session handoff and rechecks the controls before sending. The final slow query had already returned roughly 1.5 seconds before the backend stopped. The next statement in that store method reads context transfers. Neither its execution at failure nor the dying SQL statement and parameters were recorded. Concurrent work could have consumed the remaining space. The evidence supports a contributor and a caller sequence, without identifying every retained object or the final statement.

## Size of the associated history

Only counts, timestamps and byte lengths of surviving records were examined through the database CLI. A cutoff on update time excluded later rows. A current projection cannot reconstruct any overwritten or removed rows. The byte counts below describe the identified thread, since the trace omitted bound parameters.

| Data | Rows | Serialized bytes |
| --- | ---: | ---: |
| Handoffs before the new receipt | 467 | 432,090,454 |
| New handoff | 1 | 1,811,183 |
| Handoffs including that receipt | 468 | 433,901,637 |
| One eligible history | 22,724 | 424,954,478 |
| Dynamic tools within that history | 9,337 | 290,184,870 |
| Commands within that history | 11,103 | 128,716,016 |
| Assistant messages and errors for four failed runs | 222 | 366,584 |
| Current run item | 1 | 2,033 |
| Context transfers | 1,505 | 3,037,706 |

If the four statements read these rows, the combined serialized input was about 1.716 GB, counting repeated reads. It is a volume estimate. It does not measure peak or retained heap. Dynamic tool rows include some metadata that the patch still reads.

## Restart and game timing

The desktop traced backend failure at 6:09:39.100 PM EST, lost its connection at .101 and scheduled the replacement at .164. The OS recorded the game exiting at .210. The macOS report timestamp was .241. The replacement started at .674 and the desktop recorded it at .675. The game worker's cancellation appeared later during recovery, around 6:09:48 PM. The desktop parent stayed up. This confirms a backend restart in response to the failure. The game exited 110 ms after the backend failure. Neither the exit signal nor the responsible process is established. There is no evidence here of a second desktop launch or an update at that time.

## Separate finding about surviving agents

The game team reported that a previous agent session retained full access after the backend stopped. They observed overlapping work in one folder before the previous session ended on its own. The report also says that no further local commands ran from that session after the restart. Independent aggregate run metadata shows three game-related cancellations during recovery and two explicit restart continuations. These records identify application state transitions. They cannot prove simultaneous OS process lifetimes, access at the time, the origin of writes or which pair was involved. No live process was inspected or stopped to test this report.

PR #2134 does not guard against a surviving agent. The following code is identical in `v1.3.44`, `dfc937c476` and `0b61d92beb`.

- [The provider supervisor](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/process/ProviderProcessSupervisor.ts#L139-L230) tracks descendants in memory and cleans them up on scope closure. An abort can bypass that cleanup.
- [Runtime recovery](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/orchestration-v2/ProviderRuntimeRecoveryService.ts#L285-L351) cancels stored work. [Restart continuation](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/orchestration-v2/RestartContinuation.ts#L155-L194) checks run and interruption state before [dispatching a continuation](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/orchestration-v2/RestartContinuation.ts#L256-L273). These checks do not prove that the old process exited.
- [Provider conflict handling](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/orchestration-v2/RunExecutionService.ts#L1578-L1598) can act when a provider reports an existing active turn. It cannot establish that an independent session in the same folder has stopped. [The later cleanup sweep](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/resourceTelemetry/LeftoverProcesses.ts#L148-L198) protects active and recently used threads.

The coordinator assigned crash-time process ownership separately. A synthetic test should terminate a disposable supervisor while a harmless child remains alive, then verify recovery prevents overlapping writers and leaves unrelated processes alone. This is independent of the heap fix.

## Scope of the change

The earlier [`247c6eb76f`](https://github.com/anton-abyzov/persi/commit/247c6eb76fa39210a00a7edcd548c7b2f2e2609a) narrows which handoff bodies turn start loads and skips them entirely for control rechecks. It still requests a full transcript for failure detection and again for fallback. The [updated service](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/orchestration-v2/ProviderTurnStartService.ts) selects only errors and assistant messages from failed runs for the first check. With no native session or failed runs it skips that check's item read. The [updated store](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/apps/server/src/orchestration-v2/ProjectionStore.ts) omits tool input and output from the history view inside SQLite, before strings cross into V8. It preserves receipt references, commands, replay text and complete canonical records. The memory store presents the same view.

This leaves large command text, failed-run replies, current-session receipts, eligible retries, synchronous JSON parsing, repeated stored omission lists and [other full reads](findings.md) as possible sources of pressure. There is no storage migration, heap-limit change, forced failure, production replay or change to the running app. The diagnostic report stayed local and unsent.

## Fourth abort at 6:46:31 PM EST

**The same desktop lost the backend that had replaced the 6:09 PM process.** The operating system, backend child log, final garbage collections and desktop trace agree on the process. The desktop started its backend operation at 6:09:39.674 PM EST on December 27, 2026. The OS recorded launch at 6:09:39.756 PM, then SIGABRT on thread 0 at 6:46:31.423 PM. The desktop recorded failure at 6:46:31.284 PM, scheduled a restart at .365 and started a new backend at .880. The failed operation lasted 2,211.610 seconds. The diagnostic stayed local and unsent.

The last two scavenges in the child log left 3,855.2 and 3,865.7 MB in use. V8 reported `young object promotion failed Allocation failed - JavaScript heap out of memory`. The failing stack includes `node::OOMErrorHandler`, `v8::String::MakeExternal` and `node::ParseEncoding`. No SQLite frame appears in its 51 frames. Only the last two GC samples survived. They establish heap exhaustion but cannot distinguish accumulated retention from an allocation spike. The isolated build failure six minutes earlier occurred in a different process.

### What the server was doing

Repeated reads during full-session recovery on a **different long thread** are the best documented source of pressure before this failure. The warning's run identifier joins to a project coordinator. It does not identify the game worker or the earlier 6:09 PM history. Seven full-session warnings in the retained tail tie back to that coordinator. The final warnings and three slow reads share one execution fiber. The first transaction, history read and provider preparation also share a parent span. The final turn and its last transaction have no recorded completion.

| December 27, 2026, EST | Observation |
| --- | --- |
| 6:46:24.242 to 6:46:25.001 PM | The unfiltered handoff statement quoted above returned in 759 ms. Its transaction finished at 6:46:26.544 PM. |
| 6:46:26.755 to 6:46:27.108 PM | A thread history statement selected eligible item types in 353 ms. Only one such read crossed the slow logging threshold in this sequence. |
| 6:46:27.524 PM | The native session was full. A new summary for the run is timestamped one millisecond later. |
| 6:46:27.963 to 6:46:28.430 PM | Handoff preparation and then provider preparation completed. |
| 6:46:28.709 to 6:46:29.552 PM | The same unfiltered handoff query returned in 843 ms. The backend failed 1.732 seconds later. |

Of 22 slow handoff statements from 6:40 PM to the failure, 18 belong to nine completed provider starts, two to window snapshots and two to the incomplete sequence above. The two snapshot queries have a different predicate. On the nine earlier second reads, the enclosing transaction continued for 1.070 to 2.687 seconds after the query finished. The fatal interval fits that pattern. The [released store](https://github.com/anton-abyzov/persi/blob/b30034c929eee9bd9cbb69acb46d99c6103ddf1f/apps/server/src/orchestration-v2/ProjectionStore.ts#L5403) decodes all the returned handoffs before finishing the transaction. The earlier starts also show the pattern could complete successfully. Something about the later load, retained memory or concurrent work may have differed. None of the string frames establishes a JavaScript caller or proves that a database read or its decoder was executing at failure.

Search and other requests also ran in this interval. No completed slow handoff query in this sample mapped to a separate canonical read by the usage recovery worker. The [slow log](https://github.com/anton-abyzov/persi/blob/b30034c929eee9bd9cbb69acb46d99c6103ddf1f/packages/shared/src/nodeSqliteClient.ts#L121-L163) records completed operations at or over 250 ms, without bound values. There was no in-flight statement report. The final transaction, intervening work, shorter statements and other objects in the heap cannot be fully reconstructed.

### Why there were so many starts

Counts and flags for the seven warnings identify seven distinct requests, seven different starting messages and seven initial attempts. Four carried the wake marker. Six finished and the final one was cancelled. None carried a restart continuation. Each used a different native session from its predecessor. The [full-session check](https://github.com/anton-abyzov/persi/blob/b30034c929eee9bd9cbb69acb46d99c6103ddf1f/apps/server/src/orchestration-v2/ContextHandoffBudget.ts#L399-L420) compares remaining room for a handoff with the budget on a new session. The warning alone cannot show whether a new session immediately filled up.

Over the failed backend's 36 minutes and 52 seconds, that thread had 43 starts with 43 distinct message IDs on 22 native sessions. Nine sessions appear once and nine twice in the interval, including the incomplete last session. Among runs requested in that lifetime, 44 handoffs survived with pre-crash updates, including 22 full summaries for 22 distinct runs. This is about 72 handoffs per hour at that pace, including about 36 full summaries per hour. It is an observed interval, not a forecast. This is rapid session turnover across requests. There is no evidence of one request retrying in a tight loop. The reason for the frequent replacement remains open.

### Which rows matter

The database CLI supplied only aggregates, classifications and timings. A cutoff on last update identified 969 earlier handoffs totaling 542,230,392 bytes and one new record of 1,608,023 bytes with 16,226 omitted identifiers. The two reads together could therefore have returned over 1.08 GB of serialized text across the pair. This estimate counts shared rows twice. It is neither a heap size nor proof that these exact rows were bound. The 16,250 eligible history items totaled 94,257,613 bytes, of which 9,511 dynamic tools accounted for 81,006,278 bytes.

Using the most recent completed native session as a proxy, two of the 969 earlier records matched that session, totaling 3,229,382 bytes. There were 447 without a session in the same provider and 520 others. Twenty additional older records were updated after the crash. Their current versions target five failed and fifteen interrupted runs and total 28,160,329 bytes. These are potential retries. The pre-crash contents and the exact native binding cannot be recovered from this later projection. They are excluded from the 969, and their current sizes must not be added as if measured at failure.

A sensitivity estimate using the current sizes of the 20 possible retries plus the two prior-session receipts gives 31.39 MB of bodies on a patched startup. This mixes different observation times and assumes all 22 qualify. It is neither a measurement nor an upper bound. The header query still asks SQLite to inspect the JSON for every handoff, potentially hundreds of MB synchronously. In the [earlier 409.5 MB synthetic sample](verification.md), the header query took 138 ms and the simplified window query took 135 ms. Those single timings do not predict live latency.

### Coverage of the reads and remaining risks

[PR #2134](https://github.com/anton-abyzov/persi/pull/2134) changes every observed slow handoff query shape in this window. It selects applicable bodies on startup, skips them on the recheck, and omits history, delivery and summary bodies inside SQLite for window snapshots. It narrows the failure scan and omits dynamic tool bodies when building fallback history. There is no evidence of another distinct unprotected caller in the final sequence. The patch preserves retry content and native session receipts instead of imposing a blanket row cutoff. The [verification](recurrence-verification.md) measures these paths with synthetic data.

The patch reduces the measured allocation pressure. If retained objects dominate, it may only delay another failure. Prevention of this particular abort remains unproven. Full canonical reads elsewhere, growth of repeated omission lists, legitimately large retry sets, synchronous SQLite JSON processing, other provider history and long-lived allocations remain risks. No change to the data model or the heap limit was made.

Application metadata shows the affected game work was cancelled at 6:46:42.929 PM and a later run started at 6:46:59.023 PM, after the restart. That timing supports a recovery consequence. It cannot establish the reported survival of the older agent process. Process supervision remains a separate investigation.
