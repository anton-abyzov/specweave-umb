# 1780 Antigravity and DeepSeek account and usage limits

## Problem
Persi shows unknown Antigravity usage and a per-token DeepSeek badge. Neither tells the owner what allowance the active account has left.

## Scope
Investigate the installed Antigravity runtime, the active DeepSeek route and provider-reported signals. Surface verified values in the provider and usage views. Preserve account isolation and billing controls.

## Acceptance Criteria
- [ ] AC-00 (top, December 10, 2026) The Antigravity composer chip shows the exact provider-reported percent left and reset time for the chosen model's quota group, with the plan, and refreshes while shown; the account email is shown or proven unavailable.
- [ ] AC-01 Antigravity identity, tier, model quota and resets are sourced to the active instance or individually identified as unavailable with evidence.
- [ ] AC-02 DeepSeek shows the configured route's reported balance and credits with original units and explains availability of free tokens.
- [ ] AC-03 Unit tests, headless UI evidence and a ship review cover both providers.

## Approach
Trace both routes from settings to server to usage UI. Inspect documented read-only surfaces and installed artifacts. Exercise success, missing signals and failures without signing in again or generating paid traffic.

## Tasks

### T-01 Antigravity signals
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/, .specweave/increments/1780-antigravity-deepseek-usage-limits/reports/ | Test: focused provider tests

### T-02 DeepSeek route and balance
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/, repositories/anton-abyzov/specwithcode/packages/contracts/src/, .specweave/increments/1780-antigravity-deepseek-usage-limits/reports/ | Test: focused provider and contract tests

### T-03 Display and verify
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/, repositories/anton-abyzov/specwithcode/packages/shared/src/, .specweave/increments/1780-antigravity-deepseek-usage-limits/reports/ | Test: headless screenshot and UI tests

## Review
Use the project Review track until ship.
