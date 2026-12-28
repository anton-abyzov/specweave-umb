# 2098 Make the direction of machine access clear

## Problem

A working grant from one machine to another appears beside a setup prompt for the opposite direction. The folded card can lead with an unexplained expiry. The December 28 screenshot has two Connect actions. In the current app, 2081 already picks one of the two, but either label can appear. They open a machine in this app, via a saved or account route or scoped pairing. They do not authorize agent work. A device code can approve app access, which is separate from the permission to start work. A management key can give more access than the level chosen for agent work.

## Scope

Cover the Machines card, connection, device code, account join in Settings and first run, incoming request and confirmation, change and renewal, and the result on both sides. Preserve 1606's direct confirmation and 2089's ask and expiry paths. Use the existing access model. No grant, pairing protocol, credential, authorization, default access, migration or live account changes. Project sync and the separate personal assistant sharing feature are outside this change.

## Acceptance Criteria

- [ ] AC-01: Opening a machine and approving a device identify app access and its destination separately from agent work. The card offers one app connection action. A reverse app link is optional.
- [ ] AC-02: The join choice and approval name the sender and destination, explain the work limit, management access, project and sign-in effects, and distinguish the device code. Granting work leaves reverse work unchanged.
- [ ] AC-03: An ask gives no access. The receiving notice and confirmation identify the requested direction. A confirmed result names both machines, the returned level and renewal or end when known. A refused or unconfirmed change never announces success.
- [ ] AC-04: A card with one active direction presents that grant as complete, in either orientation. The other direction is a separate optional choice. The folded summary identifies active grants and attributes expirations or stops to the right direction. Unavailable data never proves a direction is off.
- [ ] AC-05: Both directions remain independently manageable. The active level is distinct from a draft. Stops, time limits, requests, extension, renewal failures and restrictions remain visible and actionable for the corresponding direction.
- [ ] AC-06: Machine labels and translated explanations remain legible in the supported languages and at compact widths. The machine guide matches the screens.

- [ ] AC-07: Each machine connection and access action shows its pending state on the initiating control, then the confirmed outcome, next choice or actual error and recovery. Slow or unreachable machines give visible feedback even after the step closes.
- [ ] AC-08: Repeat presses and equivalent entry points on a card cannot duplicate a pending action. A cancelled confirmation grants nothing. An unconfirmed timeout cannot be mistaken for success or silently resubmit.
- [ ] AC-09: Read-only status and available logs on m4 and linux-mini distinguish expiration, attempted approval and renewal failure to the extent the records allow. The report records the evidence, gaps and exact machine-specific step if needed. Live grants stay untouched.

## Approach

Use the existing two grant records and app connection state. Separate app opening from work in the card header. Group current grants ahead of an optional unused direction, preserving the direct repair paths for access that ended. Preserve controls, focus, locks and confirmation dispatch. Share result text based on the workers reply. Exercise the real views in a headless fixture with invented machines, and check the changed branches with focused tests and the web build. Record before and after images and the action trace. Verify and close 2098.

## Decisions

### Asked

- None.

### Defaulted

- D-01 Describe direction specifically for agent work. An app or management session can exist independently.
- D-02 Leave an intentional one-way result quiet. Keep a dated expiry, stopped access, a pending request or a refusal visible.
- D-03 Use the current card as the comparison baseline and preserve the original screenshot as historical context.

### Open

- None.

## Tasks

### T-01 Show app and work permissions throughout the connection flow
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machinesSettings.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machinesSettings.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineDirections.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineDirections.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineCardDirections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSetupAndRepair.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectBothWays.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/IncomingWorkerSetup.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/IncomingWorkerSetup.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AccountJoinCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AccountJoinCard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/fleetMachineParts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineAccessCopy.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/MachineAccessNotice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/MachineAccessNotice.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/SignInFirstStep.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/SignInFirstStep.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machines-card | Test: node node_modules/vite-plus/bin/vp test run MachinesSettings.test.tsx machineDirections.logic.test.ts IncomingWorkerSetup.test.tsx AccountJoinCard.test.tsx MachineAccessNotice.test.tsx SignInFirstStep.test.tsx ConnectDeviceViews.test.tsx

### T-02 Localize and document the separate permissions
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/machineAccess, repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/i18n


### T-03 Explain the device code wherever it appears
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/inlineApprovalCode.tsx | Test: node node_modules/vite-plus/bin/vp test run ConnectDeviceViews.test.tsx AccountJoinCard.test.tsx

### T-04 Diagnose the pair and give each machine action visible, duplicate-safe feedback
- AC: AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineAction.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineAction.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineCardDirections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSetupAndRepair.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/IncomingWorkerSetup.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/IncomingWorkerSetup.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AccountJoinCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/fleetMachineParts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectBothWays.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/MachineAccessNotice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/machines-card, .specweave/increments/2098-machine-access-direction/reports | Test: node node_modules/vite-plus/bin/vp test run machineAction.test.ts MachinesSettings.test.tsx StudioFleetConnections.test.tsx IncomingWorkerSetup.test.tsx MachineAccessNotice.test.tsx

### T-05 Handle expired sessions reported as renewable by older servers
- AC: AC-04, AC-05, AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineWorkGrants.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineWorkGrants.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineWorkGrants.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts | Test: node node_modules/vite-plus/bin/vp test run MachineWorkGrants.test.tsx machineDirections.logic.test.ts MachinesSettings.test.tsx

### T-06 Retire superseded translations in the base catalogs
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/i18n

### T-07 Guard approval from an already connected machine
- AC: AC-01, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ApproveFromFleetMachine.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ApproveFromFleetMachine.test.tsx | Test: node node_modules/vite-plus/bin/vp test run ApproveFromFleetMachine.test.tsx ConnectDeviceViews.test.tsx

### T-08 Describe the new controls in the release notes and contributor guide
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: git diff --check

### T-09 Address the review findings on pending controls, renewal and previous access
- AC: AC-02, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineWorkGrants.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineWorkGrants.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineCardDirections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineDirections.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineAction.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/IncomingWorkerSetup.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AccountJoinCard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AccountJoinCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSetupAndRepair.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/MachineAccessNotice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/machineAccess, repositories/anton-abyzov/specwithcode/apps/web/tests/machines-card, .specweave/increments/2098-machine-access-direction/reports | Test: node node_modules/vite-plus/bin/vp test run machineAction.test.ts MachinesSettings.test.tsx machinesSettings.logic.test.ts machineDirections.logic.test.ts IncomingWorkerSetup.test.tsx AccountJoinCard.test.tsx MachineAccessNotice.test.tsx SignInFirstStep.test.tsx ConnectDeviceViews.test.tsx ConnectDeviceHosts.test.tsx ConnectDevicesSection.test.tsx StudioFleetConnections.test.tsx MachineWorkGrants.test.tsx ApproveFromFleetMachine.test.tsx apps/web/src/i18n
