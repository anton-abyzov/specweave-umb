# 2051 Slop audit of the whole codebase

## Problem

Two retired coordinator views and a branch for inline step lists remained after the conversation changed in 1966 and 1977. Neither view has a caller.

## Scope

Remove two retired coordinator views in `specwithcode`. Preserve behavior, license grants and notices. Leave tests, workflows, hot paths and agent tool contracts to their owners.

## Acceptance Criteria

- [ ] AC-01: Results only keeps filtering routine replies. Live and finished verbose turns still expose the same details and tool output.

## Approach

Remove the two unreferenced components, their exclusive checked-wake selectors and the inline variant they alone used. Preserve checked-wake classification and the shared run activity styles. Run the rendering, activity and contrast tests and compare web builds.

## Decisions

### Defaulted

- D-01 Keep one focused pull request per repository. Leave any file under active review alone.

### Open

- none

## Tasks

### T-01 Remove two retired coordinator views

- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CheckedWakeLine.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorActivityGroup.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorRunActivity.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run ProjectWorkspace.render.test.tsx coordinatorActivity.test.ts themeContrastClasses.test.ts
