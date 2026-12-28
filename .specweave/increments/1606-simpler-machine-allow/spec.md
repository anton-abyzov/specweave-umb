# Allowing a machine to start work takes two presses and says what happened

## Problem

On December 3, 2026 (12:08 AM EST) the owner reported from M5: "The Disable button is still not working. I click it on the M4 machine, and nothing happens." The button was "Allow…" on m4's card in Settings > Machines, on the line "m4 can't start work on M5".

What the press does today (`apps/web/src/components/settings/MachinesSettings.tsx`, `openAt`): it opens Connection details and moves focus to the "Allow m4" button there. It grants nothing. With the panel already open, the only change on screen is a focus ring, which is what the owner's screenshots show. The grant takes three presses: Allow…, Allow m4, Confirm.

After Confirm the only feedback is small text under the button inside Connection details. No toast appears. The owner's Confirm did land (M5 issued m4 a worker sign-in at 12:11:41 AM EST, valid until January 2, 2027), but nothing told him so.

The lines also hide when access ends. An incoming line reads "until you stop it" even when the other machine's 30-day worker sign-in will not renew, and later turns into "Its access ran out" with no warning. An outgoing line that renews shows no word about it.

## Scope

In: the row's first-time "Allow…" runs the allow step itself; a toast after the grant succeeds or fails; each direction line says when access ends or that it renews by itself. Web app only.

Out: who gets access, at which level, and for how long (no server, contract or grant change); the confirm dialog's text; Set up… and Change… on the outgoing line; the join flow and first-run card; the time-limit menu on a stopped grant.

## Acceptance Criteria

- [ ] AC-01: On a machine card whose incoming line offers the first-time "Allow…", pressing it opens Connection details, brings the allow step into view and opens the same confirm dialog that the step's "Allow {machine}" button opens. Confirm grants the access. Two presses in total.
- [ ] AC-02: When the allow step cannot run (not connected, a code is waiting, Manage access missing, not the desktop app), the row's "Allow…" opens Connection details and focuses the step, which says why. No dialog opens and nothing is granted.
- [ ] AC-03: The confirm dialog, the access level sent and the calls made are the same as pressing "Allow {machine}" in Connection details. The level is the one selected in the step (Full access by default, as today).
- [ ] AC-04: After a grant succeeds from this card, a success toast names both machines, the level and the end date or "renews by itself". After it fails, an error toast carries the same message shown under the button.
- [ ] AC-05: An active incoming line whose worker sign-in does not renew shows "until {date}" with the earlier of the sign-in's end and the owner's time limit, instead of "until you stop it".
- [ ] AC-06: An allowed outgoing line that renews shows "renews by itself"; one that does not keeps "until {date}".
- [ ] AC-07: New phrases exist in every phrase file the app ships, and the settings tests, web typecheck and lint pass.

## Approach

All paths are under `repositories/anton-abyzov/specwithcode/apps/web/src/`.

1. `components/settings/MachinesSettings.tsx`: `openAt` takes a `run` flag. The incoming row's first-time Allow… passes it; after the step is revealed and its enabled action focused, that action is pressed. A disabled or absent action falls back to today's focus-only behaviour. `AllowBack` shows the toasts.
2. `components/settings/IncomingWorkerSetup.tsx`: `useIncomingWorkerAllow` gains `onFailed`.
3. `components/settings/machineDirections.logic.ts`: the `lasts` fact for incoming and the renews fact for outgoing.
4. `components/settings/MachineCardDirections.tsx`: module comment.
5. `i18n/phrases/*.ts`: new phrases.
6. Tests beside each changed file.

Rejected: lifting the allow hook into the card (the step is passed in as a node by the parent and is shared with the join card; a larger change for the same result). Rejected: a level menu on the row (still three presses).

Risk: the row press now leads to a grant dialog, so a stray press shows a dialog instead of a focus ring. The dialog still needs Confirm, and Cancel changes nothing.

## Decisions

### Asked
- D-01 Build the simpler Allow flow, limited to the button and its feedback, with no change to who gets access or for how long? → Yes ("Yes, exactly. I think there should be simplifications. Go ahead and implement and deliver it fully.", owner, December 3, 2026).
### Defaulted (change any before sw-do)
- D-02 The row press uses the level selected in the step, Full access unless changed there. The confirm dialog names the level.
- D-03 The outgoing Set up… and Change… stay focus-only: they open a step with choices to make.
- D-04 (from review round 1) The grants are read again when one ends by itself and when the window comes back into view, so an open card never keeps "until" a date already passed. Reads after the first back off (5 s, 30 s, 2 min, 10 min) and stop, per grant.
- D-05 The owner approved a fourth review round on December 3, 2026 ("Run round 4, then merge").
### Open
- Superseded by increment 2081 (app commit `a0a5af81a1`, December 27, 2026): the fold is now named "Set up and repair" instead of "Connection details", and a non-renewing outgoing line shows the note "Ends {date}. {here} cannot renew it by itself." instead of the inline "until {date}" of AC-06. The close review on December 28, 2026 read the code at app commit `377464c15c` and found the criteria met in substance.
- Follow-ups from review, low, not in this increment: English bodies inside failure toasts in other languages; a failure announced by both the inline alert and the toast; `nextGrantEndIn` is used only by its test.

## Tasks

### T-01 Row Allow… runs the allow step
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineCardDirections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE corepack pnpm exec vp test run --project unit src/components/settings/MachinesSettings.test.tsx

### T-02 Toast after the grant succeeds or fails
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/IncomingWorkerSetup.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE corepack pnpm exec vp test run --project unit src/components/settings/MachinesSettings.test.tsx src/components/settings/IncomingWorkerSetup.test.tsx

### T-03 Lines say when access ends or that it renews
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineDirections.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineDirections.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/useGrantExpiryRefresh.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/useGrantExpiryRefresh.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE corepack pnpm exec vp test run --project unit src/components/settings/machineDirections.logic.test.ts src/components/settings/useGrantExpiryRefresh.test.ts

### T-04 Phrases, typecheck, lint, review, merge and release
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: the app's PR checks are green on the merged head
