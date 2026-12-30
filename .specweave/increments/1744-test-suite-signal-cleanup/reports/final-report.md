# 1744 test signal and coverage

## Closing state, December 29, 2026

- The [full run on main](https://github.com/anton-abyzov/persi/actions/runs/52648198920) at `defefbc4bd` is green on its first attempt. It includes all restored tests: [#2235](https://github.com/anton-abyzov/persi/pull/2235), [#2238](https://github.com/anton-abyzov/persi/pull/2238), [#2252](https://github.com/anton-abyzov/persi/pull/2252), [#2257](https://github.com/anton-abyzov/persi/pull/2257) and [#2258](https://github.com/anton-abyzov/persi/pull/2258). Two earlier full runs failed first on one unreliable test from other work, `SavedVideoEdits.test.tsx`. Its cause is fixed in [#2262](https://github.com/anton-abyzov/persi/pull/2262). 2111 keeps it listed until it has passed 20 runs in a row.
- 590 deleted tests in high-consequence areas were read one by one, after the merges. 21 are restored. A second security reading of 253 cuts, 71 of them never read before, restored 17 more in [PR 2252](https://github.com/anton-abyzov/persi/pull/2252). A full count then found 4,149 cuts nobody else had read. All were sorted, and the security cases and check scripts were read in full. That found 111 more wrong cuts, restored in [#2257](https://github.com/anton-abyzov/persi/pull/2257) and [#2258](https://github.com/anton-abyzov/persi/pull/2258). 782 cases about data safety are still unread and listed in 2111. AC-05 asked for this before the merges, so it is not met. It is not waived either, and moved to 2111. See [the second reading](over-cut-review-2026-12-29.md).
- `knip:check` still fails: 27 unused files. It is open work in 2111, with the failing `hands-welcome` layout check and five unreliable test suites.
- Accepted as a limit, not as a pass: twelve cleanup branches merged without a green full run first. See `spec.md`, "Scope narrowed on December 29, 2026".

The numbers below are from December 12, 2026. Where they say AC-10 is open, this section replaces them.

| Measure | Before | After |
|---|---:|---:|
| Full Checks wall time | 18 min 38 s | 13 min 39 s |
| Web unit tests passed | 20,271 | 16,033 |
| Server tests passed | 23,141 | 21,578 |
| PR runs classified as flaky | 38 / 515 (7.4%) | 7 / 171 (4.1%) |

[Baseline](baseline.md) and [full run on main](https://github.com/anton-abyzov/specwithcode/actions/runs/48485710302) at `9160a0de9` after all 37 original merges. Typecheck passed. The wall time fell by 299 seconds. This is a single comparison across different runner loads. The after window precedes the three restored checks in #1615.

## Package measurements

Passed tests and job seconds come from the two full runs where available. For package counts the jobs only retain detailed logs after a failure. The baseline used [December 8](https://github.com/anton-abyzov/specwithcode/actions/runs/48095141999) and the follow-up uses [December 10, 2026](https://github.com/anton-abyzov/specwithcode/actions/runs/48683688361). The latter had one failing shared settings guard, excluded from the passed count. Script counts combine Vitest and Node. Seconds for web and server show the longest concurrent job.

Flake incidence counts PRs with a classified failure in each area per 515 and 171 completed PR runs respectively. It includes non-test job failures on a successful rerun. A zero means no attributed failure in the sample. It cannot measure how often a package ran.

| Area | Passed before → after | Seconds before → after | PR incidence before → after |
|---|---:|---:|---:|
| `server` | 23,141 → 21,578 | 815 → 765 | 3.5% → 1.8% |
| `web` | 20,271 → 16,033 | 878 → 561 | 1.2% → 0.6% |
| `fleet` | 86 → 88 | 569 → 719 | 1.6% → 0.0% |
| `contrast` | 2 → 2 | 13 → 17 | 0.0% → 0.0% |
| `apps/chrome-extension` | 48 → 37 | 0 → 1 | 0.0% → 0.0% |
| `apps/desktop` | 3,648 → 3,486 | 120 → 158 | 0.2% → 0.0% |
| `apps/marketing` | 10 → 7 | 0 → 1 | 0.0% → 0.0% |
| `apps/mobile` | 2,223 → 1,961 | 99 → 131 | 0.0% → 0.0% |
| `infra/relay` | 759 → 735 | 104 → 138 | 0.0% → 0.0% |
| `oxlint-plugin-studio` | 181 → 212 | 47 → 75 | 0.0% → 0.0% |
| `packages/client-runtime` | 2,776 → 2,518 | 90 → 116 | 0.0% → 0.0% |
| `packages/contracts` | 1,254 → 1,000 | 30 → 41 | 0.0% → 0.0% |
| `packages/effect-acp` | 78 → 78 | 11 → 14 | 0.0% → 0.0% |
| `packages/effect-codex-app-server` | 41 → 40 | 2 → 4 | 0.0% → 0.0% |
| `packages/shared` | 3,529 → 2,935 | 80 → 89 | 0.0% → 0.6% |
| `packages/ssh` | 42 → 38 | 8 → 8 | 0.0% → 0.0% |
| `packages/tailscale` | 24 → 24 | 1 → 1 | 0.0% → 0.0% |
| `scripts` | 1,467 → 839 | 100 → 89 | 1.0% → 0.0% |

## Interpreting the sample

The shorter window covers December 10 through December 12, 2026, ending at 7:52 a.m. Eastern. The baseline scripts classified five same-commit passes on rerun and two passes on a later commit with the test folder untouched. The latter are inferences. One was a settings guard that can fail on changes elsewhere. Infrastructure failures and selective PR checks limit this comparison. It does not prove a lasting improvement.

| Run | Evidence |
|---|---|
| [48941489936](https://github.com/anton-abyzov/specwithcode/actions/runs/48941489936) | server, passed on rerun |
| [48664327428](https://github.com/anton-abyzov/specwithcode/actions/runs/48664327428) | web, inferred from next commit |
| [48818192511](https://github.com/anton-abyzov/specwithcode/actions/runs/48818192511) | Google, passed on rerun |
| [48888442748](https://github.com/anton-abyzov/specwithcode/actions/runs/48888442748) | server, passed on rerun |
| [48958697172](https://github.com/anton-abyzov/specwithcode/actions/runs/48958697172) | Slack, passed on rerun |
| [48683688361](https://github.com/anton-abyzov/specwithcode/actions/runs/48683688361) | packages/shared, inferred from next commit |
| [48817350382](https://github.com/anton-abyzov/specwithcode/actions/runs/48817350382) | server, passed on rerun |

## Coverage and gates

The [review ledger](over-cut-review.md) names the 35 restored guards across the shared pilot, relay and web, including two scroll rows. [#1449](https://github.com/anton-abyzov/specwithcode/pull/1449) enabled browser render coverage and [#1448](https://github.com/anton-abyzov/specwithcode/pull/1448) added audit tooling tests. [#1615](https://github.com/anton-abyzov/specwithcode/pull/1615) adds saved-video and grant-lookup cases plus an upload header assertion. All 35 focused tests, file lint and format checks passed. [Full branch run](https://github.com/anton-abyzov/specwithcode/actions/runs/48977809882) passed 19 jobs with two skipped, including both web shards, all server shards and typecheck. [Round three](reviews/review-gemini-4-neon-3.md) approved both additional guards at `5211f3e8f` with no findings. [Round two](reviews/review-gemini-4-neon-2.md) cleared the initial video change.

### Merge and verification

[PR #1615](https://github.com/anton-abyzov/specwithcode/pull/1615) passed 11 PR checks with 12 skipped. The full branch run finished at 8:21 a.m. Eastern on December 12, 2026. GitHub merged the PR at 8:26 a.m. as `dbb1831cc`. All three test files match reviewed commit `5211f3e8f` byte for byte. [Checks on the merge](https://github.com/anton-abyzov/specwithcode/actions/runs/48979670457) passed 19 jobs with two skipped, including typecheck and the six server shards, in 15 min 12 s.

AC-10 remains open. Eight original branches (#1468, #1469, #1470, #1473, #1481, #1482, #1484 and #1485) show a successful dispatch updated after merge. The retrieved history lacks a successful final-head dispatch for #1465, #1471, #1472 and #1495. A later green run cannot prove pre-merge timing.

The [#1465 dispatch](https://github.com/anton-abyzov/specwithcode/actions/runs/48428932617) and [#1495 dispatch](https://github.com/anton-abyzov/specwithcode/actions/runs/48453988587) were cancelled. For #1472 GitHub returned only a [successful PR run](https://github.com/anton-abyzov/specwithcode/actions/runs/48442346823) at the final head. The [#1471 dispatch](https://github.com/anton-abyzov/specwithcode/actions/runs/48418087032/job/148728751544) failed on two server tests. Both are present and passed in the [merged server run](https://github.com/anton-abyzov/specwithcode/actions/runs/48979670457/job/150649429939). The historical failures were

```text
src/orchestration-v2/ThreadLaunchService.test.ts > creates a worktree set: one folder, each repository at its path, one branch: AssertionError: Condition was not reached before timeout.
src/orchestration-v2/ThreadLaunchService.test.ts > starts a thread that names no repository in its own empty folder: AssertionError: Condition was not reached before timeout.
```

The pilot report for #1454 attributes both runs to `3f097af96`. GitHub records the [PR run](https://github.com/anton-abyzov/specwithcode/actions/runs/48408158081) on that SHA and the [full dispatch](https://github.com/anton-abyzov/specwithcode/actions/runs/48402003631) on `2a993d8bd`. Both commits have Git tree `61e554878e145a13f34860d224bcd01b057e70fc`.

### Unused code and scope

`knip:check` exited 1. The files and dependencies stage reported the same 18 unused files on the base `8b679abc8` and PR head `5211f3e8f` under Node 22.20.0. The export stage normally short-circuits. Running it separately at the default heap limit exhausted memory on both commits. The two export scans completed with a 12 GiB Node heap. After removing only the first line containing the commit ID, the outputs matched byte for byte.

| Knip finding | Base `8b679abc8` | PR #1615 `5211f3e8f` | Change |
|---|---:|---:|---:|
| Unused files | 18 | 18 | 0 |
| Unused exports | 1,657 | 1,657 | 0 |
| Duplicate exports | 4 | 4 | 0 |

The SHA-256 digest of both export outputs after the first line was `b7c8fd36701c8890e7b057df973a65dafc01619591c417842abd51cda66e66fb`. The M5 logs are [/tmp/1744.sPcB/exports-8b679abc8.txt](/tmp/1744.sPcB/exports-8b679abc8.txt) and [/tmp/1744.sPcB/exports-5211f3e8f.txt](/tmp/1744.sPcB/exports-5211f3e8f.txt). The wrapper completed successfully because it compared both reports even when Knip found issues. AC-10 remains open. This comparison isolates #1615. It does not certify that earlier cleanup PRs introduced no unused code.

The [server-b handoff](lane-server-b.md) listed six exports to investigate. At the merge, `scripts/studio-brand-audit.mjs` imports both provider constants. The orchestrator toolkit still uses `ThreadUpdateTool` internally. `makeStandbyWatch`, `mergeProviderSnapshots` and `selectProvidersByKind` had no other tracked references. Removing production helpers is outside the test cleanup. The follow-up did not suppress findings, adjust weights or change dependencies. The single stale weight for `src/project/coordinatorAutoTakeover.test.ts` predates the cleanup (#707). No deleted test path was found in the Knip configuration.

[Coverage follow-ups](missing-coverage.md) and the [server-b list](missing-coverage-server-b.md) include pre-existing gaps outside the three restored checks. In particular, the access prompt button states are covered, while the parent panel wiring and answer error path remain open. Nineteen suggested server-a trims were deliberately retained. See [the review](over-cut-review.md).

### Reproducing the unused-file result

The files stage identified these same paths on both commits. Paths are relative to `repositories/anton-abyzov/specwithcode`.

```text
Unused files (18)
apps/chrome-extension/scripts/pair-page-check.mjs
apps/desktop/tests/quick-entry/check.mjs
apps/desktop/tests/snapshot-quality/check.mjs
apps/desktop/tests/snapshot-quality/electron.cjs
apps/server/integration/fixtures/loadBenchFixture.ts
apps/server/integration/loadBenchSeed.ts
apps/server/scripts/folder-transfer-acceptance.ts
apps/server/scripts/folder-transfer-consolidation.ts
apps/server/scripts/skill-authoring-rpc-check.mjs
apps/server/scripts/skills-attention-report.ts
apps/server/src/htmlRender/artifact-libs/motion-deck-audio.js
apps/server/src/htmlRender/artifact-libs/motion-deck-fx.js
apps/server/src/htmlRender/artifact-libs/motion-deck-world.js
apps/server/src/htmlRender/artifact-libs/motion-deck.js
apps/server/src/orchestration-v2/builtInProviderAdapterDrivers.ts
apps/server/src/project/PersonalAssistantMigration.ts
apps/server/src/provider/Drivers/AntigravityUsageFixture.mjs
scripts/studio-toolchain/bootstrap-pnpmfile.cjs
```

## Original pull requests

The table matches successful full dispatches by exact PR head, with the identical-tree pilot marked separately. Timing uses the recorded run update and merge times. A dash means no matching green dispatch in the retrieved history. Tooling and documentation rows are included for traceability.

| PR | Change | Full dispatch |
|---|---|---|
| [#1445](https://github.com/anton-abyzov/specwithcode/pull/1445) | testing rules: keep bar, waiting, skips and review | – |
| [#1448](https://github.com/anton-abyzov/specwithcode/pull/1448) | test audit tools (inventory, apply, check-refs) | – |
| [#1449](https://github.com/anton-abyzov/specwithcode/pull/1449) | run the real-browser render tests in CI | [48392560581](https://github.com/anton-abyzov/specwithcode/actions/runs/48392560581) before |
| [#1450](https://github.com/anton-abyzov/specwithcode/pull/1450) | advisory test growth note on pull requests | – |
| [#1452](https://github.com/anton-abyzov/specwithcode/pull/1452) | lint rules against sleeps, wall clocks, timeouts, polling and bare skips in tests | – |
| [#1454](https://github.com/anton-abyzov/specwithcode/pull/1454) | cut low-signal tests in packages/shared (pilot) | [48402003631](https://github.com/anton-abyzov/specwithcode/actions/runs/48402003631) before, identical tree |
| [#1455](https://github.com/anton-abyzov/specwithcode/pull/1455) | flaky tests wait on events, not clocks | [48398870484](https://github.com/anton-abyzov/specwithcode/actions/runs/48398870484) before |
| [#1457](https://github.com/anton-abyzov/specwithcode/pull/1457) | remove proof harnesses that nothing runs | [48415911583](https://github.com/anton-abyzov/specwithcode/actions/runs/48415911583) before |
| [#1463](https://github.com/anton-abyzov/specwithcode/pull/1463) | purge low-signal tests in server project | [48418125247](https://github.com/anton-abyzov/specwithcode/actions/runs/48418125247) before |
| [#1464](https://github.com/anton-abyzov/specwithcode/pull/1464) | purge low-signal tests in server provider | [48418131923](https://github.com/anton-abyzov/specwithcode/actions/runs/48418131923) before |
| [#1465](https://github.com/anton-abyzov/specwithcode/pull/1465) | lane server-a test cuts in orchestration-v2 | – |
| [#1466](https://github.com/anton-abyzov/specwithcode/pull/1466) | remove low-signal mobile tests | [48416688896](https://github.com/anton-abyzov/specwithcode/actions/runs/48416688896) before |
| [#1467](https://github.com/anton-abyzov/specwithcode/pull/1467) | web-a remove low-signal component tests | [48420416337](https://github.com/anton-abyzov/specwithcode/actions/runs/48420416337) before |
| [#1468](https://github.com/anton-abyzov/specwithcode/pull/1468) | lane small desktop test cleanup | [48416647158](https://github.com/anton-abyzov/specwithcode/actions/runs/48416647158) after |
| [#1469](https://github.com/anton-abyzov/specwithcode/pull/1469) | remove low-signal contracts tests | [48416420304](https://github.com/anton-abyzov/specwithcode/actions/runs/48416420304) after |
| [#1470](https://github.com/anton-abyzov/specwithcode/pull/1470) | remove low-signal scripts tests | [48438435487](https://github.com/anton-abyzov/specwithcode/actions/runs/48438435487) after |
| [#1471](https://github.com/anton-abyzov/specwithcode/pull/1471) | cut low-signal web tests (studio) | – |
| [#1472](https://github.com/anton-abyzov/specwithcode/pull/1472) | cut low-signal web tests (components) | – |
| [#1473](https://github.com/anton-abyzov/specwithcode/pull/1473) | cut low-signal web tests (lib, hooks, root, other) | [48418098362](https://github.com/anton-abyzov/specwithcode/actions/runs/48418098362) after |
| [#1474](https://github.com/anton-abyzov/specwithcode/pull/1474) | remove low-signal misc tests | [48416508230](https://github.com/anton-abyzov/specwithcode/actions/runs/48416508230) before |
| [#1475](https://github.com/anton-abyzov/specwithcode/pull/1475) | remove low-signal relay tests | [48416636593](https://github.com/anton-abyzov/specwithcode/actions/runs/48416636593) before |
| [#1476](https://github.com/anton-abyzov/specwithcode/pull/1476) | remove low-signal client-runtime tests | [48416675222](https://github.com/anton-abyzov/specwithcode/actions/runs/48416675222) before |
| [#1477](https://github.com/anton-abyzov/specwithcode/pull/1477) | cut low-signal pullRequest tests (lane server-c) | [48417524367](https://github.com/anton-abyzov/specwithcode/actions/runs/48417524367) before |
| [#1478](https://github.com/anton-abyzov/specwithcode/pull/1478) | pilot review round 1 in packages/shared | [48418190147](https://github.com/anton-abyzov/specwithcode/actions/runs/48418190147) before |
| [#1479](https://github.com/anton-abyzov/specwithcode/pull/1479) | cut low-signal apps/server/src/mcp tests (lane server-c) | [48419450465](https://github.com/anton-abyzov/specwithcode/actions/runs/48419450465) before |
| [#1480](https://github.com/anton-abyzov/specwithcode/pull/1480) | cut low-signal apps/server/src root files tests (lane server-c) | [48445517103](https://github.com/anton-abyzov/specwithcode/actions/runs/48445517103) before |
| [#1481](https://github.com/anton-abyzov/specwithcode/pull/1481) | cut low-signal cli, design and preview tests (lane server-c) | [48420819609](https://github.com/anton-abyzov/specwithcode/actions/runs/48420819609) after |
| [#1482](https://github.com/anton-abyzov/specwithcode/pull/1482) | cut low-signal sourceControl, textGeneration and workspace tests (lane server-c) | [48421364271](https://github.com/anton-abyzov/specwithcode/actions/runs/48421364271) after |
| [#1483](https://github.com/anton-abyzov/specwithcode/pull/1483) | cut low-signal small server folders tests (lane server-c) | [48444451030](https://github.com/anton-abyzov/specwithcode/actions/runs/48444451030) before |
| [#1484](https://github.com/anton-abyzov/specwithcode/pull/1484) | cut low-signal mid-size server folders tests (lane server-c) | [48422756292](https://github.com/anton-abyzov/specwithcode/actions/runs/48422756292) after |
| [#1485](https://github.com/anton-abyzov/specwithcode/pull/1485) | cut low-signal fleet tests (lane server-c) | [48424068985](https://github.com/anton-abyzov/specwithcode/actions/runs/48424068985) after |
| [#1491](https://github.com/anton-abyzov/specwithcode/pull/1491) | apply lane small cuts cleared by the over-cut review | [48452495807](https://github.com/anton-abyzov/specwithcode/actions/runs/48452495807) before |
| [#1494](https://github.com/anton-abyzov/specwithcode/pull/1494) | apply server-c rows the over-cut review cleared | [48460030081](https://github.com/anton-abyzov/specwithcode/actions/runs/48460030081) before |
| [#1495](https://github.com/anton-abyzov/specwithcode/pull/1495) | web-b cleared over-cut rows, five restores | – |
| [#1496](https://github.com/anton-abyzov/specwithcode/pull/1496) | lane server-a cleared over-cut rows | [48456505170](https://github.com/anton-abyzov/specwithcode/actions/runs/48456505170) before |
| [#1497](https://github.com/anton-abyzov/specwithcode/pull/1497) | web-a apply cleared over-cut rows, restore 9 sampled cases | [48455024097](https://github.com/anton-abyzov/specwithcode/actions/runs/48455024097) before |
| [#1498](https://github.com/anton-abyzov/specwithcode/pull/1498) | apply the cleared over-cut rows in server project and provider | [48455395611](https://github.com/anton-abyzov/specwithcode/actions/runs/48455395611) before |
