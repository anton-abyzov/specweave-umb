# Give Live Control fast local feedback and interchangeable model selection

## Problem

The Mac pilot finds exact names, then waits for a generative model to understand even common paraphrases. A person has to copy and paste every question to another model. A slow provider must not delay local feedback, correction or Stop. A selection can never grant control.

## Scope

Build on 1874. Add low-latency local suggestions and a single bounded decision interface for the on-device model, a connected Jev option and alternative models. An explicit review is required for anything leaving the helper. Keep manual access to any subscription. No session recording, external continuous media, private vendor protocols, background paid calls or changes to credentials, sign-ins or billing. The first controller is macOS. The choice interface is independent of the operating system.

## Acceptance Criteria

- [ ] AC-01 An exact control name or supported single phrase resolves without a model or network. Speech can show a provisional local match. Only a final instruction can produce a proposal. A new request, edit or stop supersedes stale work.
- [ ] AC-02 On-device inference and alternative selectors propose one currently offered item or abstain. Duplicate labels, multiple actions, unrecognized IDs and invalid responses fail closed. User-reviewed manual questions remain available for arbitrary models.
- [ ] AC-03 Jev and at least one alternative engine use the same selection boundary. Show a provider and the exact request and standard labels first. Require an explicit one-time, direct user gesture before a hosted send. Keep hosted use off by default. Preserve provider policy and never retry or silently switch engines. Prove this offline with transports under test control.
- [ ] AC-04 Only the local desktop session can ask the server. Credentials stay on the server. No renderer, MCP or paired machine can choose or confirm a control. Validate bounded message size, consent binding, cancellation, timeout, settings changes and stale answers.
- [ ] AC-05 Preserve the pilot's window, identity, expiry, local physical confirmation, single-use action and remote exclusion checks. No decision service can issue an input action. Test disabled and hidden buttons during expiry and make no provider calls for partial speech.
- [ ] AC-06 Document local, connected and manual behavior, measure real local selection independently from the full action loop, test packaging and run the project verification and independent review. State what remains unmeasured. No paid probes.
- [ ] AC-07 Mac starts in a compact top-center capsule above the active app. Respect safe areas and multiple displays. Offer text entry and a direct microphone click. Show a distinct pointer, listening pill, mouse-down Stop and a separate measured slow-response chip. Do not take focus while listening.
- [ ] AC-08 Support bounded hands-free follow-ups on the same pinned Mac window. Make mic state explicit. A final transcript may replace a suggestion or stop, never grant a press or send. Pause before approvals. Cancel on timeout, takeover, input or focus change, lock, sleep, display change and parent death. Test the state changes and render both appearances without showing a window.
- [ ] AC-09 The Mac HUD can help with common Chrome toolbar controls. Restrict support to the stable signed browser in its standard location, never traverse web content or read address or tab fields, and support pointing only. Do not expand the pilot's press list.

## Approach

Local text normalization and a conservative phrase catalogue run inside the window helper. For partial speech, use only ephemeral standard names, never trigger a model or action. Continue to verify the actual AX identity on the final scan. The Mac owns consent. Use a private, framed request and reply channel distinct from the parent-liveness pipe. Electron's main process sends a constrained choice to its local authenticated service using the existing owner proof. No general RPC or model credential goes to Swift. The server checks policy, provider and fixed options, applies a deadline and returns at most one ID. Show only a suggestion. Preserve the pilot's Stop and press safety rules, including the 500 ms delay. Do not promote a network failure to a second billable request.

## Decisions

### Asked

- D-01 Anton requested the installed Skydive investigation and a fast, interchangeable multi-model selector with Jev, building on the Mac pilot in a separate increment. The clean-room report was saved before implementation.
- D-05 Anton supplied both the compact control and listening states. Implement the Mac HUD within this selector increment. The separate first pilot remains one utterance per click. The new compact mic explicitly starts a bounded local session. Preserve the pilot's one-shot mic in the expanded controls. Never expand action privileges because a HUD is above a browser.

### Defaulted

- D-02 The installed app is a reference for observable behavior only. A deterministic local pass and Apple's on-device model work independently of hosted credentials. Jev via the existing server client is an explicit hosted option.
- D-03 Keep any additional model endpoint opt-in, bounded and independent of coding or voice credentials. Local selection remains usable with no provider configuration. No full agent turn, arbitrary endpoint, tool call or paid setup is needed to test it.
- D-04 Test the connected path with synthetic responses and exercise the local model with non-personal examples. Speed claims cover only the measured stages.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Match common requests locally and show tentative speech matches
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveResolver.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/ResolverTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift | Test: bash native/live-control/tests/check.sh resolver

### T-02 Bound and verify each selection across model providers
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveSelection.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveSelection.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/apps/server/src/decisions/LiveSelection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/decisions/LiveSelection.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/decisions/DecisionModel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/decisions/jevClient.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveSelection.test.ts apps/server/src/decisions/LiveSelection.test.ts

### T-03 Connect one request through the local desktop session only
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/decisions/LiveSelectionHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/decisions/LiveSelectionHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/main.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLooseFileGrant.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLiveSelection.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLiveSelection.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveSelectionPipe.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveSelectionPipe.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/decisions/LiveSelectionHttp.test.ts apps/desktop/src/window/LiveSelectionPipe.test.ts apps/desktop/src/window/LiveControl.test.ts

### T-04 Wire the reviewed native question to the selected model
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveResolver.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveSelection.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveOverlay.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/SelectionTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh, repositories/anton-abyzov/specwithcode/scripts/lib/mac-live-control.ts | Test: bash native/live-control/tests/check.sh all

### T-06 Add the compact Mac HUD and bounded voice workflow
- AC: AC-01, AC-03, AC-05, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveHUD.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveSpeech.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveOverlay.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/HUDTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh, repositories/anton-abyzov/specwithcode/scripts/lib/mac-live-control.ts | Test: bash native/live-control/tests/check.sh hud

### T-07 Restrict browser help to local toolbar guidance on Mac
- AC: AC-01, AC-05, AC-09 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveAccess.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AccessTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveResolver.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/ResolverTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveHUD.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/HUDTests.swift, repositories/anton-abyzov/specwithcode/packages/shared/src/liveSelection.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveSelection.test.ts | Test: bash native/live-control/tests/check.sh access

### T-05 Verify performance, safety boundaries and packaging and document use
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLiveSelection.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLiveSelection.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.test.ts, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveHUD.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/HUDTests.swift, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/native/live-control/tests/SelectionBench.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh, .specweave/increments/1878-live-control-model-selection/reports/ | Test: bash native/live-control/tests/check.sh all

### T-08 Verify the microphone boundaries and the complete suggestion path
- AC: AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/native/live-control/tests/GeneratedAudio.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveHUD.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveSpeech.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/HUDTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/ResolverTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/SelectionTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.test.ts, repositories/anton-abyzov/specwithcode/scripts/lib/mac-live-control.ts, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, .specweave/increments/1878-live-control-model-selection/reports/ | Test: bash native/live-control/tests/check.sh all

Check development and packaged privacy metadata and the hardened runtime entitlement. Do not start a microphone without a physical mic click. Account for permission prompts separately from actual voice time. Make the takeover and Stop behavior explicit. Rebuild the Swift round-trip fixture from tracked production code, check the returned ID and counters, and name the untested boundaries.

### T-09 Resolve the independent review findings for the HUD and selection
- AC: AC-02, AC-03, AC-04, AC-05, AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveHUD.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveAccess.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/HUDTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AccessTests.swift, repositories/anton-abyzov/specwithcode/apps/server/src/decisions/LiveSelection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/decisions/LiveSelection.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/teamRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/teamRules.test.ts, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: bash native/live-control/tests/check.sh all

Reset the response timer per request, resolve a unique focused window in the presence of inspectors, handle a surrounding newline in a local model answer, and recognize the configured selection drivers in Team Rules. Preserve the one-time consent boundary and test the new cases.

### T-10 Keep nested Chrome toolbar groups in the bounded scan
- AC: AC-05, AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveAccess.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AccessTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift | Test: bash native/live-control/tests/check.sh all

Exercise a saturated queue with a toolbar inside the foreground window and nested groups inside that toolbar. Preserve priority and the existing limits without treating queue position as authority to read a label or press a control. Ignore a late microphone-finished callback on an expired request.
