# Copilot model the signed-in account does not offer: say so in the picker and at the refusal

## Problem

Owner report, December 3, 2026 (m1, app 1.1.21): the Copilot picker offers `claude-opus-5.5`, and a thread switched to it fails with "Provider session failed to open: Invalid modelId 'claude-opus-5.5': not one of this session's models."

Cause, read on m1 and M5 with a probe that sends no prompt (`reports/copilot-model-probe.mjs`):

- m1's Copilot CLI is signed in as `anton-abyzov` on Copilot Free (`copilot_plan: individual`, `access_type_sku: free_limited_copilot`). Its session lists only `auto` (`models.available: ["auto","auto"]`) and refuses `claude-opus-5.5` on `session/set_model` and on `session/set_config_option` with the exact error above.
- The picker entry is hand-added: m1's `settings.json` has `providerInstances.acpRegistry_copilot.config.customModels: ["claude-opus-5.5"]`, and the provider cache marks it `isCustom: true`. `auto` comes from the session, `default` from the app.
- The CLI version is not the cause. Copilot CLI 1.0.105 (m1's version) run on M5, signed in as `abycrash` on Copilot Business, lists 27 models and accepts `claude-opus-5.5`.
- A person picked the model in the composer at 8:54 AM (`thread.model-selection.set`, a plain client command). No fallback, track or routine names it. The 8:00 AM failures on December 2 and 3 were another error: Muse, "This Muse model is not available to the signed-in account."

The app's part: a hand-added model looks exactly like one the sign-in offers, and the refusal reaches the thread as Copilot's raw protocol text, with no word about the account or the hand-added entry. The account's part (not changed here): the Free plan offers no named models.

## Scope

In: a visible mark and explanation on a hand-added model that the agent's live list does not contain (ACP registry agents); a plain refusal message when an ACP agent rejects a model its session does not list. Out: accounts, plans and sign-ins; removing or hiding custom models; blocking the pick (Copilot 1.0.95 and 1.0.97 list no catalog yet accept custom ids, so the mark warns and never disables); fallback and retry rules; the Muse message.

## Acceptance Criteria

- [ ] AC-01: When an ACP agent refuses a model setter (`session/set_model` or the model config option) with JSON-RPC code -32602 and the requested model is not among the models the session lists, the failure message names the agent and the model, lists what the session offers (at most 8, then a count), says the model is not offered to the signed-in account, and says what to do (pick a listed model, or sign the agent in to an account whose plan includes it), and ends with the agent's own words. The original error stays as the cause.
- [ ] AC-02: A refusal for a model the session does list, a refusal with another code, and every successful selection behave as before, with the agent's own message.
- [ ] AC-03: In the model picker, a hand-added model of an ACP registry agent whose probed list does not contain it shows an "Added by hand" mark, and its tooltip says the agent does not list it for this sign-in and may refuse it. The row stays selectable.
- [ ] AC-04: No mark when the agent has no probed list yet (only "Default"), on a model the agent lists, or on other drivers.
- [ ] AC-05: On m1, on a version with the fix, a throwaway thread on Copilot `claude-opus-5.5` fails with the new message, and the picker shows the mark.

## Approach

1. `apps/server/src/provider/acp/AcpModelSelection.ts`: `applyAcpModelSelection` catches an `AcpRequestError` with code -32602 from either setter. It collects the session's listed models (model config option values plus `sessionSetupResult.models.availableModels`, deduplicated). If the requested id is not listed, it fails with a new `AcpRequestError` (same method and code) carrying the plain message and the original as `cause`. The adapter already surfaces `errorMessage` under "Provider session failed to open".
2. `apps/web/src/components/chat/unlistedCustomModel.ts`: `isUnlistedCustomModel(entry, model)` is true for driver `acpRegistry`, `isCustom`, and at least one non-custom model other than `default`.
3. `ModelListRow.tsx` gets `handAdded?: { agent: string }` and draws the mark with a tooltip; `ModelPickerContent.tsx` passes it (the file is at its line limit, so the call site only).

Rejected: marking the refusal as "unavailable" so the fallback moves the thread (a contract change across machines, and a hand pick should not be silently replaced); hiding custom models an account does not list (they work on Copilot builds that list nothing).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The mark warns and never blocks: a missing list entry is not proof of refusal on every Copilot build.
- D-02 The message does not name the account: the ACP session does not report it at the setter.
### Open
- none

## Review

Adversarial review by another model family before merge: Gemini 4 Neon on Copilot first, GPT-6.2 Sol second (decision_adversarial_reviewer_model).

## Tasks

### T-01 Plain refusal for a model the session does not list
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpModelSelection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpModelSelection.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotCompatibility.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/AcpModelSelection.test.ts

### T-02 "Added by hand" mark in the picker
- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/unlistedCustomModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/unlistedCustomModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelListRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerContent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerContent.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelListRow.handAdded.test.tsx] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/chat/unlistedCustomModel.test.ts src/components/chat/ModelPickerContent.test.tsx src/components/chat/ModelListRow.handAdded.test.tsx

### T-03 Review, merge, release and check on m1
- AC: AC-05 | Files: [.specweave/increments/1607-copilot-unoffered-model/reports/m1-check.md] | Test: test -s .specweave/increments/1607-copilot-unoffered-model/reports/m1-check.md
