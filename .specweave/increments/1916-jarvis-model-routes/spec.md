# Persi Jarvis model routes: OpenRouter, Ollama and custom server with connection and vision checks

## Problem

The "Choose a model" step of Persi Jarvis setup offers the ChatGPT plan, two OpenAI models and one row named "Your own server" with a blanket badge "Not tested with Persi Jarvis yet". That row already speaks OpenAI Chat Completions with pictures (`apps/server/src/liveAgent/adapters/openaiCompatible.ts`), so OpenRouter and a local Ollama can be entered through it, but nothing says so, the person must know the address, the model name and the prices by heart, and no check exists: the first real request is the first contact with the server. A model that cannot read pictures is saved as readily as one that can. The owner asked for explicit alternatives, better inputs and real tests.

Facts gathered before the work are in `reports/part1-own-server-today.md` and `reports/part1-setup-test-coverage.md`.

## Scope

In: explicit OpenRouter, Ollama and custom-server choices in the setup step, each with its own inputs, a line on where pictures and words go and a line on cost; a connection check and a vision check run by the server over the same pinned connection and adapter the planner uses; the vision result saved by the server and shown per route; a failed vision check keeps the route from being ready; unit tests; headless fixture screenshots; a planning evaluation on synthetic screens with the signed-in ChatGPT plan and, under the later test approval, two OpenRouter models for less than $1 total.

Out: new provider ids in the saved settings (the three routes stay `openai-compatible`, told apart by address); the Settings page's own-server rows beyond the new not-ready reason; the consent recipient names the server writes; the welcome voice check; the text output window; the last page's summary rows (increment 1914); installing Ollama or downloading models; live calls to a paid OpenAI key or any production credential.

## Acceptance Criteria

- [ ] AC-01: The step lists OpenRouter, Ollama and Custom server as separate choices with official names. OpenRouter needs no address input, Ollama is prefilled with `http://127.0.0.1:11434/v1` and asks for no key or price, the custom server asks for address, model, optional key and prices. The badge "Not tested with Persi Jarvis yet" is gone. Each route shows its own state: not checked yet, reads pictures, cannot read pictures, saved.
- [ ] AC-02: Each of the three choices states in one plain line where screen pictures and words are sent (this Mac for a local server; OpenRouter and the company behind the chosen model; the server's host) and in one plain line how it is paid (free on this Mac; billed by that provider per use). No line implies Persi sells tokens.
- [ ] AC-03: "Check connection" reports, in plain text, one of: reachable with the model found, model not found (with the endpoint's models offered as suggestions), key refused, key missing, address not reachable, not an OpenAI-compatible model list, timed out. On OpenRouter the key is checked against the key endpoint, since its model list is public.
- [ ] AC-04: "Check pictures" sends one small made-up picture with a known number through the planner's own adapter and connection rules and passes only when the answer holds that number. It runs only on its button. For a hosted route the text beside it says the provider bills it.
- [ ] AC-05: The server saves the vision result bound to the exact address and model and drops it when either changes. The setup step continues on these routes only after a pass for the values shown. A saved route whose check failed is not ready (`vision_failed`) and cannot start a session.
- [ ] AC-06: A route table records, per route and model, live or mocked or untested, both checks, planning results on synthetic screens and the median time per step where measured live.
- [ ] AC-07: A typed key reaches only the checked origin, is never stored by a check, and appears in no response, log or settings file. Keys are saved only by the existing config save into the server secret store. No hosted call is made without a click.
- [ ] AC-08: Unit tests cover route recognition, the probe's request shape and result codes (including the key never echoed), the saved result's binding, and the step's gate. A mocked loopback server proves the Ollama default address through the real pinned connection. Headless fixture screenshots of every state of the step are saved outside the repository; the existing fixture checks still pass.

## Approach

1. `packages/shared/src/liveAgent/modelRoutes.ts`: route facts (`liveAgentRoute`), default addresses, check request and result types with parsers. Increment 1914 reads the same module.
2. `packages/shared/src/liveAgent/protocol.ts`: optional `visionCheck` on the config, route path, `vision_failed` reason, optional bridge method.
3. `apps/server/src/liveAgent/LiveAgentRouteCheck.ts` (new): the two checks as plain functions over an injected fetch; `LiveAgentModels.routeCheck` wires the checked fetch, the key and the rules; `LiveAgentConfig` records the result; `LiveAgentHttp` adds the route.
4. Desktop: `LiveAgentServer.routeCheck` with its own time limits, IPC channel, preload, contract type.
5. Web: `AskPersiRoutes.tsx` (new) holds the three cards' panel; `HandsWelcome.tsx` swaps the old card and fields for it.
6. Fixture states and shots; evaluation scripts kept outside the repository.

Rejected: new provider ids (ripples through consent, team rules and every provider switch for no behaviour change); a client-held check result (lost on reopen, so "Saved" would hide a failure); using the provider-side model list helpers (they skip the pinned connection).

Risks: a text-only model that guesses a five-digit number passes (one chance in 100000 per try); a hosted vision check is a small paid request, so it is click-only and labelled.

## Decisions

### Asked
- December 17, 2026. The owner approved live OpenRouter tests in the lead thread after the initial plan. Use only the designated test key at runtime. Run both checks and the same synthetic cases on two models for under $1 combined. No paid calls from tests or CI. No automatic provider selection.
### Defaulted (change any before sw-do)
- D-01 Routes stay `openai-compatible`, recognized by address: host `openrouter.ai` is OpenRouter; loopback on port 11434 is Ollama; anything else is custom.
- D-02 A key change alone keeps a saved vision result: reading pictures belongs to the model at that address, and no key fingerprint is stored.
- D-03 A route never checked stays startable for people who saved it before this change; the setup step asks for the check before continuing.
- D-04 No model is recommended for OpenRouter or Ollama: the list comes from the endpoint and no speed or quality claim is made.
### Open
- none

## Tasks

### T-01 Route facts and contract
- AC: AC-01, AC-05 | Files: packages/shared/src/liveAgent/modelRoutes.ts, packages/shared/src/liveAgent/modelRoutes.test.ts, packages/shared/src/liveAgent/protocol.ts, packages/shared/src/liveAgent/fixtures.json | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/modelRoutes.test.ts

### T-02 Server checks, saved result and route
- AC: AC-03, AC-04, AC-05, AC-07, AC-08 | Files: apps/server/src/liveAgent/LiveAgentRouteCheck.ts, apps/server/src/liveAgent/visionProbes.ts, apps/server/src/liveAgent/LiveAgentRouteCheck.test.ts, apps/server/src/liveAgent/LiveAgentModels.ts, apps/server/src/liveAgent/LiveAgentConfig.ts, apps/server/src/liveAgent/LiveAgentHttp.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/LiveAgentRouteCheck.test.ts

### T-03 Desktop bridge
- AC: AC-03, AC-04 | Files: apps/desktop/src/liveAgent/LiveAgentServer.ts, apps/desktop/src/liveAgent/liveAgentIpc.ts, apps/desktop/src/ipc/channels.ts, apps/desktop/src/preload.ts, packages/contracts/src/ipc.ts | Test: node node_modules/typescript/bin/tsc --noEmit --project apps/desktop/tsconfig.json

### T-04 Setup step
- AC: AC-01, AC-02, AC-05, AC-08 | Files: apps/web/src/components/settings/AskPersiRoutes.tsx, apps/web/src/components/settings/HandsWelcome.tsx, apps/web/src/components/settings/HandsWelcome.test.tsx, apps/web/src/components/settings/LiveAgentSettings.tsx, apps/web/src/components/settings/AskPersiConnect.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/HandsWelcome.test.tsx

### T-05 Fixture states and screenshots
- AC: AC-08 | Files: apps/web/tests/hands-welcome/main.tsx, apps/web/tests/hands-welcome/verify.mjs | Test: node apps/web/tests/hands-welcome/verify.mjs <site> <evidence>

### T-06 Planning evaluation and route table
- AC: AC-06 | Files: reports/route-table.md | Test: evaluation scripts outside the repository, results in reports/

### T-07 Changelog and user doc
- AC: AC-01 | Files: CHANGELOG.md, docs/user/computer-use.md | Test: node scripts/studio-brand-audit.mjs

### T-08 Match the two measured OpenRouter models to the planner coordinate system
- AC: AC-06 | Files: apps/server/src/liveAgent/LiveAgentModels.ts, apps/server/src/liveAgent/liveAgentPrompt.test.ts, apps/server/src/liveAgent/LiveAgentRouteCheck.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/liveAgentPrompt.test.ts apps/server/src/liveAgent/LiveAgentRouteCheck.test.ts

Both Qwen3-VL models read the number and missed all three synthetic targets. Verify the existing grid parser on their normalized output with new layouts, and restrict any correction to the measured endpoint and model IDs. Keep grants, safety checks and execution in the existing pipeline.

### T-09 Unblock the required brand audit
- AC: AC-01 | Files: apps/web/tests/writing-style/verify.mjs | Test: node scripts/studio-brand-audit.mjs

The unchanged writing style fixture trips the required audit on two negative expectations. Keep its rejections at least as strong and avoid changing any writing style feature code. Skip this task if another branch lands the correction first.

### T-10 Update the overview and focused check command
- AC: AC-01 | Files: README.md, AGENTS.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/LiveAgentRouteCheck.test.ts

### T-11 Distinguish saved models, check results and errors
- AC: AC-01, AC-03, AC-04, AC-08 | Files: apps/web/src/components/settings/AskPersiRoutes.tsx, apps/web/tests/hands-welcome/verify.mjs | Test: headless chooser fixture at 960 pixels

Use a polite status for ordinary instructions, progress and successful checks. Reserve alerts for errors. A saved model with no picture result must say what remains to check.

### T-12 Check proof before writing a model, and keep verified settings on return
- AC: AC-01, AC-03, AC-04, AC-05, AC-07, AC-08 | Files: packages/shared/src/liveAgent/protocol.ts, packages/shared/src/liveAgent/modelRoutes.test.ts, apps/server/src/liveAgent/LiveAgentConfig.ts, apps/server/src/liveAgent/LiveAgentRouteCheck.ts, apps/server/src/liveAgent/LiveAgentRouteCheck.test.ts, apps/server/src/liveAgent/LiveAgentModels.ts, apps/web/src/components/settings/AskPersiRoutes.tsx, apps/web/src/components/settings/HandsWelcome.tsx, apps/web/src/components/settings/HandsWelcome.test.tsx, apps/web/tests/hands-welcome/main.tsx, apps/web/tests/hands-welcome/verify.mjs | Test: focused checks for the server store, web form and headless setup

Require the server's matching picture result before setup writes settings or a key. Keep a verified saved choice on return without a network probe. Show the provider charge beside the picture button and apply model rules before truncating results.

### T-13 Keep double clicks in the correct coordinate system
- AC: AC-06, AC-08 | Files: apps/server/src/liveAgent/LiveAgentModels.ts, apps/server/src/liveAgent/liveAgentPrompt.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/liveAgentPrompt.test.ts

Treat canonical double clicks like ordinary clicks in history on a normalized grid.

### T-14 Preserve the helper label in the required brand check after rebase
- AC: AC-08 | Files: apps/web/src/components/machineResources/machineResources.logic.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/machineResources/machineResources.logic.test.ts and node scripts/studio-brand-audit.mjs

After #1742 the required brand audit fails on two occurrences of one historical helper name in a regression test. Keep the same simulated process label, both assertions and the audit rules. Do not change any machine resource behavior. Skip this task if another branch lands the correction first.

### T-15 Integrate the shortcut test and clarify model address errors
- AC: AC-01, AC-03, AC-05, AC-08 | Files: README.md, AGENTS.md, apps/web/src/components/settings/HandsWelcome.tsx, apps/web/src/components/settings/HandsWelcome.test.tsx, apps/web/src/components/settings/AskPersiRoutes.tsx, apps/web/tests/hands-welcome/main.tsx, apps/web/tests/hands-welcome/verify.mjs, packages/shared/src/liveAgent/protocol.ts | Test: focused shortcut and model tests, headless setup fixture and builds

Keep the new shortcut test and its conflict handling alongside server picture checks. For a partial Ollama address, show an address error. For a valid address belonging to a different choice, name the matching choice. When a person edits a saved model and types its name back, distinguish the existing picture result from the need to recheck. Keep the current safety gates. Use the complete test path in the command table.
