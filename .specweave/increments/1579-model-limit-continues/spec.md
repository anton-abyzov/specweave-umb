# A model limit continues on the next model instead of blocking the thread

## Problem

On November 30, 2026, two worker threads on M5 ("Redesign the GitHub README", increment 1576, and "Vendor lock-in video series") ran Claude Fable 5.2 and stopped with "You've hit your Fable limit · resets Dec 5 at 8am". Only Fable's own weekly window was spent: the Claude account's weekly read 58%, and Opus 5.5 on the same login had room. Neither thread moved. Each sat until the coordinator moved it to Opus 5.5 by hand (runs 3 of both threads were started by the coordinator's `thread-send` messages, not by a `limit-fallback:` continuation). The README thread's record held a limit-recovery wait armed for the December 5 reset.

Root cause, reproduced against M5's settings (Tracks project, a saved Daily list, Complex and Review built-in):

1. On a Tracks project a stopped thread falls back along its own track only (`tierFallbackChain` uses no other lane in Tracks mode). The threads had no routing lane, so their model put them on the built-in Complex track: Fable 5.2, then GPT-6.2 Astra.
2. Codex lists GPT-6.2 Astra but had no fresh usage read (the capabilities read shows `usedPercent: null`, `observedAt: null`). An entry with unknown usage is never taken automatically, so the Complex chain was empty.
3. The resolver returned nothing, the switch did not happen, and the thread was armed to resume at the Fable reset, five days out.
4. Had it switched, there was no way back either: `apiCreditOrigin` treated a move that stays on the same account (Fable to Opus on `claudeAgent`) as no move, so the thread would never return to Fable after the reset.

The owner's words (November 30, 2026): "Maybe we could come up with a simpler idea so that we don't block the full thread. Suggest using the AnyModel available model in order to complete this complex work, or at least ask about switching to a regular model."

This reverses the November 17 and 19 rule in `decision_model_tracks` that a Complex thread with no room on its track waits for the reset.

## Scope

In: the Complex-to-Daily continuation in the shared resolver; the way back for a same-account model move; the reason on the "Switched model" row; a recommended pick on the usage-limit card when nothing continues by itself.

Out: the Threads panel's Needs you group for usage-limit threads (increment 1578 owns it; no shared files); an automatic hop onto an open-model route (AnyModel) or a free model; machine handoff rules.

## Acceptance Criteria

- [ ] AC-01: On a Tracks project, a thread on the Complex track (by lane, or by its model when it has none) that stops on a model-scoped limit, with no other Complex entry that can verifiably take it, continues on the first Daily entry with room, including another model on the same account (Opus 5.5 after a Fable limit), instead of waiting for the reset.
- [ ] AC-02: A verified next Complex entry still goes first. The Daily step never takes a free model (GPT-6 Luna), an open-model route, a Review-only model or a per-token source. Daily work never moves to Complex, and review work keeps the Review track.
- [ ] AC-03: The track state the machine handoff reads is unchanged: Complex still reads as out here, so a machine that has the Complex track takes the thread first when the project hands off on limits.
- [ ] AC-04: A thread the limit moved to another model on the same account goes back to its model once that model's window resets or reads as having room; room on the stand-in alone does not send it back; a person's pick has no way back.
- [ ] AC-05: The "Switched model" row after a limit fallback names the reason: "Claude Fable 5.2 limit until Dec 5", or "<model> limit" when no reset is read. Other moves show no reason.
- [ ] AC-06: When nothing continues the thread by itself, the usage-limit card preselects one recommended model as its main button (first entry that can run, else first with unread usage; never full or per-token), and a Complex thread's menu also lists the Daily track.

## Approach

- `packages/shared/src/dailyContinuation.ts` (new): `ownTrackLane`, `crossesToDaily`, `dailyEntryTakesComplexWork`.
- `packages/shared/src/providerFallback.ts`: in the Tracks branch of `resolveProviderFallbackPass`, after the own track gives nothing, try the Daily lane through the same `describeFallbackOrder`. Because `resolveProviderFallback` runs a verified pass first, verified Complex beats verified Daily beats unverified Complex. Kept out of `tierFallbackChain`, so `limitHandoffTrackState` and the picker's chain are unchanged.
- `apps/server/src/orchestration-v2/providerOpenFailure.ts`: `apiCreditOrigin` counts a move to another model on the same instance as a move when the thread's model is known.
- `packages/client-runtime/src/handoff.ts`: `limitSwitchReason` (a `limit-fallback:` start message, plus the live reset of the source model). `V2LifecycleRow.tsx` shows it on both switch rows; eight phrase files carry the two new phrases.
- `apps/web/src/components/chat/limitCardChoices.ts` (new) and `ChatView.tsx`: the card's order and recommendation; the banner's resolver call now passes the thread's lane, matching the server.
- Rejected: widening `tierFallbackChain` in Tracks mode, which would make Complex never read as "out here" and stop machine handoff; hopping to AnyModel routes automatically, which 1513 keeps to tracks the person put them on.
- Order with machine handoff: own track here, then a machine that has Complex (only when the project hands off on limits), then Daily here, then the card.
- Risk: `providerFallback.ts` was already 1,931 lines; this adds 12. The new logic lives in its own module.

## Decisions

### Asked
- D-01 Should a Complex thread wait for its reset or continue on another model? → Continue; never block while another model can take it (owner, November 30, 2026, via the coordinator).
### Defaulted (change any before sw-do)
- D-02 Order → own track, then a machine with the same track (when handoff is on), then Daily on this machine, then the card. Reversible.
- D-03 AnyModel open-model routes and GPT-6 Luna stay manual picks on the card, never an automatic hop for Complex work (1513 rule kept). Reversible.
- D-04 Daily work never crosses to Complex (Fable only when named, November 17 rule kept).
### Open
- none

## Tasks

### T-01 Complex continues on Daily in the shared resolver
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/dailyContinuation.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.dailyContinuation.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.regularTrack.test.ts | Test: node node_modules/vite-plus/bin/vp test run --config vite.config.ts packages/shared/src/providerFallback.dailyContinuation.test.ts packages/shared/src/providerFallback.regularTrack.test.ts

### T-02 The way back after a same-account model move
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/providerOpenFailure.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitFallbackDailyContinuation.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/limitFallbackDailyContinuation.test.ts

### T-03 The switch row names the limit
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/handoff.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/handoff.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/V2LifecycleRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/handoff.test.ts apps/web/src/i18n

### T-04 The limit card recommends a model
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/limitCardChoices.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/limitCardChoices.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/limitCardChoices.test.ts
