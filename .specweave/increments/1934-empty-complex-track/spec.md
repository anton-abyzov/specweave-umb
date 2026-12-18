# 1934 Empty Complex track with a Daily fallback switch

## Problem

On the MacBook Air, Settings > Models > Tracks shows Complex with one runnable row, Claude Fable 5.2, and a "Not installed" GPT-6.3 Astra row. Clicking the X on Fable does nothing: the row comes back. The remove button saves `[]`, and `[]` means "use the built-in order" at every layer (schema decode, the sparse settings file, the project merge, shared setup, every resolver). Nothing in storage can hold "Complex has no models by choice".

Routing has the matching gap. When no Complex entry can run, a new worker does not move to Daily: it keeps the caller's model or is refused. Complex work reaches Daily only after a usage limit on a running thread, and nothing lets a person turn that crossing off.

## Scope

In: an explicitly empty Complex track that survives reload and restart and differs from the built-in order and from a project that follows the machine; a "Use Daily when Complex has no model" switch, on by default, at machine and project scope; launch and limit routing that follow the switch; an explained refusal when the switch is off; updated copy, docs, tests and a headless screenshot.

Out: an explicitly empty Daily or Review track; changes to the advisor's choice of model; changes to routine scheduling files owned by increment 1929; changes to anyone's live settings.

## Acceptance Criteria

- [ ] AC-01: The last model can be removed from Complex at machine scope and in a project. The saved state is "empty by choice". It survives a settings reload and a server restart, is carried by the project merge and the shared model setup, and stays distinct from the built-in order (`[]`) and from a project that follows the machine (key absent). "Use the built-in order" restores the built-in order. Adding a model leaves the empty state.
- [ ] AC-02: A settings write from an older client or an older paired machine that omits the new fields does not wipe them at machine scope. Older builds read the new fields as the built-in order with the fallback on and do not fail to load the file.
- [ ] AC-03: With the switch on (the default), unnamed complex work starts on the first Daily entry, in Daily's configured order, that may take complex work when Complex is empty or none of its entries can run. The pass never picks a free model, an open-model route or a held source (per-token, unknown billing). It is one pass with no recursion: when Daily has nothing either, routing ends with today's outcome.
- [ ] AC-04: With the switch off, unnamed complex work on Tracks does not start on a Daily model. The launch is refused with a message that names the cause, says the switch is off and lists the three ways out (add a Complex model, turn the switch on, name a model). A running Complex thread at a limit does not cross to Daily, and the limit card does not offer Daily entries.
- [ ] AC-05: A named model, provider or driver still skips track routing. Stop holds, Review track behaviour, routine work on Daily and the rule that Complex work never lands on a free model are unchanged. A project value overrides the machine value for the list and for the switch independently; resetting the project part follows the machine again.
- [ ] AC-06: A Complex thread running on Daily because Complex is empty is not reported as "out on every machine" and does not ask peer machines while Daily can run here.
- [ ] AC-07: The Tracks panel shows the empty state, the switch with its explanation, and copy that no longer says removing a row "saves it as yours" when the result is empty. The onboarding list, the replace dialog and the project Models rows do not show built-in Complex models for an empty-by-choice track. A headless screenshot of the empty state is saved as evidence.

## Approach

Store two optional booleans inside `modelLanes`, with no decoding default: `complexEmpty` (counts only while `complex` is `[]`) and `complexFallsBackToDaily` (absent means true). `[]` keeps meaning the built-in order, so saved files, older builds and branch 1929 keep their behaviour. A `null` list was rejected: an older build would fail to decode the settings file.

The server merges a machine `modelLanes` patch instead of replacing it, keeping flags the patch leaves out, and normalises so only non-default flags persist. The project merge takes `complexEmpty` from whichever side supplies `complex`, and the switch from the project when set. Shared setup captures and applies the flags. A server capability, `emptyComplexTrack`, gates the new UI against older servers.

`effectiveModelLanes` and `launchTrackLanes` carry the state. One helper in `dailyContinuation.ts` gives the Daily entries that may take complex work; `crossesToDaily` also requires the switch. `routeWorkerTask` runs one extra Daily pass after a Complex miss, or refuses when the switch is off. The limit-handoff track state judges Complex plus those Daily entries.

Risk: with the switch on, a Tracks worker whose Complex rows all cannot run now starts on Daily instead of keeping the caller's model. That is the requested behaviour.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 "Daily's configured order" for complex work skips free models, open-model routes and held sources. The existing limit crossing (1579) already skips the first two, and the brief says to preserve billing constraints.
- D-02 One switch gates both the launch pass and the existing limit crossing.
- D-03 Only Complex can be empty by choice. Removing the last Daily row keeps today's reset to the built-in order.
- D-04 The advisor keeps reading the Complex track. With an empty Complex it has no track candidate; a saved advisor model still works.
- D-05 A composer model the person picked is an explicit choice and is kept when the switch is off.

### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Store the empty state and the switch
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/taskRouting.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/taskRouting.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/serverSettings.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/serverSettings.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/projectSettings.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/projectSettings.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetup.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetupPatch.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetup.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTracks.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTracks.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverSettings.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/live.ts | Test: node node_modules/vite-plus/bin/vp test run packages/contracts/src/taskRouting.test.ts packages/shared/src/serverSettings.test.ts packages/shared/src/projectSettings.test.ts packages/shared/src/sharedModelSetup.test.ts packages/shared/src/modelTracks.test.ts

### T-02 Route complex work through Daily, or refuse with a reason
- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/dailyContinuation.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/dailyContinuation.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTiers.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTiers.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/regularTrack.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelReplace.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.dailyContinuation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TaskRouting.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TaskRouting.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TracksLaunch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/TracksLaunch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitHandoffTrack.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitHandoffTrack.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPlanReceiver.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/limitCardChoices.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/dailyContinuation.test.ts packages/shared/src/modelLanes.test.ts packages/shared/src/providerFallback.dailyContinuation.test.ts apps/server/src/project/TaskRouting.test.ts apps/server/src/project/TracksLaunch.test.ts apps/server/src/orchestration-v2/limitHandoffTrack.test.ts
**Dependencies**: T-01

### T-03 Show the empty track and the switch, fix the copy, save the screenshot
- AC: AC-01, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ComplexDailyFallbackSwitch.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.emptyComplex.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scopedSettings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/projectOverrideRows.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectModelParts.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelsTab.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/onboarding/firstRunModels.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/ModelsBlock.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/model-tracks/fixtureData.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/model-tracks/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/model-tracks/verify.mjs, repositories/anton-abyzov/specwithcode/docs/user/config-as-code.md, repositories/anton-abyzov/specwithcode/docs/user/project-settings.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings apps/web/src/components/studio/projectModelParts.logic.test.ts apps/web/src/onboarding apps/web/src/i18n
**Dependencies**: T-01, T-02

### T-04 Independent review and fixes
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src, repositories/anton-abyzov/specwithcode/apps/server/src/project, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/dailyContinuation.test.ts packages/shared/src/modelTracks.test.ts apps/server/src/project/TaskRouting.test.ts
**Dependencies**: T-03
