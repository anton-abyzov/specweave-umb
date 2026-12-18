# Add Claude support to Persi Jarvis

## Problem

A person with Anthropic API access cannot choose Anthropic directly for screen planning. The generic server and OpenRouter choices do not speak the native Messages protocol. A Claude Code sign-in does not establish authorization to send screenshots to Anthropic from another product.

## Scope

Offer a direct Claude planner in the Mac setup and settings. Keep the existing local action executor, speech routes, consent, confirmations and provider choices. Compare the current Freefall repository with official Anthropic guidance. Exclude credential import, subscription tunneling, unapproved spend, new execution tools and silent fallback.

## Acceptance Criteria

- [ ] AC-01: The comparison identifies the upstream revision, license, planner, credential source, model choice, action feedback and supported authentication contract.
- [ ] AC-02: A user can select an available image-capable Claude model in onboarding and settings, see where requests go and who bills them, save it and see the active choice after reopening.
- [ ] AC-03: Only explicit Anthropic API credentials reach the official endpoint. Switching provider or model, losing access or invalidating consent cannot disclose screenshots to a new recipient or silently fall back.
- [ ] AC-04: A screen and request produce a bounded Claude response. Only valid commands reach existing action checks. A subsequent step sees the action result. Stop, malformed replies, truncation and refusal remain safe.
- [ ] AC-05: The setup and runtime show useful recovery for authentication, unsupported models, service overload, rate and spending limits. Costs respect the existing session guard, including any separately selected check.
- [ ] AC-06: Existing providers still work. A controlled two-step run proves request, result and completion. A real authenticated run and real Mac interaction are identified separately when authorized.

## Approach

Inspect the public source without executing it. Record a clean-room contract. Implement a dedicated first-party Messages adapter with model discovery, provider-bound credentials and distinct recipient labels. Use the app's existing command parser, receipts, local policy, interruptions and confirmation paths. Exercise the real transport shape with deterministic responses and isolated private homes. Save headless and integration evidence privately. Apply the normal review, CI, merge and scheduled release process.

## Decisions

### Asked

- D-01 Use the existing subscription if supported. Never repurpose private credentials, change live auth, add paid fallback or weaken action safeguards.

### Defaulted

- D-02 Use a user-supplied Anthropic API key for the direct planner. Anthropic restricts routing third-party product requests through consumer subscription credentials. Keep the user's existing OpenRouter path available as its own choice.
- D-03 Implement original code and ship no upstream assets or code. Discovery checks access without uploading a screenshot.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Verify the Freefall and Anthropic contracts

- AC: AC-01 | Files: .specweave/increments/1942-jarvis-claude-planner/reports | Test: test -s .specweave/increments/1942-jarvis-claude-planner/reports/source-review.md

### T-02 Implement provider and planner contracts

- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent, repositories/anton-abyzov/specwithcode/packages/contracts/src, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent, repositories/anton-abyzov/specwithcode/apps/server/src/secretStore | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent packages/shared/src/liveAgent

### T-03 Show Claude in setup and settings

- AC: AC-02, AC-03, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/HandsWelcome.test.tsx apps/web/src/components/settings/LiveAgentSettings.test.tsx

### T-04 Verify the desktop loop and recovery

- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, .specweave/increments/1942-jarvis-claude-planner/reports/integration | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent
