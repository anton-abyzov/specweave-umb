# Away access follow-ups: Linux readiness card, real session end time, Touch ID at open, remote take-back and travel docs

## Review

- Reviewer: google (gemini-4-neon)
- Depth: high
- Required: yes

Use Gemini 4 Neon on Copilot at High first, then Gemini 4 Neon on Antigravity.

## Problem

Someone who leaves a computer at home needs to know before leaving that it can be reached, and while away how long a session lasts. Shared Desktop does this for a Mac only in part, and for Linux hardly at all.

Sources: increment 1960 (away access to locked machines) was folded in on December 28, 2026, with the owner's approval. 1960 was never on `main`. Its last plan is commit `fa3769505` on branch `away-remote-access`, with 0 of 15 tasks done. Increments 2018 (Linux host) and 2019 (locked Mac) cover most of it. This increment carries the rest.

Read in the app at `65066f62e0`, not tested live:

- **No readiness card on Linux.** `apps/desktop/src/ipc/methods/screenShare.ts:517` sends Linux to its own settings handler (`:179`), which never calls `getAwayReadiness`. `apps/web/src/components/screenShare/ScreenShareSettings.tsx:774` hides the card on Linux. The probes answer `unknown` off macOS (`apps/desktop/src/screenShare/screenShareAwayProbes.ts:47`).
- **The end time can be too late.** The host always reports start plus 2 hours (`apps/desktop/src/screenShare/screenShareSession.logic.ts:916`). The server closes the view when the viewing device's session expires (`apps/server/src/screenShare/ScreenShareHttp.ts:642`), which is normally sooner: such a session lasts 1 hour. The viewer also compares the host's clock with its own.
- **Nothing checks who opens a screen.** An allowed laptop that is left unlocked opens the other computer without a question. `personPresent` (`apps/desktop/src/screenShare/screenShareConsent.logic.ts:85`) asks only at the host. `beginView` in `apps/desktop/src/ipc/methods/screenShare.ts` counts a view and asks nobody.
- **A grant can only be removed at the computer that gave it.** If an allowed device is lost while the owner is away, its view, control and unlock grants stay stored until someone is at that computer. The server has no route for it, and `apps/server/src/screenShare/noAgentPath.test.ts` fails if one is added without a decision.
- **The travel docs have gaps.** They do not mention the 7-day sign-in, a lost device, or remote access set up outside Persi.

## Scope

In: the "Ready while away" card for a Linux host, a row for a waiting restart on the Mac card, the real session end time in the viewer, Touch ID on the viewing Mac at each open, taking a grant back from another approved device, travel docs for both systems, and the live checks that 2018 and 2019 do not make.

Out:
- 2018's own live proof (its T-15) and 2019's 14-day proof.
- A relayed connection to Apple Screen Sharing or GNOME Remote Login, and everything in 1960 that only served it. 2018 rejected GNOME Remote Login.
- Reopening the app after a crash, a follow-up of 2019.
- Longer sessions or sign-ins. Existing limits stay.
- Giving a grant from a distance. The new route can only take away.
- A check on the viewing device that the host can verify. It needs a Secure Enclave key, an Apple provisioning profile and the Electron `RunAsNode` fuse off.
- Windows Hello, Linux and browser checks before a view (D-05).

## Acceptance Criteria

- [ ] AC-01: On a Linux host, Settings > Machines > Screen sharing shows a read-only "Ready while away" card for each device that has a control grant. Each row is pass, warn, fail or unknown, and each gap has a step that starts "On {machine}: ...":
  - sharing on; store healthy and writable; a display connected
  - the view, control, unlock and login-screen grants and their end dates
  - the last successful unlock from that device, after the last grant change
  - the installed version and update state of the app package and the background service
  - whether the background service starts, and the network connects, before anyone signs in
  - on AC power, automatic suspend in the session and at the login screen, and the lid
  - a restart that the system is waiting for, and whether the disk asks for a passphrase before startup

  The checks never use `sudo` or open a system dialog, change nothing and send nothing off the computer. A value that cannot be read says unknown, never pass. The Mac card keeps its rows and gains one: a restart that macOS is waiting for. All new text is in all supported languages.
- [ ] AC-02: The viewer shows the time left until the earliest of the 2-hour limit and the end of the viewing device's session on that machine, for a Mac host and a Linux host. The time left travels as a duration, and the viewer counts it down on its own clock from when it arrives. A viewer whose clock is an hour off shows the same time left. An older viewer or host keeps today's behaviour.
- [ ] AC-03: "Before you travel" in `docs/studio/screen-sharing.md` covers a Linux host as well as a Mac, and says:
  - a Persi sign-in on the viewing device ends after 7 days, the app warns only in the last 24 hours, and "Sign in again now" with the same account keeps the saved machines
  - what to do when an allowed device is lost, on each machine it could reach: take its screen access back, from another approved device (AC-07) or with Remove at that machine, and remove it from the approved devices, which ends its sessions. Either step alone is not enough: the first leaves the device approved, the second leaves the grants stored
  - what the check at each open covers, and that other viewers have none (AC-06)
  - remote access set up in the operating system, such as Apple Screen Sharing or GNOME Remote Login, is not governed by Persi: Persi's end dates, Remove and session list do not apply to it
- [ ] AC-04: `docs/user/shared-desktop.md` changes in four places. "Test it once" says that **Ready while away** checks a Linux computer too, not only a Mac. "Before you leave" says to sign in again before a trip, because a sign-in lasts 7 days. "Who can see your screen" has an "If you lose a device" entry with the two steps of AC-03, and says that a Mac asks for Touch ID or the password each time it opens another screen. Its "Sessions end" line says a session can end before 2 hours and that the viewer shows the time left.
- [ ] AC-06: In the Mac app, every open of another machine's screen first asks for Touch ID, Apple Watch or the account password in the system's own dialog, which names the machine. This holds for its own window, for "View in this window", for View again and for taking a view over.
  - Until the person passes, no screen-share socket is opened and the other machine hears nothing. A cancelled or failed check opens nothing. The viewer says so and offers to try again.
  - One pass is good for one view. A page that reloads or navigates away while the dialog is up gets no view from it.
  - The check runs in the app's main process. It is a check on the viewing Mac only: the host cannot verify it, and the docs say so.
  - A viewer where Persi has no such check (Windows, Linux, a browser tab) opens as today, and the docs name those.
- [ ] AC-07: On another machine's card, an approved device of the owner sees which devices may open that machine's screen without asking, with their view, control, unlock and login-screen grants, and can take one device's access back, for a Mac host and a Linux host.
  - Taking back deletes all of that device's grants at the host, ends its running session and is listed in the host's session list with the device that did it. The device is asked about, and types the code, at its next open. A confirmation says that a person at the machine must allow it again.
  - "Taken back" shows only after the host confirmed that it saved the change. When the machine's server is on but its app or screen service is not, or it does not save or is too old to answer, the card says that the take-back is waiting. The server refuses that device from that moment, keeps this across a restart, and delivers it when the host is back. When the machine does not answer a take-back at all, the card says that it is not confirmed and that the device may still have access, because the request may or may not have arrived.
  - Only a person's approved device may read the list or take back (`personDeviceOf`). Agents, worker grants, management keys, phone voice credentials, pairing codes and the local command line are refused, with a server-refusal test. No message of this route can turn sharing on or give, widen or extend a grant.
- [ ] AC-05: Observed on a released version, with nobody at the host:
  - a Linux host and a Mac are each reached again after a network outage longer than 5 minutes, on a test network and never by cutting a shared router; the Mac part waits until 2019's 14-day proof has ended
  - a Linux host is reached again after 24 hours locked with the display off
  - a session ends when the time left in the viewer reaches zero
  - a test device whose grant was removed is refused at its next open
  - the Mac app asks for Touch ID or the password at each open, and a cancelled check opens nothing
  - a grant is taken back from another approved device, on a Mac host and on a Linux host, and the device is then asked about
  - after "Sign in again now" with the same account, the viewing device opens the host without a new approval

## Approach

**Card (T-01).** Give the Linux settings handler its own readiness read, and drop the `!linux` gate. `ScreenShareAwayReadiness` in `packages/contracts/src/screenShareAway.ts` has keys that only make sense on a Mac, such as `fileVault`. Linux fields and the Mac's restart field are added as optional keys. No existing key or value changes, so an older window still reads a newer app. The checks run in the desktop app as the user. The grants come from the screen service, as they do in Settings today.

**End time (T-02).** The server knows when the viewing session ends and runs on the same machine as the host. It passes the remaining milliseconds to the host when it opens the viewer. The host takes the smaller of that and its own 2-hour limit and sends the remaining time in a new optional field. `endsAt` stays as it is for older viewers. No epoch time from one machine is compared with another machine's clock.

**Touch ID (T-05).** The gate sits in the main process's `beginView` handler, which every view of the desktop app passes before it opens a socket. The view is registered first, so a second window and computer use see it, then the system dialog runs, then the handler checks that the page still holds the view. A failed check ends the view without a receipt. The answer gains the value `not_confirmed`; an older page reads it as a failed open.

**Take back (T-06).** Two POST routes beside readiness and the setup ask, behind the same guard: `access` lists, `take-back` takes one thumbprint. The server records the take-back first, in a small file in its state folder, and refuses that device while it is recorded. It then tells the host over the existing host socket. The host runs the same `removeGrant` as its own Remove button and answers whether it was saved; only that answer clears the record. A host says in its status that it understands this, so an older one is never waited for. The contracts live in a new file, because `screenShare.ts` is over the size limit.

**Docs (T-03)** follow the card, so they describe what ships.

Risks:
- Some Linux values may not be readable without rights. Those rows say unknown.
- A lost device that is still approved can take back other devices' grants. It can already remove them from the approved list. It gains nothing, and the owner needs someone at the machine to allow them again.
- Taking back the access of the device in hand locks its owner out until someone is at the machine. The confirmation says so.

## Decisions

### Asked
- D-01 Fold 1960 into 2018 and 2019 (owner, December 28, 2026).
- D-03 Keep both stricter rules of 1960 in Shared Desktop: Touch ID at each viewer open, and taking a grant back from another device (owner, December 28, 2026). Neither counts as implemented until it is verified.
### Defaulted (change any before sw-do)
- D-02 Grants keep the 30-day end after last use. 1960 planned a fixed end date of at most 21 days that use never extends. This follows 2019 D-02, where the owner chose renewal on use for the Mac.
- D-04 The remaining work is its own increment, not part of 2018, which waits only for its live proof.
- D-05 Where the viewing device has no Touch ID check that Persi can run, the view still opens. Refusing would take away viewing from Windows, Linux and browsers, which works today, and the host could not tell the difference anyway.
- D-06 A take-back removes everything the device was allowed, as Remove does. No route removes one grant only.
- D-07 No queue on the viewing device for a machine that cannot be reached. Such a machine shows its screen to nobody, and a queue would promise what it cannot confirm.
### Open
None.

## Tasks

### T-01 Ready while away on a Linux host
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAwayProbes.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAwayProbes.test.ts, repositories/anton-abyzov/specwithcode/native/linux-screen-broker/, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareAway.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareAway.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/screenShareAway.test.ts apps/desktop/src/screenShare/linux apps/desktop/src/screenShare/screenShareAwayProbes.test.ts apps/web/src/components/screenShare apps/web/src/i18n/i18n.test.ts

### T-02 The viewer shows the real time left
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare apps/desktop/src/screenShare apps/web/src/components/screenShare

### T-03 Travel docs for both systems
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/docs/user/shared-desktop.md | Test: grep -q "not governed by Persi" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md && grep -q "Sign in again now" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md && grep -q "Sign in again now" repositories/anton-abyzov/specwithcode/docs/user/shared-desktop.md && grep -q "If you lose a device" repositories/anton-abyzov/specwithcode/docs/user/shared-desktop.md
**Dependencies**: T-01, T-02, T-05, T-06

### T-04 Live: outage, a day locked, session end, removal, Touch ID, take-back and renewal
- AC: AC-05 | Files: .specweave/increments/2101-away-readiness-followups/reports/live-proof.md | Test: for key in outage-linux outage-mac locked-24h session-end removal touch-id take-back-mac take-back-linux renewal; do grep -q "^- Observed $key " .specweave/increments/2101-away-readiness-followups/reports/live-proof.md || exit 1; done
**Dependencies**: T-02, T-05, T-06

### T-05 Touch ID at each open on a Mac
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/viewerPersonCheck.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/viewerPersonCheck.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare apps/web/src/components/screenShare apps/web/src/i18n/i18n.test.ts

### T-06 Take a device's screen access back from another device
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareTakeBack.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare apps/desktop/src/screenShare apps/web/src/components/screenShare apps/web/src/i18n/i18n.test.ts
