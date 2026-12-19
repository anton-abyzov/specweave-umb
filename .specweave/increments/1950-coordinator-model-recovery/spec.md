# Switch models from a coordinator failure without losing the draft

## Problem

After a usage limit, the failed turn in personal Persi and project coordinators recommends choosing another model. Only Retry last message is available there. Regular thread recovery opens its existing model picker. The coordinator's picker lives under the composer. Retrying a saved message and sending a new draft are different actions.

## Scope

Add the missing recovery action on desktop and web. Use the coordinator's host, project permissions, selection and persistence. Keep automatic routing, pins, provider setup, spending, message history and retries under their existing controls. This change is independent of the Antigravity eligibility correction in 1851.

## Acceptance Criteria

- [ ] AC-01: With an eligible alternative, a personal or project coordinator failure offers Switch model. It opens the coordinator model list directly. Choosing a model uses the existing save path. Cancelling or choosing never sends or retries a message.
- [ ] AC-02: Ineligible routes stay unavailable. A host with no eligible alternative has no dead switch action or misleading instruction. Busy, disconnected, saving and read-only states cannot open a switch through recovery. Existing retry and provider setup remain usable when authorized.
- [ ] AC-03: Retrying only on explicit user action replays the failed message with its original attachments and source exactly once. Opening, switching and retrying leave any independent draft untouched. The failed run remains visible until recovery. A duplicate click cannot send twice.
- [ ] AC-04: Headless evidence covers personal and project failures, picker selection, the draft and no alternative. No live settings or user messages are used.

## Approach

Use the existing coordinator picker with a direct entry from the failure card, scoped to its current host and project. Compute availability with the same checks used by picker rows. Keep manual recovery independent of automatic fallback. Test synthetic failures, eligibility, saving and duplicate clicks. Capture the result using isolated data.

## Decisions

### Asked

- The user requested parity with thread recovery and an explicit retry.

### Defaulted

- D-01: Switch model opens the chooser. Retry last message is a separate action after the selection saves, so a different draft cannot be sent by mistake.

### Open

- None.

## Tasks

### T-01 Open the existing coordinator picker with eligibility and draft protection

- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerContent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.lifecycle.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorFailureCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useProjectCoordinatorRecovery.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorModelPicker.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/coordinatorRecovery.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/coordinatorRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.test.ts] | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell/CoordinatorModelPicker.test.tsx src/components/studio/coordinatorRecovery.test.ts src/studio/coordinatorFailure.test.ts

### T-02 Verify failure recovery with synthetic personal and project coordinators

- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/remote-workers-fixture.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/recovery-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mockData.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx] | Test: capture the coordinator failure card, the open model list, and a host with no eligible alternative using a headless fixture. Confirm one send on explicit retry and preserved draft.

### T-03 Match the host's coordinator requirements and keep the failure card stable

- AC: AC-01, AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorFailureCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useProjectCoordinatorRecovery.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorModelPicker.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.lifecycle.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/recovery-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mockData.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.test.ts] | Test: exercise the requests dialog, then choose a model and retry in the coordinator. Exclude ineffective saved choices and models without coordinator tool support. Check the model confirmation and busy controls. Preserve the complete host error in details.
