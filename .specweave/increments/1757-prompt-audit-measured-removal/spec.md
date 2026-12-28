# Measured prompt and harness audit: remove instruction text that no longer earns its cost

## Problem

Every SpecWithCode thread receives about 29 KB of fixed instruction text before tool schemas, on every provider and tier. Rules are added after incidents and never tested for removal, because nothing measures what the text costs or whether a line still changes behaviour. Anthropic's "Unhobbling agent harnesses" (December 8, 2026) shows such text costing 11% to 89% more per task with no gain on current models.

Evidence: `.specweave/reports/threads/2026-12-09-harness-design-best-practices-unhobbling-478e03-4cb703.md`. The `delegate_task` description holds the review-round protocol (about 3,700 characters on one line). One rule appears in up to 6 source files. A Claude thread received two advisor instruction blocks although 1371 AC-11 says it never gets two.

## Scope

In: a prompt-size measure with a ratchet in the app repository; a report-only prompt audit and harness audit of the app's instruction and tool-description sources, each finding verified against the code; applying the verified cost-only findings one at a time (tool descriptions to contract, agreeing duplicates stated once, the double advisor block); a behaviour probe that compares old and new text on fixed scenarios.

Out: any change to an approval gate, safety rule or owner rule (the cloud-deletion gate, "coordinator only coordinates", spend and post approvals) beyond removing an exact duplicate; renaming the coordinator; a per-model or per-tier instruction split; an elapsed-time signal; a live eval that spends per-token money; skills outside the app repository (scrollcraft, `MEMORY.md`).

## Acceptance Criteria

- [ ] AC-01: `node scripts/prompt-size.ts` in the app repository prints the character count of each fixed instruction layer (runtime blocks, orchestration text, advisor text, each toolkit's tool descriptions) and a total, and `--check` exits non-zero when a layer exceeds its recorded ceiling.
- [ ] AC-02: `reports/audit.md` lists every audit finding with `file:line`, the pattern, the proposed action, a confidence and a verification verdict; findings that touch a gate, safety rule or owner rule are marked flag-only.
- [ ] AC-03: Each applied finding is its own commit, and the measure's total is lower after the last commit than before the first; the before and after numbers are in `reports/result.md`.
- [ ] AC-04: Tool descriptions changed by this increment still state what the tool does, each parameter, its failure cases and its limits; no parameter or result field loses its description.
- [ ] AC-05: The behaviour probe runs the same fixed scenarios against the old and the new text and `reports/result.md` records, per scenario, whether the tool call or decision matched; any regression is fixed or the change reverted.
- [ ] AC-06: A Claude thread with the advisor on receives one advisor instruction block, not two, or `reports/result.md` shows from the code why the second block is outside the app's control.
- [ ] AC-07: The app's existing server tests for the touched files pass, and the ratchet test is part of the test run.

## Approach

1. Measure first: `scripts/prompt-size.ts` imports the instruction constants and tool definitions, prints per-layer sizes, and checks them against `scripts/prompt-size.baseline.json`. A vitest test runs `--check` so growth fails CI.
2. Audit report-only with the `claude-api` skill's `shared/prompt-audit.md` and `shared/harness-audit.md` rubrics, one agent per surface, then an independent verifier per surface that re-opens each cited line and applies the rubric's keep list.
3. Apply verified findings one per commit, cheapest and safest first: tool descriptions to contract with protocol moved to one place in the orchestration text, agreeing duplicates stated once, then the advisor block.
4. Probe: fixed scenarios, old text against new text, compared on the tool call the model would make.

Rejected: a one-shot rewrite (a secondary source reports it failed where one-at-a-time removal worked); deleting by length (the rubric: cruft is not length). Risk: a trimmed description changes how another provider calls a tool; the probe covers Claude only, so the cross-family review at closure is the second check.

## Decisions

### Asked
- D-01 Do the recommended follow-up → yes (Anton, December 9, 2026).
- D-02 "Coordinator only coordinates" rule → keep for now, decide once the measure exists (Anton agreed, December 9, 2026).
### Defaulted (change any before sw-do)
- D-03 Coordinator name → keep "coordinator", do not rename to "manager" (reasons in `reports/result.md`; reversible).
- D-04 No per-token eval spend → the probe runs on subscription agents only.
- D-05 Cross-model recheck → Gemini 4 Neon through the closing review, not a separate paid run.
### Open
- none

## Tasks

### T-01 Prompt-size measure and ratchet
- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/scripts/prompt-size.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/promptSize.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/promptSize.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node scripts/prompt-size.ts --check

### T-02 Report-only audit, verified
- AC: AC-02 | Files: .specweave/increments/1757-prompt-audit-measured-removal/reports/audit.md | Test: grep -c "^| " .specweave/increments/1757-prompt-audit-measured-removal/reports/audit.md

### T-03 Tool descriptions to contract
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts | Test: cd repositories/anton-abyzov/specwithcode && node scripts/prompt-size.ts --check

### T-04 Agreeing duplicates stated once
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.ts | Test: cd repositories/anton-abyzov/specwithcode && node scripts/prompt-size.ts --check

### T-05 One advisor block per Claude thread
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts

### T-06 Behaviour probe and result report
- AC: AC-03, AC-05 | Files: .specweave/increments/1757-prompt-audit-measured-removal/reports/result.md | Test: grep -c "match" .specweave/increments/1757-prompt-audit-measured-removal/reports/result.md

### T-07 Verify the conflict resolutions and typecheck boundary on PR 1492
- AC: AC-07 | Files: .specweave/increments/1757-prompt-audit-measured-removal/reports/result.md | Test: gh pr checks 1492 --repo anton-abyzov/specwithcode

The current owner retains the merge. Record the independent review and CI result for the resolved head alongside the regression results.
