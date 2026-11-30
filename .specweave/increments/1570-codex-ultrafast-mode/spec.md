# 1570 Support Codex Ultrafast mode in SpecWithCode

## Problem
The native Codex speed menu depends on the selected model and sign-in. The app already understands the Ultrafast wire value, but track rows lack a speed control and the picker can leave an unavailable speed unexplained.

## Scope
Codex speed discovery, thread and track choices, delegated launches, managed subscription compatibility, regression tests and a real streaming benchmark. Release ownership stays with the 1.1 release thread.

## Acceptance Criteria
- [ ] AC-01: Thread choices reflect the provider catalog and explain unavailable Ultrafast. Native Fast and managed sign-in restrictions continue to work.
- [ ] AC-02: A Codex track row can save and restore an offered speed alongside effort. Unsupported Ultrafast is identifiable.
- [ ] AC-03: A delegated Codex launch uses the requested or saved supported tier and cannot silently claim an unsupported Ultrafast turn.
- [ ] AC-05: Managed subscription launches avoid Codex native agent-message items and retain app-owned delegation.
- [ ] AC-04: Record model, tier fields, speed and usage evidence, first visible token and completion times. Record provider limitations and actual implementation-thread tier.
- [ ] AC-06: A managed Codex thread with paginated history whose history holds native subagent messages recovers on its next message: the poisoned turns are reverted and the model gets a recap. A healthy thread costs one small read per message, plus one history-mode read per session. Legacy-history threads are left alone, because Codex 0.172.0 cannot revert them; every thread poisoned on November 30, 2026 is paginated.
- [ ] AC-07: The composer's options menu shows a Speed section on every Codex model whose catalog lists faster tiers. Tiers the sign-in cannot use appear disabled with the reason and the fix, and are never saved or sent.

## Approach
Use app-server model/list for model and sign-in capabilities. Reuse the app’s serviceTier selection, its existing turn/start forwarding and managed-account restrictions. Verify the live CLI separately from the app UI. Compare identical prompts with a monotonic timer.

## Decisions
### Owner-directed (November 30, 2026)
- The root-cause fix for the subscription-sharing error comes before Ultrafast. Recovery covers threads already poisoned.
- Speed is a visible section of the composer menu, per model from the catalog. Where the sign-in cannot use a tier it is shown disabled with the reason and the fix.

### Defaulted
- Trust a model's advertised tiers. Report unsupported comparisons explicitly and benchmark an eligible model for positive evidence.

## Tasks

### T-01 Describe supported Codex tiers in the thread picker
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexProvider.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsSpeed.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsPicker.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/composerProviderState.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/CodexSpeedAvailability.tsx, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/README.md | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/CodexProvider.test.ts

### T-02 Choose Codex speed on track rows
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/TrackCodexSpeed.tsx | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx

### T-03 Preserve supported speed on delegated launches
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTracks.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/codexSpeed.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTracks.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectDelegation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TrackRowUltracode.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts

### T-04 Verify the live protocol and measure performance
- AC: AC-04 | Files: .specweave/increments/1570-codex-ultrafast-mode/reports/benchmark.json, .specweave/increments/1570-codex-ultrafast-mode/reports/benchmark.py | Test: python3 -m json.tool .specweave/increments/1570-codex-ultrafast-mode/reports/benchmark.json

### T-05 Keep native agent messages off managed subscriptions
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexManagedRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexManagedRuntime.test.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/CodexManagedRuntime.test.ts

### T-06 Recover managed threads poisoned by native subagent messages
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexSharedHistoryRepair.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexSharedHistoryRepair.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexSharedHistoryRepair.fixture.json, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, .specweave/increments/1570-codex-ultrafast-mode/reports/cause | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/CodexSharedHistoryRepair.test.ts

### T-07 Show Speed on managed sign-ins, disabled with the reason and the fix
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/model.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexManagedSpeed.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexManagedSpeed.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexManagedProvider.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/CodexSpeedAvailability.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/TrackCodexSpeed.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/codex-speed | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/CodexManagedSpeed.test.ts
