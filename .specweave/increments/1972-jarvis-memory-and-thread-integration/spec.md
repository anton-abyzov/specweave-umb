# 1972 Jarvis memory and thread integration

## Problem

Persi Jarvis can answer local settings questions and start project work. It needs to resolve existing conversations and use authorized facts before asking again.

## Scope

Extend the unified entry from 1964 and desktop final requests. Keep native clicks, approval UI, account connections and preferences unchanged.

## Acceptance Criteria

- [ ] AC-01: A local answer uses relevant authorized assistant or project knowledge, including indexed Obsidian notes. Missing, stale, denied, conflicting and malicious records cannot trigger an action or disclose unrelated text. Home and recent current location remain distinct.
- [ ] AC-02: Typed and final spoken requests find and open projects or threads. Ambiguous destinations require clarification. Questions, replies and work use scoped approval-required turns and voice reports the matching result.
- [ ] AC-03: Partial speech, Stop, stale grants, unavailable access and cross-project matches cannot send a turn. Synthetic checks and independent review cover the boundaries.

## Approach

Parse explicit requests before planning. Resolve against visible project and thread state. Use existing knowledge search and project commands in the renderer. Keep private answers local. Revalidate at dispatch and cancel through the existing voice operation.

## Decisions

### Asked
- None.

### Defaulted
- Use indexed notes and bounded root-level location notes in approved Obsidian folders through the file service. Never scan a vault. Use saved home only as a labeled estimate for casual questions.

### Open
- None.

## Tasks

### T-01 Resolve facts and destinations
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisProject.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisProject.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/jarvisProject.test.ts

### T-02 Connect scoped context and conversation commands
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/jarvisScope.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectAgent.test.tsx

### T-03 Route final desktop requests and verify cancellation
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts
