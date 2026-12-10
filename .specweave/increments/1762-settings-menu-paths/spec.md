# Agents get current Settings menu paths

## Problem

The Settings sidebar was regrouped on December 8, 2026 (Persi, Machines; AI: Models, Providers, Instructions, Integrations, Skills, Mods; Projects, App), but prompts, MCP tool texts, server "next step" messages, UI strings and `docs/user/*` still name the old places: "Settings > Agents", "Settings > General", "Settings > Chrome", "Settings > Source Control" and others. On December 10, 2026 an agent told Anton to open "Persi Settings > Agents > Providers > Antigravity"; the right path is Settings > Providers > Antigravity. A scan of the app repository found 371 stale chains in 220 files. Agents also have no description of the current menu, so they guess.

## Scope

In: one source of truth for the Settings menu (`packages/shared/src/settingsMenu.ts`) with path builders; the current menu outline in agent guidance; fixes to every stale "Settings > ..." chain in shipped text (server, web, desktop, packages, Chrome extension, `docs/user`, `docs/studio`, internals docs) and their i18n keys and tests; a guard test that fails on a stale chain; a test that keeps the map in step with the web sidebar. Out: the mobile apps' own Settings screens (iOS, Android, `apps/mobile`), `CHANGELOG.md` history, other apps' settings (macOS System Settings, Claude Console, GitHub), editing project memory (stale entries are listed in the report).

## Acceptance Criteria

- [x] AC-01: `packages/shared/src/settingsMenu.ts` lists every sidebar area with its tabs, and `settingsMenuPath("/settings/providers", "Antigravity")` returns "Settings > Providers > Antigravity".
- [x] AC-02: A web test fails when `SETTINGS_NAV_GROUPS` or the tab labels differ from the shared map.
- [x] AC-03: Agent guidance names the current menu (outline from the shared map), so agents stop inventing "Settings > Agents".
- [x] AC-04: No shipped text in the scanned surfaces contains a stale chain: the first step after "Settings >" is a sidebar area, and a tab is named under its area.
- [x] AC-05: A guard test fails when "Settings > Agents" or any other stale chain is added to a shipped surface again.
- [x] AC-06: Every changed UI string keeps its translations (i18n keys updated in all 8 locales) and the affected tests pass.

## Approach

1. Shared map and path builders: `settingsMenu.ts`; lint heuristics in `settingsMenuLint.ts` (not imported at runtime).
2. Guard: `settingsMenuLint.guard.test.ts` walks `git ls-files` for the shipped surfaces and fails with file:line and the replacement.
3. Agent guidance: one "Settings menu" line in `StudioOrchestrationInstructions.ts` built from `settingsMenuOutline()`.
4. Sweep: fix each stale chain by hand per file group, using `SETTINGS_SEARCH_ITEMS` (`to:`) for the destination of each setting. "Settings > Agents" goes to Instructions (rules, response style), Models > Defaults (default model) or Providers (sign-in).
5. Web sync test in `apps/web`.

Rejected: generating every string from the map at runtime (hundreds of literal strings and i18n keys; the guard gives the same protection).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Path form is "Settings > Area > Tab > ..." with the tab left out when the area has one page or the tab repeats the area name → default (reversible).
- D-02 Mobile apps' Settings and CHANGELOG history are out of the guard's scope → default.
### Open
- none

## Tasks

### T-01 Shared Settings menu map, lint and guard test
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/settingsMenu.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/settingsMenuLint.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/settingsMenu.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/settingsMenuLint.guard.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: `vp test run packages/shared/src/settingsMenu.test.ts packages/shared/src/settingsMenuLint.guard.test.ts`

### T-02 Web sidebar sync test
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsMenu.sync.test.ts | Test: `vp test run apps/web/src/components/settings/settingsMenu.sync.test.ts`

### T-03 Menu outline in agent guidance
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.test.ts | Test: `vp test run apps/server/src/provider/StudioOrchestrationInstructions.test.ts`

### T-04 Fix stale chains in shipped text, i18n and tests
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/**, repositories/anton-abyzov/specwithcode/apps/web/src/**, repositories/anton-abyzov/specwithcode/apps/desktop/src/**, repositories/anton-abyzov/specwithcode/apps/chrome-extension/**, repositories/anton-abyzov/specwithcode/packages/**, repositories/anton-abyzov/specwithcode/docs/** | Test: `vp test run packages/shared/src/settingsMenuLint.guard.test.ts` and the affected suites
