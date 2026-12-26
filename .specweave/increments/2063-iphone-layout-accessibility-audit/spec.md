# Check that the features recently added to the Persi iPhone app are well designed and display properly on the latest iPhones, then fix what is not

## Problem

Recent iPhone changes affect reading, decisions, navigation and keyboard ownership. Seven failing UI tests and the risk that a composer can take Search input need current simulator evidence before submission.

## Scope

Audit recent user-facing changes on iPhone 17, 18 Pro and Duo, including open-screen hinge transitions, across appearances and text sizes. Prioritize blocked actions, lost input and unusable screens. No physical devices, distribution, uploads or submission.

## Acceptance Criteria

- [ ] AC-01: A person can read and answer a pending request, send a message, and stop an active reply.
- [ ] AC-02: Search owns typing while open. The composer keeps the intended focus and draft across layout changes.
- [ ] AC-03: The selected thread and reading position survive folding. Navigation stays reachable in both layouts.
- [ ] AC-04: Recent iPhone controls have meaningful spoken names, usable order and 44 pt targets. Critical content stays readable at larger sizes, in light and dark, with reduced motion and with the keyboard up.

## Approach

Map history to the native screens. Run the existing UI tests on disposable, headless devices before changing code. Inspect rendered frames and accessibility output to distinguish obsolete expectations from broken UI. Fix the smallest shared component responsible for each issue, then repeat the checks. Record device screenshots, scope and limits in the private report.

## Decisions

### Defaulted

Use December 1, 2026 from commit `20d562b158` as the fallback. Version 1.0.4 is public but the build override does not identify a commit. Use native simulator fixtures and Xcode accessibility snapshots. Keep the 760 pt sidebar threshold.

## Tasks

### T-01 Triage submission risks and fix action or keyboard regressions

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/ThreadUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/ComposerUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/SWCUITestCase.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/AideHistoryUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/DrawerUITests.swift | Test: bash Tools/sim.sh test -only-testing:SpecWithCodeUITests/ThreadUITests -only-testing:SpecWithCodeUITests/ComposerUITests

### T-02 Exercise open-screen folds and navigation

- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/UITests/AdaptiveLayoutUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/DuoFoldUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/Tools/duo-fold-test.sh | Test: bash Tools/duo-fold-test.sh

### T-03 Check readable layouts and accessible controls across devices

- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/UITests/HitTargetAuditUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/MobileReadabilityUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/ColumnHeader.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/SidebarView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Drawer/DrawerSearchView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/CoordinatorSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ModelOptionsMenu.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ThreadActionsMenu.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Overview/ProjectOverviewView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/TitleCapsule.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/DrawerContainer.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/WeaveTextField.swift, .specweave/increments/2063-iphone-layout-accessibility-audit/reports/audit.md | Test: bash Tools/sim.sh test -only-testing:SpecWithCodeUITests/HitTargetAuditUITests

### T-04 Clarify phone settings in the guides that failed the package check

- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/docs/library.json, repositories/anton-abyzov/specwithcode/docs/user/appearance.md, repositories/anton-abyzov/specwithcode/docs/user/open-source-licenses.md | Test: cd packages/shared && ../../node_modules/.bin/vp test run src/settingsMenuLint.guard.test.ts src/settingsMenu.test.ts

### T-05 Verify a thread opened directly with an appearance override

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/AdaptiveLayoutUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/HitTargetAuditUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/ThreadUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/DuoFoldUITests.swift | Test: Run targeted ThreadUITests, AdaptiveLayoutUITests, HitTargetAuditUITests and DuoFoldUITests on owned simulators.

### T-06 Keep the machine visible in the folded header and the instructions editor at least 44 pt tall

- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/ProjectSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/WeaveTextField.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/HitTargetAuditUITests.swift | Test: Inspect both folded header appearances, tap an edge of the Instructions field and repeat the target audit on the unfolded Duo.

### T-07 Check provider selection after scrolling the folded model picker

- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/UITests/ModelOptionsUITests.swift | Test: Verify the chosen family and actual selection after scrolling on the folded Duo and an iPhone.

### T-08 Read each Settings title only once

- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Settings/GlobalSettingsSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/HitTargetAuditUITests.swift | Test: Inspect combined and nested machine, display and voice labels in the Settings accessibility tree on each layout.

### T-09 Check a jump to a checklist with a long conversation above and below it

- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/DuoFoldUITests.swift, .specweave/increments/2063-iphone-layout-accessibility-audit/reports/audit.md | Test: Exercise the progress button with a temporary long transcript. Use the same live fold test and inspect the step before opening, after opening and after closing. Retain a regression case if the failure reproduces.

### T-10 Open the current provider checklist without losing the reading position

- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TranscriptMapper.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ProviderChecklistSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/LiveEngineTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/TranscriptMapperTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/DuoFoldUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/ThreadUITests.swift | Test: Check the live projection when its only visible row is a tool result. Open a progress sheet in a long thread, keep the step visible through both display changes and confirm the original decision is reachable on dismissal. Check large type, Reduce Motion, keyboard, message actions and the reading position.

A repeated tap failure on a long thread predates PR #2092. The tap finds the right row but no scrolling occurs. A bounded live snapshot can contain a checklist without the corresponding transcript row. Use the same current plan for the count and the detail sheet.
