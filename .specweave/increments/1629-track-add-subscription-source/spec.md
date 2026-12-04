# Adding a model to a track uses its subscription source instead of refusing on a per-use one

## Problem

On M5, Settings > Models > Complex > Add model > "Gemini 4 Neon" adds nothing and shows "That source is billed per use, so a track never starts work on it. Pick it for one thread instead." The same model already sits on Daily with GitHub Copilot Enterprise and GitHub Copilot as Ready subscription sources, and Antigravity and Gemini CLI as "Billed per use, never automatic".

Root cause: the model picker groups one model under several sources and hands the page a single `(instanceId, model)` pair. `trackEntryRefusal` in `packages/shared/src/modelTrackRules.ts` checks only that one source with `sourceHold` and refuses when it is per-token or unknown-billing. It never looks at the other sources that list the same model. So whenever the picker's instance for a model is a held one (here Gemini CLI, signed in with a Gemini API key), the model cannot join any track, even though a subscription serves it.

Related: `isGeminiSpendProvider` in `packages/shared/src/providerFallback.ts` marks every instance whose id or name contains "gemini" as per-token, whatever its sign-in. A Gemini CLI signed in with Google (a paid Gemini Code Assist license) is labelled "Billed per use", which is wrong; its billing is not reported.

## Scope

In: the add rule on all three tracks (Daily, which is also where routines run, Complex and Review), the refusal wording when no subscription source exists, and the Gemini Google-login billing label.

Out: the model picker, provider setup and Gemini CLI sign-in (owned by the "New models missing in older threads' picker" thread). Adding a model that only per-use or unknown-billing sources serve stays refused: saving it would name that source, and a named held source runs unasked. That is a spending choice for the owner (D-02).

## Acceptance Criteria

- [ ] AC-01: Adding a model whose picked source is per-token or unknown-billing, while another enabled source that is neither lists the same model, saves the entry on that other source (first by the Sources order) and shows no refusal. Covers Daily, Complex and Review.
- [ ] AC-02: The new row lists the held sources after the automatic ones, marked never automatic, exactly as a built-in row does.
- [ ] AC-03: A picked source that is not held is saved as picked, unchanged.
- [ ] AC-04: When every source that lists the model is held, the add is still refused, and the message says no subscription source serves the model on this machine.
- [ ] AC-05: Duplicate, full-list and free-model refusals are judged before the source, as today; an open-model route is still added by hand to Daily or Complex and refused on Review.
- [ ] AC-06: On track rows a Gemini CLI whose `auth.type` is a Google login (`oauth-personal` or `oauth-business`) reads "Billing unknown", not "Billed per use", and is still never picked on its own. A Gemini API key, Vertex, Agent Platform or an unset sign-in stays per-token.

## Approach

1. `packages/shared/src/modelTrackRules.ts`: add `trackEntrySource`, which returns the selection to save: the picked one when its source is not held (or is an open-model route), else the first source from `providersForModel` (same model, Sources order) that is not held and not an open-model route. `trackEntryRefusal` returns a hold only when `trackEntrySource` finds nothing; the per-token and unknown-billing reasons stay as refusal codes.
2. `apps/web/src/components/settings/ModelTracksSettings.tsx`: the add handler saves `trackEntrySource`'s selection; refusal wording for the two hold reasons names the missing subscription source.
3. `packages/shared/src/modelTrackRules.ts`: `sourceHold` returns `unknown-billing` for a Gemini-named instance on a Google login. `isGeminiSpendProvider` is untouched: narrowing it would let a Google-login Gemini CLI that reports usage become an automatic fallback, against the rule tested in `providerFallback.test.ts` ("never falls back onto Gemini unnamed").
4. `apps/web/src/components/settings/ProviderLimitSettings.tsx`: "Add to Daily" saves the same resolved source, so a fallback-order entry on a per-use source is never named on Daily.

Rejected: saving the entry on the held source with a consent prompt (a track entry is consent to run unasked; the per-model access card belongs to routes). Rejected: changing which instance the picker returns (other thread's files, and the page must be right whatever the picker hands it).

Risk: low; no automatic path changes.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: the replacement source is the first automatic one in the Sources order, the same order a row tries its sources in.
- D-02: a model served only by per-use or unknown-billing sources is still refused on a track.
- D-03: Gemini billing reads `auth.type` only, never the display label (agreed with the picker thread).
- D-04: the Google-login change is a label on track rows only; whether such a sign-in may ever run automatically is the owner's call.
### Open
- none

## Tasks

### T-01 Add rule picks the subscription source
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/packages/shared && npx vitest run src/modelTrackRules.test.ts`

### T-02 Models page saves the resolved source and words the refusal
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.addModel.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderLimitSettings.tsx | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && npx vitest run src/components/settings/ModelTracksSettings`

### T-03 Gemini Google login reads Billing unknown on track rows
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/packages/shared && npx vp test run src/modelTrackRules.test.ts`

### T-04 Review on Gemini 4 Neon, PR, merge, release
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode | Test: PR checks green on the merged head
