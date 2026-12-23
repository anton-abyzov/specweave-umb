# Fast mode offered wherever Claude supports it, with honest billing

## Problem

Anton opened the options menu of an Opus 5.6 thread on m3 on December 23, 2026 and found no Fast mode.

Cause: Anthropic does not offer Fast mode for Opus 5.6 on subscriptions or its own API (only on Google Cloud). Claude Code 2.1.355, the copy Persi runs, omits `supportsFastMode` for Opus 5.6 and starts with `fast_mode_state: off` even with `fastMode: true`. It reports support for Fable 5.2, Opus 5.5, Opus 5 and Opus 4.8. So hiding the switch on Opus 5.6 is correct.

The audit of `origin/main` found what is wrong around it:

- Opus 4.7, 4.6 and 4.5 show a Fast switch the CLI does not offer: an omitted `supportsFastMode` leaves the manifest's entry in place. Opus 4.8 shows one too, although Anthropic removed its Fast mode on November 30, 2026 and rejects the requests.
- The switch says "Up to 2.5x faster at a higher cost per token". On subscriptions Fast bills usage credits only, never the plan's included usage, and no surface says so. The model picker shows even that line only on hover, and the project models popover not at all.
- Track rows have no Claude Fast control, and a saved one is ignored at launch.
- Moving from a Codex Fast or Ultrafast tier (plan usage) to a Claude model with Fast turns Claude Fast on (usage credits) with no choice and no notice.
- One-shot text generation (titles, commit messages) never sends `fastMode: false`, so a personal `~/.claude/settings.json` value can bill it.

## Scope

In: which Claude models offer Fast, its billing text, the model picker, project popover and custom-model preset text, a Fast control on Claude track rows that launches honour, the carry between providers, and text generation.

Out: a Fast switch on Opus 5.6 while Anthropic does not offer it; Copilot and Gemini (no mechanism, see 1666); a guard on agents that name `fastMode: true` themselves; routine badges; native iOS and Android code (both render the server's option and text).

## Acceptance Criteria

- [ ] AC-01: With the live CLI's model rows, Fast mode is offered on Fable 5.2, Opus 5.5 and Opus 5, and on no other Claude model, Opus 5.6, 4.8, 4.7, 4.6 and 4.5 included. A model a later CLI reports as supported gets it with no app change.
- [ ] AC-02: Every place that offers Claude Fast says in visible text that it is billed per token to usage credits and not to the plan: traits menu, model picker, project models popover, track row and custom models.
- [ ] AC-03: A Daily, Complex or Review track row on a Claude model with Fast has a Fast control, off by default. A launch from that row runs with Fast only when it is on, and a row on a model without Fast shows no control and sends nothing.
- [ ] AC-04: Changing from any Codex speed to a Claude model leaves Claude Fast off and says it was not carried. A Fast choice made on one Claude model still carries to another that supports it, and Claude Fast still maps to Codex Fast.
- [ ] AC-05: Thread turns and text generation send an explicit `fastMode: false` unless the selection turned it on.

## Approach

1. `ClaudeNativeModels.ts`: once any row of a probe reports `supportsFastMode`, an omitted value on another row means no. A short retired list removes Fast from Opus 4.8 whatever the CLI says. `model-manifest.json` drops Fast from the 4.8, 4.7, 4.6 and 4.5 profiles, with a new `updatedAt`.
2. `CLAUDE_FAST_MODE_DESCRIPTION` names the billing. The wording must also hold for API-key accounts.
3. The carry leaves `fastMode` off when Fast came from another provider kind (Codex or Cursor), and says "Fast starts off" rather than "doesn't offer". Held options follow the same rule.
4. A shared `claudeFastMode.ts` applies a row's Fast at the three places that apply its Codex speed. `TrackClaudeFast.tsx` sits beside `TrackCodexSpeed.tsx`.

Rejected: a disabled Fast row on Opus 5.6 (the task asks to hide it where unsupported), and forcing the switch on (the CLI ignores it).

Risk: older CLIs that report no `supportsFastMode` on any row keep the manifest's list.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Fast stays off everywhere until a person turns it on.
- D-03 A routine never takes Fast from a track row, because it runs unattended on the plan.
- D-04 A limit fallback, the usage-limit card, a learned preference, or a routine made without a named model never turns Claude Fast on. A worker gets it only from its track row, from the request, or by staying on its parent's model.
- D-05 A machine that cannot read its model list drops an inherited `fastMode` for every provider, Cursor included, because off is the safe side.
- D-02 Claude Fast carries between Claude models, because the person already chose credit billing.
### Open
- none

## Tasks

### T-01 Offer Fast only where the CLI does, and name its billing
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeNativeModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeNativeModels.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeModelCatalog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeModelCatalog.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/model-manifest.json, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeProvider.ts, repositories/anton-abyzov/specwithcode/docs/internals/model-manifest.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/ClaudeNativeModels.test.ts apps/server/src/provider/ClaudeModelCatalog.test.ts

### T-02 Never turn Claude Fast on from another provider's speed
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelOptionCarry.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelOptionCarry.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/ClaudeTextGeneration.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/ClaudeTextGeneration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectModelCarry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectModelCarry.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectDefaultsSettings.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/modelOptionCarry.test.ts apps/server/src/textGeneration/ClaudeTextGeneration.test.ts

### T-03 Fast on Claude track rows, honoured at launch
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/claudeFastMode.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/claudeFastMode.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/packages/shared/src/codexSpeed.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TrackRowUltracode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRouting.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/model-tracks, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTracks.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/TrackClaudeFast.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.trackUltracode.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/routineTemplates.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/routineTemplates.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TracksLaunch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TracksLaunch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TrackRowUltracode.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.routineWorkspace.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.testkit.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/limitCardChoices.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/limitCardChoices.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/claudeFastMode.test.ts packages/shared/src/modelTracks.test.ts apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx

### T-04 Visible billing text in the picker, popover and custom models, with headless screenshots
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerEffortStrip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerEffortStrip.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectModelsPopover.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/customModelEditor.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/CustomModelEditor.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ModelPickerEffortStrip.test.tsx apps/web/src/components/settings/customModelEditor.logic.test.ts
