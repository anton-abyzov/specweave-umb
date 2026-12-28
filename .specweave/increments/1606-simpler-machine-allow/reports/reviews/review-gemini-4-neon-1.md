<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=377464c15cdd897068a0b975e0db917a8a79701b head=377464c15cdd897068a0b975e0db917a8a79701b at=2026-12-28T15:06:02.688Z -->
# Review: 1606 Simpler machine Allow, close review
Verdict: ship

Reviewer context: fresh-context adversarial close review by Gemini 4 Neon on Antigravity (Google), reviewing work originally written by Claude Fable 5.2 on Claude (Claude). Reviewed `anton-abyzov/persi` at commit `377464c15cdd897068a0b975e0db917a8a79701b` (`origin/main`), after PR #1207 (`d6d23fcc2`) and subsequent commits including the `MachinesSettings.tsx` split (`a0a5af81a1`, increment 2081). 0 blocking, 0 medium, 5 low findings (2 intentional post-merge copy changes from increment 2081; 3 carried low follow-ups already logged in `spec.md`).

## Acceptance criteria status at `377464c15c`

- **AC-01 (met; fold renamed by 2081)**: `apps/web/src/components/settings/MachineRow.tsx:670-678` wires the incoming row's first-time `Allow…` (`data-direction-action="allow-setup"`) to `openAt("incoming", true)` (`MachineRow.tsx:374-407`). It expands the card, opens the setup fold, locates `[data-setup-step="incoming"]`, focuses its enabled `[data-setup-action]`, and clicks it to open the confirmation dialog in one press (two presses total with Confirm). Re-pressing while the fold is open re-triggers the effect via the `press` counter; re-pressing while confirmation is open sees the button disabled (`pending`) and sends nothing.
- **AC-02 (met)**: When `IncomingWorkerAction` cannot run (`unavailable !== null`: non-Electron, disconnected, waiting approval code, missing Manage access, or no automatic route), both its `<select>` (`apps/web/src/components/settings/IncomingWorkerSetup.tsx:406`) and `[data-setup-action]` button (`IncomingWorkerSetup.tsx:422`) are disabled. `MachineRow.tsx:390-404` scopes all queries to `[data-setup-step="incoming"]`, focuses that step (or the panel itself at `MachineRow.tsx:400` if the step vanished), and never focuses or clicks the outgoing step's `Add` control (`apps/web/src/components/settings/MachineSetupAndRepair.tsx:59,70,355`). If `panelRef.current` is absent, `MachineRow.tsx:383-386` clears `goTo` so a later open cannot fire a stale press.
- **AC-03 (met)**: `git diff d6d23fcc2~1..377464c15c -- apps/web/src/components/settings/IncomingWorkerSetup.tsx` confirms the confirmation text (`IncomingWorkerSetup.tsx:333-343`), default level (`DEFAULT_FLEET_WORKER_ACCESS = "full-access"` in `apps/web/src/studio/fleetWorkers.ts:53`), grant lifetime, recipient, and fleet RPC calls (`allowThroughAccount`, `allowIncomingFromHere`, `setUpIncomingWorkers`) are unchanged. `allow()` sets `pending = true` before `await requestConfirmDialog(...)` and returns immediately unless `confirmed === true` (`IncomingWorkerSetup.tsx:329-342`), so nothing is granted without Confirm.
- **AC-04 (met)**: `AllowBack` (`apps/web/src/components/settings/MachineSetupAndRepair.tsx:175-204`) fires a success toast naming both machines, the access level, and either `renews by itself` or `until {date}` before calling `grants.refresh`. On failure it fires an error toast (`Could not allow {machine}`) with the exact `message` passed to `setError(message)` and rendered under the button (`IncomingWorkerSetup.tsx:365-370,442-446`).
- **AC-05 (met)**: `incomingLine` (`apps/web/src/components/settings/machineDirections.logic.ts:85-103`) treats a non-renewing worker sign-in (`grant.renews !== true && grant.expiresAt`) as a bound alongside `grant.endsAt`, takes the earlier timestamp, and renders `until {date}` instead of `until you stop it`.
- **AC-06 (met in substance; non-renewing wording superseded by 2081)**: An allowed renewable outgoing line still shows `renews by itself` (`apps/web/src/components/settings/machineDirections.logic.ts:198`). For a non-renewing outgoing line, commit `a0a5af81a1` (increment 2081, AC-08) replaced the inline `until {date}` fact with a note under the row (`Ends {date}. {here} cannot renew it by itself.`, `machineDirections.logic.ts:204-210`). See low finding below.
- **AC-07 (met)**: `"renews by itself"`, `"{from} can now start work on {to}"`, `"Could not allow {machine}"`, `"until {date}"`, `"until you stop it"`, and `"Ends {date}. {here} cannot renew it by itself."` exist in all 8 shipped phrase catalogs (`apps/web/src/i18n/phrases/{de,es,fr,ja,ko,pt,ru,zh}.ts`) with matching `{placeholder}` variables. Focused unit tests and `reports/verify.md` (green CI at `377464c15cdd`) pass.
- **D-04 (met)**: `apps/web/src/components/settings/MachinesSettings.tsx:80` wires `useGrantExpiryRefresh(rawGrants.snapshot, rawGrants.refresh)`. `apps/web/src/components/settings/useGrantExpiryRefresh.ts` is unchanged since `d6d23fcc2`: schedules 1 s after each active grant's earliest self-ending timestamp (`lines 20,34-48,64`), backs off at `[5_000, 30_000, 120_000, 600_000]` ms and stops per `(coordinatorEnvironmentId, at)` key without silencing later grants (`lines 22,45,62-67,78,80-109`), rearms across `MAX_TIMER_MS` (`lines 18,92,107`), and refreshes on `visibilitychange` when visible (`lines 113-119`).

## [low] apps/web/src/components/settings/machineDirections.logic.ts:204-210 Non-renewing outgoing line shows `"Ends {date}. {here} cannot renew it by itself."` instead of `"until {date}"`

AC-06 literally states that a non-renewing allowed outgoing line keeps `"until {date}"`. Commit `a0a5af81a1` (increment 2081, owner-approved December 27, 2026, AC-08) intentionally replaced that inline fact with the `note` `"Ends {date}. {here} cannot renew it by itself."` paired with the inline `Extend` action, while preserving `"renews by itself"` on renewable outgoing lines (`line 198`) and keeping the end date visible. Do not revert; note the superseding increment when closing 1606.

## [low] apps/web/src/components/settings/MachineRow.tsx:726 Fold label changed from `"Connection details"` to `"Set up and repair"`

AC-01 through AC-03 name the fold `"Connection details"`. Commit `a0a5af81a1` (increment 2081, AC-10) intentionally renamed it to `"Set up and repair"` while keeping `data-connection-details=""`, `data-slot="connection-details"`, and `data-setup-step`. Do not revert; note as superseded by 2081.

## [low] apps/web/src/components/settings/IncomingWorkerSetup.tsx:368 Carried follow-up: English failure bodies inside translated error toasts

Still present after the split (`MachineSetupAndRepair.tsx:203` displays `message` from `IncomingWorkerSetup.tsx:365-370` verbatim inside the translated toast title). Already tracked under Open follow-ups in `spec.md:54`.

## [low] apps/web/src/components/settings/IncomingWorkerSetup.tsx:443 Carried follow-up: one failure can be announced by both inline alert and error toast

Still present after the split (`IncomingWorkerSetup.tsx:443` renders `role="alert"` while `MachineSetupAndRepair.tsx:200` emits an error toast). Already tracked under Open follow-ups in `spec.md:54`.

## [low] apps/web/src/components/settings/useGrantExpiryRefresh.ts:51 Carried follow-up: `nextGrantEndIn` is only called by its unit test

`nextGrantEndIn` (`useGrantExpiryRefresh.ts:51`) is unused outside `useGrantExpiryRefresh.test.ts:6,15-35`, while the hook computes its own delays via `dueAt`. Already tracked under Open follow-ups in `spec.md:54`.

## Verification

- Focused unit tests at `377464c15cdd897068a0b975e0db917a8a79701b`: all 4 files passed, 90/90 tests (`MachinesSettings.test.tsx`: 35, `IncomingWorkerSetup.test.tsx`: 30, `machineDirections.logic.test.ts`: 15, `useGrantExpiryRefresh.test.ts`: 10).
- Phrase catalog check across `apps/web/src/i18n/phrases/{de,es,fr,ja,ko,pt,ru,zh}.ts`: all 1606 and outgoing-expiry phrases present with matching placeholders in all 8 locales.
- Existing `reports/verify.md` records PASS (umbrella self-tests plus green GitHub CI with 47 passing checks on `anton-abyzov/persi@377464c15cdd`).
- All reviewed source and test files are under 1,500 lines (`MachinesSettings.tsx`: 375, `MachineRow.tsx`: 830, `MachineSetupAndRepair.tsx`: 369, `IncomingWorkerSetup.tsx`: 449, `machineDirections.logic.ts`: 305, `useGrantExpiryRefresh.ts`: 120, `MachineCardDirections.tsx`: 557).
- Read-only review: no code, grants, or access settings were modified.

Verdict: ship
