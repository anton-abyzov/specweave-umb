# Codex Persistent effort, warm provider sessions and token and compaction savings

## Problem

The owner asked for "Codex persistent mode" plus speed and token work, pointing at a December 29, 2026 post (https://x.com/theo/status/2137815821040943262). Three facts came out of the research:

1. The post claims only that a comparable app used about 11k tokens per task against about 10k for stock Codex, over 4 prompts under 90k tokens combined. It names no persistent mode, latency or cold start.
2. "Persistent" is a Codex reasoning level, not a warm-session mode. The local catalog (codex-cli 0.177.3, `~/.codex/models_cache.json`) lists it only for `gpt-6.3-astra`: "Keep working on long-running tasks". It uses limits faster. One stock `codex exec` turn at that level was accepted on December 29. Persi has no label for it (`apps/server/src/provider/CodexProvider.ts:93`), draws an empty meter beside it, drops the catalog description, and carries it silently into new threads, delegated children and agent-created routines.
3. A 7-lane read-only audit with adversarial verification (`reports/audit.json`, 60 candidates, 3 refuted) found real waste on current `main` (`dc8dc56cb`). The largest:
   - Every native Codex turn spawns a second, throwaway `codex app-server` for one `config/read`, and a cold start runs that admission twice.
   - Copilot runs one or two extra CLI processes before each new session with an explicit model.
   - ACP agents (Copilot, Grok, Antigravity, others) and Cursor get the static runtime instructions appended to every user prompt, and the full project snapshot on every turn.
   - Project context is re-sent in full after a Codex compaction even on Codex versions that keep it.
   - A Codex context overflow is not recognised, so automatic recovery never starts from its error code.

Stock Codex baseline on m4: a one-word reply costs 22,985 to 24,181 input tokens. Persi's own figure is not measured yet.

## Scope

Planned as three pull requests in `repositories/anton-abyzov/specwithcode`; shipped as five (#2237, #2239, #2242, #2243, #2248). Not shipped from this plan: the doubled cold admission (F-07), the ACP and Cursor static instructions (F-02), the project-context deltas (F-03) and the after measurements (F-01). The Approach section below is the original plan, kept as written.

Planned, as three pull requests in `repositories/anton-abyzov/specwithcode`:

- **Part A, Persistent effort.** A labelled, described, explicit choice in the effort picker for models whose catalog offers it. Never inherited by new threads, project defaults, model tracks, delegated children or routines.
- **Part B, warm sessions and cold start.** Remove the per-turn throwaway Codex process and the doubled cold admission, cache the Copilot start-up model probe, and add per-request latency for the Codex app-server. Called "warm sessions" in code and copy, never "persistent".
- **Part C, token and compaction savings.** Static runtime instructions once per live session for ACP and Cursor, project-context deltas for drivers without receipts, no duplicate context after a Codex compaction that keeps it, Codex overflow recognised, handoff budget fixes, Cursor token usage recorded.
- Baselines on `main` before any code change, the same measurements after, and a web load and render check that shows no regression.

Out (each is a verified candidate in `reports/audit.json`, left for a follow-up): pre-starting Codex for a viewed thread, Antigravity's double process on a first turn with project folders, the unused ACP session on runtime restart, `session/load` replay, Claude background compaction, Claude system prompt recording, the Claude plan-mode restart, Muse catalog reads, per-folder Codex skills scans, a wider idle window, and Jarvis 2's cold Codex process per step (owned by the Jarvis work). No change to Claude's warm process (1640), its prompt cache latch (1609) or the 400K auto-compact default (1601).

## Acceptance Criteria

Consolidated at close to the 8 outcomes that shipped (numbers in brackets are the original criteria). The original AC-07 and AC-08 were descoped and the after-measurement of the original AC-12 was not run; they are follow-ups F-01 to F-03 below, not acceptance criteria.

- [x] AC-01: [was AC-01] A model whose catalog offers `persistent` shows it in the effort picker as "Persistent" with a description noting that it keeps working on long tasks and uses limits faster. Models without it do not show it. The composer chip shows a distinct glyph, not the empty meter.
- [x] AC-02: [was AC-02, AC-03] Choosing Persistent applies to that thread only. A new thread, a new project default, a model track and a model switch start from the model's default level, and Settings does not offer Persistent as a default. A delegated child, a launched thread and an agent-created routine never get Persistent from their parent. They get it only when the caller names it, and a named Persistent on a model without it resolves to that model's default level instead of failing. Auto routing keeps the chosen model when the baseline effort is Persistent.
- [x] AC-03: [was AC-04, narrowed to what shipped] A turn on an already-open Codex session checks its route with `config/read` on that process instead of starting a second `codex app-server`. On an error or a timeout it falls back to a fresh check and refuses when that fails. A changed config or sign-in is seen before the next turn; a replaced binary is seen when the session reopens. Shown by `Capacity.test.ts` and `ProviderSessionManager.test.ts` and by the admission probe in `reports/measurements.md` (2 to 16 ms against about 400 ms). A cold start still runs admission twice (F-07).
- [x] AC-04: [was AC-05, AC-06] A new Copilot session with an explicit model starts no extra CLI process when the check that this binary and launch config support the `--model` flag ran in the last 15 minutes (key gap: F-05). Each Codex app-server request records its method and duration in a span, so a cold start can be broken down.
- [x] AC-05: [was AC-09, AC-10] After a Codex compaction on a version that keeps injected context (0.171.0 or newer), the app does not inject a second copy of its context. The next turn the app starts still sends one project snapshot, and a thread with a running goal gets the snapshot injected. Older versions restore as before. (Reworded after review: skipping the snapshot entirely lost context for goal threads.) A Codex context-overflow error starts automatic recovery. A handoff after a model switch is budgeted against the new model's window, and handoff entry headers no longer consume a third of the cap.
- [x] AC-06: [was AC-11] Cursor turns record their token usage.
- [x] AC-07: [was AC-13 and the recorded part of AC-12, narrowed to what was run] `reports/measurements.md` records the before numbers for the 4-prompt token comparison, the admission probe and the web load benchmark. The web load benchmark (`apps/web/tests/load-bench/run.mjs`), run on `5521ce8043` against `0d793007a5` (after #2237 and #2239, before the later merges), stayed within budget. Headless screenshots of the model picker (light and dark) and Tracks are byte-identical on base and head, and no Tracks effort picker offers Persistent. Not run: the after token comparison and time to `turn/start` (F-01), a composer picker or streaming thread browser check, a long-task measurement, and the benchmark on `ec20220bb` (F-08).
- [x] AC-08: [was AC-14] A cross-family review returns ship on each pull request's exact head, required CI is green, and each is merged.

## Approach

All code is in `repositories/anton-abyzov/specwithcode`. Three pull requests from `main`, in order A, B, C, so each can be reverted alone. Techniques seen in the reference project are re-implemented in our own code; its name and commit ids stay out of the app repository.

**Part A.** The catalog already delivers the level, so the server change is small: add the label and pass the catalog description through `CodexProvider.ts`. In `packages/shared/src/model.ts` add one predicate for thread-only options (reasoning effort `persistent`) and one function that strips them from a selection being reused. Call it where a selection is remembered or inherited: the composer draft store's sticky selection, project defaults and model tracks, `OrchestratorMcpService` child and launch inheritance, scheduled task creation, and task routing's baseline. `effortLevel.ts` treats `persistent` as unranked: it is never the nearest level for another request, and a request for it on a model without it resolves to the model default. The web gets a glyph and the description row. Risk: stripping in the wrong place would drop the level from the thread that chose it, so the thread's own stored selection is never passed through the strip function, and a test pins that.

**Part B.** `Capacity.assertNativeStart` verifies the native route by spawning an app-server for one `config/read`. Cache a successful verification per provider instance, keyed by binary fingerprint, config file modification times and sign-in identity, for a short window, and reuse the open check's result for the turn that caused the open. A key change or a failed turn clears it. The Copilot start-up model probe gets the same treatment, keyed by binary and account. `packages/effect-codex-app-server` wraps each request in a span with method and duration. Risk: a stale route check lets a turn run on a route the user just changed; the key covers the files that define the route, and the window is short.

**Part C.** ACP and Cursor adapters track per live session whether the static runtime block was delivered, and reset that on compaction, load and restart; this also fixes the two cases where those agents never receive the block at all. `ProjectContextRuntime` gives non-receipt drivers a baseline scoped to the live session, so later turns get a delta. The Codex adapter skips re-injection after compaction when the Codex version keeps context. `ContextOverflowRecoveryWorker` recognises the Codex error code. `ContextHandoffBudget` shortens entry headers and reads the new model's window. Risk: an agent losing its rules after an unseen context reset; every reset signal the adapter already observes re-arms delivery, and unknown session state means send in full.

Each task starts with a failing test or a measurement that shows the gap. A candidate that cannot be reproduced is recorded as not reproduced in `reports/measurements.md` and dropped.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Persistent lives in the effort picker, not in the thread options popover beside Advisor and Adversarial review. It is a Codex reasoning level that only some models offer, and the picker already lists levels per model. Off by default, since it uses limits faster.
- D-02 Persistent is never a default: Settings does not offer it for project defaults or model tracks, and it is not inherited. Reversible by removing the strip call.
- D-03 Warm sessions are on by default with no new user setting. Reuse that is correct needs no switch, and the existing idle release setting (15 minutes, 0 keeps sessions open) already controls how long a process stays.
- D-04 Three pull requests instead of one, so a regression in one part can be reverted alone.
- D-05 A requested Persistent on a model without it resolves to the model's default level, not the highest level: Persistent means "work longer", not "think deepest".
- D-06 The route check cache window is 60 seconds and the Copilot model list window is 15 minutes, matching the provider snapshot age already used.
- D-07 Reviews follow the project rule: Gemini 4 Neon on Copilot first, then on Antigravity.

### Open
- none

## Follow-ups

Closed on shipped scope (`ec20220bb`). These are not done and are not claimed:

- **F-01 After-measurement (AC-12, unproven):** rerun the 4-prompt token comparison and warm and cold time to `turn/start` on an installed build that contains `0e3a8dfd9` (release 1.3.53 or newer), and add the numbers to `reports/measurements.md`. Limit: only the before numbers, the admission probe (2 to 16 ms against about 400 ms) and the web benchmark exist; no token or turn-start saving is proven on a released build.
- **F-02 ACP and Cursor static instructions once per live session (AC-07, T-10, descoped):** needs live evidence that each agent signals compaction. Limit: these agents still receive the static text every turn.
- **F-03 Project snapshot delta for drivers without delivery receipts (AC-08, T-11, descoped):** needs live evidence for compaction inside a turn. Limit: these drivers still receive the full snapshot every turn.
- **F-04 `withMovedEffort`** carries a long-running effort to a fallback model once a second model offers it (`packages/shared/src/providerFallback.ts`).
- **F-05 Copilot start-up cache key** lacks the `gh` account stamp and runs before the account pin; it fails closed.
- **F-06 Secondary saved model fields** (fallback models, advisor, lanes, reviewers, learned preferences) strip the effort on read, not on write; `studio_project_create` forwards a remote create before its local refusal.
- **F-07 Codex leftovers:** a model window reading can outlive a switch to a sign-in with no subscription key; a compaction whose turn never ended can add one duplicate snapshot to a later goal turn; the first turn misses the prompt cache while `tools.update_plan.enabled` stays on; a cold or idle-released thread still starts one throwaway process at session open, so a cold start runs admission twice; a Codex binary replaced on disk is seen only when the session reopens.
- **F-08 Browser checks:** the composer picker and a streaming thread have none; long tasks were never measured; the web load benchmark was not rerun on `ec20220bb`; the compaction gate at Codex 0.171.0 is proven on 0.177.3 only.

## Tasks

### T-01 Baselines on main
- AC: AC-07 | Files: .specweave/increments/2109-persistent-effort-warm-sessions/reports/measurements.md, .specweave/increments/2109-persistent-effort-warm-sessions/reports/raw/ | Test: test -s .specweave/increments/2109-persistent-effort-warm-sessions/reports/measurements.md

### T-02 Persistent label, description and glyph
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexProvider.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/EffortGlyph.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/EffortGlyph.test.ts, repositories/anton-abyzov/specwithcode/docs/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/CodexProvider.test.ts apps/web/src/components/chat/EffortGlyph.test.ts

### T-03 Persistent stays with its thread
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/model.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/model.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelOptionCarry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composerDraftStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composerDraftStore.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/useComposerSelection.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/model.test.ts apps/web/src/composerDraftStore.test.ts

### T-04 Children, launches, routines and routing do not inherit Persistent
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/, repositories/anton-abyzov/specwithcode/apps/server/src/project/TaskRouting.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/effortLevel.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/effortLevel.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/taskRouting.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/effortLevel.test.ts apps/server/src/project/TaskRouting.test.ts

### T-05 Part A pull request: review, CI, merge
- AC: AC-08 | Files: .specweave/increments/2109-persistent-effort-warm-sessions/reports/ | Test: gh pr list --repo anton-abyzov/persi --state merged --search "Persistent effort" --json number --jq 'length >= 1' | grep -q true

### T-06 App-server request latency spans
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/effect-codex-app-server/src/protocol.ts, repositories/anton-abyzov/specwithcode/packages/effect-codex-app-server/src/client.ts, repositories/anton-abyzov/specwithcode/packages/effect-codex-app-server/src/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/effect-codex-app-server

### T-07 One native admission, no throwaway process per turn
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/studio/Capacity.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studio/Capacity.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studio/NativeRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studio/, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderSessionManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderAdapterRegistry.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexProvider.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/studio/Capacity.test.ts

### T-08 Copilot start-up model probe is reused
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotStartupModel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotStartupModel.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/CopilotStartupModel.test.ts

### T-09 Part B pull request: review, CI, merge
- AC: AC-08 | Files: .specweave/increments/2109-persistent-effort-warm-sessions/reports/ | Test: gh pr list --repo anton-abyzov/persi --state merged --search "warm sessions" --json number --jq 'length >= 1' | grep -q true

### T-10 Static runtime instructions once per live session for ACP and Cursor
- AC: F-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CursorAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CursorAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.test.ts apps/server/src/orchestration-v2/Adapters/CursorAdapterV2.test.ts

### T-11 Project-context deltas for drivers without receipts
- AC: F-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextAdapters.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectContextDelivery.test.ts apps/server/src/project/ProjectContextAdapters.test.ts

### T-12 Codex compaction, overflow and handoff budget
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextOverflowRecoveryWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextOverflowRecoveryWorker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffBudget.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ContextHandoffBudget.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ContextOverflowRecoveryWorker.test.ts apps/server/src/orchestration-v2/ContextHandoffBudget.test.ts

### T-13 Cursor token usage
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CursorAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CursorAdapterV2.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/CursorAdapterV2.test.ts

### T-14 Part C pull request: review, CI, merge
- AC: AC-08 | Files: .specweave/increments/2109-persistent-effort-warm-sessions/reports/ | Test: gh pr list --repo anton-abyzov/persi --state merged --search "token savings" --json number --jq 'length >= 1' | grep -q true

### T-15 After measurements, render check and report
- AC: AC-07 | Files: .specweave/increments/2109-persistent-effort-warm-sessions/reports/measurements.md, .specweave/increments/2109-persistent-effort-warm-sessions/reports/raw/ | Test: grep -q "After" .specweave/increments/2109-persistent-effort-warm-sessions/reports/measurements.md

Verify and close 2109.
