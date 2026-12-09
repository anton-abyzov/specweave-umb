# Gemini CLI on Vertex AI fails after reading an image; the app reports it as a failed history restore

## Problem

Since M5's Gemini CLI moved to Vertex AI (December 8, 2026, 12:19 PM EST), every Gemini 4 Neon run that reads an image with `read_file` fails in the same turn. Eight real runs failed this way on M5 (reviews and the "Persi logo ideas from Gemini" worker), and each retry failed again.

Cause, reproduced outside the app (`~/.specwithcode/m4/evidence/gemini-vertex-image-tool-result-400/`):

- Gemini CLI (0.70.0, and 0.73.0 unchanged) sends an image tool result as a `functionResponse` part followed by a sibling `inlineData` part, unless it believes the model takes multimodal function responses. That check is the regex `/^gemini-3(\.|-|$)/`, so `gemini-4-neon` gets the old shape.
- Vertex AI rejects a tool-result turn that does not end on a `functionResponse` part: HTTP 400 "Requests ending with a model turn are not supported." The same turn with the image inside `functionResponse.parts` is accepted.
- The CLI switches to the accepted shape when its settings hold `experimental.dynamicModelConfiguration: true` and a model definition with `features.multimodalToolUse: true`. Verified in ACP mode on M5: without the setting the run fails, with it the model answers.

The app then mislabels the failure. `acpHistoryError.ts` matches the error text alone and reports "The provider could not restore this conversation's saved history", even for a session created with `session/new` seconds earlier. Nothing was restored, and sending the message again fails identically, so the notice points the user at the wrong cause and a useless action.

## Scope

In: the app adds the multimodal tool-use model definition to Gemini CLI's user settings before it starts a Gemini CLI session, for Gemini models newer than the 3 family; a truthful failure notice when the rejected session was never loaded from saved history.

Out: changes to Gemini CLI itself (an upstream report is recommended to the owner, not filed here); other ACP agents; the Antigravity agent; reordering parts inside the CLI's request.

## Acceptance Criteria

- [x] AC-01: Before a Gemini CLI (`agentId` `gemini`) session process starts on a Vertex AI sign-in (the file's `security.auth.selectedType` is `vertex-ai`; when the file names no sign-in, the instance's auth method is `vertex-ai` or `GOOGLE_GENAI_USE_VERTEXAI` is true), the settings file `$GEMINI_CLI_HOME/.gemini/settings.json` (home when unset) holds `experimental.dynamicModelConfiguration: true` and `modelConfigs.modelDefinitions.<model>.features.multimodalToolUse: true` for the selected model and the app's listed Gemini models whose family number is 4 or higher. Everything else in the file, comments included, is kept.
- [x] AC-02: The edit respects the user's own choices: an explicit `experimental.dynamicModelConfiguration: false` leaves the file untouched, an existing `features.multimodalToolUse` value for a model is never changed, and a file that already holds the values is not rewritten.
- [x] AC-03: Any other sign-in (API key, Google account) leaves the file untouched. Models the CLI already handles (`gemini-3*`), older families and non-Gemini ids get no definition; a missing file is created with only these keys; an unreadable or invalid file is left alone and the session still starts.
- [x] AC-04: When the model rejects the history of a session this runtime created fresh (never loaded or resumed), the failure notice says the model rejected the request built in this turn and does not mention restoring saved history; a loaded or resumed session keeps today's notice. Both keep the `native_history_invalid` code, so the next turn still opens a fresh session with a handoff.
- [x] AC-05: On M5 (Vertex AI), an ACP Gemini CLI session on `gemini-4-neon` reads two PNG files with `read_file` and answers, with the settings written by the app's edit function.

## Approach

1. `apps/server/src/provider/acp/GeminiMultimodalToolUse.ts` (new): pure `geminiMultimodalToolUseEdit(text, models)` built on `jsonc-parser` `modify`/`applyEdits` (the same route `nativeSkillSwitches.ts` uses for this file), plus `geminiModelsNeedingMultimodalDefinition(models)` (family number 4 or higher) and an Effect `ensureGeminiMultimodalToolUse` that reads, edits and writes the file atomically and never fails the caller.
2. `apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts`: in `makeAcpRegistryRuntime`, for `agentId === "gemini"`, run the ensure step before the spawn, with the selected model and the driver's listed Gemini models, resolving the file from the spawn environment's `GEMINI_CLI_HOME`.
3. `apps/server/src/orchestration-v2/Adapters/acpHistoryError.ts` and `AcpAdapterV2.ts`: track the native sessions this runtime loaded or resumed; `nativeHistoryInvalidFailure(message, { restored })` picks the notice.

Rejected: `GEMINI_CLI_SYSTEM_SETTINGS_PATH`/`GEMINI_CLI_SYSTEM_DEFAULTS_PATH` on the spawn (the CLI skips system files that are not root-owned, verified); workspace `.gemini/settings.json` (needs a trusted folder and dirties repositories); retrying in a fresh session (the retry reads the image again and fails again); telling the agent to avoid image reads.

Risks: `dynamicModelConfiguration` is an experimental CLI flag and also changes the model list the CLI advertises over ACP (it lists more models). Verified on M5 in ACP mode for an image prompt and a tool-only prompt on `gemini-4-neon`. m3 is on Vertex AI too (CLI 0.72.1) and fails and recovers the same way, so the earlier "works on m3" was a text-only chat. No Gemini API key is reachable on M5 or m3, so the API-key route with `functionResponse.parts` on Gemini 4 is not verified. The edit is therefore limited to Vertex AI sign-ins; the API-key route worked with the old shape (48 of 48 image turns on M5 before the switch).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Where the setting goes → the user's Gemini settings file, where the app already edits `skills.disabled` (reversible: remove the two keys).
- D-02 Which models → the selected model and listed Gemini models with family number 4 or higher; `gemini-3*` is left to the CLI's own check.
- D-03 An explicit `dynamicModelConfiguration: false` wins over the app.
- D-04 Which sign-ins → Vertex AI only; the file's own `selectedType` decides, the instance setting and `GOOGLE_GENAI_USE_VERTEXAI` only when the file names none.
### Open
- none

## Tasks

### T-01 Settings edit for multimodal tool results
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiMultimodalToolUse.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiMultimodalToolUse.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vitest run src/provider/acp/GeminiMultimodalToolUse.test.ts

### T-02 Apply the edit before a Gemini CLI session starts
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiMultimodalToolUse.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiMultimodalToolUse.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vitest run src/provider/acp/GeminiMultimodalToolUse.test.ts

### T-03 Truthful notice for a fresh session
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/acpHistoryError.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/acpHistoryError.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vitest run src/orchestration-v2/Adapters/acpHistoryError.test.ts
