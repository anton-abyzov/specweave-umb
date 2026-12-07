# Limit desktop notifications to projects on this machine

## Problem
A focused desktop can interrupt someone with an input request for a project listed only under On other machines. Its selected project's Needs you header can correctly show zero at the same time. Desktop delivery considers every connected environment.

## Scope
Add an optional receiving-device preference under Settings > General > Behavior with the other notification controls. Apply it to unsolicited project alerts. Keep current delivery as the default.

## Acceptance Criteria
- [ ] AC-01: The receiving desktop can select local projects and retain the choice across windows and restarts independently of another machine. Existing installations start with all connected projects.
- [ ] AC-02: In local mode a project with a checkout here qualifies, including a linked remote member and a local desktop sandbox. A remote-only project is quiet, even when it shares a display name with a local project. Local Persi and projectless chat containers qualify by their serving machine.
- [ ] AC-03: The same choice applies to focused toasts, native and browser notifications and sounds for thread actions, completion, failure, stall, coordinator steps, handoffs and folder copy review. A preference change during delayed delivery is respected.
- [ ] AC-04: Needs you, sidebar counts and actionable rows still reflect the existing attention data, including for remote-only projects. iPhone delivery, badge reconciliation and device-level notices retain their own settings.

## Approach
Use the same checkout membership that puts a project on this machine in the sidebar. Resolve the pair of environment and project at delivery time, before posting or playing sound. Keep this device's choice alongside desktop notification settings. Existing project notification levels, owner-machine routing and duplicate prevention still apply. Folder copy review retains its actionable banner and transfer processing even when its interruptive notice is suppressed.

ThreadNotificationCoordinator handles shell transitions and owner selection before a toast, sound, Electron IPC or browser Notification. CoordinatorStepNotifications and HandoffNotices have independent delivery paths. HandoffFolderCopyWatcher posts copy-review notifications separately. Chrome peer, provider update and connection tests have device targets. Sidebar aggregation and the phone relay/APNs path have separate consumers and receive no desktop filter.

## Decisions
- A project on another machine qualifies through its local linked checkout. Name or filesystem path alone cannot establish that link. Special per-machine chat containers follow their own machine unless intentionally linked.
- This device controls interruptions. It does not change other recipients or mark any thread answered.

## Tasks
### T-01 Implement receiving-device project scope and verify delivery
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/notificationProjectScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/notificationProjectScope.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useNotificationProjectScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/NotificationSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/handoff/HandoffNotices.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/HandoffFolderCopyWatcher.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.badge.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.alertToast.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/generalMovedAnchors.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/handoff/HandoffNotices.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/HandoffFolderCopyWatcher.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/notificationProjectScope.test.ts src/components/ThreadNotificationCoordinator.test.tsx src/components/CoordinatorStepNotifications.test.tsx

### T-02 Apply the same scope to clone progress notices
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ProjectCloneToastCoordinator.tsx | Test: git -C repositories/anton-abyzov/specwithcode diff --check
- Review found that clones started from another device or by an agent also generate a desktop toast. Treat clone progress like other project notifications, including when somebody started a remote clone here. The project draft still displays its progress and actions.
