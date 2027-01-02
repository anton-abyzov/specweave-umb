# Grok 5 Beta shows and runs correctly in Grok Build

## Problem

Grok 5 Beta (`grok-5-beta`) is in closed beta since December 31, 2026. Accounts admitted to it see it in the Grok CLI. Persi discovers Grok Build models from the CLI, so the model lists by itself, with three faults:

- When the ACP probe fails, the name comes from the slug and reads "Grok 5 beta".
- The custom-model effort preset for Grok stops at Extra High. Grok 5 Beta takes low, medium, high and max.
- The effort chosen in chat never reaches Grok. Persi stores `reasoningEffort`; the live session lists `reasoning_effort` (category `thought_level`), so `configureAcpOptions` skips it, and the chat adapter never passes it to `applyGrokAcpModelSelection`. Confirmed on m4 on January 1, 2027 with `grok agent stdio` 2.0.31 and grok-4.6, without sending a prompt: `reasoningEffort` is refused ("unknown config option"), while `session/set_model` with `_meta.reasoningEffort` applies and reads back.

## Scope

In: the fallback name, the effort preset, effort delivery in Grok chats, a mock ACP fixture with Grok 5 Beta, tests for the label in the picker and badge.

Out: a live Grok 5 turn (the m4 account is not admitted), Grok's Speed option, the `cursor` driver's own catalog, releases.

## Acceptance Criteria

- [x] AC-01: With only `grok models` text, `grok-5-beta` reads "Grok 5 Beta"; grok-4.7, grok-4.6, grok-build, composer-2.5 and the other vendors' names read as before.
- [x] AC-02: The Grok effort preset offers Max. A model copied from discovered options without Extra High does not offer Extra High.
- [x] AC-03: The effort chosen in a Grok chat reaches the live session at start and when it changes, including together with a model switch. An effort the model refuses does not fail the chat.
- [x] AC-04: A Grok account that lists `grok-5-beta` gets a provider snapshot with "Grok 5 Beta", efforts low, medium, high and max, and the Grok mark.
- [x] AC-05: The picker and the badge read "Grok Build · Grok 5 Beta".

## Approach

`GrokProvider.ts` title-cases the words of `grok-*` slugs only. `customModelEditor.logic.ts` gives Grok its own choices. `GrokAdapterV2.ts` passes the stored effort to `applyGrokAcpModelSelection`, which sends model and effort in one `session/set_model`. One request avoids a race: the new model's option list arrives in a later notification, so setting `reasoning_effort` separately could check `max` against the previous model's list. A refused effort is retried without it and logged. The flavor tells the shared ACP code that `reasoningEffort` is already applied, so it does not log it as unsupported.

Rejected: renaming the stored option to `reasoning_effort` (it would orphan saved choices) and mapping ids in `configureAcpOptions` (the race above).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Title-case every word of a `grok-*` slug, not only beta, fast and mini, so "Grok Code Fast 2" is not half-capitalized.
### Open
- none

## Tasks

### T-01 Names, effort preset and labels
- AC: AC-01, AC-02, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/GrokProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/GrokProvider.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/customModelEditor.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/customModelEditor.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ModelBadge.test.tsx] | Test: the named test files

### T-02 Chosen effort reaches the Grok session
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GrokAcpSupport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GrokAcpSupport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/GrokAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/GrokAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/scripts/acp-mock-agent.ts] | Test: GrokAdapterV2.test.ts and GrokAcpSupport.test.ts

### T-03 Grok 5 Beta in the mock agent and snapshot
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/scripts/acp-mock-agent.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/GrokProvider.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderLogo.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ModelBadge.test.tsx] | Test: GrokProvider.test.ts
