# Ultrafast on the ChatGPT Pro 500 plan works in Persi Jarvis and every other speed setting

## Problem

Anton is on ChatGPT Pro 500 ($500 a month) and asked (December 17, 2026): "Make sure that Ultra Fast with the maximum speed of 500 plan is also fully supported for Persi Jarvis and for all other cases if we set it."

Checked on M5 against Codex CLI 0.177.3, its generated app-server schema, `~/.codex/models_cache.json` and OpenAI's speed, pricing and Pro plan pages (`reports/protocol.md`):

- Ultrafast is the wire value `serviceTier: "ultrafast"` (Fast is `"priority"`, Standard `"default"`). The field is a free string on `thread/start`, `turn/start` and `serviceTierForTurn`.
- The catalog for this sign-in lists Ultrafast on `gpt-6.2-astra`, `gpt-6.2-sol`, `gpt-6.1-sol` and `gpt-6-astra`. GPT-6.3 Astra and GPT-6.1 Terra list Fast only.
- The Pro 500 plan is `planType: "promax"`. No protocol field gates a model by plan: the catalog returned for the account decides.
- One weekly allowance is shared across ChatGPT and Codex. Ultrafast uses the included allowance first, then any bought credits.

Coding threads, track rows, `delegate_task`, model-switch carry and usage costing already carry `"ultrafast"`. What is wrong today:

1. Persi Jarvis has two speeds only. `LIVE_AGENT_PLAN_TIERS` is `["standard","faster"]`, the Codex plan adapter sends `priority` or `default`, the saved choice reads an unknown tier back as Standard, and the settings UI shows two radios. Ultrafast cannot be chosen, saved, shown or sent.
2. `studio_thread_configure` saves `serviceTier: "ultrafast"` on a model that does not list it without the refusal `delegate_task` gives.
3. A saved Ultrafast that the running model lacks is dropped to Standard, not Fast (`fitCodexSpeed`), while a model switch in the composer steps down to Fast.
4. A launch on another machine sends an inherited speed as if the caller had named it, so the destination refuses the launch when its catalog lacks the tier.
5. A scheduled routine's way back to its origin model keeps only instance and model, losing speed and effort.
6. The plan shows as "ChatGPT Pro Max Subscription"; OpenAI calls it Pro 500. Limit wording says "Codex limit" for an allowance now shared with ChatGPT.
7. Jarvis reads a rate-limit update for another bucket as the main plan limit, and a credit balance written as `0E-10` is dropped.

## Scope

In: an Ultrafast speed in Persi Jarvis's plan route end to end (shared tier list and parsers, IPC contract, Codex plan adapter, saved choice, settings and welcome UI, fixture, user docs); speed validation in `studio_thread_configure`; step-down to Fast when fitting a saved Ultrafast; inherited speed on remote launches; speed and effort on a scheduled routine's return; the Pro 500 label and shared-allowance wording; the two limit-reader fixes; a protocol report.

Out: changing any saved setting, track row or Jarvis default (nothing turns Ultrafast on); the Jarvis API-key planner (a faster tier there raises per-token spend and needs approval); the action-check turn, which stays at Standard; accuracy runs of the Ultrafast-capable models as Jarvis planners (plan window is near its limit; recorded as a proof limit); Ultrafast price estimates where LiteLLM has no Ultrafast rate; a speed mark on running thread rows.

## Acceptance Criteria

- [ ] AC-01: Jarvis's plan route accepts, saves and returns the tier `ultrafast`. `parsePlanStatus`, `parsePlanChoice` and `parsePlanTurnHeader` accept it, the saved choice file reads it back after a restart, and each plan model reports whether it lists Ultrafast.
- [ ] AC-02: With `ultrafast` chosen, a Jarvis step on a model that lists it is sent with `serviceTierForTurn: "ultrafast"`. On a model that lists only Fast it is sent as `"priority"`, and on a model with neither as `"default"`. The turn header reports the tier that ran. The warm-up turn and the no-bought-credits guard are unchanged.
- [ ] AC-03: Jarvis settings show three speeds: Standard, Faster and Ultrafast. With Ultrafast chosen on a model that lacks it, a note names the speed its steps run at. The model list marks which models offer Ultrafast. The headless fixture shows all of this in light and dark.
- [ ] AC-04: `studio_thread_configure` refuses an unlisted `serviceTier` with the same message `delegate_task` gives and saves nothing, while saving listed speeds as before. Fitting a saved `ultrafast` to a Fast-only model keeps Fast (`priority`), drops the option when no faster tier exists, still refuses an explicitly named unavailable speed, and track rows display the fitted speed their launches run at without rewriting the saved value.
- [ ] AC-05: A launch on another machine whose speed was inherited or picked from a track is fitted on the destination instead of refused. A speed the caller named explicitly is still refused there when unavailable.
- [ ] AC-06: A scheduled routine that returns to its origin model keeps that run's options (speed and effort), fitted to the account that will run.
- [ ] AC-07: `planType: "promax"` is labelled "ChatGPT Pro 500 Subscription" everywhere the plan label is shown or matched, and weekly-window notes still apply to it. Persi's own limit messages (Persi Jarvis settings, setup and spoken refusal) name the ChatGPT plan allowance shared by ChatGPT and Codex (Codex's own stop message is shown unchanged). Jarvis's limit reader ignores non-`codex` buckets and reads exponent credit balances (`0E-10`) as zero rather than dropping them.
- [ ] AC-08: `reports/protocol.md` records the verified wire values, per-model tiers, plan identifier, rate-limit shape and sources, with proof limits.

## Approach

All code in `repositories/anton-abyzov/specwithcode`, on branch `specweave-studio/ultra-fast-pro-500-support`.

1. Shared Jarvis contract (`packages/shared/src/liveAgent/planStatus.ts`, `packages/contracts/src/ipc.ts`): add `"ultrafast"` to the tier list and its text; add `ultrafast: boolean` to the plan model. Server and desktop ship in one app version, so the exact-field parsers change together.
2. Codex plan adapter (`apps/server/src/liveAgent/adapters/codexPlan.ts`): record `ultrafast` from `serviceTiers`; one function resolves the chosen tier and the model's tiers to the wire value and the reported tier, used by both the turn and the header.
3. Saved choice and status (`LiveAgentPlan.ts`), UI (`AskPersiPlan.tsx` and the places that print the chosen speed), fixture and docs.
4. `codexSpeed.ts`: `fitCodexSpeed` steps Ultrafast down to Fast when listed. A shared check for an explicit speed, reused by `studio_thread_configure`.
5. Remote launch carries whether the speed was named by the caller. Scheduled routine return carries options.
6. Plan label, window-rule match, wording, limit-reader fixes.

Rejected: reusing "Faster" to mean the fastest tier a model lists. It would raise plan usage 6x to 8x for people who chose Faster and hide what ran.

Risk: Ultrafast on the Jarvis default model (GPT-6.1 Terra) can only run at Fast, so the UI must say so. The models that list Ultrafast are untested as Jarvis planners except GPT-6.2 Sol.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Tier id and label → `ultrafast`, shown as "Ultrafast", matching the Codex catalog and the composer.
- D-02 Jarvis default model and tier → unchanged. Nothing turns Ultrafast on by itself.
- D-03 Step-down order when a model lacks the saved speed → Ultrafast, then Fast, then Standard, and the UI or turn header says which ran.
- D-04 Plan label → "ChatGPT Pro 500 Subscription" for `promax` only. `pro` and `prolite` keep their labels: their price mapping is inferred, not verified on a real account.
- D-05 Action check stays at Standard; API-key planner unchanged (no new per-token spend).

### Open
- none

## Tasks

### T-01 Jarvis tier contract accepts Ultrafast
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/planStatus.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/planStatus.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentPlan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/planStatus.test.ts

### T-02 Jarvis sends Ultrafast and reports what ran
- AC: AC-02, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/adapters/codexPlan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/adapters/codexPlan.test.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/adapters/codexPlan.test.ts

### T-03 Jarvis settings show three speeds
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/components/hands, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome, repositories/anton-abyzov/specwithcode/apps/web/src/i18n, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/LiveAgentSettings.test.tsx

### T-04 Thread configure checks speed; fitting steps down to Fast
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/codexSpeed.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/codexSpeed.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTracks.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run packages/shared/src/codexSpeed.test.ts

### T-05 Remote launches and routine returns keep speed
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project, repositories/anton-abyzov/specwithcode/apps/server/src/mcp, repositories/anton-abyzov/specwithcode/apps/server/src/project, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/scheduledTasks/ScheduledTaskProviderRoute.test.ts

### T-06 Pro 500 label, shared-allowance wording, credit balance
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexProvider.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/codexUsageLimits.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/codexUsageLimits.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage, repositories/anton-abyzov/specwithcode/packages/shared/src/subscriptionWindowRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/subscriptionWindowRules.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/planStatus.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/codexUsageLimits.test.ts

### T-08 Track rows show the fitted speed
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/codexSpeed.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/codexSpeed.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/TrackCodexSpeed.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/configureSpeed.test.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run packages/shared/src/codexSpeed.test.ts

### T-07 Protocol report and live checks
- AC: AC-08 | Files: .specweave/increments/1907-ultrafast-pro-500-everywhere/reports | Test: test -s .specweave/increments/1907-ultrafast-pro-500-everywhere/reports/protocol.md
