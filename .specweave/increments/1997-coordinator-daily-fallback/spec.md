# Coordinators fall back along Daily, never onto Complex-only models

## Problem

On December 23, 2026 Codex reached its weekly limit. Two coordinators saved on Codex GPT-6.3 Astra (EasyChamp and the personal Persi coordinator, on m4 and m1) ended on Claude Code Fable 5.2 and stayed there, while Claude Code Opus 5.5 had room the whole time. On December 14 and 20 the EasyChamp coordinator, then saved on Opus 5.5, reached Grok Build Fable 5.2 the same way. The owner: "for coordinator, it could be quite a simple model for regular use, so Opus 5.5 would be better to use."

Causes, read at `a7c9a70e9` (full trace in `.specweave/reports/threads/2026-12-23-coordinator-fallback-why-full-codex-5b98f0-76dd90.md`):

1. Nothing in the fallback engine knows a thread is a coordinator (`apps/server/src/orchestration-v2/ProviderFallbackWorker.ts:2366`).
2. A coordinator has no routing lane, so its track comes from its model, and Complex is checked before Daily (`packages/shared/src/modelTiers.ts:67`, `:154-160`). GPT-6.3 Astra and Opus 5.5 sit on both of the owner's tracks, so the coordinator counts as Complex and walks Complex: Astra, Fable 5.2, Gemini 4 Neon, Opus 5.5.
3. Before the track, the same model on another source is tried (`packages/shared/src/providerFallback.ts:1140`), which is the hop to Grok Build.
4. Once on a fallback the coordinator stays while the saved model is full and the fallback has room, with no check for a lighter model (`packages/shared/src/providerFallback.ts:1877-1914`).
5. Worker wakes run on whatever model the thread holds and skip the coordinator's model check (`apps/server/src/project/LaunchedWorkerWake.ts:233-246`).
6. Settings says "Hard tasks and the coordinator start on the first available one" of Complex (`apps/web/src/components/settings/ModelLanesSettings.tsx:313`).

## Scope

In: a coordinator role in the shared fallback resolver; the Daily-only order and the Complex-only ceiling for coordinator threads (project and personal) in the mid-run limit fallback, the idle pre-switch, the unopenable fallback and the coordinator's pre-turn selection; stepping a coordinator down from a Complex-only fallback; worker wakes using the coordinator's turn selection; the web next-turn mirror and the Complex track text; tests.

Out: holding a model the provider refuses (data policy) and moving on; a way back that returns only to the saved model; cross-machine limit handoff tracks; agent `studio_thread_send` messages to a coordinator; iOS and Android. Changing anyone's saved settings.

## Acceptance Criteria

- [ ] AC-01: With the owner's tracks (Complex: Astra, Fable 5.2, Gemini 4 Neon, Opus 5.5; Daily: Opus 5.5, Astra, Gemini 4 Neon, Muse Wonder Full) and a coordinator on a full Codex GPT-6.3 Astra, the resolver's coordinator mode returns Claude Code Opus 5.5, not Grok Build Astra and not Fable 5.2. With Opus 5.5 out everywhere it returns Astra on another source with room, then the next Daily entry.
- [ ] AC-02: In coordinator mode the resolver never returns a model that is on the Complex track and not on Daily, on any source, on a Tracks project, including when every Daily entry is out (it returns null instead). A project in single-model mode keeps the order its person wrote (D-07).
- [ ] AC-03: Without coordinator mode every result is unchanged: the existing resolver tests pass untouched.
- [ ] AC-04: The pre-turn selection moves a coordinator that sits on a Complex-only model that is not its saved model to the first Daily entry with room while the saved model is still full. With no Daily entry available it stays where it is. A coordinator on a Daily fallback stays as before.
- [ ] AC-05: A coordinator saved on a Complex-only model (the owner picked Fable 5.2) still runs on it while it has room, and falls back along Daily when it is full.
- [ ] AC-06: The server's limit step, idle pre-switch and unopenable fallback use coordinator mode for a project's coordinator thread, including a custom `coordinatorThreadId` and a personal project's coordinator, and for no other thread.
- [ ] AC-07: A worker wake sent to the project's coordinator runs on the model the coordinator's turn selection picks; a wake to any other launcher is unchanged.
- [ ] AC-08: The web's next-turn model for a coordinator agrees with the server (the same coordinator mode), and the Complex track text no longer says the coordinator starts there.

## Approach

- `packages/shared/src/regularTrack.ts`: `complexOnlyModel(rule)`, true for a model on the effective Complex track (saved, else built-in) and not on the effective Daily track. Same identity rules as `reviewOnlyModel`.
- `packages/shared/src/modelTiers.ts`: `TierChainOptions.ownFirst` (default true). With `false` the chain keeps the track's order and does not lead with the thread's own model.
- `packages/shared/src/providerFallback.ts`: `coordinator?: boolean` on `resolveProviderFallback` and `describeFallbackOrder`. When set: lane is `routine`, `ownFirst` is false, the Tracks branch skips "same model elsewhere" (the expanded Daily chain already lists each Daily model on every source, in Daily order), entries `complexOnlyModel` marks are unavailable (`"excluded"`) in a tier-derived chain, and the any-ready steps of single-model mode skip them. `resolveCoordinatorTurnSelection` always resolves in coordinator mode; its staying branch first tries the Daily fallback when the thread's model is Complex-only and is not the saved model.
- Server: `ProviderFallbackWorker` (limit step and pre-switch) and `unopenableFallback` take a `coordinator` flag computed with `isProjectCoordinatorThreadId(thread.id, project)` where the project rule is built. `LaunchedWorkerWake` passes `coordinators.nextTurnModel(projectId, launcherId)` as the wake's model when it is defined.
- Web: the callers that preview a coordinator's next model pass through `resolveCoordinatorTurnSelection`, so they follow; the limit card for a coordinator thread passes `coordinator`. Text fix in `ModelLanesSettings.tsx`.
- Rejected: flipping `tierOfModel`'s Complex-first tie-break (changes every worker on a both-track model and leaves a coordinator stuck on Fable); a per-thread exclusion transform alone (keeps the Complex order and the Grok Build hop); a separate Coordinator track in Settings (Daily already is the list of efficient models).
- Risk: a coordinator in a project whose Daily track has one model and no room now gets the limit card where it used to continue on Complex. That is the owner's rule.

## Decisions

### Asked
- D-01: Engine fix as recommended in the December 23 report → go (owner, December 23, 2026: "Yes, go ahead and apply everything as recommended").
- D-02: GPT-6.3 Astra allowed on Daily and as a coordinator fallback after Opus 5.5 → yes, option A (owner, same message). Recorded in project memory `decision_coordinator_fallback.md`.
### Defaulted (change any before sw-do)
- D-03: A coordinator's Daily order is the track's own order, so Opus 5.5 on Claude Code comes before the saved model on another source (reversible).
- D-04: The ceiling exempts the coordinator's saved model, so a person's own pick of Fable 5.2 keeps working (reversible).
- D-05: A person-written fallback list in single-model mode is left as written; the ceiling applies to chains derived from the tracks (reversible).
- D-06: Refusal holds and the saved-model-only way back are a follow-up increment (reversible).
- D-07: Coordinator mode applies on Tracks projects only. In single-model mode the tracks are the person's ranked fallback list, and existing tests keep a coordinator on a named fallback there (`providerFallback.test.ts`, "ranked model lanes"); the owner's projects all run Tracks (reversible).
- D-08: The server carries the flag on the per-thread limit rule (`threadLimitRule`, `ProviderFallbackRule.coordinatorThread`) instead of a parameter on each sweep step, because the sweep re-plans on a fresh thread read under the settings lock (reversible).
### Open
- none

## Tasks

### T-01 Coordinator mode in the shared resolver
- AC: AC-01, AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/regularTrack.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTiers.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.coordinator.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/providerFallback.coordinator.test.ts packages/shared/src/providerFallback.test.ts packages/shared/src/providerFallback.regularTrack.test.ts packages/shared/src/providerFallback.sameModelFirst.test.ts packages/shared/src/providerFallback.dailyContinuation.test.ts packages/shared/src/modelTiers.test.ts

### T-02 Pre-turn selection steps down from a Complex-only fallback
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.coordinator.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/providerFallback.coordinator.test.ts packages/shared/src/providerFallback.test.ts
**Dependencies**: T-01

### T-03 Server sweep and unopenable fallback use coordinator mode
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/unopenableFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.coordinator.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderFallbackWorker.coordinator.test.ts apps/server/src/orchestration-v2/ProviderFallbackWorker.idlePreswitch.test.ts
**Dependencies**: T-01

### T-04 Worker wakes use the coordinator's turn selection
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/LaunchedWorkerWake.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/LaunchedWorkerWake.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/LaunchedWorkerWake.test.ts apps/server/src/project/ProjectCoordinatorService.test.ts
**Dependencies**: T-02

### T-05 Web mirror and the Complex track text
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelLanesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorRunningModel.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/coordinatorRunningModel.test.ts && node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json && node node_modules/typescript/bin/tsc --noEmit --project apps/server/tsconfig.json
**Dependencies**: T-01, T-02

### T-06 Review, pull request and merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1997-coordinator-daily-fallback/reports/review.md | Test: gh pr checks --repo anton-abyzov/persi (required checks green)
**Dependencies**: T-01, T-02, T-03, T-04, T-05
