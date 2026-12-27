# Verification for Persi server memory use

[Pull request 2134](https://github.com/anton-abyzov/persi/pull/2134) is intentionally unmerged. No release or deployment was requested. The test base is `936311364c` and the reviewed patch is `247c6eb76f`.

## Measured handoff text returned to JavaScript

| Read | Before (bytes) | After (bytes) | Handoff data returned after |
| --- | ---: | ---: | --- |
| Turn startup | 8,140,023 | 1,703 | Current body and 33 small lookup rows |
| Control recheck | 8,140,023 | 0 | None |
| Window snapshot | 8,140,023 | 12,775 | 33 headers |
| Explicit canonical read | 8,140,023 | 8,140,023 | All 33 bodies |

The scratch fixture uses in-memory SQLite, 32 completed handoffs with 1,024 synthetic omitted IDs in each history and receipt, and one current handoff. A temporary counter wrapped `StatementSync.all` for handoff selects and summed UTF-8 bytes of every returned string column. Both builds ran the same fixture. Only the patched recheck honors the skip option. The explicit canonical read checks that stored data is unchanged.

## Checks on December 27, 2026

- Before the implementation, commit `e6f818245c` failed the new assertion for both SQLite and memory. Both returned the old handoff beside the current one.
- On the patch, 241 tests passed across 9 files with one worker and a 768 MiB old-space limit per process. Coverage included provider switching, memory retention after startup, compaction, long turns, handoff receipt selection, thread streams and workspace transitions.
- A separate 64 MiB synthetic selector check compared 25,920 headers against the former eligibility rule, including failed and interrupted runs, compact markers and changed session IDs.
- The server build passed once in the gated verification copy. The existing lockfile and installed dependency fingerprint matched. No install was needed.

The focused command in the app verification copy was

```sh
node node_modules/vite-plus/bin/vp test run --maxWorkers=1 apps/server/src/orchestration-v2/TurnStartReads.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts apps/server/src/orchestration-v2/ProjectionStore.test.ts apps/server/src/orchestration-v2/ProjectionStore.slowQueries.test.ts apps/server/src/orchestration-v2/ProjectionStore.longTurns.test.ts apps/server/src/orchestration-v2/testkit/ProviderSwitch.integration.test.ts apps/server/src/orchestration-v2/ThreadStream.test.ts apps/server/src/orchestration-v2/ThreadWorkspaceTransition.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.memory.test.ts
```

The gated build ran `node apps/server/scripts/cli.ts build`.

## Pull request checks

At 1:32 PM EST on December 27, 2026, GitHub reported 23 successful checks including `PR Gate` and 14 skipped checks on `247c6eb76fa39210a00a7edcd548c7b2f2e2609a`. No check failed or remained pending. The pull request was open and mergeable with automatic merging disabled.

## Independent review

The [independent review](reviews/review-gemini-4-neon-1.md) returned a ship verdict on the exact PR head. The only finding was low priority. The committed tests cover startup, canonical data, wire snapshots and receipt reads. A follow-up could add direct service tests for a change of native session, the fresh-branch guard and retry or compact selection. The scratch comparison covers selection and receipt eligibility, and the service guard was checked against the code.

The review also noted that a changed native session may cause two targeted reads and that the window path selects the wire projection implicitly. Neither restores an unconditional read of past handoff bodies. No change was made to the reviewed head.

All three tasks are recorded. The owner requested the open PR as the stopping point. The increment remains active for post-merge verification and closure. The repository's strict closure rules name additional web checks that did not run for this server-only PR. No closure override was used.

## Limits

The byte counter measures the SQLite boundary. It does not measure peak heap or wall-clock improvement. SQLite still inspects JSON. A large set of eligible retries or current-session receipts, full transcript reads or deliberate canonical reads can still consume substantial memory. No live application restart, live reproduction, data migration or assertion of production stability was made.
