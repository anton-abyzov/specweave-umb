# Machine access is easy to renew without a typed code

## Problem

When one machine's work access on another runs out, the waiting machine shows orange text and a field for a "Code made on the other machine for this machine". No screen on the other machine makes that code: only the terminal command `persi auth pairing create --coordinator <id>` does. The text points to "Let another of your machines run work here", which shows no code and can leave the waiting machine out of its list.

It is left out because an expired grant still counts as "renews by itself" while the receiving machine holds a live management session for the waiting one. The waiting machine may hold a different, dead key, so renewal never happens. The card's Allow… then only changes the policy and hands over no key.

Seen on December 28, 2026 between two of Anton's machines: access ran out, the only attempt failed with `pairing_unavailable`, and no screen led to a fix.

## Scope

In: wording, the machine cards, the join list, an ask from the waiting machine with a notice on the receiving one, a warning before access ends, agent-facing texts, phrases in 8 languages, user docs.

Out: who is trusted and how a machine proves itself; making access approved through the self-allow route renew (D-04); screen sharing; device approval codes; delivery of an ask to a machine that has no key to the asking one.

## Acceptance Criteria

- [x] AC-01: No text sends a person to look for a code on a screen that has none. A refused Allow names the machine, the page and the button that work.
- [x] AC-02: The code field is out of the normal path: it sits behind "Use a code from the terminal", and Allow, Change access and Extend are never disabled for lack of a code.
- [x] AC-03: On the receiving machine an expired grant offers the full Allow, on the card and in "Let another of your machines run work here", even while a management session for that machine is live. A grant that should have renewed and has not shows its end date. The Allow on a card works through this machine's own server when the window is not connected to the other machine.
- [x] AC-05: The waiting machine offers "Ask <machine>" when that machine can receive an ask, and shows the true state: waiting to be picked up, received, or Not now. The manual steps show while delivery is unconfirmed.
- [x] AC-06: The receiving machine shows "<machine> asks to start work here" with Allow… and Not now. Allow… runs the existing Allow with its confirmation.
- [x] AC-07: An ask grants nothing. The asker is taken from the pinned peer, the recipient from the authenticated coordinator session. One ask per pair, 24 hours long; Not now silences that machine for an hour and survives a restart.
- [x] AC-08: The waiting machine warns in the last 7 days when its access cannot renew by itself.
- [x] AC-09: The Allow confirmation says what happens to earlier project limits. Agent-facing steps name the current labels. Every new phrase exists in de, es, fr, ja, ko, pt, ru and zh.

## Approach

1. Web texts and code field: `fleetWorkers.ts`, `machineDirections.logic.ts`, `MachineCardDirections.tsx`, `fleetMachineParts.tsx`.
2. `workGrantsSnapshot.ts`: `renews` is true only while the live session has more than 6 days left (renewal runs 7 days ahead). `workGrantNeedsRejoin` then covers an expired grant with no other change.
3. New `apps/server/src/fleet/workerAsks.ts`. The waiting server keeps its ask. The receiving server reads it every minute with the management key it already holds there, the same way nicknames sync. The fleet snapshot carries both sides to the app.
4. A notice in the shell's existing lane.

Rejected: pushing the ask from the waiting machine, because its key is the thing that is broken. A code screen on the receiving machine, because a person would still carry a code between machines.

Risk: a machine on an older version never reads the ask. The waiting one then says so and shows the manual steps.

## Decisions

### Asked
- D-04 (Anton, December 28, 2026) Access approved through the self-allow route keeps its 30-day end and does not renew by itself. Access through the account route still renews. The warning in the last 7 days and the ask cover the gap.

### Defaulted (change any before sw-do)
- D-01 An ask lives 24 hours; Not now silences that machine for 1 hour (reversible).
- D-02 The code stays, only for the terminal command, behind a fold (reversible).
- D-03 The order of Allow routes is unchanged. Preferring the Persi account route would make the same press renew forever, which is D-04 by another door.

## Closure

- Shipped in Persi 1.3.48 (PR #2171, merge `de6d7de8ed`), published December 28, 2026 for macOS, Windows, Linux and npm.
- Live check between two real machines (Ask on one, Allow… on the other): not run, not verified. Neither machine of the pair ran 1.3.48 at closing. It moves to follow-up increment 2122-machine-access-ask-live-check.
- Access and consent rules (an ask grants nothing, asker from the pinned peer, reader from the authenticated session, Allow… goes through the existing confirmation) are covered by code, tests and the independent reviews only.

## Tasks

### T-01 Correct the texts and move the code field
- AC: AC-01, AC-02 | Files: [apps/web/src/studio/fleetWorkers.ts, apps/web/src/components/settings/machineDirections.logic.ts, apps/web/src/components/settings/MachineCardDirections.tsx, apps/web/src/components/settings/fleetMachineParts.tsx] | Test: `vp test run apps/web/src/studio/fleetWorkers.test.ts apps/web/src/components/settings/machineDirections.logic.test.ts`

### T-02 An expired grant offers the real Allow
- AC: AC-03 | Files: [apps/server/src/fleet/workGrantsSnapshot.ts, apps/web/src/components/settings/machinesSettings.logic.ts, apps/web/src/components/settings/IncomingWorkerSetup.tsx, apps/web/src/components/settings/MachineSetupAndRepair.tsx] | Test: `vp test run apps/server/src/fleet/WorkGrants.rejoin.test.ts apps/web/src/components/settings`

### T-03 The ask between servers
- AC: AC-05, AC-07 | Files: [apps/server/src/fleet/workerAsks.ts, apps/server/src/fleet/WorkerAskSync.ts, apps/server/src/studioFleetHttp.ts, apps/server/src/server.ts, packages/contracts/src/studioFleet.ts, packages/contracts/src/environmentHttp.ts] | Test: `vp test run apps/server/src/fleet/WorkerAskSync.test.ts apps/server/src/studioFleetHttp.test.ts`

### T-04 Ask button, its states, the notice and the early warning
- AC: AC-05, AC-06, AC-08 | Files: [apps/web/src/components/MachineAccessNotice.tsx, apps/web/src/components/settings/machineDirections.logic.ts, apps/web/src/components/settings/MachineRow.tsx, apps/web/src/components/AppSidebarLayout.tsx] | Test: `vp test run apps/web/src/components/MachineAccessNotice.test.tsx`

### T-05 Honest confirmation, agent texts, phrases, docs, screenshots
- AC: AC-09 | Files: [apps/web/src/i18n/phrases, apps/server/src/fleet/incomingMachines.ts, apps/server/src/fleet/remoteFailure.ts, apps/server/src/mcp/toolkits/machines/tools.ts, docs/user/add-a-machine.md, apps/web/tests/machines-card] | Test: `vp test run apps/web/src/i18n` and the headless machines-card fixture
