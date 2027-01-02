# Copilot sign-in, status and models on Windows

## Problem

Owner reports, December 3, 2026, GitHub Copilot Enterprise on a Windows machine:

1. Sign-in shows a code, but no browser page opens.
2. After sign-in the status does not update by itself, and there is no button to check it.
3. The provider shows as connected, but no model can be chosen in a chat, a project thread or the coordinator.

Known from the code at `af17018ee` and the machine list:

- The app stops Copilot from opening a page (`COPILOT_DEBUG_BROWSER`). It offers its own Open browser button only if `readCopilotDeviceCode` finds the code in the terminal text. A miss leaves a code in the terminal and no button, which matches report 1.
- The status changes only after the Copilot command exits and a test session starts. "Check again" exists in the Account row only after a failure that needs an install.
- `win` lists only `default` for both Copilot entries. `m3` lists 28 models for one.

Not yet known: what the Windows terminal sends, why the test session gives no models on `win`, and whether the command exits there. These are guesses until measured.

## Scope

In: the sign-in page opening and its fallback on Windows; status after sign-in; a check button; the model list after sign-in, and a reason when there are no models. macOS, Linux and the other providers on the same screen must keep working. Out: how credentials are obtained or stored; a redesign of sign-in; the tutorial (1613).

## Acceptance Criteria

- [ ] AC-01: The device code is found in recorded Windows terminal output, including cursor moves, wrapped lines and a resize, for github.com and a long enterprise host. Text for another host is still refused.
- [x] AC-02: The sign-in card shows the code and the link, with Open browser, Copy code and Copy link. If the page cannot open, the card says so.
- [x] AC-03: When sign-in completes, the status and the model list update without a restart.
- [x] AC-04: A check button is always visible on the Account row for every provider on this screen. Pressing it shows "signed in", "not yet" or the error.
- [x] AC-05: After sign-in, the models the account offers can be picked in a chat, a project thread and the coordinator. If there are none, the app says why.
- [x] AC-06: Checked on the real Windows machine: the page opens, the status updates, a model is picked and a turn runs on it. Anything not checked there is named.

## Approach

Measure first on Windows, then fix each cause at its source. Likely files: `CopilotDeviceAuthentication.ts`, `AcpRegistryAuth.ts`, `AcpRegistryDriver.ts`, `ProviderAuthenticationSection.tsx`. Replaying real captured output is the test for AC-01.

## Decisions

### Asked
- D-01 A diagnosis helper on the Windows machine: allowed on December 3, 2026 ("yes, approved!").
### Defaulted (change any before sw-do)
- D-02 No sign-in redesign: the app keeps its Sign in button and the device code.
### Open
- none

## Review

Gemini 4 Neon on Copilot, then GPT-6.2 Sol, before merge.

## Tasks

### T-01 Measure on Windows
- AC: AC-01, AC-05 | Files: [.specweave/increments/1614-copilot-signin-windows/reports/windows-findings.md] | Test: test -s .specweave/increments/1614-copilot-signin-windows/reports/windows-findings.md

### T-02 Find the code in Windows terminal output
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotDeviceAuthentication.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotDeviceAuthentication.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/CopilotDeviceAuthentication.test.ts

### T-03 Status update and check button
- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.test.tsx] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/settings/ProviderAuthenticationSection.test.tsx

### T-04 Models after sign-in, or the reason there are none
- AC: AC-03, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/Drivers/AcpRegistryDriver.test.ts

### T-05 Review, merge, release and check on Windows
- AC: AC-06 | Files: [.specweave/increments/1614-copilot-signin-windows/reports/windows-check.md] | Test: test -s .specweave/increments/1614-copilot-signin-windows/reports/windows-check.md
