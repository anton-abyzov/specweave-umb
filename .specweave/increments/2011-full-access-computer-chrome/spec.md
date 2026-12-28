# 2011 Full access for computer use and Chrome

## Problem
The provider instructions tell agents to request app access before driving a Mac. Computer handlers also call AccessGate.ensureAccess. Chrome discovers local and authorized peer profiles separately. The composer needs to distinguish permission to act from actual tool availability.

## Scope
Trace Claude, Codex, Copilot, Gemini CLI and Antigravity from provider launch through MCP discovery and dispatch. Cover machine capability, app grants, OS permission state, Mac lock state and Chrome pairing.

## Decisions
- Selecting Full access authorizes ordinary computer and paired Chrome operations for that thread on its authorized execution machine. Resolve the effective mode from trusted thread state for each call. Never persist implicit app grants or infer a peer-machine grant.
- Preserve the elevated-access card for other modes and unrelated scopes. Full Disk Access, Screen Recording, Accessibility, System Settings, Keychain Access, Passwords, password managers, simulators, mirroring and screen-sharing windows remain owner-controlled or ask on a card even under Full access. Guide the owner to the responsible machine and pane.
- Keep the remote-desktop switch and device control grants independent. A locked Mac blocks control. The owner types sign-in fields (enforced via macOS secure keyboard entry, Accessibility secure-field checks, and Chrome `chrome_type`/`chrome_press` secret-field guards; `chrome_evaluate` and payments, public posts and deletions remain governed by tool/provider instructions and existing cloud-delete cards).
- Use the Persi Browser extension for signed-in Chrome. Show pairing instructions when no reachable profile is paired.

## Acceptance Criteria
- [x] AC-01 All five providers expose and can dispatch both tool families on supported configurations, or report a specific platform or provider limitation.
- [x] AC-02 Full access suppresses redundant app cards. Downgrades, ordinary modes, sensitive actions, unrelated requests and cross-machine grants retain their checks.
- [x] AC-03 The thread shows availability and the reason for any restriction, with machine-specific macOS pane links and Chrome pairing guidance.
- [x] AC-04 Record before/after provider evidence, run regression checks and cross-family adversarial review, and merge after required CI passes.

## Approach
Trace MCP transport and provider configuration first. Compare request_access and direct dispatch at their shared authorization boundary. Derive UI readiness from the execution machine. Test dispatch as well as discovery and use headless browser checks only.

## Tasks
### T-01 Trace providers and implement Full access dispatch
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp, repositories/anton-abyzov/specwithcode/apps/server/src/access, repositories/anton-abyzov/specwithcode/apps/server/src/provider, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/computerUse.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protectedApps.ts | Test: Run the affected MCP handler, access, browserExtension, desktop computerUse and provider suites.

### T-02 Show tool readiness in the thread
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src, repositories/anton-abyzov/specwithcode/apps/web/tests/tool-readiness, repositories/anton-abyzov/specwithcode/packages/contracts/src, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectWorkspace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/computerUse, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: Exercise supported, unavailable, unpaired and OS permission states in the composer and headless fixture.

### T-03 Verify behavior and record review
- AC: AC-04 | Files: .specweave/increments/2011-full-access-computer-chrome/reports | Test: specweave verify 2011-full-access-computer-chrome
