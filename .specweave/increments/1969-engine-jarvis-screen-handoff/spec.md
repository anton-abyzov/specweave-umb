# 1969 Engine-to-Jarvis handoff

## Problem

After a worker lists steps across several tabs, the person needs to see the next control and know what belongs there. A repeated checklist leaves them searching and a guessed click can change an account.

## Scope

Use the current conversation and the unified Persi Jarvis route. Guide a person on the named machine through a paired Chrome profile. Keep native app help on its existing Jarvis and permission paths. No credentials, payment details, submissions, purchases, account changes, new model calls or live desktop testing.

## Acceptance Criteria

- [ ] AC-01: A direct request such as “Where exactly, and what to enter? Just show me.” after multi-tab instructions routes the next step to Jarvis with the prior handoff. Manual handoffs offer help without taking focus. Quotes, negations, tool output and unrelated work do not trigger it.
- [ ] AC-02: The selected paired machine, profile, tab and unique visible control are verified. The correct window comes forward with one brief, dismissible Jarvis cue. The person performs the step and asks for the next.
- [ ] AC-03: Missing, ambiguous, changed, private, disallowed and foreign targets fail safely. No guide action clicks, types, reads field values, submits or accepts an account or payment action. Existing team, thread, peer, sign-in and Stop boundaries hold.

## Approach

Recognize the person's current turn before composing provider context. Keep local Jarvis commands first. Ground a guide request in the previous conversation and expose one point-only operation via the paired Chrome toolkit. Require an explicit machine, exact profile and current tab identity. Resolve the live control in isolation, recheck it and render Jarvis ink with no input events. Exercise real headless Chromium pages and fake paired machines.

## Decisions

### Defaulted

- D-01: Reuse the signed-in browser relay and shared Guide ink for web steps. No new screen capture, microphone or separate model session.
- D-02: Keep private values out of the cue. Give only known nonsecret setup instructions in chat. Refuse guesses and wait for the person between steps.

### Open

- none

## Tasks

### T-01 Route requests from conversation into Jarvis Guide
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisAssistant.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/jarvisHandoff.test.ts packages/shared/src/liveAgent/jarvisAssistant.test.ts

### T-02 Verify and point to one control on the paired machine
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/browserExtension.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/chromeTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.browser.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/browserExtension/jarvisGuide.browser.test.ts apps/server/src/mcp/promptSize.test.ts

### T-03 Keep forwarded requests with their worker and document Guide

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/chromeTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.browser.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisAssistant.ts, repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/jarvisHandoff.test.ts apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/browserExtension/jarvisGuide.browser.test.ts

### T-04 Verify focus and dismissal through the extension and allow safe corrections

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/chromeTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.browser.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.extension.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/browserExtension.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/relayHub.ts, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/relayConnection.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/test/extension.test.js, repositories/anton-abyzov/specwithcode/apps/chrome-extension/src/background.js, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/fakeChrome.testkit.ts, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/tools.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/jarvisHandoff.test.ts apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/browserExtension/jarvisGuide.browser.test.ts apps/server/src/browserExtension/jarvisGuide.extension.test.ts

### T-05 Resolve worker choices and public control labels from review

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.browser.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.extension.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/chromeTools.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/studioMcpToolPresentation.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/studioMcpToolPresentation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/workerFollowUp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/jarvisHandoff.test.ts apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/browserExtension/jarvisGuide.browser.test.ts packages/shared/src/studioMcpToolPresentation.test.ts

### T-06 Distinguish lost focus from a missing control and require a manual handoff

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.browser.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.extension.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/chromeTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/relayHub.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/browserExtension.ts, repositories/anton-abyzov/specwithcode/README.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/jarvisHandoff.test.ts apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/browserExtension/jarvisGuide.browser.test.ts apps/server/src/browserExtension/jarvisGuide.extension.test.ts

### T-07 Return while the marker is visible and verify worker and profile corrections

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/chromeTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.browser.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/jarvisGuide.extension.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/jarvisHandoff.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/jarvisHandoff.test.ts apps/server/src/mcp/toolkits/chrome/handlers.test.ts apps/server/src/browserExtension/jarvisGuide.browser.test.ts apps/server/src/browserExtension/jarvisGuide.extension.test.ts
