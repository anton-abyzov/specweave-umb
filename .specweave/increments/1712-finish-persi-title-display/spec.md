# 1712 Finish saved Persi title display

## Problem

A late Gemini 4 Neon review of increment 1706 found display paths that still read a personal assistant's saved former default, including the sidebar when there is no shared assistant.

## Scope

Use the current display alias in remaining sidebar, chat and workspace labels, the checkout deletion dialog, and human-facing Telegram and Away text. Keep saved titles, exact raw RPC confirmations, ordinary project names, the app title and sharing membership.

## Acceptance Criteria

- [ ] AC-01: Standalone and linked assistant display paths say Persi with a saved former default. Delete prompts accept the displayed title and still send the saved title to the server.
- [ ] AC-02: Human-facing Telegram and Away output shows the current title for personal projects. Project types, IDs, stored data and join behavior stay compatible.
- [ ] AC-03: Focused regressions, independent review and green CI support the merged fix.

## Approach

Reuse the dispatch-free project title helper at presentation boundaries. Keep the physical stored title for delete requests and check the visible text before accepting the confirmation.

## Tasks

### T-01 Complete display alias coverage

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SidebarProjectList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CoordinatorStepNotifications.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useProjectDeletionConfirmation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useProjectDeletionConfirmation.test.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/channels/TelegramChannel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/away/AwayPlanner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/away/awaySleepSession.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vp test src/components/studio/shell/StudioSidebar.test.tsx src/components/studio/useProjectDeletionConfirmation.test.tsx

### T-02 Exercise Telegram’s saved-name pairing and status replies

- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/channels/TelegramChannel.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm exec vp test src/channels/TelegramChannel.test.ts

### T-03 Show Persi in the standalone chat header

- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatHeader.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm exec vp test src/components/chat/ChatHeader.test.ts
