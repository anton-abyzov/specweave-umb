# 1714 Provider sign-in actions

## Problem
The Gemini CLI Account row on m3 reports Vertex AI but its menu reads Provider default and its button says Change account. The owner cannot tell which button starts the chosen method or which machine will use it.

## Scope
Make the provider authentication controls explain the active credential, the proposed method and the target machine when known. Build on merged PR #1409. Retain its account check for unknown states.

## Acceptance Criteria
- [ ] AC-01: On a signed-in Gemini CLI row, the user can see the active method, identify the action for an explicit choice, and start precisely that method on the selected machine.
- [ ] AC-02: Default and unchecked states identify the action and its target without inventing a project, implying a sign-in succeeded or automatically choosing a paid method.
- [ ] AC-03: Existing refused, busy, error and check flows still work. A Neon reviewer checks the change before merge.

## Approach
Use the advertised ACP methods and existing status and start mutation. Distinguish the active credential from the next sign-in choice. Keep credentials inside the existing provider sign-in flow.

## Tasks

### T-01 Clarify sign-in actions
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.test.tsx | Test: run the provider authentication section test with the web package's Vitest configuration

## Review
Gemini 4 Neon on Copilot, then Gemini 4 Neon on Gemini CLI using approved startup credits.
