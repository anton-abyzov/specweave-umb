# Explain Supervised access for remote Persi workers

## Problem

A worker sent by the personal assistant can show a team restriction when its sending machine supplied the limit.

## Scope

Trace saved modes and the remote launch path. Correct the access menu and notices across clients. Keep authorization, settings and explicit overrides intact.

## Acceptance Criteria

- [ ] AC-01 Compare manual, delegated and remote starts and record the limits of the incident evidence.
- [ ] AC-02 Both desktop pickers and notices distinguish the tighter carried ceiling from a local team limit, including on existing chats.
- [ ] AC-03 Mobile labels avoid false team attribution. Local restrictions and unlocked choices still work.

## Approach

Use the existing carried owner and ceiling, with local rules winning ties. Keep the wire format unchanged.

## Decisions

Preserve the single-hop assistant restriction introduced in 1727. Do not infer a policy type from an owner's display name.

## Tasks

### T-01 Trace and explain access limits

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/teamRules.ts, repositories/anton-abyzov/specwithcode/apps/web/src/teamRules/teamRulesView.ts, repositories/anton-abyzov/specwithcode/apps/web/src/teamRules/teamRulesView.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/CompactComposerControlsMenu.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/teamRules.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/teamRules.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/thread-settings-options.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TeamRules.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/TeamRulesTests.swift | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web test src/teamRules/teamRulesView.test.ts
