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
