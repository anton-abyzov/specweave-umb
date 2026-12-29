# 1779 · Shipped behavior and remaining M5 checks

December 29, 2026

The Board and the December 28 review answered different questions. All five tasks had a done event by December 24. The [ledger](../ledger.jsonl) also records a second-round **ship** verdict for the original code. The [later review](current-evidence.md) said **fix first** for closure because the original grouping had changed and the ledger could not establish what a released Mac displayed.

## Ownership and revisions

On umbrella `f53ecd77568618fd32f4c35561d880f297b8f533`, the last change to 1779 was [#584](https://github.com/anton-abyzov/specweave-umb/pull/584). The increment was active with no live task claim. No competing closure appeared in accessible threads, matching branches or open PRs. The old app branch ended at the merged PR head. This check cannot rule out unpublished work on other machines, including m1.

| Evidence | Result |
| --- | --- |
| [Persi #1532](https://github.com/anton-abyzov/persi/pull/1532) | The ledger records **fix first** at `b12383bc1845` and **ship** at `74ac9e41f4855665e306f09b2f3da1ce9256917c`. GitHub confirms merge `13d45472d7015b3847d84c048d9980950cd600a6`. The task files match the reviewed head and [v1.1.75](https://github.com/anton-abyzov/persi/releases/tag/v1.1.75) at `d2af5e1d2d4fb00ac43406c3f9ff787f6716bb76`. |
| [Persi #1843](https://github.com/anton-abyzov/persi/pull/1843) | The [successor ledger](../../1732-cross-surface-thread-status-dependencies/ledger.jsonl) records a second-round ship. Merge `2e60396dd753a6680b027c261e218dff9d9b7ffa` introduced the Waiting group and is an ancestor of the checked release. [#2023](https://github.com/anton-abyzov/persi/pull/2023) later addressed stale delivery state. |
| Published [v1.3.53](https://github.com/anton-abyzov/persi/releases/tag/v1.3.53) | Release commit `990b80ccfbe7eb16f598c206254aa804c6c01f7b` has the same 16 task files and six additional files as the CI revision and pushed app main `8756ff7135e5181dc59a4d777ab15342e7fb8238`. This comparison concerns source, not the running desktop. |
| [Full CI run 52624958349](https://github.com/anton-abyzov/persi/actions/runs/52624958349) | Passed at `be4a92461b6cc7b6cf5b0b682047e592b90b9e87` on main. The [typecheck](https://github.com/anton-abyzov/persi/actions/runs/52624958349/job/162860215175), three package jobs, eight web jobs, twelve server jobs and [final gate](https://github.com/anton-abyzov/persi/actions/runs/52624958349/job/162862900233) passed. This is the exact app checkout used for verification. No claim of a full suite on the later main tip. |

The additional files in both release-to-CI and CI-to-main comparisons were `pullRequestDetail.logic.test.ts`, `ChatComposer.tsx`, `ContextWindowMeter.tsx`, `threadStatusEngine.ts`, `threadSubagents.ts` and `ThreadsPane.tsx`. Since the December 28 review, only the adapter and server entry point changed among the task files. Their changes left the task-list close and settlement startup paths intact.

## Answers to the December 28 findings

1. **Grouping, high.** The [original aggregate test](https://github.com/anton-abyzov/persi/blob/13d45472d7015b3847d84c048d9980950cd600a6/apps/web/src/studio/threadSubagents.test.ts#L758-L816) counted both figures in Working. The [successor tests](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/web/src/studio/shellModel.test.ts#L1336-L1378) put a CI wait and a child-only wait in Waiting. AC-01, AC-02 and D-01 now distinguish the two shipped versions. No grouping code changed.
2. **M5 evidence, high.** AC-08 covers the release floor and tests only. The original audit, images, named-thread outcome and a packaged capture belong to [2120](../../2120-m5-thread-status-evidence/spec.md). That increment is planned. No historical artifact was reconstructed or waived.
3. **Task status, high.** The [spec](../spec.md) uses eight ledger-backed criteria with an explicit scope amendment. The old unchecked boxes were not evidence of failure and the five done events were not proof of every historical claim. The old T-05 entry remains intact, followed by a dated limitation. The verification receipt applies to the revised criteria only.
4. **Composer, medium.** The [source identification](composer-ring.md) holds at the released revision. The meter receives context usage. Running state goes separately to the action controls. The original image was unavailable for pixel comparison.
5. **Header citations, low.** The [header](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/web/src/studio/shellModel.ts#L627-L755) counts background waits separately from working and says “waiting” for mixed waits. The [real aggregate test](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/web/src/studio/threadSubagents.test.ts#L825-L893) covers both delegation paths. The no-map assertion is at lines 876–889.
6. **Settlement citations, low.** The [reconciler](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/server/src/orchestration-v2/LeakedNodeSettlement.ts#L43-L576) sets the age and interval at 43–44, selects both kinds of leaks at 101–281, plans events at 315–380 and checks hold and commit conditions at 413–576. The [adapter](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts#L5132-L5141) remembers the plan at 5139 and [closes it on completion](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts#L7039). The server starts the sweep at line 1092.

## Other shipped criteria

AC-03 and AC-04 retain the ten-minute age threshold, ownership and pending-work exclusions, startup and five-minute sweep, update hold and event timestamps. [Settlement tests](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/server/src/orchestration-v2/LeakedNodeSettlement.test.ts#L300-L850) cover an idempotent second pass and preserving thread time. Ended-run access and secret cards can be cancelled while pending runtime requests remain protected.

AC-05 and AC-06 retain [unfinished workflow detection](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/server/src/pullRequest/gitHubWorkflowSuites.test.ts#L39-L225), including hosts without suite data. The [watcher](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/server/src/orchestration-v2/pullRequestWatch.ts#L74-L79) requires a success and no pending or failed gate entry. The [chip](https://github.com/anton-abyzov/persi/blob/be4a92461b6cc7b6cf5b0b682047e592b90b9e87/apps/web/src/components/pullRequest/pullRequestDetail.logic.ts#L357-L372) does not say passing for all skipped or neutral checks.

## Checks not run or not verified

The first reassessment run at `cef9726b8` passed five commands but rejected AC-07 with `error (deferred-proof-ac): AC-07 defers proof. Tag it [live] and record the observation.` The amended AC-07 describes the meter behavior established from source. The screenshot comparison stays explicitly unverified in the scope amendment. The packaged observation is a separate `[live]` criterion in 2120, which cannot be proved by a done task alone.

- The reported 115-thread M5 audit, the zero-open-item result for the brand parent and retention child and the isolated “Result not read” render were **not independently verified**. The original reports and images are absent here.
- A packaged M5 run through the real server, RPC, workspace and list was **not run**. No machine or device session was opened. The original composer screenshot comparison was **not run**.
- The three task-level test commands were **not rerun locally**. The source checks and GitHub results above are separate from live observations.
