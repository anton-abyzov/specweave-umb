# 1779 · Thread status follow-ups

This is the December 28 assessment. The [December 29 reassessment](closure-reassessment.md) answers the findings and separates release evidence from the M5 checks in [2120](../../2120-m5-thread-status-evidence/spec.md).

December 28, 2026. M5 owner cancelled per coordinator. The original app branch ends at the merged #1532 head. No active closing PR found. No m1 contact. Unpublished work there cannot be excluded.

Umbrella last update `87c7dd093672deb1dd703c3a4a43ce2d94aaeb3c`. Original base `750069b97b8c2309d7020b8117f90c5fc27f26a6` and fetched main `315ff5ae25d5ee52126c478f1e83d7946ef509ce` agree on 1779, config, tests and scripts. No original reports tracked. Ledger says five done. All eight criteria were unchecked on arrival.

Persi target `0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43` has the required CI suite coverage. All listed app files match main `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d`, whose required suites were skipped. Source and test references below describe the target.

## Criteria and tasks

| Criterion and task | Current evidence |
| --- | --- |
| AC-01 / T-01 | **Superseded grouping.** The header separates working and waiting, but the figures now span two groups. Background waits such as CI now count as waiting too. Mixed waits use “waiting”. See shellModel.ts at 650–660 and 694–749, shellModel.test.ts at 1336–1378. The figures no longer sum to the Working group alone. |
| AC-02 / T-01 | **Partial.** projectAttention.ts at 680–681 separates root.working and descendantWorking. With no delegation map the parent appears in Waiting. The assertion changed in #1843, commit `2e60396dd`, at shellModel.test.ts line 1363. The real aggregate test in threadSubagents.test.ts at 825–893 agrees. |
| AC-03 / T-02 | LeakedNodeSettlement.ts at 43–44, 101–281, 315–380 and 413–567 checks age, ownership and activity, then emits node and item updates through the commit path. CodexAdapterV2.ts builds todo_list items at 4705–4753 and remembers and closes them at 5026 and 6898. Settlement tests cover runless children, active rows, deleted and remote threads. |
| AC-04 / T-02 | server.ts at 1090 starts settlement. The reconciler checks the update hold at 525 and repeats every five minutes at 569–573. Tests cover unchanged timestamps, repeat sweeps and holds. The reconciler changed after release in #1672 and #1804. The latter cancels stale ended-run access and secret cards while keeping pending runtime requests protected. No live database touched. |
| AC-05 / T-03 | gitHubWorkflowSuites.ts at 22–24 and 94–123 limits selection by host and adds pending rows for unfinished workflows. Its tests cover queued, running and required suites. |
| AC-06 / T-03 | pullRequestWatch.ts at 74–79 requires a success and no pending or failed gate entry. pullRequestDetail.logic.ts at 361–371 returns none without a success. Both files match #1532. |
| AC-07 / T-04 | [Composer ring](composer-ring.md) reconstructs the identification from shipped and current components. Original screenshot unavailable here. |
| AC-08 / T-05 | Ledger records two review rounds, final ship on `74ac9e41f485`, [#1532](https://github.com/anton-abyzov/persi/pull/1532) merged at `13d45472d7015b3847d84c048d9980950cd600a6`. Reconciler absent at `686f5b63a` (v1.1.74), identical blob `424674b2f7e0857bb7226a6c575610be65b5d447` at `d2af5e1d2` and `53a86c6cb` (v1.1.75 and v1.1.81), now `93467a29901dc807f70ccbbe22a9d912031d0bae`. The recorded M5 audit found both threads completed and no open items or nodes. The “Result not read” image came from an isolated pane. Neither the original capture nor a packaged-app reproduction is available here. No reserved screen used. |

[Persi #2023](https://github.com/anton-abyzov/persi/pull/2023) at `4427a4e4e4656b0b0138cabe60cb7f001687eefa` changed stale delivery handling in the shared status engine and consumers. The separate Waiting group predates it. Do not restore obsolete grouping to satisfy old wording. Reconcile the current grouping requirements and obtain the M5 evidence before acceptance. No checkbox, ownership or status changes.

## Post-verify review

Gemini 4 Neon on Antigravity returned **fix first for closure** on umbrella `692f474eff13df32dea28c7e162c40b50217b285` and the app target above. The [receipt](verify.json) at `ab04f0b9bbcbf48225df617fa86f106e8b837322` counts all eight criteria via the five historical tasks. None of the eight checkboxes is ticked. No waiver was recorded. The CLI pass is not fresh acceptance of the changed grouping or the released Mac experience.

The review confirmed the evidence, with citation corrections incorporated above. AC-01 and AC-02 need an explicit disposition against the later split. AC-07 establishes the control from source only. AC-08 still lacks the M5 audit file and images in this checkout. The isolated pane did not exercise the packaged app. Keep these differences visible pending acceptance by the owner.
