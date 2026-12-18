# One stable Persi Dock icon across Mac install, update and relaunch

## Problem

On a MacBook Air, Persi 1.3.2 was installed fresh from the signed release disk image, launched once, then updated in the app to 1.3.3. Afterwards the Dock showed two Persi icons that both opened the same app, and something that looked like an icon reload prompt appeared (reported by Anton, December 17, 2026). Nothing was read or changed on that Mac.

Evidence gathered (report: `reports/investigation.md`):

- The shipped 1.3.3 app takes no single-instance lock on macOS. The bundled `@clerk/electron` bridge requests it only when `process.platform !== "darwin"`, and no other code requests it. Any launch that bypasses Launch Services' same-path deduplication starts a second full Persi with its own Dock icon: `open -n` in the install and rename relaunch scripts, "Not now" on the disk-image copy while the installed copy runs, a copy at another path, or a Dock tile whose bundle moved.
- The signed 1.3.2 and 1.3.3 bundles have the same bundle id (`com.specweave.studio`), name, signing identity and byte-identical `icon.icns`. The update runs through electron-updater and Squirrel.Mac, not the swap updater.
- The "Persi has a new icon / Reload Dock" dialog cannot fire for 1.3.2 → 1.3.3. It fires only when a kept data folder holds a record from a build with the old icon (v1.1.68 or earlier). That is a real icon change, so the dialog stays.
- Real macOS observations: m4 went through the same in-app 1.3.2 → 1.3.3 update and kept one pinned Persi tile, one main process and `offerDockRestart: false`. On M5 (macOS 27.3), the permission probe and Settings-window tracker scripts do not register as apps with Launch Services, so they cannot add a Dock icon.

## Scope

In: an installed Mac app takes Electron's profile-scoped single-instance lock, so a second launch hands over to the running Persi; a disk-image copy takes it after the install dialogs; user guidance for existing duplicate icons.

Out: editing the Dock's preferences (pinned or recent tiles), changing the update engine, `SquirrelMacEnableDirectContentsWrite` (m4 shows a pinned tile survives the Squirrel bundle move; needs a test-Mac check first), the "Persi has a new icon" dialog, and anything on the reporter's Mac.

## Acceptance Criteria

- [ ] AC-01: An installed packaged Mac app requests the single-instance lock after its profile folder is set; a second launch with the same profile quits before startup and the first Persi comes forward through its `second-instance` handler.
- [ ] AC-02: A disk-image or translocated copy shows its install dialogs first and takes the lock afterwards; if another Persi with this profile holds it, the copy quits.
- [ ] AC-03: Windows, Linux and development builds keep today's behaviour; a second profile still runs side by side.
- [ ] AC-04: `docs/studio/mac-self-install.md` explains the lock and gives steps for existing duplicate icons that never risk the user's pinned apps.

## Approach

- New `apps/desktop/src/app/macInstanceLock.ts`: `macInstanceLockTiming` (skip, early, after-install) and `holdsInstanceLock` (has-or-request, asks once).
- `apps/desktop/src/app/DesktopClerk.ts`: after the bridge exists (userData already set), an installed Mac app takes the lock; a refused lock makes the instance secondary (quit and interrupt, no GPU-cache clear).
- `apps/desktop/src/app/DesktopApp.ts`: after the self-install step, an `after-install` copy takes the lock or exits.
- Rejected: rewriting Dock tiles (edits the user's pins and needs a Dock restart); `LSMultipleInstancesProhibited` (blocks a second profile and the `-n` relaunch of the exact bundle); dropping `open -n` from the relaunch scripts (needed to start the exact bundle when copies share the id).
- Risk: a click on a stale tile during the seconds between quit and ShipIt's relaunch could start the old copy first; the new one then hands over to it, so the Dock still shows one icon.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: No change to the "Persi has a new icon" dialog: it cannot fire for 1.3.2 → 1.3.3 and is genuine recovery after a real icon change.
- D-02: `SquirrelMacEnableDirectContentsWrite` deferred until a test-Mac update shows it is needed and safe.
### Open
- none

## Tasks

### T-01 Take the single-instance lock on macOS
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/macInstanceLock.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/macInstanceLock.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopClerk.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopClerk.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopApp.ts | Test: npm --prefix repositories/anton-abyzov/specwithcode/apps/desktop test -- src/app/macInstanceLock.test.ts src/app/DesktopClerk.test.ts

### T-02 Guidance for existing duplicate Dock icons
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/docs/studio/mac-self-install.md | Test: grep -n "One Persi in the Dock" repositories/anton-abyzov/specwithcode/docs/studio/mac-self-install.md
