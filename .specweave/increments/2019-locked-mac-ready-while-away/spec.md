# Locked Mac stays reachable and unlockable while away

## Problem

The owner wants to reach his Mac m1 from M5 at any time, including while he is away for a couple of weeks: "I always have a way to connect to my M1 machine from the remote machine ... It should even be possible to unlock the machine with our settings, with our configuration" (December 24, 2026). Increment 1958 shipped remote unlock in v1.3.11 and closed with the paired proof still open. Since December 21 at 14:19 EST, m1 has been locked and M5 cannot get past the lock placard.

Evidence (December 22 to 24, read only):

- M5 is linked on m1: M5's record in `connect-devices.json` has `kind: connect` and M5's environment id. Every M5 receipt reports announce `linked`.
- So m1 lacks a live control grant or a Can unlock grant for M5. Grants made before 1.3.11 carry no unlock (1958 AC-76). Nobody ever turned Can unlock on.
- The viewer says "Turn on Can unlock at m1 ..." for four different causes. When the control grant is missing, Settings shows no such switch. The viewer never says that someone must be at the Mac (`apps/web/src/components/screenShare/screenViewerLock.logic.ts:234-246`).
- A locked host answers `unavailable` before it checks a grant (`apps/desktop/src/screenShare/screenShareSession.logic.ts:972-977`). Consent and Can unlock need a person at the host (`screenShareConsent.logic.ts:269-302`, `:347-368`).
- Viewing never renews control or unlock. Both expire 30 days after the last control or unlock (`ScreenShareStore.ts:386-391`, `:445-454`; `screenShareSession.logic.ts:600`, `:1162-1164`).
- The desktop app's bearer for its own installed service is cached once and replaced only on attach (`apps/desktop/src/backend/DesktopLocalService.ts:484`, `:1021`, `:1088`, `:1098-1100`). Once it expires (30 days, `apps/server/src/auth/SessionStore.ts:590`), screen-share tickets fail and the host retries with the same token forever (`apps/desktop/src/ipc/methods/screenShare.ts:513-533`).
- A store that fails to read or unseal resets to empty, and the next refused viewer's audit save overwrites the good file (`ScreenShareStore.ts:253-285`; `screenShareSession.logic.ts:333-336`).
- Nothing on the host shows, before travel, whether a device can really reach and unlock it. m1's updater has also waited for quiet since December 20, so m1 runs 1.3.21 while M5 runs 1.3.29.

Research, design and adversarial review: `~/.specwithcode/m4/scratch/2026-12-24-away-durability/` (`design.md`, `critic.md`, `research-*.json`).

## Scope

**In:**
- Refusal reasons, the device's own end dates and accurate viewer text.
- A read-only "Ready while away" card at the host.
- Grant renewal on authenticated use, per D-02.
- Consent changes that are never silent.
- Desktop service bearer re-mint.
- A store that failed to open is never overwritten.
- Docs.
- A real locked unlock of m1 from M5, and a soak with nobody at m1.

**Out:**
- FileVault pre-boot, the login window and other users (D-19.6 in 1958). These stay impossible by design.
- Opening Persi at sign-in after a restart (increment 2009).
- Sign-in through macOS's own Screen Sharing (planned in increment 1960, not carried over; see "Folded in from 1960").
- A Linux host (increment 2018).
- An app watchdog after a crash, lock-screen capture hardening and an updater that waits forever on a stuck run. All three are recorded as follow-ups in `reports/follow-ups.md`.
- SpecWeave's live-proof gate (increment 2020).

## Acceptance Criteria

- [ ] AC-01 [live]: The owner's goal, observed on the real pair. After the one-time setup at m1, M5 sees m1's lock screen, unlocks it with the Unlock panel, controls the desktop, ends the session, and m1 locks again. Then for 14 days nobody touches m1, and every attempt from M5 reaches an unlocked desktop.
- [ ] AC-02: When lock mode is `available`, the host's live state carries `lockScreenWhy`: `no_control_grant`, `no_unlock_grant`, `not_linked` or `not_app`. An `unavailable` control refusal carries `why`: `locked_no_grant`, `hard_lock`, `relock_pending`, `helper_blocked`, `live_control_busy`, `store_unwritable` or `not_opted_in`. Both are optional fields. No new literal is added to any existing reason or end-reason union, and a viewer or service on the older schema decodes the new messages. The viewer shows one text per cause. While the host is locked, the text says that a person at {machine} has to do it. For `no_control_grant` it reads: "Control of {machine} from this device has ended. At {machine}, unlocked, request control from here and choose Always allow with Can unlock ticked." No hint points to a switch that the host's Settings does not show.
- [ ] AC-04: The live state sent to a device carries the end dates of that device's own view, control and unlock grants, and never another device's. The viewer shows "Remote unlock of {machine} works until {date}". It warns when fewer than 7 days remain.
- [ ] AC-05: Settings > Machines > Screen sharing on the host shows a read-only "Ready while away" card for each device that has a control grant. The headline reads "Remote unlock from {device} works until {date}", or names what is missing. Each row is pass, warn or fail with an "On {machine}: ..." step:
  - sharing on; store healthy and writable
  - Screen Recording, Accessibility and helper lock-screen support
  - device linked
  - control and Can unlock grants and their end dates
  - the last successful locked unlock from that device, after the last grant change
  - Persi update state for both the app and the service: up to date, held, failed, or waiting for quiet, with the time since
  - on AC power, AC system sleep, FileVault, automatic macOS installs and screen-lock delay

  The probes need no administrator rights, write nothing and send nothing off the Mac. `docs/studio/screen-sharing.md` gains a "Before you travel" section: the one-time steps at the host, what each card row means, and what macOS does not allow (FileVault after a restart, the login window). All new UI text is in all supported languages.
- [ ] AC-06: An authenticated view allowed by an existing view grant from a `connect` device with `linked === true` and a live control grant sets `lastUsedAt` on that device's control grant and live unlock grant in one save. A browser tab, an unlinked device, a device without a live control grant, or a grant already expired renews nothing. Renewal no longer requires a successful helper start. Defer the save until after the view starts and write at most once per minute per device.
- [ ] AC-07: A Can unlock change is never silent. A failed unlock save during consent shows an error on the consent window. Before a person confirms a control re-consent that would drop Can unlock for a device that had it, the consent window says so.
- [ ] AC-08: The desktop app replaces its installed-service bearer when a ticket or bearer call returns 401, and when fewer than 7 days remain. The screen-share host reattaches without an app restart.
- [ ] AC-09: While the screen-share store is unhealthy because an existing file failed to read or unseal:
  - the file is kept as `<file>.unreadable-<timestamp>`;
  - refusals skip their audit write;
  - every save is refused except an authenticated "sharing on";
  - a later successful read restores the grants.

## Folded in from 1960

Increment 1960 (`1960-away-access-locked-machines`, away access to locked machines through the system's own sign-in) is folded into this increment and 2018. The owner approved this on December 28, 2026. 1960 was never on `main`. Its last plan is commit `fa3769505` on branch `away-remote-access`, with 0 of 15 tasks done.

- **Already covered here:** reaching, unlocking and re-locking a Mac (AC-01), grant end dates in the viewer (AC-04), the Mac readiness card and travel docs (AC-05).
- **Added to 2018, not here:** a row for a waiting restart on the Mac card (2018 AC-14), the real session end time in the viewer (2018 AC-15), the rest of the travel docs (2018 AC-16) and a Mac outage test after this proof ends (2018 AC-17). This increment has shipped, so no criterion or task is added and AC-01's 14-day proof is unchanged.
- **Replaced by D-02:** 1960 planned a fixed end date that use never extends. The owner chose renewal on use, within the limits of AC-06.
- **Not carried over:** a relayed connection to Apple Screen Sharing.

## Approach

```mermaid
flowchart LR
  H["Host desktop: screenShareAway.logic.ts<br/>why, own end dates, readiness probes"] -->|"optional fields on live and control state"| S["Service relay"]
  S --> V["Viewer: screenViewerLock.logic.ts<br/>text per cause, end-date warning"]
  H --> C["Host Settings: ScreenShareAwayCard.tsx<br/>Ready while away"]
  B["DesktopLocalService bearer<br/>re-mint on 401 and before expiry"] --> H
```

The new logic lives in new modules because two target files are near the 1,500-line limit: `screenShareSession.logic.ts` has 1,449 lines and `packages/contracts/src/screenShare.ts` has 1,457.

- `packages/contracts/src/screenShareAway.ts` holds the optional fields, the readiness result and the reason unions. `screenShare.ts` only spreads the optional fields in.
- `apps/desktop/src/screenShare/screenShareAway.logic.ts` derives `lockScreenWhy`, the `why` detail, the device's end dates and the readiness rows from the store, the lock mode and the probes.
- `screenShareSession.logic.ts` changes by one call each: the early refusal at `:972-977`, renewal after `:600` and the live state.
- Readiness probes run in the desktop main process: `pmset -g custom`, `pmset -g batt`, `fdesetup status`, the SoftwareUpdate plist and the app and fleet updater state. Each one degrades to `unknown` and never prompts. A new `getAwayReadiness` IPC method goes in `apps/desktop/src/ipc/methods/screenShare.ts`, coordinated with increment 2018, which edits the same file.
- Bearer re-mint goes in `DesktopLocalService.ts`, through the existing credential path (`desktopServiceCredential.ts`). Sign-in policy and lifetimes do not change.

Security stays as it is:
- per-device consent, given in person at the host and authenticated;
- no stored password;
- lock-screen features for the installed app only;
- Remove revokes everything.

## Decisions

### Asked
- D-01 Remote access must survive weeks away, including unlock with settings made in advance (Anton, December 24, 2026, quoted under Problem).
- D-02 Renew on every view. The owner chose this on a card on December 24, 2026.
### Defaulted (change any before sw-do)
- D-03 Readiness stays on the host; nothing is sent off the Mac. Changing that would change the privacy statement in `docs/studio/screen-sharing.md:55-57`.
- D-04 The viewer warns 7 days before a grant ends.
- D-05 New reasons are optional fields, never new literals, because the host app, its service and the viewer update separately.
### Open
None.

## Tasks

### T-01 Contracts: away fields, reasons and readiness result
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareAway.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareAway.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/contracts/src/screenShareAway.test.ts

### T-02 Host: cause, refusal detail and own end dates
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAway.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAway.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareUnlock.session.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareControl.session.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSecurity.session.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareAway.logic.test.ts apps/desktop/src/screenShare/screenShareUnlock.session.test.ts apps/desktop/src/screenShare/screenShareLock.logic.test.ts

### T-03 Viewer: one text per cause and the end-date line
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerLock.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerLockPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareBrowser.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/MachineScreenReadiness.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareExpiry.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/screenViewerLock.logic.test.ts

### T-04 Host: Ready while away probes, IPC and card
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAwayProbes.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAwayProbes.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareAwayCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareAwayCard.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareAwayCard.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareAwayProbes.test.ts apps/web/src/components/screenShare/screenShareAwayCard.logic.test.ts

### T-05 Host: renew live grants on each authenticated linked app view
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAway.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenShareStore.test.ts apps/desktop/src/screenShare/screenShareAway.logic.test.ts

### T-06 Host: Can unlock changes are never silent
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareConsent.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareConsent.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareWindows.logic.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenShareConsent.logic.test.ts apps/desktop/src/screenShare/screenShareWindows.logic.test.ts

### T-07 Desktop: re-mint the installed-service bearer on 401 and before expiry
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/DesktopLocalService.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/desktopServiceBearerRenewal.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/desktopServiceBearerRenewal.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/backend/desktopServiceBearerRenewal.test.ts

### T-08 Host: a store that failed to open is never overwritten
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.testkit.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenShareStore.test.ts

### T-09 Docs and translations
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts

### T-10 Live: one-time setup at m1 and a locked unlock from M5
- AC: AC-01 | Files: .specweave/increments/2019-locked-mac-ready-while-away/reports/live-proof.md | Test: the owner unlocks m1 from M5 on a released build. Receipts: the viewer receipt on M5, the `unlock_ok` audit entry on m1, and the Ready while away card screenshot.

### T-11 Live: 14 days with nobody at m1
- AC: AC-01 | Files: .specweave/increments/2019-locked-mac-ready-while-away/reports/soak.md | Test: a daily log from M5 of every attempt and its outcome, m1 uptime, versions, and the card's end date. Pass if every attempt reaches the desktop and nobody visits m1.


### T-PROOF-AC-01 Observe AC-01 on real devices
- AC: AC-01

Observe on real devices: The owner's goal, observed on the real pair. After the one-time setup at m1, M5 sees m1's lock screen, unlocks it with the Unlock panel, controls the desktop, ends the session, and m1 locks again. Then for 14 days nobody touches m1, and every attempt from M5 reaches an unlocked desktop.
Save the device receipt inside this increment. Quote the observer's words.
specweave ac prove 2019-locked-mac-ready-while-away AC-01 --observed-by <person> --observed-at <ISO-time> --devices <names> --evidence <file> --words "<quote>"
