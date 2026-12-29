# 1709 Models gets its own Settings area with an overview

## Problem

Providers, models and tracks are the settings the owner uses most, but since 1685 they sit as two tabs of Agents beside Integrations, Skills and Mods, and nothing shows the three tracks, their models' usage and each provider's sign-in together. The owner (December 8, 2026): keep the most important things at the root and put the details as tabs on the side.

## Scope

In: a sixth Settings area, Models, between Machines and Agents; its root page, Overview, showing this machine's Daily, Complex and Review tracks with each model, its source and usage, and every provider's sign-in and usage; its pages Overview, Tracks (the current Models page, same address), Providers (same address) and Usage (limits for the picked machine); Agents keeps Agents, Integrations, Skills and Mods; on desktop every area's pages list under it in the sidebar instead of the tab row, which stays on phones; search, links and the guided tour follow.

Out: any change to which models a track holds, fallback, review rules or permissions (the December 8 decisions, no OpenAI on tracks and Neon as the only reviewer, are another thread's); the full Usage sheet at `/usage`.

## Acceptance Criteria

- [ ] AC-03: On a window at least 768 px wide the open area's pages list under it in the sidebar and the tab row is hidden; on a narrower window the tab row shows as before
- [ ] AC-04: Usage shows the usage limits of the picked machine and links to the full Usage sheet
- [ ] AC-06: In a track and in Sources, a row moves by drag (a lifted copy, a line where it will land, a spring settle, none when the system asks for reduced motion), by ⌥↑ and ⌥↓ (⌥⇧ for the top or bottom) and by Move to top, Move up and Move down in the row's menu; after each move a toast names the new position with Undo, and Undo restores the order before the move
- [ ] AC-07: A track row shows its first source with its state (Ready, Limit until a time) and the other sources as small icons with a state dot; expanding them lists the sources in order with the same moves. Only the first source is saved per model, so moving another source to the top runs the model there (with Undo) and other moves say the rest follow the Sources order
- [ ] AC-08: Under an "AI" heading the sidebar lists Models, Providers, Instructions, Integrations, Skills and Mods as their own entries (owner request, December 8, 2026); Agents is gone as an entry; Models opens the Tracks page, which starts with each provider's sign-in and usage, and lists Tracks, Defaults and Usage beside it; Instructions (`/settings/agents`) keeps global instructions and response style
- [ ] AC-09: Default model and Text generation model move to Models > Defaults (`/settings/model-defaults`) with the same scope choices as before; search finds them there, and `/settings/agents#default-model`, `#text-generation` and `/settings/model-overview` open their new places; `/settings/models` and `/settings/providers` keep their addresses, search entries and deep links (kept from AC-01)
- [ ] AC-10: Where Default model or Text generation model differ between machines, the row names each machine's value and offers "Use this on all machines" (one per value) and "This machine only" (switches the page to this machine); machines that are offline are named as not updated
- [ ] AC-11: The guided tour, labels and new phrases are translated in all 9 languages; component tests cover the source chain with several sources per model and the machine-difference note with two machines; web typecheck, lint on the web files this increment's pull requests changed, and the settings and tour tests pass (kept from AC-05; the full web lint is 2094 AC-04)

### Superseded criteria (December 28, 2026)

PR #1406 shipped the first layout. The owner's later request the same day (AC-08 to AC-11, D-04, D-05, PR #1414) replaced it, and the newer design stays. Every clause that still applies moved to the criterion named here.

- Was "AC-01: The Settings sidebar lists Persi, Machines, Models, Agents, Projects and App; Models holds Overview, Tracks, Providers and Usage; Agents holds Agents, Integrations, Skills and Mods; `/settings/models` and `/settings/providers` keep their addresses, search entries and deep links". Replaced by AC-08 and D-05. The kept addresses moved to AC-09.
- Was "AC-02: Overview shows, for the picked machine, the Daily, Complex and Review tracks in order with each model's name, the source it runs on and that source's used percent (or why it cannot run), and each provider with its sign-in state and used percent; each track and the provider list link to the page that edits them; it adds no control that changes a setting". Replaced by D-05: the Tracks page opens with each provider's sign-in and usage, and it is editable by design.
- Was "AC-05: New labels are translated in all 9 languages; the guided tour names six areas; web typecheck, lint and the settings and tour tests pass". Merged into AC-11. The six-area tour count no longer applies.
- The lint part of AC-11 was "web typecheck, lint and the settings and tour tests pass", which meant lint of the whole web app. On December 28, 2026, Anton moved the full web lint to 2094 AC-04. It does not pass: the last full run found 859 errors in 170 files. 1709 keeps lint on the files changed by PRs #1406, #1414 and the 1709 part of #2182.

## Approach

All code is in `repositories/anton-abyzov/specwithcode/apps/web/src`. Layouts considered (mockups in `reports/a.png`, `reports/b.png`, `reports/c.png`): A, a tab row on top like the other areas; B, a tab rail inside the page (a third column in a dialog that is 1,180 px at most); C, the area's pages nested under it in the sidebar. Chosen: C for every area, so the whole of Settings has one pattern and the details sit on the side as the owner asked; phones keep the tab row because the nav there is a strip capped at 40% of the height.

1. Areas (`components/settings/settingsSearch.ts`): new paths `/settings/model-overview` and `/settings/model-usage`; area Models; `/settings/models` is labelled Tracks. Both new pages are single-machine like Models (`settingsPageScope.ts`).
2. Overview (`components/settings/ModelOverviewPanel.tsx`, `modelOverview.logic.ts`): rows from `describeTrack` and `savedModelTracks`; source state from `sourceStatus`; percent from `providerUsedPercent`; providers from the machine's `serverConfig.providers`.
3. Usage (`routes/settings.model-usage.tsx`): `UsageLimitsSection` for the picked machine, plus a link to `/usage`.
4. Sidebar (`SettingsSidebarNav.tsx`) lists the active area's tabs under it at md and up; `SettingsAreaTabs` gets `md:hidden`.
5. Tour and phrases.

## Decisions

### Asked
- D-07 Move the full web lint requirement from AC-11 to 2094, and complete 1709 on its own files → yes (Anton, December 28, 2026)
### Defaulted (change any before sw-do)
- D-01 Layout C for every area, tab row kept on phones (owner asked for details as side tabs; one pattern across Settings).
- D-02 The Models page keeps its address and becomes the Tracks tab; Overview is the area's first page, so the sidebar entry opens it.
- D-03 Overview reads only; editing stays on Tracks and Providers.

- D-04 Default model and Text generation get their own Models page, Defaults, instead of joining the single-machine Tracks page: they keep the all-machines and project scopes they had on Agents, so the machine-difference note has something to resolve (December 8, 2026).
- D-05 Overview folds into the Tracks page (provider sign-in and usage at its top); `/settings/model-overview` redirects there.
- D-06 "Use this on all machines" is a scoped settings write to every connected machine, not a new shared section of 1711's model setup sync.

### Open
- none

## Tasks

### T-01 Models area, Overview, Usage and side tabs
- AC: AC-03, AC-04, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/routes, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/guidedTour, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/apps/web/src/routeTree.gen.ts | Test: cd apps/web && npx vp test run src/components/settings src/components/studio/guidedTour src/i18n

### T-03 Reorder rows: drag, keys, row menu, Undo, compact source chain
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SortableOrderList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/sortableOrder.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/sortableOrder.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/settingsAreas | Test: cd apps/web && npx vp test run src/components/settings

### T-04 AI group in the sidebar, Defaults page, machine-difference note
- AC: AC-08, AC-09, AC-10, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/routes, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/guidedTour, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/apps/web/src/routeTree.gen.ts | Test: cd apps/web && npx vp test run src/components/settings src/components/studio/guidedTour src/i18n

### T-02 Pull request, review on Gemini 4 Neon, merge
- AC: AC-03, AC-04, AC-06, AC-07, AC-08, AC-09, AC-10, AC-11 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required
