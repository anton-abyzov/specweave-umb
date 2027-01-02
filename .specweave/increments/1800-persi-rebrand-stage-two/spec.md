# Persi rebrand stage 2: OS and install names, CLI alias, agents, icon and accent

## Problem

The owner, December 9, 2026: "From now on, it's Persi everywhere ... desktop applications on all operating systems, like files and folders ... make sure we are not breaking anything so that the installations really are working well. Rename those agents or whatever." Stage 1 (increment 1740) renames visible text and the release repository. The names the operating system shows still say SpecWithCode: `/Applications/SpecWithCode.app`, the Dock and menu bar, Windows shortcuts and the Apps and Features entry, the Linux menu entry, installer file names, and the CLI (`specwithcode`, `specweave-studio`).

Evidence: a read-only map of every install-relevant name on `origin/main` `99a32f4a1` (app 1.1.66), saved as `reports/name-map.json` (8 areas, 233 names, each SAFE, SAFE_WITH_FALLBACK or MUST_KEEP with file:line).

The governing constraint: **every transition is executed by the old release's code**. The old swap script or Squirrel.Mac installs the new bundle at the running path. The old NSIS uninstaller runs during a Windows update. The old Linux app calls `app.relaunch()` on its own path after a `.deb` upgrade. `main`'s release scripts rebuild old tags. Anything the old code does, the new code cannot fix, so it is either kept or repaired on the new release's first launch.

## Scope

In:
- macOS bundle, executable, Dock, menu bar and notification sender name Persi, with the existing first-launch self-rename extended from `SpecWithCode.app` to `Persi.app`;
- Windows shortcuts, Start menu, Apps and Features entry and installer title Persi, upgraded in place;
- Linux menu entry, AppStream and polkit text Persi;
- installer file names `Persi-*`, with every reader accepting both prefixes and the old version-free download names still published;
- every script and server path that locates the installed app, accepting Persi, SpecWithCode and the mid-upgrade state;
- `persi` as a CLI command everywhere the old ones are installed, `persi` as the assistant subcommand with `percy` kept;
- OS-facing strings in `apps/desktop` (tray, dialogs, notifications, Info.plist, installer text);
- display aliases for stored built-in names (fleet origin label, skill catalog marker);
- the E-rise icon kit and the gold accent tokens (second pull request, when the kit arrives);
- fresh install and upgrade from the current release on macOS, Windows and Linux.

Out: web, server and docs prose, agent prompts and MCP tool descriptions, the brand audit's visible-text rules, "formerly SpecWithCode" and the repository rename (1740); `README.md`, `README.zh-CN.md`, `assets/readme/` (public-surfaces worker); mobile apps and store listings (1720); the hidden data root, bundle ids, app id, AppUserModelID, signing publisher, update feed identity, npm package names (owner, D-03 of 1740 and D-06 of 1721).

## Acceptance Criteria

- [ ] AC-01: A fresh macOS install is `Persi.app` with executable `Persi` (`Persi (Nightly).app` for nightly); an install upgraded from the current release by its own updater renames itself to `Persi.app` on first launch and keeps its bundle id, userData folder, Keychain item, privacy grants and threads; the legacy table maps `SpecWeave Studio (Alpha)`, `SpecWeave Studio (Nightly)`, `SpecWithCode` and `SpecWithCode (Nightly)` to the Persi names; the computer-use self-app guard refuses agents acting on a frontmost app named Persi.
- [ ] AC-02: On Windows the Start menu and desktop shortcuts, Apps and Features entry, installer title and toast sender say Persi; the install folder `%LOCALAPPDATA%\Programs\studio`, the executable name, app id, uninstall registry key and AppUserModelID are unchanged; an upgrade from the current release leaves one app, one Apps and Features entry, no `SpecWithCode.lnk` beside `Persi.lnk`, and taskbar pins pointing at the installed executable.
- [ ] AC-03: On Linux the menu entry, AppStream name and polkit prompt say Persi; `/opt/SpecWithCode`, `executableName`, the desktop file name, WM class, `electronAppName`, the deb package name and the update helper path are unchanged, so the old app's relaunch after a `.deb` upgrade finds its binary.
- [ ] AC-04: Release, verify, attest and fleet scripts, `install.sh`, `scripts/install.ps1`, the server's install probe, the bundled CLI shims and the installed-app verifiers locate the app as Persi or SpecWithCode (including an old bundle path holding the new executable) and accept both `Persi-*` and `SpecWithCode-*` asset names; the version-free `SpecWithCode-<arch>.<ext>` downloads are still published beside `Persi-<arch>.<ext>`; `release-self-test.sh` and the workflow tests pass.
- [ ] AC-05: `persi` runs the same CLI as `specwithcode` and `specweave-studio` from the npm package, the runtime bundle, the fleet launcher, `install.sh`, `install.ps1` and the desktop app's command-line tool, and prints `persi` as its name; the old commands keep working; upgrades create `persi` where the existing launcher is ours; an unrelated `persi` on PATH is never overwritten and never fails an install; `persi persi` is the assistant subcommand and `percy` still works.
- [ ] AC-06: Tray, dialogs, update and icon notices, Info.plist prompts, the GNOME and KDE helper names and the self-install dialogs say Persi; the tray reads the display name; installed page apps stay in their existing `SpecWithCode Apps` folder; stored fleet origin labels and existing skill catalog notes keep working and show Persi; `reports/kept-identifiers.md` lists every kept identifier with its reason.
- [ ] AC-07: The app, installers, tray, web favicons and the Chrome extension show the E-rise icon, with pixel-fitted 16, 32 and 64 px cuts; the web theme has gold tokens for selected, active and badges in light (deep tone, AA) and dark, iris stays the primary action colour, and no gold token reuses the waiting or warning colours.
- [ ] AC-08: Fresh install and upgrade from the current release pass on macOS (m4), Windows and Linux (linux-mini) with launch, update channel, CLI and old alias, settings and threads surviving, and screenshots saved; full lint, typecheck and tests pass through `specweave-studio checks run`; each pull request passed Gemini 4 Neon review and merged with required CI green.

## Approach

Two pull requests. PR A (T-01 to T-07): names, CLI, aliases and install safety. PR B (T-08): icon kit and gold tokens, when the kit arrives from M5.

- **macOS:** `productName` "Persi" and "Persi (Nightly)" for mac and Windows builds through a new module `scripts/desktop-naming.ts` (`build-desktop-artifact.ts` is already 4,607 lines). Extend `LEGACY_BUNDLE_SUCCESSORS`; the self-rename, sibling trash and self-install already work from that table. The old updater installs Persi's contents at `/Applications/SpecWithCode.app`; the first Persi launch renames it.
- **Windows:** keep the executable name with `win.executableName` "SpecWithCode" / "SpecWithCode (Nightly)" (route A). The 1.0.0 exe rename left shortcuts dangling (`CHANGELOG.md`), and an exe rename also breaks the CLI shim, installed page shortcuts and name-based process kills. The shortcut and DisplayName follow `productName`; `installer.nsh` gains Persi entries and keeps the old ones.
- **Linux:** per-channel `productName` stays "SpecWithCode", so `/opt/SpecWithCode` stays; `linux.desktop.entry.Name` shows Persi. Moving `/opt` would make the old app relaunch a deleted path after the `.deb` upgrade.
- **Display name:** `APP_BASE_NAME` becomes Persi after the installed page app folder is frozen as the literal `SpecWithCode Apps`. The tray and untitled dialogs read the display name instead of the legacy Electron `app.name`, which stays for the Linux secret store.
- **Locating the app:** scripts find the bundle by id `com.specweave.studio` and read `CFBundleExecutable`, across three states: old bundle with old executable, old bundle with `Persi` executable (updated, not relaunched), `Persi.app`.
- **Asset names flip last**, as a separate commit: first every reader accepts both prefixes or reads names from `latest*.yml`, and `SpecWithCode-<arch>.<ext>` copies keep being published.
- **CLI:** add `persi` to `STUDIO_CLI_NAMES`, server bins, runtime and npm bins, the npm platform launcher, new `persi` and `persi.cmd` desktop shims, fleet and `install.sh` launchers (best effort, byte-identical wrapper text), `install.ps1` (`persi.cmd` calls `specweave-studio.cmd`). Wrapper texts compared byte for byte are never edited.
- **Upgrade tests** use the released build's own updater against a local feed (the `scripts/linux-update-proof.mjs` pattern), not an install over the top. macOS tests run under a private `HOME` and a scratch Applications folder, never `/Applications`, and unregister the test bundle afterwards. Windows runs from M5 through the parent.

Rejected: renaming the Windows executable (dangling shortcuts, shim and page shortcut breakage); moving `/opt/SpecWithCode` (old relaunch path); changing `electronAppName` (Linux secret store key); renaming the systemd unit, Windows task name or launch agent labels (status reports "needs repair" or two services start); renaming the `studio-code` MCP server key and `studio_*` tools (saved permissions, skills, resumed sessions).

Risks: overlap with 1740's codemod in `apps/desktop` and `scripts` (file split sent to the parent; rebase on its merge); the unattended release pipeline (asset flip last, self-test); a macOS test touching the live app (isolated HOME).

## Decisions

### Asked
- D-01 Persi everywhere in OS names and the CLI; install identifiers stay (owner, December 9, 2026, memory `decision_persi_final_icon_and_rebrand.md`).
- D-02 Gold accent for active, selected and badges; iris for primary actions (owner, December 9, 2026).
### Defaulted (change any before sw-do)
- D-03 Windows keeps the executable file name (route A); only shortcut and display names change.
- D-04 Linux keeps `/opt/SpecWithCode` and shows Persi through the desktop entry.
- D-05 Old version-free download names keep being published for at least 90 days.
- D-06 Installed page apps keep the `SpecWithCode Apps` folder.
- D-07 Systemd unit description, Windows task name and launch agent labels stay.
### Open
- none

## Scope narrowed on December 29, 2026

Anton asked, through the board owner, to see which criteria can be omitted or accepted as they are. The agent doing the board pass chose these clauses; Anton did not name them. None of them counts as verified.

| Criterion | Clause | Treatment | Limitation | Where it lives now |
| --- | --- | --- | --- | --- |
| AC-01 | keeps its privacy grants | Accepted as it is | The grants were not read before and after. The bundle id, signing requirement and entitlements are identical, and macOS ties grants to those | Nowhere, dropped |
| AC-02 | the toast sender says Persi | Accepted as it is | Nobody looked at a notification on a real Windows desktop. The shortcut that names the sender says Persi on the Windows runner | Nowhere, dropped |
| AC-08 | screenshots of the macOS and Windows upgrades, and the update channel on macOS | Omitted | There is a screenshot for Linux only. The macOS and Windows upgrades have check results | Nowhere, dropped |
| AC-08 | full lint and typecheck pass | Moved, it fails | Both failed on the commit before this work too, with the same type errors and no added lint errors. New type errors are stopped by the pull request gate | Web lint: 2094 AC-04. The rest: 2106 |

New proof on the same day: the app's own updater did the rename on M5, and the Keychain item is the one created on November 11, 2026. See `reports/macos-identity-2026-12-29.md`. The four commits that went into PR #1462 after its approval were reviewed on December 29, 2026.

Known defect from that review, medium, not fixed here: `scripts/release/release-desktop.sh:48` treats an app without a readable bundle id as ours. On the release machine, another app at `/Applications/Persi.app` with a damaged `Info.plist` would be quit and moved aside. The fix is to require the exact bundle id in `desktop_own_command` and `desktop_trash_others`, and to give the self-test a real id.

## Tasks

### T-01 macOS bundle name and self-rename
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/scripts/desktop-naming.ts, repositories/anton-abyzov/specwithcode/scripts/desktop-naming.test.ts, repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/apps/desktop/package.json, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/macBundleName.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/macBundleName.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/install/macSelfInstall.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/accessGate.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run scripts/desktop-naming.test.ts apps/desktop/src/updates/macBundleName.test.ts apps/server/src/access/accessGate.test.ts

### T-02 Windows and Linux names
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/desktop-naming.ts, repositories/anton-abyzov/specwithcode/apps/desktop/resources/windows/installer.nsh, repositories/anton-abyzov/specwithcode/apps/desktop/resources/linux, repositories/anton-abyzov/specwithcode/native/browser-secret, repositories/anton-abyzov/specwithcode/.github/workflows/desktop-windows-linux.yml | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run scripts/desktop-naming.test.ts scripts/build-desktop-artifact.test.ts

### T-03 Locate the app under either name
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/release, repositories/anton-abyzov/specwithcode/scripts/studio-fleet, repositories/anton-abyzov/specwithcode/scripts/install.sh, repositories/anton-abyzov/specwithcode/apps/server/src/provision/probe.ts, repositories/anton-abyzov/specwithcode/apps/desktop/resources/cli, repositories/anton-abyzov/specwithcode/scripts/studio-verify, repositories/anton-abyzov/specwithcode/scripts/desktop-e2e | Test: cd repositories/anton-abyzov/specwithcode && bash scripts/release/release-self-test.sh && bash scripts/studio-fleet/run-tests.sh --jobs 3

### T-04 CLI persi command
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/cliName.ts, repositories/anton-abyzov/specwithcode/apps/server/package.json, repositories/anton-abyzov/specwithcode/apps/server/src/binCli.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/percy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/machineTools/terminalPath.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/runtime-package.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/npm-package.mjs, repositories/anton-abyzov/specwithcode/scripts/build-npm-platform-packages.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/install.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update.py, repositories/anton-abyzov/specwithcode/scripts/install.sh, repositories/anton-abyzov/specwithcode/scripts/install.ps1, repositories/anton-abyzov/specwithcode/apps/desktop/resources/cli/persi, repositories/anton-abyzov/specwithcode/apps/desktop/resources/cli/persi.cmd, repositories/anton-abyzov/specwithcode/apps/desktop/src/cli/commandLineTool.ts, repositories/anton-abyzov/specwithcode/.github/workflows/release-npm.yml | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/cliName.test.ts apps/desktop/src/cli/commandLineTool.test.ts

### T-05 OS-facing strings and stored-name aliases
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLifecycle.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppLaunchers.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/updateNotices.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/macIconRefresh.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/install/macSelfInstallCopy.ts, repositories/anton-abyzov/specwithcode/apps/desktop/gnome-extension/metadata.json, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/threadOrigin.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectSkillRollout.ts, .specweave/increments/1800-persi-rebrand-stage-two/reports/kept-identifiers.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src apps/server/src/mcp/threadOrigin.test.ts

### T-06 Asset names flip
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/desktop-naming.ts, repositories/anton-abyzov/specwithcode/scripts/release-windows-linux.ts, repositories/anton-abyzov/specwithcode/scripts/release/release.sh, repositories/anton-abyzov/specwithcode/.github/workflows | Test: cd repositories/anton-abyzov/specwithcode && bash scripts/release/release-self-test.sh && node node_modules/vite-plus/bin/vp test run scripts/release-windows-linux.test.ts

### T-07 Install and upgrade gate, checks, PR A
- AC: AC-08 | Files: .specweave/increments/1800-persi-rebrand-stage-two/reports/install-matrix.md, .specweave/increments/1800-persi-rebrand-stage-two/reports/checks.md | Test: the install matrix shows pass for fresh and upgrade on macOS, Windows and Linux with evidence paths; gh pr view shows MERGED

### T-08 E-rise icon and gold tokens, PR B
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/assets/brand, repositories/anton-abyzov/specwithcode/assets/prod, repositories/anton-abyzov/specwithcode/assets/nightly, repositories/anton-abyzov/specwithcode/apps/web/src/index.css, repositories/anton-abyzov/specwithcode/apps/web/public, repositories/anton-abyzov/specwithcode/apps/chrome-extension/icons, repositories/anton-abyzov/specwithcode/scripts/studio-brand-audit.mjs | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs

### T-09 Restore brand audit coverage for reviewed fixture changes and named comparisons
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-toolchain/fixture-preservation-audit.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-toolchain/fixture-preservation-audit.test.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-toolchain/reviewed-fixture-migrations.json, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/routeGuards.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceSharedRepositories.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node --test scripts/studio-toolchain/fixture-preservation-audit.test.mjs scripts/brand/persi-rename.test.mjs && node scripts/studio-brand-audit.mjs
