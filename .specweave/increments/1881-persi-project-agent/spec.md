# Ask Persi to act across a project by voice or text

## Problem

Project calls go to a coordinator. The Mac control capsule points to controls but has no conversational agent. A person needs a direct way to ask questions, request work and hear follow-ups in the selected project without mixing in private conversations.

## Scope

Give a project its own Ask Persi entry, regular tool-capable conversation, voice replies and Mac call HUD. Retain the coordinator and local controls. Preserve project grants, worktree preferences, provider choices, existing consent and approvals. Exclude cross-project data migration, new credentials, automatic purchases, unrestricted computer control and continuous screen capture.

## Acceptance Criteria

- [ ] AC-01: Ask Persi and the coordinator coexist. No project thread starts until a message is sent. The user sees the project, machine and model and can open the full conversation.
- [ ] AC-02: A first request launches a normal project thread with approval-required access and configured workspace behavior. Later requests resume its ID only in the same environment and project. A revoked, paused or inaccessible project cannot receive work.
- [ ] AC-03: Text and speech use the same project history. Only a response to the exact submitted message and run can be voiced. Pending decisions lead back to the trusted UI.
- [ ] AC-04: A voice request can be cancelled before dispatch. Ending a call stops audio, drops late results and targets an interrupt only at that call's own active run. A switch of project cannot redirect a turn.
- [ ] AC-05: The Mac call capsule identifies the project and phase. Its Stop and Escape end the call. It never captures a second microphone, grants approval or sends a command to the selection pipe.
- [ ] AC-06: Project calls and native control cannot both own the Mac HUD. Lock, quit or loss of the host ends the floating call. Existing control lookup and manual approval remain separate.

## Approach

Bind the project page to a dedicated regular thread with the existing guarded orchestration API and a machine/project scoped pointer. Reuse the call controller and local transcription with a review interval before dispatch. Use the existing signed Mac helper in an isolated presentation mode with one-way status and termination only. Test the UI, command identities, cancellation, voice and native lifecycle without signing into a provider.

## Decisions

### Asked

- D-01 Anton requested direct personal agency in addition to the project coordinator, starting on Mac.

### Defaulted

- D-02 Keep personal account memory private. Persi acts in the project using its granted tools. Do not modify the personal assistant access switch.
- D-03 Require the normal in-app approval path. Keep local selectors out of conversational execution.
- D-04 End a call on project change. Let an explicitly started project call continue while the user works in another Mac app.

### Open

- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Connect typed and spoken project work to an independent project conversation
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.test.tsx, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/voice-call/controller.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/voice-call/voiceCall.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectAgent.test.tsx apps/web/src/components/studio/VoiceCall.test.tsx packages/client-runtime/src/voice-call/voiceCall.test.ts

### T-02 Bind the Mac call capsule to the initiating window and retain the control boundary
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/voice.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.test.ts, repositories/anton-abyzov/specwithcode/native/live-control/LiveHUD.swift, repositories/anton-abyzov/specwithcode/native/live-control/main.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/HUDTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/ProjectCall.test.ts apps/desktop/src/window/LiveControl.test.ts apps/desktop/src/window/DesktopApplicationMenu.test.ts && bash native/live-control/tests/check.sh hud

### T-03 Align the session identity and native call fixture with the project’s Effect checks
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.tsx, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/ProjectCall.test.ts apps/web/src/components/studio/VoiceCall.test.tsx

### T-04 Resolve the first review’s call ownership, reply, checkout and caption findings
- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.test.tsx, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/voice.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectAgent.test.tsx apps/web/src/components/studio/VoiceCall.test.tsx packages/client-runtime/src/voice-call/voiceCall.test.ts apps/desktop/src/window/ProjectCall.test.ts apps/desktop/src/window/LiveControl.test.ts

### T-05 Document direct project work, voice cancellation and access boundaries
- AC: AC-01, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: cd repositories/anton-abyzov/specwithcode && git diff --check 12068516f -- README.md AGENTS.md CHANGELOG.md docs/user/computer-use.md

### T-06 Use compatible promise controls in the cancelled Mac call regression test
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/VoiceCall.test.tsx

### T-07 Give the cancellation action a visible boundary during the spoken review interval
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/quietLabelledButtons.guard.test.ts apps/web/src/designTokens.guard.test.ts apps/web/src/iconSystem.guard.test.ts apps/web/src/retiredIcons.guard.test.ts apps/web/src/components/studio/ProjectAgent.test.tsx apps/web/src/components/studio/VoiceCall.test.tsx

### T-08 Keep first-turn requests ready during branch lookup and validate the Mac text boundary
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectAgent.test.tsx apps/web/src/components/studio/VoiceCall.test.tsx packages/client-runtime/src/voice-call/voiceCall.test.ts apps/desktop/src/window/ProjectCall.test.ts apps/desktop/src/window/LiveControl.test.ts apps/web/src/quietLabelledButtons.guard.test.ts apps/desktop/src/window/DesktopApplicationMenu.test.ts

### T-09 Exercise server refusals on project launch and follow-up
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectCommandAdmission.integration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/ProjectTurnAuthorization.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectCommandAdmission.integration.test.ts apps/server/src/auth/ProjectTurnAuthorization.test.ts apps/server/src/project/ProjectCommandAdmission.test.ts apps/server/src/auth/PairingGrantStore.test.ts

### T-10 Scope Escape, make project calls opt-in and separate display ownership from agent input
- AC: AC-01, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/liveControlGate.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/ProjectCall.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/VoiceCall.tsx, repositories/anton-abyzov/specwithcode/native/live-control/LiveHUD.swift, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectAgent.test.tsx apps/web/src/components/studio/VoiceCall.test.tsx packages/client-runtime/src/voice-call/voiceCall.test.ts apps/desktop/src/window/ProjectCall.test.ts apps/desktop/src/window/LiveControl.test.ts apps/web/src/quietLabelledButtons.guard.test.ts apps/desktop/src/window/DesktopApplicationMenu.test.ts apps/desktop/src/screenShare/ScreenControlDeps.test.ts && bash native/live-control/tests/check.sh hud
