# Coordinator Models popover names the model that runs now beside the saved pick

## Problem

On a Windows machine (photo `IMG_1175.HEIC`, December 23, 2026) the coordinator's model chip read "Fable 5.2" with the amber fallback glyph. Clicking it opened the Models popover, whose Coordinator row read "GPT-6.3-Astra". Nothing on screen connected the two names.

Cause, in two links:

1. The coordinator really is on a fallback. The Codex account is out of room until December 26, so the usage pre-switch moved idle coordinator threads off the saved GPT-6.3-Astra to Fable 5.2. M4's own data shows the same state for two projects (`limitPreswitchFrom` on the coordinator thread names `codex` / `gpt-6.3-astra` with `resetAt` 2026-12-26T23:36:40Z, thread selection `claudeAgent` / `claude-fable-5-2`). The saved pick is never rewritten by a fallback, by design.
2. The two surfaces read different values and the popover does not say so. The chip shows what runs now (`shown = running?.value ?? value`, `CoordinatorModelPicker.tsx:172`). The popover gets `coordinator={value ?? current}`, the saved pick (`:528`). The explanation ("Running on a fallback": now, meant for, why, the way back) exists as `stateHeader`, but since PR #152 (November 12, increment 1284) the popover is the picker's front view and `ProviderModelPicker` renders the header only in the model list, one click deeper (`ProviderModelPicker.tsx:763-781`).

Related gaps found in the audit:

- The chip can also differ from the row with no fallback recorded (`running` set, `offPick` false): nothing saved and a live run on another model, or the saved pick present only in the snapshot because `coordinatorModelDisplay` reads `liveSettings` alone (`ProjectWorkspaceSurface.tsx:864`) while the chip's `model` reads `liveSettings ?? snapshot` (`:839`).
- Project settings says "The coordinator runs on this model." under the saved pick, which is false during a fallback (`ProjectWorkspaceSettings.tsx:842`).
- The popover's effort note points to "Project settings › General › Advanced"; Advanced is on the Models tab, and the popover's settings links open General.

## Scope

In: the web Models popover behind the coordinator chip, the wiring that feeds it, the Project settings sentence and the popover's settings pointers; unit tests through the real chip-to-popover wiring; a headless check with screenshots; an audit of every surface that shows a coordinator's or thread's model.

Out: which model the host runs a turn on (server fallback rules, turns that skip the turn selection, a saved instance missing on a machine); iOS and Android coordinator sheets, which show the saved pick only. Both are recorded in `reports/audit.md` as follow-ups.

## Acceptance Criteria

- [ ] AC-01: With the coordinator off its saved pick (saved GPT-6.3-Astra, running Fable 5.2, new threads on Tracks), the popover opened from the chip shows the fallback status in its first view: the running model, the saved pick, why when known, and how it returns. The Coordinator row still names the saved pick and marks it as the saved pick.
- [ ] AC-02: The status makes no claim of a limit or a reset when this client reads no reason (`reason: null`); it says only that the coordinator is not on the saved pick and when it goes back.
- [ ] AC-03: When the chip's model differs from the row's model with no fallback recorded, the row names the running model in a neutral line, with no fallback status.
- [ ] AC-04: When the chip and the row name the same model, the popover shows no running line and no status (as today).
- [ ] AC-05: The way back in the popover is the same switch-back as the model list's: it calls the existing `onSwitchBack`, saves nothing, and is disabled while a switch is in flight. Clicking the Coordinator row still opens the picker titled "Coordinator model".
- [ ] AC-06: The fallback is recognised when the saved pick is present only in the settings snapshot.
- [ ] AC-07: Project settings no longer says the coordinator runs on the saved model; the popover's effort note names the tab that holds Advanced, and the popover's settings links open that tab.
- [ ] AC-08: Unit tests render the real `frontView` output of `CoordinatorModelPicker` for AC-01 to AC-05 and fail on the code before the fix. A headless check opens the chip in the project workspace fixture's fallback scenario, asserts the popover names both models by data attribute, and saves before and after screenshots in `reports/`.
- [ ] AC-09: `reports/audit.md` lists every surface that shows a coordinator's or thread's model, what each shows, and the follow-ups left out of scope.

## Approach

- `ProviderModelPicker.tsx`: the front view's render actions also carry `stateHeader`, so a front view can show the status the model list shows. No behaviour change for other hosts.
- `ProjectModelsPopover.tsx`: new props `status` (the `ModelStateHeader`) and `runningNow` (the chip's model label when it differs from the row's). With `status`, the popover renders `FallbackStatusCard` above the rows (the same card, the same Return button) and the row note says the model is the saved pick. With `runningNow` and no `status`, the row note has a neutral "Running now on X" line. Markers: `data-coordinator-running`, `data-coordinator-saved-pick`.
- `CoordinatorModelPicker.tsx`: passes `stateHeader` and the running label into the popover; aria label of the row button names both.
- `ProjectWorkspaceSurface.tsx`: `coordinatorModelDisplay` gets `saved` from the same `liveSettings ?? snapshot` read as the chip; `onOpenSettings` opens the Models tab.
- `ProjectWorkspaceSettings.tsx`: the sentence under the saved pick says it is the saved model and that a turn can run on a fallback while it has no room or is not set up.
- Tests: extend `CoordinatorModelPicker.test.tsx` (render `pickerProps.frontView.render(...)`) and `ProjectModelsPopover.test.tsx`; add `apps/web/tests/project-workspace/coordinator-popover-fallback-check.mjs` on the existing `?fallback` scenario.
- Rejected: showing the running model in the row instead of the saved pick (1284 D-05: the popover edits project settings); rendering the card generically above every front view in `ProviderModelPicker` (the popover owns its width and rows, and the row needs its own marker); changing server turn selection here (separate risk, separate evidence).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The popover row stays the saved setting and the running model is added beside it (keeps 1284 D-05 and 1054 AC-01) (reversible).
- D-02: Server-side causes of a coordinator sitting off its pick (S1 missing instance, S2 turns that skip the turn selection, S5 handoff copying a machine-local instance) are follow-ups, not part of this fix (reversible).
- D-03: iOS and Android keep showing the saved pick; recorded as a proof limit (reversible).
### Open
- none

## Tasks

### T-01 Failing tests through the real chip-to-popover wiring
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorModelPicker.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectModelsPopover.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/CoordinatorModelPicker.test.tsx apps/web/src/components/studio/shell/ProjectModelsPopover.test.tsx (new cases fail before T-02)

### T-02 Popover shows the fallback status and the running model
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectModelsPopover.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorModelPicker.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/CoordinatorModelPicker.test.tsx apps/web/src/components/studio/shell/ProjectModelsPopover.test.tsx

### T-03 Snapshot-only saved pick, settings sentence and tab pointers
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.modelDisplay.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectModelsPopover.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectWorkspace.modelDisplay.test.tsx && node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json

### T-04 Headless check with before and after screenshots, and the audit
- AC: AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/coordinator-popover-fallback-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mockData.ts, .specweave/increments/1995-coordinator-model-popover-running/reports/audit.md | Test: ls .specweave/increments/1995-coordinator-model-popover-running/reports/*.png
