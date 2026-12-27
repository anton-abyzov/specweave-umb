<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/vskill-platform base=68e21ed0b7833bc29a5942643d9b81f0b957f37c head=0231c7bfab9625edd8d223607179269bafe024f2 at=2026-12-25T20:43:15.985Z -->
# Review: 2054-cross-repo-test-signal
Verdict: ship · risk: low · 13 files · 0 findings
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing GPT-6.3-Astra on Codex)

## Scope reviewed

- `repositories/anton-abyzov/specweave` commit `8915482d2b771ee6641b85d00d4ee58cbbb2c953` (PR #2410): 9 test files (`+1 / -262`)
- `repositories/anton-abyzov/vskill` commit `a5fc91505623a52ba99bc546b643eff6cf375f6b` (PR #294): 2 test files (`-27`)
- `repositories/anton-abyzov/vskill-platform` commit `0231c7bfab9625edd8d223607179269bafe024f2` (PR #261): 2 test files (`-21`)
- Ledger: `.specweave/increments/2054-cross-repo-test-signal/reports/audit.md`
- Verification record: `.specweave/increments/2054-cross-repo-test-signal/reports/verification.md` (473 focused tests passed across the 3 repos; deliberate wrong-default mutation caught only by the updated `plugin-enabler.test.ts`)

## Findings

None. Zero critical, high, medium, or low findings.

## Verification summary

### 1. SpecWeave (`8915482d2b771ee6641b85d00d4ee58cbbb2c953`)

- Empty `expect(true).toBe(true)` placeholder removals (18 cases, all unverified TODOs, zero product imports or behavioral assertions; no references in `package.json`, `vitest*.ts`, `.github/`, or `scripts/`):
  - Deleted `tests/integration/core/status-sync/status-sync-conflict.test.ts` (5 placeholder cases).
  - Deleted `tests/integration/core/status-sync/status-sync-github.test.ts` (3 placeholder cases).
  - Deleted `tests/integration/core/status-sync/status-sync-prompt.test.ts` (4 placeholder cases with unused temp fixture setup).
  - Deleted `tests/unit/core/workflow/workflow-orchestrator.test.ts` (3 placeholder cases).
  - Edited `tests/unit/validation/increment-structure-validation.test.ts` (removed 2 placeholder cases; all real structure validation assertions at lines 1–240 preserved).
  - Edited `tests/unit/core/living-docs/living-docs-sync.test.ts` (removed 1 placeholder case; survivor `should skip sync when spec.md does not exist (treated as template)` verified intact at `tests/unit/core/living-docs/living-docs-sync.test.ts:1303-1319`).
- Duplicate removals with verified identical survivors in the same `describe` block:
  - `tests/unit/increment-utils.test.ts`: removed `should accept string input` (passed `'0032'`), identical to survivor `should detect increment in main directory` at `tests/unit/increment-utils.test.ts:182-187`. Sibling 3-digit, numeric, archive, abandoned, and missing-directory cases remain intact.
  - `tests/unit/utils/find-project-root.test.ts`: removed `should work with an explicit startDir argument`, byte-for-byte identical to survivor `should find .specweave in a parent directory (nested 2 levels deep)` at `tests/unit/utils/find-project-root.test.ts:137-142`.
- Default behavior fix verified:
  - `tests/unit/cli/helpers/init/plugin-enabler.test.ts:121-131`: changed `enablePlugin('sw', 'specweave', settingsPath)` to `enablePlugin('sw', undefined, settingsPath)`.
  - Verified against `src/cli/helpers/init/claude-plugin-enabler.ts:89-95` (`marketplace: string = 'specweave'`). Passing `undefined` exercises the ES default parameter `'specweave'` while still passing `customSettingsPath` so the test stays isolated in `tempDir` and never touches `~/.claude/settings.json`. Previously this case duplicated `should enable a single plugin` (`plugin-enabler.test.ts:109-119`) and could not catch a broken default.

### 2. vskill (`a5fc91505623a52ba99bc546b643eff6cf375f6b`)

- `src/commands/add.test.ts`: removed `GitHub URL normalizes to owner/repo and triggers discovery`. Survivor `bare GitHub URL still routes to whole-repo discovery` verified intact at `src/commands/add.test.ts:1821-1829` inside the same `describe("addCommand source format routing")` block with identical input, mock, and assertion (`onRefused` callback check included). Adjacent security and incident regressions (1996 folder-name refusal and `__proto__` refusal at `src/commands/add.test.ts:1740-1769`, `.git` suffix and deep-link tests at `src/commands/add.test.ts:1771-1818`) remain untouched.
- `src/eval-server/__tests__/skill-updates-route.test.ts`: removed 2 empty `it.skip` stubs for the retired `execSync` path. Verified in `src/eval-server/skill-update-routes.ts:109-148` that `GET /api/skills/updates` calls `getOutdatedJson({ root })` in-process without shelling out. Active route order, enrichment, 502 error (1126 P1-6), JSON parse failure, and Studio root lock (1126 P2-7) tests remain intact at `src/eval-server/__tests__/skill-updates-route.test.ts:104-201`.

### 3. vskill-platform (`0231c7bfab9625edd8d223607179269bafe024f2`)

- `src/lib/__tests__/data-db-first.test.ts`: removed `Given certTier=VERIFIED → When called → Then filters by VERIFIED tier only (duplicate check)`. Survivor immediately above at `src/lib/__tests__/data-db-first.test.ts:158-170` is byte-for-byte identical. Git history (`a670d4ba`) confirms it became a duplicate when `SCANNED` merged into `VERIFIED`. Legacy DB row migration coverage (`Given SCANNED certTier in DB → When mapped → Then maps to VERIFIED`) remains intact at `src/lib/__tests__/data-db-first.test.ts:604-612`.
- `src/app/api/v1/stats/__tests__/trust-stats.test.ts`: removed `TC-003: skill with certTier VERIFIED maps to T3`. Survivor `TC-002: skill with certTier VERIFIED maps to T3` at `src/app/api/v1/stats/__tests__/trust-stats.test.ts:13-17` is byte-for-byte identical (history `f21525e3` confirms `TC-002` originally tested `SCANNED` before the tier merge).

## Compliance

- All 13 changed files fall strictly inside `spec.md` Task T-02 `Files` and match `reports/audit.md`.
- Zero production code, migration, auth, security, or incident-regression coverage lost.
- Nits: none.
