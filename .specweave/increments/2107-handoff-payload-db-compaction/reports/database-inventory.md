# Database inventory and handoff payload measurement

Task T-01 of increment 2107, measured on December 29, 2026 on the main development Mac. Every number comes from a copy made with `persi db snapshot`. The live database was read only through `persi db query` (for its size). Nothing was changed, compacted or deleted.

## Short answer

The app database is 49.9 GiB. 23.3 GiB of it is `context-handoff.updated` events: 33,106 events for 3,013 handoffs, all written in December 2026. Each event repeats the whole handoff, and almost all of each event is two long lists of item ids.

```chart
stack | App database on the measured Mac | GiB
Handoff events, repeated content | 21.3
Handoff events, distinct content | 2.0
Other events | 5.4
Turn item projection | 9.5
Other tables and indexes | 9.7
Unused space inside pages | 2.0
```

Storing each distinct list once would shrink 23.3 GiB of handoff events to about 2 GiB. That is a saving of about 21 GiB, above the 5 GiB threshold of D-03, so the work continues. No row has to be removed for it: the same content can be rebuilt on every read.

## Database files the app keeps

Paths are relative to the app's data folder.

| File | Purpose | Size |
|---|---|---|
| `userdata/statev2.sqlite` (with `-wal` and `-shm`) | The app database: event log, projections, receipts, outbox | 49.9 GiB (50.2 GiB an hour later) |
| `userdata/backups/personal-link/<name>.sqlite` | One saved copy from an account link in November | 2.28 GiB |
| `userdata/knowledge/v1/<hash>.sqlite`, 10 or so files | Project knowledge search index, old format | 0.15 GiB together |
| `userdata/knowledge/v2/<hash>.sqlite`, 8 or so files | Project knowledge search index | 0.19 GiB together |
| `userdata/secrets/dpop-replay.sqlite` | Replay protection for signed requests | Under 1 MiB |
| `previews/<name>/userdata/statev2.sqlite` | Database of an isolated preview instance | About 1 MiB each |
| `previews/<name>/.codex/*.sqlite` | A provider CLI's own state inside a preview home | Under 1 MiB each |

Only the first one matters for size. This increment touches none of the others.

## The app database by table

`dbstat` on the snapshot, table or index pages including unused space inside them.

| Object | GiB |
|---|---|
| `orchestration_events` (table) | 30.66 |
| `orchestration_v2_projection_turn_items` | 9.53 |
| `orchestration_v2_projection_nodes` | 2.64 |
| `orchestration_v2_projection_context_handoffs` | 1.85 |
| Indexes of `orchestration_events` (7) | 1.21 |
| `orchestration_v2_projection_messages` | 0.33 |
| `project_context_compaction_lookup` | 0.30 |
| Every other table and index (about 60) | 3.4 |

The event log holds 1,202,446 events for 7,027 streams, from November 16 to December 29, with 28.68 GiB of payload and metadata text.

## Events by type

| Event type | Events | Payload, GiB |
|---|---|---|
| `context-handoff.updated` | 33,106 | 23.26 |
| `turn-item.updated` | 486,599 | 4.12 |
| `node.updated` | 400,241 | 0.53 |
| `provider-thread.updated` | 119,899 | 0.17 |
| All 60 or so other types | 162,601 | 0.31 |

## Inside the handoff events

- 33,106 events belong to 3,013 handoffs in 184 threads: 11 events per handoff on average, 683 for the busiest one. Every one has status `ready`; what changes between events is the delivery state.
- The average event is 754 KB; the largest is 3.7 MB.
- Two fields hold nearly all of it: `history.omittedItemIds` (11.65 GiB) and `delivery.omittedItemIds` (10.85 GiB). They are lists of item ids, about 93 characters each, up to 14,000 ids per list. In 22,373 events one list contains the other.
- The summary text is 0.35 GiB and the kept messages 0.32 GiB.

Grouped by content hash:

| Part | Distinct values | Bytes if each is stored once, GiB | Bytes repeated, GiB |
|---|---|---|---|
| `history` (messages, coverage, omitted ids) | 1,019 | 0.83 | 11.19 |
| `delivery.omittedItemIds` | 1,248 | 0.99 | 9.86 |
| `summaryText` | 2,291 | 0.02 | 0.33 |
| Whole payload | 33,106 | 23.26 | 0 |

No two whole payloads are equal, because ids and timestamps differ. The repeat is in the parts. Storing `history` and the delivery list once each leaves about 2 GiB (1.8 GiB of distinct parts plus the small fields of every event).

A second way to count: the newest event of each handoff alone is 1.70 GiB (3,013 events).

## What the existing reclaim already covers

`persi db reclaim --dry-run` on a scratch copy of the snapshot found 1,351 superseded events, 3.4 MiB. The background pass already keeps messages, nodes, turn items and provider turns trimmed. It does not know handoff events, so the expected size after today's reclaim is 49.94 GiB, unchanged.

## Growth

All 33,106 handoff events are from December 2026: about 23 GiB in 29 days. Without a change the database grows by roughly that much each month on this Mac.

## Readers of a handoff event

| Reader | Uses |
|---|---|
| Projection (`orchestration_v2_projection_context_handoffs`) | The newest state of each handoff, one row per handoff, whole payload |
| Replay and projection rebuild | Every event in order; the last one per handoff wins |
| Handoff resume and delivery | The projection row, not the event log |
| Sync to another machine and the client | Nothing of the lists: the wire strips `history`, `delivery` and the summary, and project copies do not carry the event table |
| `db reclaim`, `db compact` | Do not look at handoff events |

## What the change does to each kind of row

| Rows | Plan |
|---|---|
| `context-handoff.updated` events | Rewritten by the copy command only: the two id lists move to a side table keyed by their hash, and the event keeps a reference. Read back, the event is the same as before, byte for byte |
| The new side table | Added: one row per distinct large part |
| Handoff projection rows | Retained as they are (1.85 GiB). They could use the same references later |
| Every other event, projection, receipt and index | Retained, untouched |
| Removed | Nothing |

Nothing is unrecoverable by design: a compacted file can be expanded back to the original content, and the check in T-04 compares every handoff event of the compacted copy with the snapshot. What a compaction does lose is correct reading by an older build. An app version without the new reader (a build before migration 83) still opens a compacted file. It logs a warning that migration 83 is unknown and reads the id lists of stored-once handoff events as empty, without an error. Handoff delivery keeps working there, because it reads the handoff projection, which holds the full lists, until a projection rebuild runs on that older build and writes the empty lists into the projection. That is the main risk, and the reason the original file is kept as the rollback. The same holds without any compaction once the new build has written stored-once events: a manual downgrade after that needs the database backup taken before the update restored, not only the older app.

## Evidence

In the scratch folder of this task on the measured Mac (`m5/scratch/2026-12-29-2107-db-compaction/` under the data folder): the snapshot (kept, read-only), `dbstat-by-object.txt`, `events-by-type.txt`, `handoff-measure.json`, `measure_handoffs.py`, `reclaim-dry-run.txt`.

The snapshot took 11 minutes 44 seconds and is 49.95 GiB. `dbstat` took 6 minutes, the per-type scan 3 minutes and the hash grouping 17 minutes.
