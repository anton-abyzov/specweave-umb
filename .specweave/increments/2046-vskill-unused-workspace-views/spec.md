# 2046 Slop audit of the whole codebase

## Problem

The activation route and the old search, rail and header views survived their replacements. No current UI entry imports them.

## Scope

Remove four retired workspace views in `vskill`. Preserve behavior, license grants and notices. Leave tests, workflows, hot paths and agent tool contracts to their owners.

## Acceptance Criteria

- [ ] AC-01: The three built UI entries and their assets remain byte-identical, and search, activation and detail-header tests pass.

## Approach

Confirm exports have no readers, inspect routing and dynamic imports, compare baseline and rebuilt assets by SHA-256 and run the current workspace tests. Keep all current components and package entry points.

## Decisions

### Defaulted

- D-01 Keep one focused pull request per repository. Leave any file under active review alone.

- D-02 The first build lost seven utility rules. The Markdown preview renders HTML from existing skills, so preserve those rules explicitly and require byte parity across all 48 artifacts.

### Open

- none

## Tasks

### T-01 Remove four retired workspace views

- AC: AC-01 | Files: repositories/anton-abyzov/vskill/src/eval-ui/src/pages/ActivationTestPage.tsx, repositories/anton-abyzov/vskill/src/eval-ui/src/pages/workspace/LeftRail.tsx, repositories/anton-abyzov/vskill/src/eval-ui/src/pages/workspace/WorkspaceHeader.tsx, repositories/anton-abyzov/vskill/src/eval-ui/src/components/SkillSearch.tsx | Test: cd repositories/anton-abyzov/vskill && npx vitest run ActivationPanel.test RunDispatcherPanel.test DetailHeader. SearchPaletteCore.test App.find-skills-shortcuts.test

### T-02 Preserve the styles available to skill previews

- AC: AC-01 | Files: repositories/anton-abyzov/vskill/src/eval-ui/src/styles/globals.css | Test: cd repositories/anton-abyzov/vskill && npm run build:eval-ui
