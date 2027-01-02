# Save money and cut waiting time

## Problem

Prompt 3 of the December 25, 2026 optimization round: find what the project pays for or burns, and where work sits idle, from real records, then make the safe changes.

Baseline for December 11 to 25, 2026 (`reports/baseline.md`):

- 543 of 4,297 runs on m4 failed (12.6%). 276 of 277 advisor consults that started on the Cursor provider failed at turn start and returned no advice. Cursor's SDK reports "Local SDK sandboxing was requested, but sandboxing is not supported in this environment"; a consult always asks before running commands, so it always asks for the sandbox. The failure is a plain `provider_error`, and the advisor retry moves to the next source only on a usage limit or a gateway 502. Nothing remembers the failure, so the next consult starts on Cursor again.
- Billed money is small and mostly outside this project: GitHub Actions $133.51 (private EasyChamp repositories), Google Cloud $17.28 (Gemini API).

## Scope

In: the baseline and ranking reports; one app change so an advisor consult moves to the next source when its provider cannot sandbox, and later consults skip that provider; the playbook section for the repeat.

Out: `.github/workflows` (owned by the CI thread), model settings, plans, billing, sign-ins, cloud resources. Findings there are listed as recommendations in `reports/ranking.md`.

## Acceptance Criteria

- [ ] AC-01: `reports/baseline.md` holds a cost table and a waiting-time table for December 11 to 25, 2026, each number with its source, and a list of what could not be measured.
- [ ] AC-02: `reports/ranking.md` ranks the savings by dollars or hours per week against effort and risk, and names the owner of each one not done here.
- [ ] AC-03: A Cursor turn that fails because sandboxing is unsupported settles with failure code `provider_sandbox_unsupported` and a plain message, whatever code the SDK error carries.
- [ ] AC-04: An advisor consult whose run fails with that code continues on the next eligible source in the same consult, and later consults keep off that provider for 24 hours or until the server restarts.
- [ ] AC-05: Full access turns on the same provider are unaffected: the provider is not marked unavailable and no thread is moved off it.
- [ ] AC-06: Section "3. Money and waiting time" is in project memory `reference_optimization_prompts_playbook.md`, under 25 lines.

## Approach

App repository `repositories/anton-abyzov/specwithcode`:

1. `packages/contracts/src/orchestrationV2.ts`: new failure code `ORCHESTRATION_V2_SANDBOX_UNSUPPORTED_FAILURE_CODE`.
2. `apps/server/src/orchestration-v2/Adapters/cursorFailure.ts`: `cursorTurnStartCause` maps the SDK's sandbox error to `CursorSandboxUnsupportedError`, which carries the code and no `cause`, so the innermost-code rule in `makeProviderFailure` cannot replace it. `cursorSandboxUnsupported` moves here from `CursorTextGeneration.ts`.
3. `apps/server/src/orchestration-v2/AdvisorGateway.ts`: `isAdvisorSandboxFailure` and `isAdvisorSourceFailure` (gateway 502 or sandbox).
4. `apps/server/src/orchestration-v2/Orchestrator.ts`: the advisor retry and its dispatch guard accept `isAdvisorSourceFailure`.
5. `apps/server/src/orchestration-v2/AdvisorFallback.ts`: a sandbox failure holds the provider instance in `AdvisorLimits` for `ADVISOR_SANDBOX_HOLD_MS` (24 hours, in memory).

Rejected: `ProviderSetupError.unavailable`, because `provider_unavailable` holds the whole instance for every thread and Full access turns on Cursor work. Turning the sandbox off for consults, because that loosens a safety boundary.

Risk: more consults reach the second source (Claude or Codex) and use its quota. That is the intended result.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Hold length for a provider that cannot sandbox → 24 hours, in memory (a restart clears it).
- D-02 Stale approval cards re-opened after updates, the hourly retry of plan-excluded Cursor models, the release script's fixed 2-minute wait and the 120-second remote-ask wait → not changed here; listed in `reports/ranking.md`.
### Open
- none

## Tasks

### T-01 Baseline and ranking reports
- AC: AC-01, AC-02 | Files: [.specweave/increments/2049-money-and-waiting-cuts/reports/baseline.md, .specweave/increments/2049-money-and-waiting-cuts/reports/ranking.md] | Test: test -s .specweave/increments/2049-money-and-waiting-cuts/reports/baseline.md && test -s .specweave/increments/2049-money-and-waiting-cuts/reports/ranking.md

### T-02 Advisor consults move on when a provider cannot sandbox
- AC: AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/cursorFailure.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/cursorFailure.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorGateway.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/CursorTextGeneration.ts] | Test: cd apps/server && pnpm exec vp test run src/orchestration-v2/Adapters/cursorFailure.test.ts src/orchestration-v2/Orchestrator.advisor.test.ts src/textGeneration/CursorTextGeneration.test.ts

### T-03 Playbook section
- AC: AC-06 | Files: [project memory reference_optimization_prompts_playbook.md] | Test: studio_project_memory_read shows section 3
