# Repair the project page fixture checks

## Problem

The headless fixture in `repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/` is not in CI and has drifted from the app. Measured on app `main` at `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1` on December 28, 2026, while closing 1682:

- The fixture page stays empty: `The requested module '/mocks.tsx' does not provide an export named 'waitForProject'`. `CommandPalette.tsx` and `AddToMachineConsolidate.tsx` import it from the mocked `state/entities`. Every check on this page fails until the mock has it.
- With a temporary one-line stub, `routines-check.mjs` passes and `routines-layout-check.mjs` fails: `1440: "Watch the mobile club release" is 139px tall` (limit 124). The row now also shows "Project default", so "Last ran" wraps to a second line. The track label came with PR 1787, not with the Agenda. This is a code project's Routines pane.

The layout check stops there, so its later parts (900 px, phone, the empty pane and the Agenda's own layout assertions) did not run.

## Scope

In: the missing mock export; the wrapped meta line or its limit; a full pass of both routines checks.

Out: adding the fixture to CI; the other checks in the folder, beyond noting which ones still fail.

## Acceptance Criteria

- [ ] AC-01: On an unmodified app `main`, `?personal&routines` renders and `routines-check.mjs` passes.
- [ ] AC-02: `routines-layout-check.mjs` passes at 1440, 900 and 390 px, including the Agenda part. Either the row fits its limit again, or the limit changes with the reason in the file.

## Approach

Export `waitForProject` from `mocks.tsx`. Then decide on the row: shorten the meta line or allow one more line for a row with a track label and a last run.

Both checks need `PLAYWRIGHT_MODULE`, because the app has no `playwright` dependency.

## Tasks

### T-01 Repair the mock and the layout check
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/routines-layout-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutines.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node tests/project-workspace/routines-check.mjs && node tests/project-workspace/routines-layout-check.mjs
