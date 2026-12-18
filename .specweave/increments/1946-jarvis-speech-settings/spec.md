# Give Persi Jarvis its own settings and optional GPT-Live Transcribe

## Problem

Jarvis is buried under Models and Tracks. Speech recognition on this Mac is the only visible choice. The earlier cloud experiment left a verified transport behind a switch and the welcome flow cannot explain or record audio consent.

## Scope

Give Jarvis a dedicated Settings destination and expose speech input separately from the planner and spoken replies. Cover the Mac, desktop, shared contract, server and web app. Preserve the first-mic and planner work owned by 1884 and 1942. Exclude private history, changes to account or billing settings, live microphone use, paid tests and changes to the general dictation service.

## Acceptance Criteria

- [ ] AC-01: The left Settings menu, search, existing menu actions and old Models links open Jarvis with the right scope and requested section. Other model links still work. Remote targets cannot control this Mac.
- [ ] AC-02: Apple speech stays the default. Selecting OpenAI shows the audio recipient, separate API key billing, price and spend cap limits before consent, without changing the planner or reply choice. Users can return to the Mac.
- [ ] AC-03: The selection persists. Both setup and Settings require explicit audio consent before a cloud request. A prior screen grant cannot authorize audio. Local practice never sends audio to OpenAI.
- [ ] AC-04: Final transcripts can drive commands, partial input cannot. Stop, restart, a missing key and provider failure preserve a usable local path without duplicate actions. Technical name hints include Cloudflare and do not expand dictated text into commands.
- [ ] AC-05: The command bar and voice practice show five purple and gold bars. Motion follows listening and speaking, stops at idle and stays still with reduced motion. The pointer remains recognizable at small sizes.
- [ ] AC-06: Onboarding offers supported steps for opening a release page, scrolling and pointing. A second example uses only a visible fictional message. There is no implied send or private mail access.

## Approach

Use the current Settings route registry, a machine-scoped page and a redirect retaining old anchors. Move the existing controls intact. Reuse the transcription-only WebSocket, the server's temporary key service, local fallback and final transcript gate from 1884. Bind disclosures and consent to the same saved speech choice throughout setup. Compare the public OpenAI and Wispr Flow guidance with the existing native hint list. Verify with a private test home, fake transports, a headless browser fixture and focused builds.

Match the homepage reference in the app only. Use the native bar’s listening and reply state and the practice check’s actual events. Verify offscreen renders and headless fixtures. Prove example steps with the real command loop and simulated screens and record what still requires live verification.

## Decisions

### Asked
- Anton requested a dedicated entry and optional GPT-Live Transcribe despite longer final latency.
### Defaulted
- Use a short curated list of spelling hints. No history import, global rewriting or automatic cloud enrollment. Keep unmeasured real speech accuracy explicit.
### Open
- none

## Tasks

### T-01 Give Jarvis its own Settings destination
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes, repositories/anton-abyzov/specwithcode/apps/web/src/routeTree.gen.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar, repositories/anton-abyzov/specwithcode/apps/web/src/components/AppSidebarLayout.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib, repositories/anton-abyzov/specwithcode/apps/server/src/mcp | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/settingsEntryScope.test.ts apps/web/src/components/settings/settingsSearch.test.ts apps/web/src/components/sidebar/SidebarHands.test.tsx

### T-02 Expose and verify audio consent, recognition and vocabulary
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/tests/jarvis-speech, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent, repositories/anton-abyzov/specwithcode/native/live-control, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/HandsWelcome.test.tsx apps/web/src/components/settings/LiveAgentSettings.test.tsx apps/server/src/liveAgent/liveAgent.test.ts apps/desktop/src/liveAgent/liveAgent.test.ts && bash native/live-control/tests/check.sh cloudspeech

### T-03 Align the shared Settings menu with navigation
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/settingsMenu.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/settingsMenu.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/settingsMenu.test.ts apps/web/src/components/settings/settingsMenu.sync.test.ts

### T-04 Align speech activity and examples with the public reference
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar, repositories/anton-abyzov/specwithcode/apps/web/src/styles, repositories/anton-abyzov/specwithcode/apps/web/tests, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: bash native/live-control/tests/check.sh render-companion "$(mktemp -d)" && node node_modules/vite-plus/bin/vp test run apps/web/src/components/sidebar/SidebarHands.test.tsx apps/desktop/src/liveAgent/liveAgent.test.ts

### T-05 Keep the full Jarvis menu within the existing provider prompt limits
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts | Test: node node_modules/vite-plus/bin/vp test run --exclude 'repositories/**' apps/server/src/mcp/promptSize.test.ts apps/server/src/provider/StudioOrchestrationInstructions.test.ts && node scripts/prompt-size.ts --check

### T-06 Address speech disclosure and renewal findings from the independent review
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/native/live-control/LiveCompanion.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AgentTests.swift | Test: node node_modules/vite-plus/bin/vp test run --exclude 'repositories/**' apps/desktop/src/liveAgent/liveAgent.test.ts apps/web/src/components/settings/askPersiSummary.test.ts && bash native/live-control/tests/check.sh agent

### T-07 Keep the three speech options and spoken reply controls visible at 960 by 700
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/verify.mjs | Test: node node_modules/vite-plus/bin/vp test run --exclude 'repositories/**' apps/web/src/components/settings/HandsWelcome.test.tsx && HANDS_ONLY=light,960 node apps/web/tests/hands-welcome/verify.mjs "$site" "$evidence"

### T-08 Clarify audio sharing and renewal notices and fit a shared screen and speech provider
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/native/live-control/LiveCompanion.swift | Test: node node_modules/vite-plus/bin/vp test run --exclude 'repositories/**' apps/desktop/src/liveAgent/liveAgent.test.ts && bash native/live-control/tests/check.sh render-companion "$(mktemp -d)" && bash native/live-control/tests/check.sh agent

### T-09 Keep the second Hear permission reachable by keyboard
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiAccess.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/verify.mjs | Test: node node_modules/vite-plus/bin/vp test run --exclude 'repositories/**' apps/web/src/components/settings/HandsWelcome.test.tsx && HANDS_ONLY=light,960 node apps/web/tests/hands-welcome/verify.mjs "$site" "$evidence"

### T-10 Explain when speech retries end even if the first connection never succeeded
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts | Test: node node_modules/vite-plus/bin/vp test run --exclude 'repositories/**' apps/desktop/src/liveAgent/liveAgent.test.ts
