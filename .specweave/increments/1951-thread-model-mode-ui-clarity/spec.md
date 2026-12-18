# 1951 Clarify New threads use scope and multi-machine breakdown

## Problem
In Personal assistant (`Persi`) and code project Settings > Models, the `New threads use` control has four UX and functional clarity defects when a linked project spans multiple machines:
1. When machines disagree on `threadModelMode` (for example `Tracks` on `m4` and `One model` on `linux-mini`, `m1`, `win`, and `M5`), the select trigger renders `"Mixed"`, which reads like a third selectable mode instead of an aggregate state.
2. The row description omits actual scope and consequences (what changes vs. what stays untouched: Persi's / coordinator's model, explicit model picks, and pinned routines), contradicts mixed state by rendering only the single viewed machine's mode description, and says `"threads"` even in Personal assistant (`topics`).
3. The per-machine breakdown renders as a separate `.project-muted` paragraph below the row that is covered when the Select popup opens, hides overflow machine names in a mouse-only `title` tooltip (`+1 more`), and omits unavailable/disconnected or outdated connected machines. Meanwhile `formatSettingValueFor("threadModelMode", ...)` has no label mapping, so inheritance/override views show raw `"tracks"` / `"model"`.
4. `ProjectModelsTab` computes `usesTracks` from the single machine in view (`view?.threadModelMode === "tracks"`), hiding `Daily track` and `Complex track` (and any project-owned track overrides on other machines) when viewing from a `One model` machine, or hiding the `One model` picker when viewing from a `Tracks` machine.

## Scope
In:
- `settingValueLabels.ts` label mapping for `threadModelMode` (`"tracks"` -> `"Tracks"`, `"model"` -> `"One model"`).
- `ThreadModelModeSetting.tsx` (and helper logic): `"Varies by machine"` aggregate trigger label (never a third option), `personal` (`topics` / `Persi`) vs. project (`threads` / `coordinator`) vs. global scope copy with explicit consequences, visible concise per-machine breakdown in `SettingsRow`'s non-inert `status` slot, accessible keyboard/screen-reader details popover listing every machine in scope (connected writable, connected needing update, and not connected without double-counting), and `onResetOverride` wiring for skipped-machine feedback.
- `ProjectModelsTab.tsx`: pass `personal`, remove duplicate clipped `.project-muted` mixed breakdown and duplicate `"Threads the coordinator starts..."` line, derive `anyTracks` / `anyModel` across connected targets so mixed fleets show both Track parts and the One model picker with clear scope notes.
- Translations in all 8 `apps/web/src/i18n/phrases/projectModels/*.ts` catalogs for new/changed UI phrases.
- Unit tests (`settingValueLabels.test.ts`, `ThreadModelModeSetting.test.tsx`, `ProjectModelsTab.test.tsx`) and headless Playwright verification screenshots covering equal, mixed, and unavailable machine states.

Out:
- Changing any live settings, migration behavior, or backend model dispatch/routing logic.
- Refactoring unrelated settings rows or global `SettingInheritance` behavior.

## Acceptance Criteria
- [ ] AC-01: When `threadModelMode` differs across connected machines, the select trigger displays `"Varies by machine"` while its dropdown options remain strictly `"Tracks (Recommended)"` and `"One model"` (never a third option), and `formatSettingValueFor("threadModelMode", ...)` formats `"tracks"` as `"Tracks"` and `"model"` as `"One model"`.
- [ ] AC-02: The `New topics use` (Personal assistant) and `New threads use` (code project) row copy accurately states scope and consequences for equal (`Tracks`, `One model`) and mixed states, explicitly clarifying that Persi's / the coordinator's model, explicit model picks, and pinned routines do not change, while non-project global scope omits project-only references.
- [ ] AC-03: Whenever machines differ or any machine in scope is disconnected/needs an app update, the row renders a visible concise breakdown in a non-inert slot alongside an accessible keyboard/screen-reader details popover listing every machine once in its exact bucket (connected mode + source, connected but needs update, or not connected / not changed here).
- [ ] AC-04: In `ProjectModelsTab`, mixed-mode fleets keep both Track parts (`Daily track`, `Complex track`) and the `One model` picker (`props.worker`) visible with clear scope context rather than hiding either based on a single viewed machine, while preserving existing single-mode behavior and settings writes.
- [ ] AC-05: All new and updated UI strings are covered across the 8 localized `projectModels` phrase catalogs, and headless browser inspection verifies equal, mixed, and unavailable states without trigger clipping or overlapping breakdown text.

## Approach
1. Add explicit `threadModelMode` mapping in `apps/web/src/components/settings/settingValueLabels.ts` (scoped to `key === "threadModelMode"`, not global `VALUE_LABELS`) and extend `settingValueLabels.test.ts`.
2. Add pure machine-bucketing helper `apps/web/src/components/settings/threadModelModeBreakdown.ts` classifying every machine in scope into exactly one bucket (connected writable with mode + source, connected needing update with mode, or disconnected/unavailable) so outdated connected servers are never double-counted or mislabeled disconnected.
3. Update `apps/web/src/components/settings/ThreadModelModeSetting.tsx` to accept `personal?: boolean`, render `"Varies by machine"` when mixed, render scope-accurate descriptions (equal Tracks, equal One model, mixed, global vs. project vs. personal), wire `onResetOverride={reset}`, and place the visible concise summary + keyboard-accessible `<Popover>` details button in `SettingsRow`'s `status` prop (non-inert even when unavailable).
4. Update `apps/web/src/components/studio/ProjectModelsTab.tsx` to pass `personal={props.personal}`, remove the old mouse-only `title` mixed paragraph and duplicate Tracks paragraph, compute `anyTracks` / `anyModel` across `targets` (falling back to `view`), pass `usesTracks: anyTracks` to `projectModelPartsFor`, and show a concise scope note when both Tracks and One model are active across machines.
5. Update all 8 `apps/web/src/i18n/phrases/projectModels/*.ts` catalogs and add/update unit tests (`ThreadModelModeSetting.test.tsx`, `ProjectModelsTab.test.tsx`, `settingValueLabels.test.ts`).

## Decisions
### Asked
- none (requirements settled directly by user request and advisor review).

### Defaulted (change any before sw-do)
- D-01 Mixed-fleet `ProjectModelsTab` visibility → show both `Daily`/`Complex` track parts and `props.worker` when machines split between Tracks and One model, with a concise scope note (fixes hidden track overrides when viewing from a One model machine; reversible).
- D-02 Breakdown & details placement → place in `SettingsRow`'s `status` slot (never `children`) so the details popover stays focusable and openable when machines are unavailable (`SettingsRow` marks `children` inert on `unavailable`; reversible).
- D-03 Outdated connected machines → classify each machine into one bucket (connected writable, connected needing update, or not connected) instead of combining `targets` and `unreachableScopeMachines` raw (prevents double-counting; reversible).

### Open
- none

## Tasks

### T-01 Map threadModelMode labels and build single-bucket machine breakdown helper
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingValueLabels.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingValueLabels.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/threadModelModeBreakdown.ts | Test: pnpm --dir apps/web test -- src/components/settings/settingValueLabels.test.ts

### T-02 Upgrade ThreadModelModeSetting with Varies by machine, scope copy, and accessible details popover
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ThreadModelModeSetting.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ThreadModelModeSetting.test.tsx | Test: pnpm --dir apps/web test -- src/components/settings/ThreadModelModeSetting.test.tsx

### T-03 Update ProjectModelsTab mixed-fleet visibility, copy, and i18n catalogs
- AC: AC-02, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelsTab.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelsTab.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/projectModels/zh.ts | Test: pnpm --dir apps/web test -- src/components/studio/ProjectModelsTab.test.tsx
