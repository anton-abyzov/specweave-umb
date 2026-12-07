# 1706 Show Persi for saved assistant names

## Problem

The initial rebrand updated defaults and static copy, but a previously saved personal-project title still appears in the desktop sidebar and other project labels. M5 also has a desktop build that predates the copy changes.

## Scope

Update presentation of legacy default assistant titles on desktop, web, CLI, iPhone, Watch, CarPlay and Android. Verify published documentation, deployment, and the reason for the separate m3 seat. Existing data, join permissions, identifiers and the product title stay as they are.

## Acceptance Criteria

- [ ] AC-01: Personal project labels display Persi for either former default regardless of which machine sent the title. Linked and separate seats retain distinct rows and access.
- [ ] AC-02: Mobile and human CLI surfaces use Persi for those saved defaults, while custom assistant titles and ordinary project titles retain their meaning.
- [ ] AC-03: Record the release, fleet and site evidence. Independently review the fix and merge only with green required CI.

## Approach

Apply the display alias where clients choose the label and where the CLI prints it. The native shell title accessors cover phone settings, project summaries and Watch metadata. Match complete former defaults on personal projects only. Retain the existing opt-in rule and separate entry for an assistant outside the Connect link.

## Tasks

### T-01 Correct saved-title display and verify the rollout

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectGrouping.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectGrouping.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/assistantEntries.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PercySharedSetting.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/cli/percy.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Project.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ShellSummariesTests.swift, repositories/anton-abyzov/specwithcode/apps/android/wire/src/main/kotlin/com/specwithcode/wire/Project.kt | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vitest run src/components/studio/shell/StudioSidebar.test.tsx src/components/studio/assistantEntries.test.ts

### T-02 Cover remaining project-title presentation paths

- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ArchivedThreadsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/RoutineList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ScheduledTasksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MessagingSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GoogleAccountSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectThreadsDeletion.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectPlan.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectIconEditor.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OverviewRows.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/StudioOverview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useThreadActionMenu.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useActiveProjectTarget.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vp test src/components/studio/ProjectWorkspaceSettings.test.tsx src/components/studio/shell/StudioSidebar.test.tsx

### T-03 Correct machine and update labels

- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machinesSettings.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machinesSettings.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/StudioOverview.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vp test src/serviceUpdate/ServiceUpdatePreparation.test.ts

### T-04 Match restart fixtures to the project projection

- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.interactive.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.staleWaits.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.closedQuestions.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vp test src/serviceUpdate/ServiceUpdatePreparation.interactive.test.ts src/serviceUpdate/ServiceUpdatePreparation.staleWaits.test.ts src/serviceUpdate/ServiceUpdatePreparation.closedQuestions.test.ts
