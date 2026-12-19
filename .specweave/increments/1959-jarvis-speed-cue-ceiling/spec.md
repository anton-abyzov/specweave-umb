# Saved plan speed caps the Jarvis speed cue

## Problem

On a ChatGPT plan, Persi Jarvis offers three speeds: Standard, Faster and Ultrafast (`packages/shared/src/liveAgent/planStatus.ts`). The person saves one in Settings. A spoken speed cue overrides it upward. On a final, non-speculative request, `request.boost` or a match from `speedInstruction(request.task)` asks Codex for `ultrafast` whatever is saved, Standard included (`apps/server/src/liveAgent/LiveAgentModels.ts`, the tier choice in `turn`).

`speedInstruction` matches ordinary words such as "quickly", "faster" or "real quick" next to an action verb, and the desktop sets `boost` for a mid-task "faster". On GPT-6.1 Terra that request then runs at Faster (2.5 times plan usage); on a model with Ultrafast, 6 to 8 times. Increment 1907 decided (D-02) "Nothing turns Ultrafast on by itself". Increment 1925 added the cue and promised "No new billing path or change to saved defaults". The cue is a quota escalation with no consent step.

## Scope

In: the plan tier the server asks for on a cued or boosted final request. Out: what `speedInstruction` matches, the desktop `boost` signal and its non-billing effects (such as the shorter app-open peek), the Settings UI, saved files, `planRecommendedTier`, the adapter's step-down rule and the API-key route.

## Amends increment 1925

1925 AC-01 said a speed cue requests "the fastest allowed plan tier for this task". This increment defines "allowed": the saved speed is the ceiling. A cue or boost may select a speed up to the saved one, never above it. With Standard saved, a cue changes no tier. 1925's other effects of the cue stay.

## Acceptance Criteria

- [ ] AC-01: With Standard saved, a boosted final request and a cued final request ("quickly show the next move") ask Codex for Standard.
- [ ] AC-02: With Faster saved, the same requests ask for Faster; with Ultrafast saved, they ask for Ultrafast. A cue never asks for a tier above the saved one.
- [ ] AC-03: Speculative and uncued requests keep asking for the saved tier, and the saved tier itself is never changed by a cue.

## Approach

In `LiveAgentModels.ts` the turn's tier becomes the saved tier for every plan request. The cue's ceiling is the saved speed and the fastest tier at or under it is the saved one, so no branch on the cue remains in the tier choice. The plan adapter's existing step-down still applies when a model lacks that tier. The `speedInstruction` import stays only if something else in the file uses it.

The regression test in `apps/server/src/liveAgent/liveAgent.test.ts` replaces "a speed cue uses the fastest plan tier for just that task": for each saved tier it sends a cued, a boosted, a speculative cued and a plain request on a stub model that lists both priority and ultrafast tiers, and checks the tier asked for and served in the plan turn header. It fails on `origin/main`, where Standard and Faster saved still ask for Ultrafast.

Rejected: a per-request consent prompt for a faster tier (new UI and a billing decision outside this fix); removing the cue's match (its non-billing effects stay).

Risk: a person who relied on "quickly" to get Ultrafast with Standard saved now gets Standard. That is the agreed behaviour; they can save Faster or Ultrafast.

## Decisions

### Asked
- D-01 Can a spoken cue raise the plan tier above the saved speed? → No. The saved speed is the ceiling (agreed with the 1955 integration owner).
### Defaulted (change any before sw-do)
- D-02 Keep the cue's non-billing effects (shorter app-open peek, desktop boost signal) → kept.
### Open
- none

## Tasks

### T-01 Cap the cued plan tier at the saved speed
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/liveAgent.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/liveAgent.test.ts
