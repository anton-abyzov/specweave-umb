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

## Verification copy and test order

An earlier job left a generated deprecation notice in the shared dependency lockfile. The verification tool refused to change the copy, so those initial attempts did not reach the tests. The prior worker preserved the change and restored the file under the gate at 1:26:21 PM EST. A zero-byte Git index lock was set aside under the gate after checking its identity, the clean tree and that no Git process held it.

The successful runner checked the requested lockfile hash against the installed dependency fingerprint, required the existing test runner and asserted the checked-out commit before running each command. Both successful checks name `247c6eb76fa39210a00a7edcd548c7b2f2e2609a`. The focused run finished at 1:28:54 PM EST and the build at 1:29:09 PM EST, after the cleanup. The verification copy was clean after the build. No dependencies were installed. The aggregate receipt also retains the earlier preparation failures. The two successful command entries and their exit codes distinguish them from those attempts.

## Additional synthetic measurements

Two scratch processes ran under the checks gate with Node 22, exposed garbage collection and a 128 MiB old-space limit. The fixture held 16 handoffs totaling 39,954,422 bytes. It used synthetic ID arrays, one current handoff, and receipts from an earlier session. The comparison kept the raw SQLite results of startup and its control recheck alive together, then measured the change in JavaScript heap after garbage collection.

```chart
bars | Retained JavaScript heap for paired reads | MB
Before | 79.910
After | 2.495
```

The original two full reads retained 79,910,352 bytes. The patched selector and skipped recheck retained 2,495,264 bytes. The old reads exceeded the probe's 64 MiB comparison budget and the patch stayed below it. This was a nonfatal check. It isolates raw result retention before decoding and models overlapping reads. The actual server need not hold both raw result sets simultaneously.

A separate in-memory SQLite fixture held 164 synthetic payloads totaling 409,532,982 bytes. One synchronous header query took 138 ms and one window query with the wire field removal took 135 ms. These are single observations on a shared machine using synthetic rows. They do not measure production response time or disk I/O. The turn selector and header SQL came from the reviewed code. The simplified window query used all ready rows.

## Pull request checks

At 1:32 PM EST on December 27, 2026, GitHub reported 23 successful checks including `PR Gate` and 14 skipped checks on `247c6eb76fa39210a00a7edcd548c7b2f2e2609a`. No check failed or remained pending. The pull request was open and mergeable with automatic merging disabled.

## Independent review

The [independent review](reviews/review-gemini-4-neon-1.md) returned a ship verdict on the exact PR head. The only finding was low priority. The committed tests cover startup, canonical data, wire snapshots and receipt reads. A follow-up could add direct service tests for a change of native session, the fresh-branch guard and retry or compact selection. The scratch comparison covers selection and receipt eligibility, and the service guard was checked against the code.

The review also noted that a changed native session may cause two targeted reads and that the window path selects the wire projection implicitly. Neither restores an unconditional read of past handoff bodies. No change was made to the reviewed head.

All three tasks are recorded. The owner requested the open PR as the stopping point. The increment remains active for post-merge verification and closure. The repository's strict closure rules name additional web checks that did not run for this server-only PR. No closure override was used.

## Limits

The byte and retained-heap probes do not measure peak server memory. SQLite still parses JSON synchronously. Large current-session receipts, eligible retries, transcripts and other full reads can consume substantial memory. The [findings](findings.md) identify outstanding automated reads in usage-limit recovery and coordinator reconciliation, and explain why omitted IDs accumulate. No live replay, data migration or production stability test was performed.

The existing duplicate increment number warning for `2034` is unrelated. Neither of those increments was changed.
