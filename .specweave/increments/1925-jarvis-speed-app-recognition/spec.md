# Jarvis requested speed and spoken app recognition

## Problem

Spoken speed instructions become part of app names. Misheard names such as Photo Boost can miss the intended app. Independent lookups can delay a requested launch.

## Scope

Use the fastest eligible plan tier for explicit requests, improve local command parsing and overlap independent name lookups. Keep shared foreground input in order. No new billing path or change to saved defaults.

## Acceptance Criteria

- [ ] AC-01: Explicit quick, faster, ultrafast and swarm instructions request the fastest allowed plan tier for this task. Ordinary requests, quoted content and negations preserve the saved selection.
- [ ] AC-02: Resolve spoken app variants against installed bundles, preserve exact names and ties, and keep urgent simple commands local.
- [ ] AC-03: A requested fast project launch overlaps independent app and project reads. Disk search stays conditional. UI effects retain their existing gates and order.

- [ ] AC-04: Explicit parallel requests can queue a reviewed slide or document task while Jarvis works in the foreground. Only a physical Send submits. Cancellation and stale requests cannot start work.
- [ ] AC-05: Explicit Guide watching samples a visible Photo Booth window serially, skips duplicate frames, stops on target change or budget, and never acts.

## Approach

Parse directives in the shared command grammar. Request Ultrafast through existing plan admission and model-specific fallback. Expand the installed-app alias table. Start independent read-only lookups together for explicit folder requests.

## Decisions

### Asked

- None.

### Defaulted

- Boost one request only. Keep a single foreground input owner. Never replay a previous action from a speed cue alone.

### Open

- None.

## Tasks

### T-01 Implement and verify speed and name resolution

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/instantCommands.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/appNames.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/openRequests.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/openApps.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentOpen.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentOpen.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/liveAgent.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/openApps.test.ts apps/desktop/src/liveAgent/liveAgentOpen.test.ts apps/server/src/liveAgent/liveAgent.test.ts

### T-02 Accelerate active requests without restarting their actions

- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protocol.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/instantCommands.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/liveAgent.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts apps/server/src/liveAgent/liveAgent.test.ts

### T-03 Coordinate foreground work, reviewed background tasks and visual guidance

- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveRequests.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts

### T-04 Guard questions and negations across speed directives

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/instantCommands.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/openRequests.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/openApps.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/openApps.test.ts

### T-05 Keep Guide on the shared display and normalize spoken requests

- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveRequests.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts
