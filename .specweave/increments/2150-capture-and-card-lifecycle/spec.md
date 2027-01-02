# 2150 Finish authorized shots and retire settled chat questions

## Problem

A temporary recording login was revoked while follow-up shots in the same assignment were outstanding. After the owner answered the replacement question in chat and the agent reported completion, the old card could still submit a second answer. Filtering a card out of a list leaves its stored request actionable.

## Scope

In scope are agent-operated temporary capture, a bounded helper for scripted recordings, accurate self-control guidance, and durable retirement of the sole settled message question. Exclude new permissions, client login changes, desktop control, publication, general approval routing and changes to existing film assets.

## Acceptance Criteria

- [ ] AC-01: Recording instructions and a scripted capture loop reconcile outstanding authorized shots before cleanup, without waiting for future work or silently adding scope.
- [ ] AC-02: Completion, Stop, expiry, failure and changed scope revoke the temporary session once. The workflow keeps explicit new-login consent and refuses targeted self-capture.
- [ ] AC-03: After a direct human answer to one eligible chat question and a completed report explicitly resolving the decision, a second submission cannot start a turn or record permission. The request, node and item settle together.
- [ ] AC-04: Agent wakes, unrelated messages, interrupted work, ambiguous cards, new requests and structured approvals retain their own handling. A real card response wins over stale cleanup.

## Approach

Use the shared agent recording instructions and a bounded helper with injected capture, pending-shot and revoke callbacks. The app has no general-purpose film session manager. Keep session creation outside the helper. In the server write transaction, expire only the eligible message request at a successful run checkpoint. Use existing artifact settlement and keep the original chat reply. Test with synthetic provider and capture fixtures, including replay and late answers.

## Decisions

### Asked

- No real sessions, no permission changes, no merge or deployment.

### Defaulted

- Do not translate free text into an authorization. Retire stale questions only on corroborated completion. No historical mutation.

### Open

- none

## Tasks

### T-01 Bound the authorized capture workflow
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/requestAccess.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/scripts/computer-use/capture-shots.mjs, repositories/anton-abyzov/specwithcode/scripts/computer-use/capture-shots.test.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run scripts/computer-use/capture-shots.test.mjs

### T-02 Retire a settled chat card without recording a grant
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/EventSink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/settledChatQuestion.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts

### T-03 Preserve recording errors and scope repository guidance
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/scripts/computer-use/capture-shots.mjs, repositories/anton-abyzov/specwithcode/scripts/computer-use/capture-shots.test.mjs | Test: cd repositories/anton-abyzov/specwithcode/scripts && node ../node_modules/vite-plus/bin/vp test run --config ../vite.config.ts --dir . computer-use/capture-shots.test.mjs

### T-04 Keep late submission guards separate from Stop
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/EventSink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts

### T-05 Recognize a bold closing resolution without relaxing approval checks
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/settledChatQuestion.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.questionAnswers.test.ts

### T-06 Reject malformed shot lists before capture and preserve cleanup
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/computer-use/capture-shots.mjs, repositories/anton-abyzov/specwithcode/scripts/computer-use/capture-shots.test.mjs | Test: cd repositories/anton-abyzov/specwithcode/scripts && node ../node_modules/vite-plus/bin/vp test run --config ../vite.config.ts --dir . computer-use/capture-shots.test.mjs
