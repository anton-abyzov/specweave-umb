# Away access follow-ups: Linux readiness card, real session end time and travel docs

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
- **The travel docs have gaps.** They do not mention the 7-day sign-in, a lost device, or remote access set up outside Persi.

## Scope

In: the "Ready while away" card for a Linux host, a row for a waiting restart on the Mac card, the real session end time in the viewer, travel docs for both systems, and the live checks that 2018 and 2019 do not make.

Out:
- 2018's own live proof (its T-15) and 2019's 14-day proof.
- A relayed connection to Apple Screen Sharing or GNOME Remote Login, and everything in 1960 that only served it. 2018 rejected GNOME Remote Login.
- Reopening the app after a crash, a follow-up of 2019.
- Longer sessions or sign-ins. Existing limits stay.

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
  - what to do when an allowed device is lost, on each machine it could reach: remove it from the approved devices, which ends its sessions, and press Remove under Screen sharing, which deletes its view, control and unlock grants. The first step alone leaves the grants stored
  - remote access set up in the operating system, such as Apple Screen Sharing or GNOME Remote Login, is not governed by Persi: Persi's end dates, Remove and session list do not apply to it
- [ ] AC-04: `docs/user/shared-desktop.md` changes in four places. "Test it once" says that **Ready while away** checks a Linux computer too, not only a Mac. "Before you leave" says to sign in again before a trip, because a sign-in lasts 7 days. "Who can see your screen" has an "If you lose a device" entry with the two steps of AC-03. Its "Sessions end" line says a session can end before 2 hours and that the viewer shows the time left.
- [ ] AC-05: Observed on a released version, with nobody at the host:
  - a Linux host and a Mac are each reached again after a network outage longer than 5 minutes, on a test network and never by cutting a shared router; the Mac part waits until 2019's 14-day proof has ended
  - a Linux host is reached again after 24 hours locked with the display off
  - a session ends when the time left in the viewer reaches zero
  - a test device whose grant was removed is refused at its next open
  - after "Sign in again now" with the same account, the viewing device opens the host without a new approval

## Approach

**Card (T-01).** Give the Linux settings handler its own readiness read, and drop the `!linux` gate. `ScreenShareAwayReadiness` in `packages/contracts/src/screenShareAway.ts` has keys that only make sense on a Mac, such as `fileVault`. Linux fields and the Mac's restart field are added as optional keys. No existing key or value changes, so an older window still reads a newer app. The checks run in the desktop app as the user. The grants come from the screen service, as they do in Settings today.

**End time (T-02).** The server knows when the viewing session ends and runs on the same machine as the host. It passes the remaining milliseconds to the host when it opens the viewer. The host takes the smaller of that and its own 2-hour limit and sends the remaining time in a new optional field. `endsAt` stays as it is for older viewers. No epoch time from one machine is compared with another machine's clock.

**Docs (T-03)** follow the card, so they describe what ships.

Risk: some Linux values may not be readable without rights. Those rows say unknown.

## Decisions

### Asked
- D-01 Fold 1960 into 2018 and 2019 (owner, December 28, 2026).
### Defaulted (change any before sw-do)
- D-02 Grants keep the 30-day end after last use. 1960 planned a fixed end date of at most 21 days that use never extends. This follows 2019 D-02, where the owner chose renewal on use for the Mac.
- D-04 The remaining work is its own increment, not part of 2018, which waits only for its live proof.
### Open
- D-03 1960 planned two stricter rules for its own connection. Neither exists in Shared Desktop today, and the owner has not decided on either. No task here depends on the answer.
  - **Touch ID at each open.** Option A: keep today's behaviour, where an allowed device opens the view without a check on that device. Option B: ask for Touch ID or the password on the viewing device at each open. B protects an unlocked, unattended laptop and adds a step to every open.
  - **Taking a grant back from a distance.** Option A: keep it at the machine only, with the lost-device steps of AC-03. Option B: let another approved device take a grant back. B helps when a device is lost while the owner is away, and needs a new remote route that can only narrow access.

## Tasks

### T-01 Ready while away on a Linux host
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAwayProbes.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAwayProbes.test.ts, repositories/anton-abyzov/specwithcode/native/linux-screen-broker/, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareAway.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareAway.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/screenShareAway.test.ts apps/desktop/src/screenShare/linux apps/desktop/src/screenShare/screenShareAwayProbes.test.ts apps/web/src/components/screenShare apps/web/src/i18n/i18n.test.ts

### T-02 The viewer shows the real time left
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare apps/desktop/src/screenShare apps/web/src/components/screenShare

### T-03 Travel docs for both systems
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/docs/user/shared-desktop.md | Test: grep -q "not governed by Persi" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md && grep -q "Sign in again now" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md && grep -q "Sign in again now" repositories/anton-abyzov/specwithcode/docs/user/shared-desktop.md && grep -q "If you lose a device" repositories/anton-abyzov/specwithcode/docs/user/shared-desktop.md
**Dependencies**: T-01, T-02

### T-04 Live: outage, a day locked, session end, removal and renewal
- AC: AC-05 | Files: .specweave/increments/2101-away-readiness-followups/reports/live-proof.md | Test: for key in outage-linux outage-mac locked-24h session-end removal renewal; do grep -q "^- Observed $key " .specweave/increments/2101-away-readiness-followups/reports/live-proof.md || exit 1; done
**Dependencies**: T-02
