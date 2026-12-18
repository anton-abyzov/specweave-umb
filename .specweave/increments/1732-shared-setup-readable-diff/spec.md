# Shared model setup choice: readable machine differences

## Problem

Settings > Models > Tracks shows the card "Use one model setup on all your machines" (1711). Under each machine it prints every difference as one long sentence per list. The owner on December 9, 2026: "It seems like it's too much text here. It makes it unreadable."

Evidence, from the owner's screenshot with four machines:

- A machine's block runs to 15 lines. "Never continue on" alone lists 20 to 35 models, including a "reorders" clause, although that list is a set and its order means nothing.
- Rows read `gemini-4-neon (acpRegistry_github_copilot_2)`: a row is named from the catalog of the machine that would receive it, and that machine has neither the source nor the model, so the raw ids show. Lowercase ids (`muse-wonder-full-1.0`, `gpt-5-mini`) sit next to display names.
- Nothing says that a row a machine would receive cannot run there, which is the fact behind those raw ids.
- Nothing helps pick: the owner cannot see at a glance which machine is nearly the same as this one.

## Scope

In: the one-time choice (`ShareSetupChoice`) and the names `machineSetupDiff.ts` gives rows, which the status view's "is skipped on this machine" lines also use. Out: how sections sync, mapping one account's source ids across machines, the status view's layout.

## Acceptance Criteria

- [ ] AC-01: Collapsed, a machine that differs shows one sentence and one chip per part that changes (Daily, Complex, Sources order, Review, Fallback order, Never continue on, each changed switch or number). A list chip carries counts with signs (+2 −1) and words for reordered and changed options; no model name shows until "Show changes" is pressed.
- [ ] AC-02: "Show changes" lists each part's rows grouped as Adds, Removes, Reorders and Changes effort or Ultracode, one row per line. A group longer than 6 rows shows 6 and "Show all N". "Never continue on" shows counts only until its own "Show models" is pressed. A changed advisor model shows as "changed" in its chip and by name in the detail.
- [ ] AC-03: A row is named by its display name and its source's display name whenever any connected machine's catalog knows them: the receiving machine's first, then the chosen machine's, then the others. An entry of "Never continue on" without a source is named from any catalog that lists the model. A raw id shows only when no machine knows the name.
- [ ] AC-04: "Never continue on" never reports a reorder.
- [ ] AC-05: An added row that cannot run on the receiving machine says why (the reasons 1711 already has, and "this source has another id there" when that machine has a source of the same name under another id), and the collapsed line says how many such rows there are.
- [ ] AC-06: The other machine whose setup differs least from this machine's carries the badge "Closest to this machine", whichever machine is selected. No badge when another machine is already the same as this one, on a tie, or when fewer than two machines differ.
- [ ] AC-07: At 420 px wide nothing overflows the card: chips and rows wrap, and the button and its note stack.
- [ ] AC-08: Every new phrase is translated in the 8 languages; the card's unit test and the headless fixture pass; before and after screenshots at 900 px and 420 px are saved.

## Approach

1. `machineSetupDiff.ts`: `rowName` takes an ordered list of catalogs and resolves the source label and the model name separately. `SetupListChange` gains `blocked` (added rows that cannot run there, with the reason). `listDiff` takes `ordered`; the excluded list passes false. A `setupDistance` counts differing rows and fields between two setups for AC-06.
2. `SharedModelSetupCard.tsx`: the choice moves to a new file `ShareSetupChoice.tsx` with the summary chips and the expandable detail, so the card file stays small. The expand button sits outside the radio's label.
3. Phrases in `apps/web/src/i18n/phrases/sharedModelSetup/*.ts`. No sentence carries a count, because phrases have no plural forms.
4. Fixture `apps/web/tests/shared-setup`: machines get their own catalogs and source ids, and a long "Never continue on" list, so the before screenshot reproduces the owner's. `verify.mjs` adds a 420 px pass and an expanded state.

Rejected: a side-by-side table (machines by parts). With 7 parts it needs about 700 px and scrolls sideways in a narrow window; the wrapping chips carry the same cells. Rejected: a count sentence ("differs in 5 parts"), which needs plural forms the phrase catalog does not have; the chips are the count.

Risk: two machines may name the same account's source differently, so a row can be both added and removed under one name. The blocked reason (AC-05) explains it; mapping sources is out of scope.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 chips instead of a compare table (reversible).
- D-02 "Never continue on" opens on request only; other groups show 6 rows (reversible).
### Open
- none

## Tasks

### T-01 Names, blocked rows, unordered exclusions, distance
- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineSetupDiff.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SharedModelSetupCard.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/SharedModelSetupCard.test.tsx

### T-02 Summary chips, expandable detail, phrases, fixture
- AC: AC-01, AC-02, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SharedModelSetupCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ShareSetupChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SharedModelSetupCard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/apps/web/tests/shared-setup | Test: node apps/web/tests/shared-setup/verify.mjs

### T-03 Pull request, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required
