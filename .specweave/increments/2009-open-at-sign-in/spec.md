# Persi opens at sign-in after the computer restarts

## Problem

After a macOS restart Persi stays closed until someone opens it. On one Mac the system booted on December 23, 2026 at 14:47:50 and Persi started at 15:02:42, by hand.

- Nothing registers the desktop app to open at login. The code has no login item call, macOS lists Persi as never enabled, and that Mac has no Persi LaunchAgent.
- Without an installed background service the server is a child of the app. A closed app then also means no threads, no routines and no remote access after a restart.

Opening at sign-in also makes two older weaknesses common:

- `server-runtime.json` left by a hard restart names a process id that another process can hold after boot. The app then reports "Another Persi process ... does not answer" instead of starting.
- A service installed with `persi service install` leaves no receipt. An app opened in the same moment does not know it is starting and may start its own server on the same home.

## Scope

In:

- macOS: the installed app registers itself to open at login, once, for existing and new installs.
- A switch in Settings > Machines > Updates for this Mac, on by default, with the macOS approval state.
- Opt-outs made in Persi or in System Settings stay.
- The two start races above.
- Docs, changelog, translations.

Out:

- Windows and Linux login start (macOS first).
- Starting before anyone signs in (FileVault, login window).
- Installing the background service for people who do not have it.

## Acceptance Criteria

- [x] AC-01: A packaged Persi in `/Applications` or `~/Applications`, on the default profile, registers as a macOS login item at its next start, for updated and new installs. It counts as done only when macOS reports `enabled`; a failure is logged and shown in Settings.
- [x] AC-02: Persi never registers from a disk image, a translocated copy, a development or build folder, an explicit `STUDIO_HOME`, or an offscreen test.
- [x] AC-03: Off stays off. Turning the switch off, or removing Persi in System Settings after macOS had it enabled, is never undone by a start or an update. `requires-approval` is never registered over; Settings says so and opens Login Items.
- [x] AC-04: An in-place update keeps the registration, and an app moved by hand after macOS confirmed it stays off until the switch in Settings is used, because macOS reports a move and a removal alike (changed December 24, 2026: a removal must hold).
- [x] AC-05: Login start gives one app, one window and one server. An installed service that starts at the same moment, with a receipt or from `persi service install`, is waited for and attached to.
- [x] AC-06: A runtime record from before the last boot whose server does not answer never blocks the start.
- [x] AC-07: Settings shows the real macOS state and changes it, on this machine only, in all nine languages.

## Approach

1. `apps/desktop/src/app/openAtLogin.ts`: a pure decision plus the effect that sets Electron's login item (`SMAppService.mainApp`) and reads the state back. No LaunchAgent: a login item is what macOS shows in Open at Login, and Launch Services plus the profile lock keep it to one instance.
2. `DesktopAppSettings` keeps two optional keys: `openAtLogin: false` for an opt-out, kept apart from the path, and `openAtLoginBundle` for the bundle macOS last confirmed. Once confirmed, at any path, and now not enabled counts as removed by the person.
3. `DesktopApp` runs it after self-install, the instance lock, the bundle rename and the removal of earlier copies, so only the final bundle is on disk.
4. `DesktopLocalService`: the `com.specweave.studio.service` agent for the app's own home counts as starting. If launchd keeps it down, the app starts its own server as today. The database owner record stays the last guard against two servers.
5. An IPC method and a Settings row beside Keep awake.

### What macOS reports (measured on macOS 27.3 with a throwaway app)

| Case | Status |
| --- | --- |
| Never registered | `not-found` |
| Registered | `enabled` |
| Turned off by the app | `not-registered` |
| Removed by a person in System Settings | `not-found` |
| Bundle replaced in place | `enabled` |
| Bundle moved while registered | `not-found`; registering fails with "Operation not permitted" |

A removal looks exactly like never registered, so macOS alone cannot tell an opt-out. That is why the app records what macOS confirmed.

## Decisions

### Asked

- D-01 Persi must open after the OS restarts, macOS first (Anton, December 23, 2026).

### Defaulted (change any before sw-do)

- D-02 On by default, also for existing installs. macOS shows its own notice when the item is added.
- D-03 Any loss of a confirmed registration at the same path counts as the person's choice. The cost: if macOS itself resets its login items, the switch stays off until someone turns it on.
- D-04 The app opens its normal window at login.
- D-05 A service from `persi service install` is waited for, but a broken one never blocks the app for good.

### Open

- none

## Tasks

### T-01 Login item registration and opt-outs

- AC: AC-01, AC-02, AC-03, AC-04 | Files: apps/desktop/src/app/openAtLogin.ts, apps/desktop/src/app/DesktopApp.ts, apps/desktop/src/settings/DesktopAppSettings.ts | Test: vp test run apps/desktop/src/app/openAtLogin.test.ts

### T-02 Start races after a restart

- AC: AC-05, AC-06 | Files: apps/desktop/src/backend/DesktopLocalService.ts, apps/desktop/src/backend/localServiceAttach.ts | Test: vp test run apps/desktop/src/backend/DesktopLocalService.test.ts

### T-03 Settings switch, translations and docs

- AC: AC-07 | Files: packages/contracts/src/ipc.ts, apps/desktop/src/ipc, apps/desktop/src/preload.ts, apps/web/src/components/settings, apps/web/src/i18n/phrases, docs, CHANGELOG.md | Test: web and desktop typecheck, headless screenshot

### T-04 Packaged check, review and merge

- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: .specweave/increments/2009-open-at-sign-in/reports | Test: packaged app run, review verdict, green PR

## Review
