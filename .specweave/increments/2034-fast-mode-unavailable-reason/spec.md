# Fast mode row says why it is unavailable on a Claude model

## Problem

On December 24, 2026 Anton opened the options menu of an Opus 5.6 thread that runs on M5, viewed from m4, and found no Fast mode section. He read it as a bug that 2006 should have fixed.

It is not a version, remote-thread or running-turn problem. Evidence, December 25, 2026:

- m4 runs Persi 1.3.32 (build `3656383f`, which holds 2006 commit `f15622f55`) with Claude Code 2.1.357. M5 runs Persi 1.3.32 with Claude Code 2.1.358.
- Both machines' provider snapshots (`caches/claudeAgent.json`) list `fastMode` for Fable 5.2, Opus 5.5 and Opus 5 only. Opus 5.6 has `effort`, `ultracode`, `thinking`.
- Anthropic's docs (`https://code.claude.com/docs/en/fast-mode`): "On the Anthropic API, including subscription plans, fast mode isn't generally available for Opus 5.6." It exists for Opus 5.6 only on Google Cloud.
- Neither machine has a `fastMode` setting or a `FAST_MODE` environment variable.

So the switch is absent because Anthropic does not sell Fast mode for Opus 5.6 on a subscription. 2006 hid it on purpose ("Rejected: a disabled Fast row on Opus 5.6"). The result is a menu that says nothing, which reads as a broken app. The owner now asks that the menu say why and what to do.

A second silent state: on a subscription, Fast needs usage credits turned on at claude.ai. The app cannot see that state, and the Fast text does not name the step.

## Scope

In: the thread options menu (traits menu) for a Claude model without Fast mode, and the Fast description on models that offer it.

Out: offering Fast on Opus 5.6 (Anthropic does not); a `fastMode` descriptor of any kind on a model that lacks it; reading the account's usage-credit state or the run's `fast_mode_state`; track rows, the model picker strip and the project popover (they list no control for such a model, as 2006 left them); native iOS and Android code; turning on usage credits or Fast anywhere.

## Acceptance Criteria

- [ ] AC-01: In the options menu of a thread on a Claude model that has no Fast mode, while other models of the same sign-in do, a "Fast Mode" section shows one disabled row and text that says the model has no Fast mode and names the models that do (Fable 5.2, Opus 5.5, Opus 5 with today's rows). The names come from the provider's own model list, so a later CLI changes them with no app change.
- [ ] AC-02: The section cannot select, save or send anything: the model's `optionDescriptors` gain no `fastMode`, the selection is unchanged after opening the menu, and `offersClaudeFast`, `fitClaudeFast` and the track-row carry behave as before.
- [ ] AC-03: The section does not appear on a model that offers Fast, on a provider none of whose models offer Fast (an older CLI, DeepSeek through the Claude harness), or on a non-Claude provider.
- [ ] AC-04: It works for a thread on another machine: the section is built in the web client from that machine's model list, so an m4 window on the new build shows it for an M5 thread before M5 updates.
- [ ] AC-05: Where Fast is offered, its text says that a subscription needs usage credits turned on at claude.ai Settings > Usage.

## Approach

1. `packages/shared/src/claudeFastMode.ts`: `claudeFastElsewhere(provider, model)` returns the names of the provider's other models that carry a `fastMode` descriptor, or `undefined` when the provider is not `claudeAgent`, the model itself offers Fast, or no model does. `CLAUDE_FAST_MODE_DESCRIPTION` gains the usage-credits step.
2. `apps/web/src/components/chat/ClaudeFastAvailability.tsx`: `ClaudeFastUnavailableSection`, shaped like `CodexUnavailableSpeedSection`: a heading, one disabled "Not available on this model" row, the reason and the fix.
3. `TraitsPicker.tsx` renders it for `claudeAgent` when there is no Fast descriptor. It is not counted in `hasAnyControls`: a model with no option at all (a dated Haiku id) keeps having no menu, because the trigger has nothing to show.
4. Phrase files get the new strings in the eight languages.

2006's AC-01 still holds: the row informs and does not offer.

Rejected: a disabled `fastMode` descriptor from the server (every reader treats its presence as "offered", and M5 would need the new build before m4 could show it); reusing `unavailableSpeed` (nothing writes it for Claude, and it would also need the remote machine updated).

Risk: a CLI that reports Fast on no row shows no note. That is the safe side.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The note appears on every Claude model without Fast, not only Opus 5.6, because the question "why is there no Fast here" is the same on Sonnet and Haiku.
- D-02 The text names no reason beyond "Anthropic does not offer it for this model", because the app cannot tell a sign-in limit from a model limit.
- D-03 The usage-credit state is named in text only. Reading it live is a follow-up.
### Open
- none

## Tasks

### T-01 Name the models that offer Fast, and the usage-credits step
- AC: AC-01, AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/claudeFastMode.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/claudeFastMode.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeNativeModels.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeModelCatalog.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/claudeFastMode.test.ts apps/server/src/provider/ClaudeNativeModels.test.ts

### T-02 Show the disabled Fast section in the options menu
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ClaudeFastAvailability.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ClaudeFastAvailability.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsPicker.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ClaudeFastAvailability.test.tsx apps/web/src/components/chat/TraitsPicker.test.ts

### T-03 Headless screenshots of the menu on a model with and without Fast
- AC: AC-01, AC-03 | Files: .specweave/increments/2034-fast-mode-unavailable-reason/reports | Test: headless browser run against the built web app; screenshots saved in reports/
