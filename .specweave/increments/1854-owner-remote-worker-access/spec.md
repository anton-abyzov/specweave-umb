# Let owners change access on remote Persi workers

## Problem

The personal assistant sends a remote worker with a Supervised ceiling. The menu and dispatch layer enforce that launch restriction against the owner, even after the owner opens the chat directly.

## Scope

Separate the worker limit from real team rules. Support existing single-hop workers and fresh launches. Keep user identity checks, explicit policies, agent restrictions and approval semantics intact.

## Acceptance Criteria

- [ ] AC-01 An owner can explicitly raise a remote assistant worker to Full access or an intermediate mode. Opening a chat changes nothing.
- [ ] AC-02 The next turn uses the saved mode. Lowering restores the cap. Agents, missing provenance and unrelated carried rules cannot bypass restrictions.
- [ ] AC-03 Exercise legacy and new workers, genuine rules, ownership and the menu. Review, merge and request the urgent release.

## Approach

Keep the original sender policy separate from the effective worker ceiling. Use the destination's own grant record and authenticated person provenance for a direct mode change. Persist the new ceiling and mode together in the normal mode event.

## Tasks

### T-01 Allow explicit owner changes while retaining delegation limits

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/use-thread-outbox-drain.permissions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/remoteWorkers.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fakeStudioMcp.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/packages/contracts/src/teamRules.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/teamRules.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/TeamRulesCarried.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/teamRules/teamRulesView.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/teamRules.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/teamRules.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server test src/orchestration-v2/TeamRulesCarried.test.ts
