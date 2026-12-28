# Shared Desktop hosting on Linux: see, control and unlock a Linux machine from another device

## Review

- Reviewer: google (gemini-4-neon)
- Depth: high
- Required: yes

Use Gemini 4 Neon on Copilot at High first, then Gemini 4 Neon on Antigravity.

## Problem

Shared Desktop can show, control and unlock a Mac. A Linux machine can only be on the viewing side: its server never offers hosting and its desktop app answers "not supported" before any capture starts. An owner who is away from a Linux machine cannot see its screen, and cannot get past its lock screen or sign in after a restart. GNOME's own Desktop Sharing ends when the screen locks, so it does not solve this.

The owner asked for the same flow as on a Mac (December 24, 2026): open the machine, see its screen, request control, and unlock it when it is locked.

## Scope

In: hosting on Linux with systemd, logind and a display driven through DRM/KMS, installed from the .deb; GNOME on Wayland is the proven target. View, control, unlock, re-lock, the login screen, and recovery after a lock, a network drop, a Persi restart and a reboot. Linux wording and key mapping in the viewer.

Added from 1960 (December 28, 2026): a readiness card for a Linux host, a session end time in the viewer that is never later than the real one, travel docs for both systems, and a longer outage and lock test. See "Folded in from 1960".

Out: hosting on Windows; the AppImage; machines with no display attached; NVIDIA, hybrid graphics and HDR until each is proven; a disk passphrase before boot; another user's session; clipboard, audio and files.

## Acceptance Criteria

- [ ] AC-01: The chosen approach is backed by measurements on a real GNOME Wayland machine for the unlocked desktop, lock screen, blanked display and login screen, and the rejected options are recorded.
- [ ] AC-02: From another machine, an approved device sees the Linux desktop. The service does no capture while nobody is viewing.
- [ ] AC-03: With a control grant, pointer, buttons, scroll and keys land where the viewer aimed. Every held key and button is released when control ends for any reason, including a crash of either process.
- [ ] AC-04: Capture and input work only for the enrolled user's active session and its lock screen, or for the login screen when that is allowed. Another user's session or a text console gets no frame and no input.
- [ ] AC-05: Turning hosting on, and each new view, control, unlock or login-screen grant, needs a person at the machine to authenticate in the system's own dialog. An answer from the desktop app alone never grants anything.
- [ ] AC-06: The session rules, grants, attempt limits, audit and machine key belong to a dedicated service user. A program running as the desktop user cannot read frames, inject input or change a grant through the service.
- [ ] AC-07: The service registers with the local Persi server using its own host-only key. That key opens no other route, and the server cannot read frames, input or passwords.
- [ ] AC-08: While the unlocked desktop is shared, a banner names the device and has a working Stop, also when the main app is closed. Without a ready banner no desktop frame or input passes. GNOME's overview may cover it, and the docs say so.
- [ ] AC-09: The viewer shows no Mac-only wording, action or permission step for a Linux host, and Command shortcuts reach Linux as Control shortcuts by default.
- [ ] AC-10: The .deb installs the service turned off. An update keeps the owner's choice, ends and re-locks a live session first, and restarts the service. Removing the package stops it and deletes grants and keys.
- [ ] AC-11: With the Can unlock grant, the owner unlocks a locked machine from the viewer. The password is checked by the system, is never typed into the user's session, stored or logged. Three failures pause the device for 15 minutes, across a service restart. The machine locks again after the session ends, as on a Mac, and also after Stop and after a crash of the service. While locked, ordinary keys and clicks do nothing.
- [ ] AC-12: With a separate permission that is off by default, an approved device sees and uses the login screen after a reboot, signs in, and then sees the desktop once the banner is up.
- [ ] AC-13: A recorded run in a released version shows view, control, lock, unlock, reconnect after a lock, a network drop and a Persi restart, and the state after a reboot, with what cannot work. Mac hosting tests pass unchanged and a Mac still hosts.
- [ ] AC-14: On a Linux host, Settings > Machines > Screen sharing shows a read-only "Ready while away" card for each device that has a control grant. Each row is pass, warn, fail or unknown, and each gap has a step that starts "On {machine}: ...":
  - sharing on; store healthy and writable; a display connected
  - the view, control, unlock and login-screen grants and their end dates
  - the last successful unlock from that device, after the last grant change
  - the installed version and update state of the app package and the background service
  - whether the background service starts, and the network connects, before anyone signs in
  - on AC power, automatic suspend in the session and at the login screen, and the lid
  - a restart that the system is waiting for, and whether the disk asks for a passphrase before startup

  The checks never use `sudo` or open a system dialog, change nothing and send nothing off the computer. A value that cannot be read says unknown, never pass. The Mac card gains one row: a restart that macOS is waiting for.
- [ ] AC-15: The end time in the viewer is the earliest of the 2-hour limit and the end of the viewing device's session on that machine, for a Mac host and a Linux host. A difference between the two machines' clocks does not make the time shown later than the real end. An older viewer or host keeps today's behaviour.
- [ ] AC-16: "Before you travel" in `docs/studio/screen-sharing.md` covers a Linux host as well as a Mac, and says:
  - a Persi sign-in on the viewing device ends after 7 days, that the app warns only in the last 24 hours, and that "Sign in again now" with the same account keeps the saved machines
  - what to do when an allowed device is lost, on each machine it could reach: remove it from the approved devices, which ends its sessions, and press Remove under Screen sharing, which deletes its view, control and unlock grants. The first step alone leaves the grants stored
  - remote access set up in the operating system, such as Apple Screen Sharing or GNOME Remote Login, is not governed by Persi: Persi's end dates, Remove and session list do not apply to it
- [ ] AC-17: Observed on a released version, with nobody at the host:
  - a Linux host and a Mac are each reached again after a network outage longer than 5 minutes, on a test network and never by cutting a shared router; the Mac part waits until 2019's 14-day proof has ended
  - a Linux host is reached again after 24 hours locked with the display off
  - a session ends at the time the viewer showed
  - a test device whose grant was removed is refused at its next open
  - after "Sign in again now" with the same account, the viewing device opens the host without a new approval

## Folded in from 1960

Increment 1960 (`1960-away-access-locked-machines`, away access to locked machines through the system's own sign-in) is folded into this increment and 2019. The owner approved this on December 28, 2026. 1960 was never on `main`. Its last plan is commit `fa3769505` on branch `away-remote-access`, with 0 of 15 tasks done.

- **Already covered here:** Linux hosting, grants given at the machine, unlock, re-lock, the login screen, reboot, and no agent path (AC-02 to AC-13).
- **Added here:** AC-14 to AC-17 with T-16 to T-19. AC-15 and AC-16 also serve a Mac host. They sit here because 2019 has shipped and only waits for its 14-day proof.
- **Not carried over:** the relayed connection to Apple Screen Sharing or GNOME Remote Login and everything that only served it. This increment rejected GNOME Remote Login (see the options table). See D-16 and D-17 for the two rules that go with it.

## Approach

```mermaid
flowchart LR
  V["Viewer on another machine"] <-->|"sealed channel"| S["Persi server, a relay only"]
  S <-->|"loopback, host-only key"| R["Session rules, service user"]
  R <-->|"inherited socket"| B["Native broker: capture, input, password check"]
  B <-->|"local socket, checked user"| A["Desktop app: prompt, banner, settings"]
  B --> K["Kernel display and virtual input"]
```

One system service with two processes. The native broker has the few privileges needed: it reads the picture the display is scanning out, acts as a virtual keyboard and pointer, checks a password through PAM, asks polkit, and reads session state from logind. It starts the session rules as a dedicated user with no login and no privileges. The rules are the ones Macs use today (`ScreenShareSessions`, `ScreenShareHost`, `ScreenShareStore`), which import no Electron, with Linux adapters. The desktop app only draws; it can deny and stop, never allow. Interfaces: [contract](reports/contract.md).

| Option | Unlocked | Locked | Login screen | Result |
|---|---|---|---|---|
| Desktop portal | yes | no | no | rejected: ends at lock |
| GNOME Desktop Sharing | yes | no | no | rejected: ends at lock |
| GNOME Remote Login | separate session | yes | yes | rejected: a different session from the one on the display |
| GNOME Shell extension | yes | yes | no | rejected: no login screen, breaks with Shell updates |
| Kernel capture and virtual input | yes | yes | yes | chosen, measured in T-02 |

The research on the options and the security and delivery reviews of the design are kept with the increment outside the repository.

Measured on the test machine (Ubuntu 26.04, GNOME 50, AMD, 4K):

| State | Picture | Input |
|---|---|---|
| Unlocked | yes | yes |
| Locked | yes | yes |
| Blanked | none exists | wakes the display in about 100 ms |
| Login screen | yes | yes |

Scaled to 1080p on the GPU, a picture takes about 4 ms, and 60 a second use 16% of one core. Capture needs `CAP_SYS_ADMIN`, not full root.

Delivery is in two pull requests: the native broker with its tests, then the service, server credential, viewer, package and docs. Hosting stays off until a person turns it on. Mac files keep their behaviour: new timings and features are optional and default to today's values.

Risks: a keyboard layout at the login screen may differ from the user's; a program with passwordless sudo is root, and no design protects against that, so Settings says so when it is found; the greeter right after a boot, several displays and a real sign-in are not measured yet and belong to T-15.

## Decisions

### Asked

- D-01 Build hosting on Linux, the locked case included, and install what it needs on the test machine (owner, December 24, 2026).

### Defaulted (change any before sw-do)

- D-02 A system service holds the rules and grants, not the desktop app. An app-hosted first stage was rejected: it asks for a password at each start, never reaches the login screen, and lets any program of the same user drive the privileged part.
- D-03 New grants need polkit administrator authentication, with no cached approval. If polkit approves with no person involved, the grant is refused.
- D-04 The unlock password is checked through PAM and the session is then unlocked through logind. It is not typed into the session, because a program there can imitate a lock screen.
- D-05 The lock state is not trusted on its own: it can hide the banner only while the service has confirmed the lock.
- D-06 Stop at the machine after a remote unlock locks it. On a Mac, Stop leaves it unlocked; on Linux another program could press it.
- D-07 The login screen is a separate permission, off by default.
- D-08 The cursor is drawn into the picture, and no separate pointer position is sent.
- D-09 Command maps to Control on a Linux host, with Control still available and Super reachable from the viewer's menu.
- D-10 The banner and prompt are X11 windows drawn by a separate small run of the app, started by a session agent. A Wayland window cannot stay on top, and the main app may be closed.
- D-11 Ordinary input is refused while the session is locked. The lock hint can be forged by a program of the same user, so a claimed lock must not open a way to type or click without a banner.
- D-12 After the active session changes, no picture is taken until the display shows a new framebuffer. The old session's last picture was seen on the display for seconds after a switch.
- D-13 The password check is its own short-lived process with no capabilities and no devices.
- D-14 A file on disk and the unit's stop step lock the machine if the broker crashes after a remote unlock.

- D-15 Before the merge, the whole package is proven in a disposable GNOME virtual machine: approval, unlock, crashes and a restart need a real password and would close the owner's open session. The proof on the real machine follows in a released version, after the owner turns hosting on there (T-15).
- D-16 Linux grants keep the 30-day end after last use, as on a Mac. 1960 planned a fixed end date of at most 21 days that use never extends. The owner later chose renewal on use for the Mac: a view from the linked desktop app renews its live grants (2019 D-02 and AC-06).
- D-17 The viewer does not ask for Touch ID at each open, and a grant is taken back at the machine, not from the viewer. 1960 planned both for its own connection. AC-16 documents the lost-device steps instead.

### Open

- none

## Tasks

### T-01 Plan, options and contract
- AC: AC-01 | Files: .specweave/increments/2018-linux-shared-desktop-host/spec.md, .specweave/increments/2018-linux-shared-desktop-host/reports/contract.md | Test: grep -q "Frame types" .specweave/increments/2018-linux-shared-desktop-host/reports/contract.md

### T-02 Feasibility spike on the target machine
- AC: AC-01 | Files: .specweave/increments/2018-linux-shared-desktop-host/reports/spike/facts.md | Test: grep -q "Login screen" .specweave/increments/2018-linux-shared-desktop-host/reports/spike/facts.md
**Dependencies**: T-01

### T-03 Native broker: capture, input, session state
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/native/linux-screen-broker/, repositories/anton-abyzov/specwithcode/.gitignore | Test: cd repositories/anton-abyzov/specwithcode/native/linux-screen-broker && cargo test --locked
**Dependencies**: T-01

### T-04 Broker link and Linux adapters for the session rules
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareTyping.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.deps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare
**Dependencies**: T-01

### T-05 Service entry, root-owned grants and machine key
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/, repositories/anton-abyzov/specwithcode/apps/desktop/vite.config.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/linux
**Dependencies**: T-04

### T-06 Host-only credential on the server
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/personDevice.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/personDevice.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare apps/server/src/auth/personDevice.test.ts
**Dependencies**: T-01

### T-07 Desktop app draws the prompt, banner and settings for the service
- AC: AC-05, AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare apps/web/src/components/screenShare/ScreenShareSettings.test.tsx
**Dependencies**: T-05

### T-08 Viewer: Linux wording, keys and readiness
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare packages/contracts/src/screenShare
**Dependencies**: T-01

### T-09 Package, unit, polkit action, maintainer scripts and CI
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/resources/linux/, repositories/anton-abyzov/specwithcode/scripts/linux-update-proof.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run scripts/build-desktop-artifact.test.ts
**Dependencies**: T-03, T-05

### T-10 Unlock and re-lock
- AC: AC-04, AC-11 | Files: repositories/anton-abyzov/specwithcode/native/linux-screen-broker/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/ | Test: cd repositories/anton-abyzov/specwithcode/native/linux-screen-broker && cargo test --locked unlock
**Dependencies**: T-02, T-03, T-05

### T-11 Login screen and reboot
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/native/linux-screen-broker/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/ | Test: cd repositories/anton-abyzov/specwithcode/native/linux-screen-broker && cargo test --locked greeter
**Dependencies**: T-10

### T-12 Hostile-client tests
- AC: AC-06, AC-07, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/noAgentPath.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/linux apps/server/src/screenShare/noAgentPath.test.ts
**Dependencies**: T-07, T-10

### T-13 Docs
- AC: AC-10, AC-13 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/docs/user/install.md | Test: grep -q "Linux" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md
**Dependencies**: T-09

### T-14 Independent reviews
- AC: AC-06 | Files: .specweave/increments/2018-linux-shared-desktop-host/reports/review.md | Test: grep -qi "verdict" .specweave/increments/2018-linux-shared-desktop-host/reports/review.md
**Dependencies**: T-12, T-13

### T-15 Live proof in a released version
- AC: AC-02, AC-03, AC-11, AC-12, AC-13 | Files: .specweave/increments/2018-linux-shared-desktop-host/reports/live-proof.md | Test: grep -q "Reboot" .specweave/increments/2018-linux-shared-desktop-host/reports/live-proof.md
**Dependencies**: T-14

### T-16 Ready while away on a Linux host
- AC: AC-14 | Files: repositories/anton-abyzov/specwithcode/native/linux-screen-broker/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/linux/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareAwayProbes.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShareAway.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/linux apps/desktop/src/screenShare/screenShareAwayProbes.test.ts apps/web/src/components/screenShare/screenShareAwayCard.logic.test.ts
**Dependencies**: T-07

### T-17 The viewer shows the real end of a session
- AC: AC-15 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/screenShare apps/desktop/src/screenShare apps/web/src/components/screenShare
**Dependencies**: T-08

### T-18 Travel docs for both systems
- AC: AC-16 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/docs/user/shared-desktop.md | Test: grep -q "not governed by Persi" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md && grep -q "Sign in again now" repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md
**Dependencies**: T-16

### T-19 Live: outage, a day locked, session end, removal and renewal
- AC: AC-17 | Files: .specweave/increments/2018-linux-shared-desktop-host/reports/live-proof-away.md | Test: for key in outage-linux outage-mac locked-24h session-end removal renewal; do grep -q "^- Observed $key " .specweave/increments/2018-linux-shared-desktop-host/reports/live-proof-away.md || exit 1; done
**Dependencies**: T-15, T-17
