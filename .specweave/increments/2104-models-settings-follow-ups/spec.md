# Models settings: reorder and machine note follow-ups

## Problem

The closing review of 1709 (Gemini 4 Neon, December 28, 2026, app commits `e624fe20a` and `8ec7d3347`) found two medium and two low problems that do not break a 1709 criterion. They were read in the code and not fixed there:

- **Medium:** in a track, moving a model's second source to first closes the expanded source list and drops keyboard focus. The row's key holds the first source's id, so the row is replaced (`ModelTracksSettings.tsx`, `key` and `runFirstOn`).
- **Medium:** after a move, the "moved" toast with Undo shows before the save finishes. If the save fails, a success toast and an error toast both show. In a project's model part, the saved toast has its own Undo, so one move shows two.
- **Low:** with the primary machine offline, "This machine only" in the machine-difference note can switch the page to a remote machine (`MachineDifferenceNote.tsx`).
- **Low:** `settingsSearch.test.ts` still has Default model at `/settings/agents`, and several 1709 behaviors have no direct test.
- **Nit:** after a person removes a model they had added, the note can still offer it until the provider is checked again. Decide with T-03 whether to skip custom entries in `source.models`.
- **Also:** reordering is not locked for someone without permission to write settings, and the `/settings/model-overview` redirect drops the hash.

## Scope

In: the four items above. Out: new Models settings features, which models a track holds, and the full web lint cleanup (2094).

## Acceptance Criteria

- [ ] AC-01: After a move that changes a model's first source, its source list stays open and keyboard focus stays on the moved source, so the next ⌥↑ or ⌥↓ works
- [ ] AC-02: A move shows one toast with Undo, after the save succeeds. A failed save shows only the error. Without permission to write settings, rows do not move. The same holds in a project's model part
- [ ] AC-03: With the primary machine offline, the machine-difference note's one-machine button names the machine it switches to
- [ ] AC-04: Direct tests cover the redirects from `/settings/agents` hashes and `/settings/model-overview`, the sidebar and tab row at 768 px, Undo after a track and a Sources move, the row menu, and the note's offline and one-machine text; the stale search fixture uses `/settings/model-defaults`

## Approach

Key track rows by something that does not change with the first source, and keep the expanded state on that key. Announce a move from the save's result instead of beside it. Risk: Undo must restore the order that was saved, also for a built-in track.

## Decisions

### Defaulted (change any before sw-do)
- D-01 Fixed after 1709 closes, because each 1709 criterion is met without them → default (reversible)
### Open
- none

## Tasks

### T-01 Keep the source list open and focused after a move
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.reorder.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/settings/ModelTracksSettings.reorder.test.tsx

### T-02 One toast, after the save
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/settings/ModelTracksSettings.reorder.test.tsx

### T-03 Name the machine in the one-machine button
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineDifferenceNote.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineDifferenceNote.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/settings/MachineDifferenceNote.test.tsx

### T-04 Add the missing direct tests
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/routes | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/settings src/routes
