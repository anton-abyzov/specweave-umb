# 1976 Unify Persi Jarvis Entry and Rename Action Risk Check

## Problem

After increment 1964, two separate assistant entry points still coexist on macOS: `File > Ask Persi in Project…` alongside `File > Persi Jarvis…`, a separate `"Ask Persi"` composer glyph opening the `ProjectAgent` modal on local Mac projects even though `SidebarHands` already opens Persi Jarvis, and Live Control's `"Ask Persi"` button routing back to the modal instead of Persi Jarvis. Meanwhile, the Jarvis risk-rating setting is still labeled `Safety check`, which blurs the distinction between the optional risk rater (`Jev` / `OpenAI Decisions` / `Same model` / `Off`) and the built-in safety rules that always run.

## Scope

In:
- Copy-only rename of `Safety check` to `Action risk check` across `apps/web/src/components/settings/` (`liveAgentDeciderText.ts`, `LiveAgentSettings.tsx`, `HandsWelcome.tsx`, `askPersiSummary.ts`, `jarvisSpeech.ts`, `settingsSearchItems.ts`), `apps/web/src/components/sidebar/` (`SidebarHands.tsx`, `SidebarHandsMenu.tsx`), `packages/shared/src/liveAgent/` (`planStatus.ts`, `safetyRules.ts`), headless fixtures (`apps/web/tests/hands-welcome/`, `apps/web/tests/jarvis-model-roles/`), and their unit tests, clarifying that built-in rules always run.
- Consolidate macOS entry points to a single Persi Jarvis entry: remove the duplicate `File > Ask Persi in Project…` menu item when `DesktopLiveAgent` is active on macOS, route Live Control exit `42` through the shared `liveAgent.open` activation/setup handler on macOS, update `native/live-control/LivePanel.swift` button label to `Persi Jarvis`, hide the duplicate composer `<ProjectAgent>` button on local Mac projects (`useHandsOnThisMac()` + `project.environmentId === primaryEnvironmentId`), and preserve `<ProjectAgent>` (relabeled `Persi Jarvis` with zero user-visible `"Ask Persi"` modal labels) for remote machine projects, web, Windows, and Linux.

Out:
- Changing `persi_front` screen-observation policy or weakening built-in safety rules.
- Renaming the personal-assistant "Ask Persi for a topic" copy or removing existing persisted project threads.
- Changing billing routes, voice flags, or release train automation.

## Acceptance Criteria

- [x] AC-01: All user-visible Persi Jarvis risk-rating labels, accessibility labels, tooltips, billing disclosures, sidebar menus, and unchecked-step notes use `Action risk check` and clarify that built-in rules always run.
- [x] AC-02: On macOS with `DesktopLiveAgent`, the File menu shows only `Persi Jarvis…` (no `Ask Persi in Project…`) and Live Control exit `42` opens Persi Jarvis through the shared activation/setup handler; on non-macOS (or without `DesktopLiveAgent`), the single fallback File menu item is labeled `Persi Jarvis…` and routes to `ask-project-persi`.
- [x] AC-03: In `ProjectWorkspaceSurface.tsx`, the duplicate composer `<ProjectAgent>` button is hidden on local Mac projects (`useHandsOnThisMac()` and `project.environmentId === primaryEnvironmentId`), while remaining available as the unified `Persi Jarvis` fallback on remote projects, web, Windows, and Linux.
- [x] AC-04: Remaining fallback labels in `ProjectAgent.tsx`, `ProjectAgent.logic.ts`, `ProjectWorkspaceSurface.tsx`, `VoiceCall.tsx`, and `native/live-control/LivePanel.swift` use `Persi Jarvis` (no `"Ask Persi"` button, tooltip, thread title, or call caption), while preserving approval-required project threads, worktree creation, and history.
- [x] AC-05: Focused unit tests (`packages/shared`, `apps/web`, `apps/desktop`, `native/live-control`), headless visual checks (`jarvis-model-roles` / `hands-welcome`), brand audit, and independent Gemini 4 Neon review pass before merge.

## Approach

1. Commit 1 (copy-only): Rename `Safety check` to `Action risk check` and clarify that built-in rules always run in `liveAgentDeciderText.ts`, `LiveAgentSettings.tsx`, `HandsWelcome.tsx`, `askPersiSummary.ts`, `jarvisSpeech.ts`, `SidebarHands.tsx`, `SidebarHandsMenu.tsx`, `settingsSearchItems.ts`, `planStatus.ts`, `safetyRules.ts`, and matching fixtures/tests.
2. Commit 2 (entry-point consolidation): Update `DesktopApplicationMenu.ts` so macOS with `DesktopLiveAgent` exposes one `Persi Jarvis…` File menu entry and routes Live Control exit `42` through `liveAgent.open`; update `LivePanel.swift` button label to `Persi Jarvis`; hide `<ProjectAgent>` in `ProjectWorkspaceSurface.tsx` when `useHandsOnThisMac() && project.environmentId === primaryEnvironmentId` while keeping it (relabeled `Persi Jarvis`) for remote projects, web, Windows, and Linux; update `ProjectAgent.tsx`, `ProjectAgent.logic.ts`, `VoiceCall.tsx`, and `names.ts` plus unit tests.

## Decisions

### Asked
- Anton directed: proceed with the recommended `Action risk check` rename and consolidate behind a single Persi Jarvis entry rather than keeping a separate `"Ask Persi"` entry point.

### Defaulted
- D-01 Preserve `<ProjectAgent>` (relabeled `Persi Jarvis`) for remote machine projects (`project.environmentId !== primaryEnvironmentId`), web, Windows, and Linux so cross-machine and non-Mac approval-required project conversations never regress (per advisor consult).
- D-02 Keep `persi_front` screen-observation guard intact so in-app questions never target another foreground application.

### Open
- none

## Review
- reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Rename Safety check to Action risk check across Persi Jarvis UI and shared copy
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/liveAgentDeciderText.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvisSpeech.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarHands.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarHandsMenu.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/planStatus.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/safetyRules.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/LiveAgentSettings.test.tsx apps/web/src/components/settings/HandsWelcome.test.tsx apps/web/src/components/settings/askPersiSummary.test.ts apps/web/src/components/settings/SpeechBackendChoice.test.tsx apps/web/src/components/sidebar/SidebarHands.test.tsx

### T-02 Retire duplicate Ask Persi entry points on Mac and unify fallback under Persi Jarvis
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.test.ts, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/names.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/DesktopApplicationMenu.test.ts apps/web/src/components/studio/ProjectAgent.test.tsx apps/web/src/components/studio/VoiceCall.test.tsx
