# Test signal audit, December 25, 2026

## Removal ledger

Paths below start at the repository root. Each duplicate has the same callback and enclosing suite as its survivor.

### specweave · `tests/integration/core/status-sync/status-sync-conflict.test.ts`

- `should detect conflict when both statuses changed`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should resolve conflict with last-write-wins strategy`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should resolve conflict with specweave-wins strategy`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should resolve conflict with external-wins strategy`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should prompt user when conflict resolution is "prompt"`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.

### specweave · `tests/integration/core/status-sync/status-sync-github.test.ts`

- `should prompt when GitHub issue is closed externally`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should update SpecWeave status when user accepts external change`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should keep SpecWeave status when user rejects external change`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.

### specweave · `tests/integration/core/status-sync/status-sync-prompt.test.ts`

- `should prompt user when completing increment with GitHub link`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified. Setup only wrote and removed an unused fixture.
- `should sync to GitHub when user selects "Yes"`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified. Setup only wrote and removed an unused fixture.
- `should skip sync when user selects "No"`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified. Setup only wrote and removed an unused fixture.
- `should support auto-sync mode without prompts`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified. Setup only wrote and removed an unused fixture.

### specweave · `tests/unit/core/workflow/workflow-orchestrator.test.ts`

- `should initialize with default configuration`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should detect current workflow phase`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should invoke appropriate command based on phase`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.

### specweave · `tests/unit/validation/increment-structure-validation.test.ts`

- `should be called by sw:validate command`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.
- `should be called by sw:plan command`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified.

### specweave · `tests/unit/core/living-docs/living-docs-sync.test.ts`

- `should return empty string when spec.md does not exist`. The body only compares true to true. No product behavior was exercised. Treat the described scenario as unverified. The separate “should skip sync when spec.md does not exist (treated as template)” case remains.

### specweave · `tests/unit/increment-utils.test.ts`

- `should accept string input`. “should detect increment in main directory” passes the same string 0032 and creates the same folder.

### specweave · `tests/unit/utils/find-project-root.test.ts`

- `should work with an explicit startDir argument`. “should find .specweave in a parent directory (nested 2 levels deep)” passes the same explicit nestedDir.

### vskill · `src/commands/add.test.ts`

- `GitHub URL normalizes to owner/repo and triggers discovery`. “bare GitHub URL still routes to whole-repo discovery” keeps the same URL, discovery spy and refusal callback check.

### vskill · `src/eval-server/__tests__/skill-updates-route.test.ts`

- `returns update data from e.stdout when vskill outdated exits 1 (updates exist)`. Empty skip for the retired execSync path. The in-process path has “returns 502 with the error when the update check throws” and “1126 P2-7: reads the Studio root’s lock, not process.cwd()”.
- `passes PATH in env to execSync so vskill binary can be found`. Empty skip for the retired execSync path. The in-process path has “returns 502 with the error when the update check throws” and “1126 P2-7: reads the Studio root’s lock, not process.cwd()”.

### vskill-platform · `src/lib/__tests__/data-db-first.test.ts`

- `Given certTier=VERIFIED → When called → Then filters by VERIFIED tier only (duplicate check)`. “Given certTier=VERIFIED → When called → Then filters by VERIFIED tier only” asserts the same database filter.

### vskill-platform · `src/app/api/v1/stats/__tests__/trust-stats.test.ts`

- `TC-003: skill with certTier VERIFIED maps to T3`. “TC-002: skill with certTier VERIFIED maps to T3” checks the same full histogram. Both cases became identical when SCANNED merged into VERIFIED.

## Scope and baseline

The TypeScript scan read tracked test and spec files, excluded vendor, reference, fixture and build trees, and flagged repeated callback bodies in one scope, literal and self comparisons, short mocks and long timers. It is a candidate finder. Static callback counts do not expand tables and are unsuitable for CI totals. The scan did not replace 1744's earlier harness audit.

| Repository and base | Hosted run | Reported suite | Vitest duration |
| --- | --- | --- | --- |
| Persi `a8a86ce01d` | [Full dispatch](https://github.com/anton-abyzov/persi/actions/runs/51844171400) | Server 25,463 passed, 64 pending. Web 18,318 passed, one skipped. The main push skipped the suites. | Longest server shard 302.7 s, web 295.67 s |
| SpecWeave `c2773b9a7` | [Test & Validate](https://github.com/anton-abyzov/specweave/actions/runs/51831735508) | Unit 10,442 passed, 98 skipped. Separate singleton passed. E2E 80 passed, 73 skipped. | 97.89 s, 2.05 s, 14.03 s |
| vskill `cb5e7380` | [CI](https://github.com/anton-abyzov/vskill/actions/runs/51831663729) | Unit 9,696 passed, 1 failed, 13 skipped | 95.15 s longest of 3 shards |
| vskill-platform `68e21ed0` | [unit tests](https://github.com/anton-abyzov/vskill-platform/actions/runs/51837367977) | Unit 10,626 passed, 15 skipped | 198.19 s longest of 4 shards |

The three sibling baselines were attempt 1. The vskill failure was `src/scanner/tier1.test.ts > CLI: Tier 1 stays fast on hostile input > scans blank lines in well under a second` with `AssertionError: expected 1083.7261560000002 to be less than 1000`. Keep this performance guard. A single failure cannot establish a flake rate.

## Coverage decisions

The 18 constant assertions cover no product branch. Twelve are outside SpecWeave's unit suite. Two vskill skips never ran. The other five cuts are duplicates. The improved marketplace case remains in the count.

Persi's server provider route checks pass different configurations, terminal link checks feed different paths and client-runtime command labels exercise different shells. The earlier network isolation and owner record observations predate the baseline. Neither was removed. No app file or shard weight changed. Keep vskill's parse-error regression and the platform's transient-failure regression. A mocked call can be the only observable side effect.

## Static screen

| Area | Files | Callback candidates | Repeated bodies | Short mocks | Timer flags |
| --- | ---: | ---: | ---: | ---: | ---: |
| apps/desktop | 292 | 4141 | 0 | 3 | 3 |
| apps/server | 1896 | 21177 | 4 | 3 | 20 |
| apps/web | 1685 | 15650 | 1 | 127 | 7 |
| packages/client-runtime | 161 | 1920 | 28 | 5 | 0 |
| packages/contracts | 100 | 769 | 0 | 0 | 0 |
| packages/effect-acp | 8 | 78 | 0 | 0 | 0 |
| packages/effect-codex-app-server | 6 | 44 | 0 | 0 | 0 |
| packages/shared | 243 | 3052 | 1 | 2 | 0 |
| packages/ssh | 5 | 33 | 0 | 0 | 0 |
| packages/tailscale | 1 | 24 | 0 | 0 | 0 |
| specweave | 730 | 11515 | 10 | 36 | 30 |
| vskill | 804 | 8277 | 7 | 113 | 30 |
| vskill-platform | 1018 | 9541 | 5 | 84 | 55 |
