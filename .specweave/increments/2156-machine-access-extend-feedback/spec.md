# Extend on a machine's work access answers at once and says what it extends

## Problem

In Settings > Machines, a paired machine's card has the line "{here} can start work on {there}" with the note "Ends {date}. {here} cannot renew it by itself." and an Extend button. The owner pressed Extend and reported: "either it's very, very slow, or nothing really happens", and asked what is being extended and why.

Evidence (full log excerpts in `reports/investigation.md`):

- The press worked. The coordinator's server trace has one `POST /api/studio/fleet/workers/allow` at 08:10:59 UTC on January 2, 2027: HTTP 200 in 709 ms, new grant stored at +560 ms. The grant's end moved to exactly 30 days after the press.
- The window that sent it ran app version 1.3.50. The "Saving…" label and the success toast arrived in 1.3.51, so that window showed no progress and no confirmation. Its update to 1.3.61 keeps failing to install (`updates/agent.log`).
- On the current code the press is still close to invisible. The toast repeats the row's own sentence ("{here} can start work on {there}"). The note has day precision, so a press on the day of the last mint prints the same text. The button stays, because it depends only on `renewable`.
- A second press within a minute is refused by the server's rate limit with "Wait a minute before allowing workers on this machine again.", which reads like the first press failed.
- Slow path: the server runs up to 6 sequential requests to the other machine (10 s each, plus up to 10 s to find an address), then waits for session cleanup before it answers. The web client gives up at 30 s. A slow machine can therefore succeed on the server after the window reported failure, and a client that gives up may interrupt the handler between the token issued there and the grant stored here.
- Nothing on the line says what Extend does: that it starts a new term (30 days, set by the other machine) from today rather than adding to the remaining time, that nobody approves anything on the other machine, that running work is untouched, or that it is unrelated to the screen sharing line below it.
- "{here} cannot renew it by itself" misleads: the same machine extends it with one press. What is missing is automatic renewal.
- The server records no span or log field for the outcome: the only proof a mint happened is the moved expiry.

## Scope

In: the Extend press on a machine card's outgoing line (explanation, progress, result, errors, repeat presses); the wording of the note and of the success toast (also used by the app-wide access notice); the server's allow path (no interruption mid-mint, cleanup off the answer path, a span and log line with the outcome); the headless Machines fixture; the user doc.

Out: making such grants renew by themselves (increment 2121 D-04 is an owner decision to keep self-allowed access at 30 days); the failed desktop update on the owner's machine (reported, not fixed here); the Ask flow; screen sharing grants; any change to the owner's live grants or pairings.

## Acceptance Criteria

- [ ] AC-01: Pressing Extend opens, at once and with no network call, a popover that names what is extended (agents from {here} starting work on {there}, the access level, the current end date and time), what the press does (a new term from today, set by {there}, normally 30 days; it replaces the current one, it does not add to it), what it needs (nothing on {there}; work already running there continues) and what it is not (screen sharing and remote unlock have their own dates). It holds one primary button and can be dismissed with Escape or an outside press without sending anything.
- [ ] AC-02: After the primary button is pressed the popover stays open and shows progress naming the other machine; after 5 s it says it is still waiting, and after 20 s it says the change may still take effect. The line's controls are disabled meanwhile.
- [ ] AC-03: On success the popover and a toast say the access was extended, with the new end date and time and the previous one. When the new end is on the same calendar day as the old one the text still shows a difference (time of day). The toast no longer repeats the row's sentence as its title.
- [ ] AC-04: For one minute after a successful extension, opening the popover says it was extended just now and offers no second send, so the server's rate-limit error is not reachable by a repeat press from this window. A rate-limit refusal from another cause reads as "changed less than a minute ago", not as a failure to extend.
- [ ] AC-05: A refused or failed extension shows its reason in the popover with a retry button, and on the line after the popover closes. A window that closed the popover or left Settings still gets an error toast.
- [ ] AC-06: The note under the line no longer says the machine "cannot renew it by itself"; it says the access ends on the date and does not renew by itself. All 8 languages carry every new or changed phrase.
- [ ] AC-07: The server finishes a started mint and stores the grant even when the requesting client gives up; it answers as soon as the grant is stored, and revoking the replaced session no longer delays the answer. The web client waits long enough for a slow mint (65 s).
- [ ] AC-08: The server's allow records a span and an INFO line with the machine id, the outcome (minted, refused with reason, rate limited), the previous and new end and whether it renews.
- [ ] AC-09: The headless Machines fixture answers an allow as the server does (a fixed term from now), can hold and refuse an answer, and its verifier presses Extend and checks the popover, the progress, the result and a refusal, with screenshots in this increment's `reports/`.
- [ ] AC-10: `docs/user/add-a-machine.md` says what Extend does in the same terms as the popover.

## Approach

All app paths are under `repositories/anton-abyzov/specwithcode/`.

1. `apps/web/src/components/settings/extendAccess.logic.ts` (new): pure view model. Inputs: labels, level, old and new `expiresAt`, now, locale, state. Outputs: the explanation lines, the result line (date, plus time when the day is unchanged), the cooldown rule and the rate-limit wording. Tested in `extendAccess.logic.test.ts`.
2. `apps/web/src/components/settings/ExtendAccessPopover.tsx` (new): a controlled `Popover` from `components/ui` anchored to the Extend button, with the states idle, working, slow, unconfirmed, done, failed and cooldown. `MachineCardDirections.tsx` renders it in place of the bare button for `confirm === "extend"`; Change access keeps its direct press.
3. `StudioFleetConnections.tsx` `changeWorkers`: return the outcome (old and new grant, or the failure text) to the caller, word the success toast through the new logic, raise an error toast when the line is not mounted, and remember the last success per work key for the cooldown (in `machineAction.ts`, beside the lease, so the notice and the card share it).
4. `machineAccessCopy.ts` `workAccessResult`: extension wording with previous end. `MachineAccessNotice.tsx` passes the old grant so its Extend gets the same toast.
5. `machineDirections.logic.ts`: reword the note. Move the phrase in all 8 catalogs under `apps/web/src/i18n/phrases/machineAccess/` and add the new ones.
6. `apps/web/src/studio/fleetRequest.ts`: allow timeout 65 s.
7. `apps/server/src/fleet/FleetWorkerGrants.ts`: mint and store uninterruptible; revoke of the replaced session forked into the service scope after the grant is stored; `Effect.withSpan("FleetWorkerGrants.allow")` with attributes, and the INFO line extended. `studioFleetHttp.ts` unchanged apart from request annotation.
8. Fixture `apps/web/tests/machines-card/` (`mocks.tsx`, `verify.mjs`): a 30-day answer, a held answer and a thrown refusal; an Extend press scene.

Rejected: sending on the first press and explaining only in an (i) popover, because the owner asked to know what is extended before it happens and a hover-only explanation may not be the only place it lives. Rejected: hiding Extend while more than 23 days remain, because the client does not know the term the other machine gives. Rejected: a new contract field for the previous end, because the client already holds it at press time.

Risks: tests that expect the old session to be revoked before `allow` returns must now wait for the forked cleanup. The popover adds one press to every extension.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Extend opens an explanation with one confirm button, rather than sending at once → popover with confirm.
- D-02 Grants stay non-renewing (2121 D-04 stands); this increment only explains it → out of scope, listed as a follow-up.
- D-03 Client allow timeout 30 s → 65 s, matching the server's worst case for the mint itself.
- D-04 Repeat sends blocked in the window for 60 s after a success, matching the server's limit.
- D-05 Public repository: tests and fixtures use the fixture's invented machines only.
### Open
- none

## Tasks

### T-01 Extend view model and wording
- AC: AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/extendAccess.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/extendAccess.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineDirections.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineDirections.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineAccessCopy.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineAction.ts | Test: node node_modules/vite-plus/bin/vp test run extendAccess.logic.test.ts machineDirections.logic.test.ts machineAction.test.ts

### T-02 Explanation popover with progress, result and errors
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ExtendAccessPopover.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineCardDirections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/fleetMachineParts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/MachineAccessNotice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/fleetRequest.ts | Test: node node_modules/vite-plus/bin/vp test run MachinesSettings.test.tsx StudioFleetConnections.test.tsx MachineAccessNotice

### T-03 Server allow finishes, answers early and records its outcome
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/FleetWorkerGrants.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/FleetWorkerGrants.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetHttp.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/FleetWorkerGrants.test.ts

### T-04 Phrases in 8 languages
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/machineAccess/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/i18n

### T-05 Fixture scene and headless evidence
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/machines-card/, .specweave/increments/2156-machine-access-extend-feedback/reports/ | Test: node node_modules/vite-plus/bin/vp build --config apps/web/tests/machines-card/vite.config.ts && node apps/web/tests/machines-card/verify.mjs <evidence dir>

### T-06 User doc and investigation report
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md, .specweave/increments/2156-machine-access-extend-feedback/reports/investigation.md | Test: node scripts/studio-brand-audit.mjs
