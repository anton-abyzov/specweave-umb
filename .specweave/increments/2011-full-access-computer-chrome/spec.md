# 1715 Full access for computer use and Chrome

## Problem
The provider instructions tell agents to request app access before driving a Mac. Computer handlers also call AccessGate.ensureAccess. Chrome discovers local and authorized peer profiles separately. The composer needs to distinguish permission to act from actual tool availability.

## Scope
Trace Claude, Codex, Copilot, Gemini CLI and Antigravity from provider launch through MCP discovery and dispatch. Cover machine capability, app grants, OS permission state, Mac lock state and Chrome pairing.

## Decisions
- Selecting Full access authorizes ordinary computer and paired Chrome operations for that thread on its authorized execution machine. Resolve the effective mode from trusted thread state for each call. Never persist implicit app grants or infer a peer-machine grant.
- Preserve the elevated-access card for other modes and unrelated scopes. Full Disk Access, Screen Recording and Accessibility remain owner-controlled macOS settings. Guide the owner to the responsible machine and pane.
- Keep the remote-desktop switch and device control grants independent. A locked Mac blocks control. The owner types sign-in fields. Money, public posts and deletions still require confirmation.
- Use the SpecWithCode extension for signed-in Chrome. Show pairing instructions when no reachable profile is paired.

## Acceptance Criteria
- [ ] AC-01 All five providers expose and can dispatch both tool families on supported configurations, or report a specific platform or provider limitation.
- [ ] AC-02 Full access suppresses redundant app cards. Downgrades, ordinary modes, sensitive actions, unrelated requests and cross-machine grants retain their checks.
- [ ] AC-03 The thread shows availability and the reason for any restriction, with machine-specific macOS pane links and Chrome pairing guidance.
- [ ] AC-04 Record before/after provider evidence, run regression checks and Gemini review, and merge after required CI passes.

## Approach
Trace MCP transport and provider configuration first. Compare request_access and direct dispatch at their shared authorization boundary. Derive UI readiness from the execution machine. Test dispatch as well as discovery and use headless browser checks only.

## Tasks
### T-01 Trace providers and implement Full access dispatch
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp, repositories/anton-abyzov/specwithcode/apps/server/src/access, repositories/anton-abyzov/specwithcode/apps/server/src/provider | Test: Run the affected MCP handler, access and provider suites.

### T-02 Show tool readiness in the thread
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src, repositories/anton-abyzov/specwithcode/packages/contracts/src | Test: Exercise supported, unavailable, unpaired and OS permission states in the composer.

### T-03 Verify behavior and record review
- AC: AC-04 | Files: .specweave/increments/2011-full-access-computer-chrome/reports | Test: specweave verify 2011-full-access-computer-chrome
