# 1685 Settings regrouped around Percy: five areas, one tabbed page each

## Problem

Settings has 23 pages under five headings that follow the code, not what a person wants to change. General holds 58 of the 165 searchable settings from at least eight subjects (notifications, updates, keep-awake, thread behaviour, composer, diffs, default model, dictation and voice calls, Percy). Percy is configured in seven places. `SettingsPanels.tsx` is 3,973 lines, over the 1,500-line rule.

Design source: `.specweave/reports/threads/2026-12-06-percy-front-door-access-specweaves-a01a99-c59388.md`, section 5. The owner approved the regroup on December 6, 2026 and chose "All at once" (steps 1 to 3 in one increment).

## Scope

In: five areas Percy, Machines, Agents, Projects and App; a new Percy page, a new Threads page (Projects) and a new Updates page (Machines) that take General's settings; one sidebar entry per area with its pages as tabs; redirects for old General anchors; search entries moved with their rows; guided tour wording; area labels in all 9 languages; a reserved place on the Percy page for voice settings and photo approval.

Out: permission logic and Percy's project access (another thread, section 1 of the report); the Access summary, reach and reminders (step 4); the voice and photo-approval settings themselves; the phone app's settings sheet; Quick ask (1678).

## Acceptance Criteria

- [ ] AC-01: The Settings sidebar lists five entries, Percy, Machines, Agents, Projects and App, and each opens one page whose tab strip lists that area's pages; every page belongs to exactly one area, and owner-only or conditional pages (Connect admin, Project, Design systems) show as tabs under the same rules as before
- [ ] AC-02: General keeps only notifications, sidebar, composer, confirmations, time format, guided tour, about and legacy rows; Percy, dictation and voice calls are on the Percy page; updates, keep-awake, background activity, restarts and diagnostics on the Updates page in Machines; new-thread defaults, permissions, thread behaviour and diff settings on the Threads page in Projects; the text generation model on the Agents page
- [ ] AC-03: Every one of the 165 searchable settings still has a search entry whose page renders its anchor, and a search result opens the moved row on its new page
- [ ] AC-04: An old link such as `/settings/general#percy-shared` opens the row on its new page; every other existing `/settings/...` path keeps opening the same page
- [ ] AC-05: The Percy page has a Voice section that holds today's voice rows (voice calls with the coordinator, dictation language and mode) and links to the dictation shortcut in Keybindings, with one line reserving room for Talk to (Percy or a coordinator), the engine (Built-in, GPT-Live, Gemini Live) with its key and monthly spend limit, Speak replies (Short or Full) and Locked iPhone, and no voice-approval switch; and a Photos line saying photo approval will be set there. Neither reserved part adds a control or claims today's photo behaviour, since photo approval is not built on `main`
- [ ] AC-06: The guided tour points at the new areas and its two settings steps describe them; the five area names and new page names are translated in all 9 languages
- [ ] AC-07: `SettingsPanels.tsx` is under 1,500 lines, and web typecheck, lint and the settings and guided tour tests pass
- [ ] AC-08: A switch whose selected machines or project copies disagree shows that only where a page changes several of them at once: Updates and Storage are set one machine at a time and never show it; where it stays, the switch carries a label ("On for 1 of 2 machines", "On for 1 of 2 copies", or "Differs") and a hover text naming who is on, who is off and that a click turns it on for all; a field-level switch is mixed only when its own field differs; every inventoried switch and its decision is listed in `reports/mixed-switches.md`

## Approach

All code is in `repositories/anton-abyzov/specwithcode/apps/web/src`.

1. **Areas** (`components/settings/settingsAreas.ts`, new). `SETTINGS_AREAS`: id, label, icon key and ordered paths. Percy: percy, google, messaging. Machines: machines, updates, storage, chrome, connect-admin (plus connections and diagnostics, unlisted). Agents: agents, providers, models, mods, skills, integrations. Projects: projects, threads, source-control, scheduled-tasks, archived, design-systems. App: general, appearance, keybindings, snap-shot, privacy (plus open-source-licenses, unlisted). `settingsAreaForPath(pathname)` resolves sub-paths (Integrations tabs, Connections, Diagnostics). `SETTINGS_NAV_GROUPS` stays as the area list so search sorting, tests and the tour read one source.
2. **Sidebar and tabs**. `SettingsSidebarNav` renders five entries; a click opens the area's first visible page. `SettingsAreaTabs` (new) renders above the page in `routes/settings.tsx`, modelled on `IntegrationsTabStrip`; each tab keeps `data-settings-nav-item={path}`. The breadcrumb reads `Settings / Area / Page`. Pages keep their routes, scope sentence and picker.
3. **General split**. New panels `PercySettingsPanel.tsx`, `ThreadsSettingsPanel.tsx`, `UpdatesSettingsPanel.tsx`, `TextGenerationSettings.tsx`, and the General panel moves to `GeneralSettingsPanel.tsx`, so `SettingsPanels.tsx` drops under 1,500 lines. The three new pages are global like General (`settingsPageScope.ts`). Routes `settings.percy.tsx`, `settings.threads.tsx`, `settings.updates.tsx`.
4. **Search and old links**. Moved entries change `to`. `routes/settings.general.tsx` redirects an anchor whose entry or section moved to its new page, keeping the search keys. Links in the app that point at moved rows are updated.
5. **Percy page voice section**. Source: `.specweave/reports/threads/2026-12-06-voice-percy-live-conversation-car-634107-48fb9a.md`, "Settings proposal". One section, Voice, ordered by the report's groups. Built today: the voice-calls switch and dictation language and mode (Listening group, this device), moved from General > Advanced; the dictation shortcut stays in Keybindings and is linked, not copied. The other rows (Talk to, Engine with its key and monthly limit, Reply voice, microphone, vocabulary, Hands-free) are not built: the section shows one muted line naming what comes there, and `PercySettingsPanel.tsx` keeps one slot component per group so the voice increment fills them without moving rows. The wave-icon dialog (`VoiceSettings.tsx`) is untouched; it becomes a shortcut into this section in the voice increment.
6. **Tour and labels**. Tour steps target `[data-settings-nav-group="Projects"]` and `"App"` with new text; phrases in 8 catalogs.

7. **Mixed switches** (owner request relayed December 6, 2026). `mixedSwitch.logic.ts` builds the label and hover words from the targets; `ui/switch.tsx` shows them through `mixedWords`; `ScopedSwitch` and the new `useMixedSwitch(read)` pass them. Updates and Storage join the single-machine pages in `settingsPageScope.ts`. Inventory and decisions: `reports/mixed-switches.md`.

Rejected: one route per area with page content swapped by a query key (breaks every existing link and the search destinations); removing the mixed state everywhere (a page that writes every machine at once must not show a value only some machines have, and a click must say what it sets).

Risks: tests that click a sidebar page entry; scope boundary rules keyed by path (new pages are added to the global set).

## Decisions

### Asked
- D-01 Regroup order → "All at once" (owner via coordinator, December 6, 2026).

### Defaulted (change any before sw-do)
- D-02 Pages keep their URLs; an area is a set of tabs over them, so deep links and search destinations stay valid.
- D-03 The default model moves to the Agents page as its own section, with Text generation; Threads keeps permissions and the other new-thread defaults.
- D-04 Version and the update button stay in App > General (About); automatic update preferences, pause and keep-awake move to Machines > Updates.
- D-05 Skills sits in Agents, as the report proposes.
- D-06 Voice reserves room only: no voice row is added or moved except the three General already had; per-reach tags (you, this machine, this device) wait for the voice increment.

### Open
- none

## Tasks

### T-01 Areas, sidebar, tab strip and breadcrumb
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsAreas.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsAreaTabs.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsSidebarNav.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsBreadcrumb.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsNavGroups.test.ts | Test: cd apps/web && npx vp test run src/components/settings/settingsNavGroups.test.ts

### T-02 Split General into Percy, Threads, Updates and Agents
- AC: AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsPanels.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GeneralSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PercySettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ThreadsSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/UpdatesSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes | Test: cd apps/web && npx tsc --noEmit

### T-03 Search entries and old-link redirects
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.general.tsx | Test: cd apps/web && npx vp test run src/components/settings

### T-04 Guided tour and translations
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/guidedTour, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd apps/web && npx vp test run src/components/studio/guidedTour src/i18n

### T-06 Mixed switches: per-machine Updates and Storage, label and hover text
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/mixedSwitch.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/useMixedSwitch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ScopedSwitch.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ui/switch.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsPageScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings | Test: cd apps/web && npx vp test run src/components/settings src/components/ui

### T-05 Pull request, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required
