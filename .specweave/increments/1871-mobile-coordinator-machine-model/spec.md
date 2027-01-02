# 1871 Choose the coordinator machine and model on mobile

## Problem

A phone can reopen a separate registration of a repository and show no way to reach the linked project. The reported capture shows the machine in the title, a model name without options, no machine picker and a timeout. Private evidence is in `reports/before.png` and `reports/bindings.jsonl`.

Read-only checks found two active machines in one link at epoch zero and an independent registration on a third machine. The linked row already breaks that tie in favor of the expected machine. The other checkout has a different project identity. iOS separates those rows, restores the last chat and offers a switcher only for multiple visible members of the current row. The header drops it when offline. The title can open settings on a different, reachable machine. iOS also lacks the web client's preference for a coordinator named by handoff history.

The model chip is present while the phone can operate the host. It waits for a separate workspace read, closes before its broad settings update succeeds and gets options from a worker thread that coordinators do not have. The capture cannot identify which RPC timed out. Coordinator sends read saved project settings. A worker's unsent options would never reach them.

## Scope

iPhone, folded and wide Duo, and the shared responsive web machine menu. Reuse the existing workspace revision, project mutation, local preferences and provider catalog. Keep personal seats, project linking, permissions, thread ownership, server defaults and live settings intact.

## Acceptance Criteria

- [ ] AC-01: Fresh project navigation prefers the sole matching linked project over a standalone copy for an ambiguous automatic start. Linked views honor valid picks, handoff history, then epoch and stable identity regardless of arrival order. An explicit checkout or thread keeps its destination.
- [ ] AC-02: A phone shows the viewed machine and model together. Its sheet lists project machines and their connection state even if the current host is offline or settings cannot load. A separate project in the same repository and subfolder is identified and can be opened without joining projects or combining threads.
- [ ] AC-03: A phone can view another coordinator, set or clear a per-project default on this phone, and see which is which. A temporary view leaves the default and drafts alone. In a wide layout switching within the project keeps the adjacent thread.
- [ ] AC-04: The coordinator editor identifies the current provider and model, offers ready models with tool support and their options, and reflects the server's effort policy. Only the chosen machine's coordinator selection changes for the next message.
- [ ] AC-05: A stale revision, timeout, empty catalog or read-only host leaves an explanation and a way back. A failed save retains the edit and never reports success. A model-only save omits unrelated project fields.
- [ ] AC-06: The responsive web machine menu can open a matching linked project from an independent registration and describes which machine selection is remembered. No explicit route changes until the user chooses.

## Approach

Match checkout origin and location inside the repository. Do not infer a link from the title, include a fork or turn an independent checkout into a linked member. Surface a distinct route to the linked project. Keep the saved project picker separate from an exact view. Use a single composer control to open a sheet with the active machine, model, supported options and machines. Scope the editor to the displayed checkout and load from the shell when available. Save a revision-checked selection only, with a reload on conflict. Verify with synthetic linked projects, interrupted reads and simulator interactions.

## Decisions

### Asked

- None.

### Defaulted

- The default is per project on this device, as in the existing client settings. It does not transfer a coordinator or change other people's routes. Restoring an exact chat preserves its history.
- The server contract already carries options and revisions. Keep it unchanged. Never choose by host nickname or project title.

### Open

- None.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Resolve and edit the coordinator from the phone and Duo

- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Settings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/CoordinatorSettings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LinkedProjects.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ShellSummaries.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Environment.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Navigation/CoordinatorPickStore.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/CoordinatorRecovery.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/CoordinatorSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/OrchestratorSwitcher.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/ProjectSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/CoordinatorPickTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/LinkedProjectResolverTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/LiveEngineTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/CoordinatorSettingsTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/LinkedProjectsUITests.swift | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter 'CoordinatorPickTests|LinkedProjectResolverTests|CoordinatorSettingsTests|LiveEngineTests|FleetSummariesTests|ShellSummariesTests|OrchestratorSwitcherChoiceTests'

### T-02 Open the matching linked project from the web machine menu

- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/OrchestratorSwitcher.test.tsx apps/web/src/studio/projectCoordinatorMachine.test.ts apps/web/src/studio/projectDomain.test.ts apps/server/src/project/ProjectCoordinatorService.test.ts packages/shared/src/coordinatorDefault.test.ts


### T-03 Keep the catalog, confirmed revision and listed machines current

- AC: AC-02, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.test.ts | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter 'CoordinatorPickTests|LinkedProjectResolverTests|CoordinatorSettingsTests|LiveEngineTests|FleetSummariesTests|ShellSummariesTests|OrchestratorSwitcherChoiceTests' && cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/OrchestratorSwitcher.test.tsx apps/web/src/studio/projectCoordinatorMachine.test.ts apps/web/src/studio/projectDomain.test.ts apps/server/src/project/ProjectCoordinatorService.test.ts packages/shared/src/coordinatorDefault.test.ts

### T-04 Explain machine choices and saving a coordinator model

- AC: AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md

### T-05 Keep the default and effort visible on the unfolded Duo

- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/CoordinatorSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/CoordinatorSettings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/CoordinatorSettingsTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/LinkedProjectsUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/README.md
