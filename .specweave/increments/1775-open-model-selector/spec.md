# Open model selector instead of a typed model ID

## Problem

Anton, December 10, 2026: "Why do we have to select the model ID? Why is there no selector? It's completely unusable." The "Add an open model" dialog (Settings > Providers > Add provider > Add an open model) asks for a key and then a bare "Model ID" text box with "Copy the model ID from the vendor's model list." People must leave the app, find the vendor's list and paste an exact id. DeepSeek, Kimi and Z.ai show no model choice at all (the guide ids are fixed), and nothing tells the person their key is wrong until the first turn fails. The dialog is also three clicks deep under Providers, while people choose models in Settings > Models and the chat model picker.

Evidence: screenshot `/Users/anton/.specwithcode/userdata/attachments/project-coordinator-aed6d625-728f-47fa-a2be-fca0b276b965-a576be72-8a27-4161-8801-416a92e9d9a7.png`; code `apps/web/src/components/settings/AddOpenModelDialog.tsx:214-249`.

## Scope

In:
- A server request that lists a vendor's models on the target machine with the typed key (OpenRouter, DeepSeek, Kimi, Z.ai, Ollama, LM Studio), reports whether the key was accepted, and falls back to a bundled list.
- A searchable, multi-select model selector in the dialog with name, context size and price where the vendor gives them, a per-vendor default, and a Custom ID entry.
- The chosen models become the instance's models; the first is its default model.
- Entry points: Settings > Models (header button) and the chat model picker actions row, plus the existing Providers entry.

Out:
- Adding models to an instance that already exists (Providers > instance > Models already edits its list).
- Changing how instances discover models at runtime (`discoverOpenModelIds`), so the picker does not fill with hundreds of OpenRouter ids.
- New vendors.

## Acceptance Criteria

- [x] AC-01: `server.listOpenModels` runs on the environment's own server with scope `providers:manage`, takes `{presetId, key?, baseUrl?}` and returns `{source: "live" | "bundled", keyStatus: "valid" | "invalid" | "unverified", message?, models[]}` with `id`, optional `name`, `contextLength`, `inputPricePerMillion`, `outputPricePerMillion`. Keyed vendors use the preset's own host (a client `baseUrl` is honored for local presets only). The key never appears in logs, error text or the result.
- [x] AC-02: Per vendor: OpenRouter lists `GET /api/v1/models` (text models) and checks the key with `GET /api/v1/key`; DeepSeek `GET /models`; Kimi `GET /v1/models`; Ollama `GET /api/tags`; LM Studio `GET /api/v0/models` then `/v1/models`. Z.ai has no documented list endpoint and its Coding Plan keys differ from the API keys, so it returns the bundled list with `keyStatus: "unverified"`. A 401 or 403 from a checked vendor gives `keyStatus: "invalid"` and the bundled list; a network failure or timeout gives the bundled list with a message.
- [x] AC-03: The dialog replaces both Model ID text boxes with a searchable list that loads after the key is entered (debounced, also on paste) or at once for local runtimes. Each row shows the name and id, and context size and price when known. The vendor default is pre-selected (DeepSeek `deepseek-flash`, Kimi `kimi-k3`, Z.ai `glm-5.4`, OpenRouter the first available of a short preferred list, local runtimes their first listed model). Several models can be checked; the first checked is marked Default and can be changed. A Custom ID field adds any id.
- [x] AC-04: An invalid key shows "The vendor refused this key" next to the key field and disables Add model; a failed list shows that the list could not load and that known models are shown instead, with Retry.
- [x] AC-05: Saving creates one instance whose `customModels` are the chosen ids, whose default slots (`ANTHROPIC_DEFAULT_OPUS_MODEL`, `_SONNET_`, `CLAUDE_CODE_SUBAGENT_MODEL`) name the default model, and whose small slot keeps the preset's small model for fixed-id vendors. Fixed-id vendors honor the chosen model instead of ignoring it.
- [x] AC-06: Settings > Models has an "Add open model" button in the Models section header, and the chat model picker actions row has "Add open model"; both open the dialog for that environment and only show when the device can manage providers. The Providers entry stays.
- [x] AC-07: Headless before and after screenshots of the dialog are saved under this increment's `reports/`.

## Approach

1. Contracts: `packages/contracts/src/openModels.ts` (input, entry, result schemas), `rpc.ts` method `serverListOpenModels`, group entry; scope in `apps/server/src/auth/RpcAuthorization.ts`, instrumentation in `apps/server/src/observability/RpcInstrumentation.ts`.
2. Shared: `packages/shared/src/openModelPresets.ts` gains `knownModels` per preset (bundled fallback, ids from the vendors' docs checked December 10, 2026) and `preferredModels` for OpenRouter; `buildOpenModelEnvironment` and `openModelPresetModelIds` take the chosen list.
3. Server: `apps/server/src/provider/openModelCatalog.ts` does the per-vendor fetches with an injectable `fetch`, 8 s timeout, and parses each vendor's shape; handler in `apps/server/src/ws.ts`.
4. Client runtime: command in `packages/client-runtime/src/state/server.ts` (a command, not a query, so the key is never a cache key).
5. Web: `OpenModelSelector.tsx` (presentational, value/onChange) and `openModelSelector.logic.ts` (pure: defaults, filtering, formatting, selection order); `AddOpenModelDialog.tsx` wires the request; buttons in `ModelSettingsPanel.tsx` and `ModelPickerFooter.tsx` via `ChatComposer.tsx`.
6. Headless fixture `apps/web/tests/open-model-dialog/` (copy of `tests/first-run-walk` overrides) for before and after screenshots.

Placement decision: the dialog adds models, so its main home is where models are chosen. Settings > Models gets the button because people go there to pick and order models; the chat picker gets it because that is where people notice a model is missing. Providers keeps its entry for people setting up accounts. Rejected: moving it out of Providers only (breaks the existing path) and the picker only (no settings home).

Risks: the list endpoints are the vendors' OpenAI-compatible APIs while turns use their Anthropic-compatible endpoints; ids match for these vendors per their Claude Code guides, and the bundled defaults stay the guide ids. OpenRouter is filtered to text models that support tools.

## Decisions

### Asked
- none (owner's request names the scope)
### Defaulted (change any before sw-do)
- D-01 Placement → Settings > Models header button and chat picker action, keep Providers entry (reversible).
- D-02 Z.ai key → not checked (Coding Plan keys differ from API keys since October 16, 2026; a 401 from the API host would be a false "invalid").
- D-03 Each Add makes a new instance, as today.
### Open
- none

## Tasks

### T-01 Before screenshot fixture
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/open-model-dialog/ | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/open-model-dialog/verify.mjs .specweave/increments/1775-open-model-selector/reports

### T-02 Contracts, shared presets and server model listing
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/openModels.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/openModelPresets.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/openModelCatalog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/server.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/openModelCatalog.test.ts packages/shared/src/openModelPresets.test.ts

### T-03 Dialog selector
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AddOpenModelDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/OpenModelSelector.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/openModelSelector.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/openModelInstance.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run --project unit src/components/settings/AddOpenModelDialog.test.tsx src/components/settings/openModelSelector.logic.test.ts src/components/settings/openModelInstance.test.ts

### T-04 Entry points in Settings > Models and the chat picker
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerFooter.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerContent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx | Test: node repositories/anton-abyzov/specwithcode/node_modules/typescript/bin/tsc --noEmit --project repositories/anton-abyzov/specwithcode/apps/web/tsconfig.json

### T-05 After screenshots, PR, review and merge
- AC: AC-07 | Files: .specweave/increments/1775-open-model-selector/reports/ | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/open-model-dialog/verify.mjs .specweave/increments/1775-open-model-selector/reports
