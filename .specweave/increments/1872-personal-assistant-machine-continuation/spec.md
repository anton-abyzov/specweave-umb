# 1872 Continue a Personal Assistant conversation on another machine

## Problem

The owner can read a topic from another machine but cannot choose where to continue it. The composer names the machine while the thread menu hides the action. The reported conversation includes a long history, an unsent question and a pasted image. An ordinary project handoff assumes a work grant and a movable execution lease. Neither authorizes moving personal conversations or replacing a machine's assistant.

## Scope

Offer **Continue on…** from an existing personal topic and from the main assistant on desktop, web and iPhone. Prepare an independent, idle topic on an already linked machine selected by the owner. Retain the original, including the original main assistant's routing and routines. Keep project handoff, worker and automation exclusions intact. Exclude unattended failover, continuous replication, remote execution on the original's behalf, account or grant changes, and schema migrations.

## Acceptance Criteria

- [ ] AC-01: From either a main conversation or a personal topic the owner can choose a joined machine and open an idle new topic there. Neither main assistant, original thread, routine nor other topic changes. Choosing or retrying sends no turn.
- [ ] AC-02: Only an owner's authorized sessions on the same linked assistant can continue a conversation. A stopped switch, wrong account or project, missing or revoked permission, legacy or team access, and agent access fail closed. Ordinary handoff and automatic placement still exclude personal chats.
- [ ] AC-03: The destination shows the copied user and assistant history in order and its first sent turn uses bounded historical context. Raw tool events, approvals, jobs, provider sessions and machine credentials never become part of the transfer.
- [ ] AC-04: Sent attachments in the copied history resolve on the destination without the source. Portable draft text and pasted images remain editable and unsent. Local references, missing bytes or unsupported sizes are disclosed before proceeding, with no silent loss.
- [ ] AC-05: The owner sees which machine will run the next turn and what stays behind. A running turn, an offline machine, an unsupported peer or a changed source gives a recovery action. A retry of the same snapshot creates no duplicate or overwrite.
- [ ] AC-06: Desktop and web expose the action through the machine control and thread menu. iPhone provides the same choice, confirmation, refusal and destination navigation.
- [ ] AC-07: The destination uses its own assistant model, access limits, shared memory and authorized connections. No local folder, local-only memory, Google or Slack authorization, pending operation or tool capability is copied.

## Approach

The owner chooses a linked destination. Preview how many conversational messages and sent attachments can travel, including the warning that replies may quote mail, calendar events or other private data. Resolve the source from its actual personal project and thread, excluding workers, scheduled activity and active or queued turns. Check both authenticated sessions with the existing owner-only protections. Match the current Connect account link, enabled sharing switches, exact member pairs and a live non-legacy own grant on each machine. Joining alone can succeed with one way access.

Issue a short-lived permission for this copy on the destination, bound to both machine and project IDs, thread and content digest. Check it before sending history. Validate again immediately before committing. Use a narrow record format for visible personal messages, strip tool payloads, automation, routing, file paths as capabilities and screenshot accessibility metadata. Bound message and attachment sizes and fail explicitly on unsupported data. Never read paths mentioned in prose.

Use one atomic event batch and a deterministic receipt for the snapshot. A duplicate recovers the original destination ID after fresh permission checks. Do not relaunch a provider or replace an edited topic. Save runless history for paging. Include the same history in first-turn context selection for direct, queued and retried turns under the provider budget. Recreate attachments from bytes under fresh destination IDs. Transfer unsent drafts through the client with new upload IDs, separate from history. Guard against source edits, pending uploads and destination draft conflicts. Navigate only on confirmed success.

## Decisions

### Asked

- The owner requested an architectural rethink and independent GPT-6.3-Astra review. Gemini 4 Neon on Antigravity provides the second family for design and implementation.

### Defaulted

- Keep one assistant identity and independent machine-local conversations. A new topic is reversible and cannot change which main assistant handles scheduled work.
- Require online source and destination to create a copy. A previously created copy stays usable when the original goes offline. Do not silently redirect a later turn or wake another machine.
- The owner chooses to copy conversation text that may already describe personal data. Enforce the destination's permissions for any fresh access.

### Open

- Review the design against the actual owner, attachment and history boundaries before implementing.

## Review

- Reviewer: cross-family
- Depth: deep
- Required: yes

## Tasks

### T-01 Protect and prepare the continuation through the owner's sessions
- AC: AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/personalLink.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/personalContinuation.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.personalData.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/PersonalShare.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/personalContinuationAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/personalContinuationAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/personalContinuationWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPeers.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/auth/RpcAuthorization.personalData.test.ts apps/server/src/project/personalContinuationAccess.test.ts

### T-02 Create a retry-safe idle topic with portable history and attachments
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/PersonalContinuation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/PersonalContinuation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/personalContinuationAttachments.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/personalContinuationHistory.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.migration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/PersonalContinuation.test.ts apps/server/src/orchestration-v2/ContextHandoffService.test.ts apps/server/src/orchestration-v2/Orchestrator.migration.test.ts
- **Dependencies**: T-01

### T-03 Continue from the web machine control and thread menus without losing the draft
- AC: AC-01, AC-02, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/personalAssistant.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/personalAssistant.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/personalContinuation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/personalContinuation.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/threadMachine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/threadMachine.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadMachineComposerChip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/PersonalContinuationDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadActionMenu.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadActionMenu.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useThreadActionMenu.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/composerDraftStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/personalContinuation.test.ts apps/web/src/components/chat/threadMachine.test.ts apps/web/src/components/threadActionMenu.logic.test.ts
- **Dependencies**: T-02

### T-04 Provide the same choice and draft protection on iPhone
- AC: AC-01, AC-02, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AideLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/PersonalContinuation.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureOnePercy.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureHandoff.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ThreadActionsMenu.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ShowMenu.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/PersonalContinuationSheet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/PhoneHandoffTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/OnePercyUITests.swift | Test: cd repositories/anton-abyzov/specwithcode && swift test --package-path apps/ios/SWCKit --filter PhoneHandoffTests
- **Dependencies**: T-02
