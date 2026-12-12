# 1744 test signal and coverage

| Measure | Before | After |
|---|---:|---:|
| Full Checks wall time | 18 min 38 s | 13 min 39 s |
| Web unit tests passed | 20,271 | 16,033 |
| Server tests passed | 23,141 | 21,578 |
| PR runs classified as flaky | 38 / 515 (7.4%) | 7 / 171 (4.1%) |

[Baseline](baseline.md) and [full run on main](https://github.com/anton-abyzov/specwithcode/actions/runs/48485710302) at `9160a0de9` after all 37 original merges. Typecheck passed. The wall time fell by 299 seconds. This is a single comparison across different runner loads. The after window precedes the saved video follow-up.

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

The [review ledger](over-cut-review.md) names the 35 restored guards across the shared pilot, relay and web, including two scroll rows. [#1449](https://github.com/anton-abyzov/specwithcode/pull/1449) enabled browser render coverage and [#1448](https://github.com/anton-abyzov/specwithcode/pull/1448) added audit tooling tests. [#1615](https://github.com/anton-abyzov/specwithcode/pull/1615) adds saved-video and grant-lookup cases plus an upload header assertion. All 35 focused tests, file lint and format checks passed. [Full branch run](https://github.com/anton-abyzov/specwithcode/actions/runs/48977809882) is pending. [Round three](reviews/review-gemini-4-neon-3.md) approved both additional guards at `5211f3e8f` with no findings. [Round two](reviews/review-gemini-4-neon-2.md) cleared the initial video change.

AC-10 remains open. Some historical dispatches were cancelled or finished after merge. Green main verifies the combined code but cannot establish pre-merge timing. No shard weights, dependency pins or CI files were changed during the follow-up. The one obsolete timing entry, `src/project/coordinatorAutoTakeover.test.ts`, predates the cleanup (#707). No 1744 deletion left a missing weighted file. The shared verification copy is in use by 1800. The unused-code check and post-follow-up main run remain outstanding.

## Original pull requests

The table matches successful full dispatches by exact PR head. Timing uses the recorded run update and merge times. A dash means no matching green dispatch in the retrieved history. Tooling and documentation rows are included for traceability.

| PR | Change | Full dispatch |
|---|---|---|
| [#1445](https://github.com/anton-abyzov/specwithcode/pull/1445) | testing rules: keep bar, waiting, skips and review | – |
| [#1448](https://github.com/anton-abyzov/specwithcode/pull/1448) | test audit tools (inventory, apply, check-refs) | – |
| [#1449](https://github.com/anton-abyzov/specwithcode/pull/1449) | run the real-browser render tests in CI | [48392560581](https://github.com/anton-abyzov/specwithcode/actions/runs/48392560581) before |
| [#1450](https://github.com/anton-abyzov/specwithcode/pull/1450) | advisory test growth note on pull requests | – |
| [#1452](https://github.com/anton-abyzov/specwithcode/pull/1452) | lint rules against sleeps, wall clocks, timeouts, polling and bare skips in tests | – |
| [#1454](https://github.com/anton-abyzov/specwithcode/pull/1454) | cut low-signal tests in packages/shared (pilot) | – |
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
