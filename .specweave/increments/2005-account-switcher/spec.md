# Account switcher and usage by account

## Problem

Anton uses Persi with several accounts and wants what Instagram does: two to five accounts signed in at once, one tap to switch, each with its own things, and the computer's power shared between them (Anton, December 23, 2026).

Today one window holds one Persi account. Changing it means signing out, a full sign-in through the browser, and a cleanup that removes the previous account's machines from the window (1434). That cleanup is a planner over "who saved which machine" with four high review findings still open: it can orphan cached chats, give a re-paired machine to the wrong account, clear the cache at startup, and bring a dropped machine back from a pairing in flight. One Persi install is linked to one account, so the second account has no workspace on the same computer (1736 explains this and offers only "use another computer or OS user"). The CPU page and the usage page do not say which account used what.

Facts the design rests on (measured December 23, 2026, on macOS):

- Clerk production runs in single-session mode. That limits sessions per Clerk client, not per computer. The desktop app stores the client token itself, in its own state folder, so separate state folders are separate clients. No Clerk setting changes.
- Two processes of one Electron app run side by side when each has its own profile folder; each holds its own instance lock, and a second copy of the same account is refused. The second process was ready in 0.4 s with an empty page, its window showed 33 ms after the message, and it quit 30 ms after the first process let go of the pipe.
- macOS gave every `scheme://` link and every Dock click to the process that started first, whichever of the two had the Dock icon (three combinations tried with a bundled test app).
- Two reviews of the first plan (several accounts inside one process) found 5 and 6 critical gaps (`reports/plan-review-fable.md`, `reports/reviews/`). Most had one cause: about 50 IPC files, previews, notifications, voice, screen sharing and one shared server secret all act on "the" account. A missed one leaks silently.
- Every home under one OS user reads the same Claude and Codex transcripts, so the usage page of a second home would count the first one's work.

## Scope

In: the desktop app (macOS, Windows, Linux) with up to five accounts; one local Persi home per account; the switcher, its shortcuts and command palette entries; the browser app with remembered accounts; removal of 1434's owner planner; CPU and memory by account; usage by Persi account and by provider account (Gmail address); docs and the eight phrase catalogs.

Out: iPhone and Android (each needs its own token store work; a separate increment); several people sharing one OS user (1736 stands: a person needs their own OS user); moving chats or projects from one account to another; limits on CPU per account; keeping an extra account's local server running after the desktop app quits; any change to the Clerk instance, its plan or session length; deleting an account's local home; installing the background service for an extra account.

## Acceptance Criteria

- [ ] AC-01: The account menu lists every account on this computer with avatar, name and email, a check on the current one and "Needs sign-in" on an expired one. One click switches. "Add account" is offered below five accounts and opens the provider's account chooser. The other accounts stay signed in.
- [ ] AC-02: After a switch the window shows only the chosen account's machines, projects, chats, drafts and notifications. Nothing of another account is readable from it: each account runs in its own process with its own profile, home, sign-in file and server secret.
- [ ] AC-03: The account that was signed in before the update keeps its session, machines, drafts, layout and local workspace with no migration step, and its local server and installed service are untouched.
- [ ] AC-04: Every account has its own local workspace on this computer (own home, port, environment id and Connect link). Switching away does not stop the other accounts' threads.
- [ ] AC-05: An entry belongs to one account for good. Signing in as another account inside it never mixes the two: a known account is switched to, a new one gets its own entry. No Clerk token reaches a local server, a machine list or the relay before the entry has accepted that account. An entry with data from before this release accepts only the account that data belongs to.
- [ ] AC-06: Signing out affects one account. "Sign out of all accounts" affects all. Removing an account from the list keeps its local home on disk and says so. A cancelled "Add account" leaves nothing in the list.
- [ ] AC-07: `mod+alt+1` to `mod+alt+5` switch to that account, and the command palette has "Switch to <name>" and "Add account". On Windows and Linux AltGr never triggers a switch.
- [ ] AC-08: In a browser the menu remembers accounts (name, email, avatar, never a token), keeps each account's saved machines and drafts apart, and switching is a sign-in with the address filled in.
- [ ] AC-09: 1434's planner, its stores and its tests are gone, and tests show its four open findings cannot happen.
- [ ] AC-10: The machine resources page shows CPU and memory by account on this computer: each Persi account's home, other OS users by user name on Linux and macOS, and the rest. The rows add up to the machine's total; what cannot be read is in the rest. Older clients and servers still decode the frames.
- [ ] AC-11: The usage page of an account counts only that account's work on a shared computer, and says how much other accounts on this computer used. The report can be filtered and grouped by provider account (the Gmail address). Totals are unchanged by grouping.
- [ ] AC-12: Every new phrase exists in the eight catalogs, the guide `docs/user/share-a-computer.md` covers the switcher, and 1736's notice offers "Switch to <name>" or "Add that account".
- [ ] AC-14: Quit, update, crash and relaunch treat all accounts as one app: Cmd+Q in any account quits all, an update waits for work in every account and stops them before it installs, and no account process outlives the main one. A person with one account runs no extra process.
- [ ] AC-15: No account's cleanup job stops another account's processes or removes its files, and an agent of one account that runs `specweave-studio` reaches its own account's server.
- [ ] AC-13: The released build is checked with two real accounts: add, switch both ways, restart, sign out of one, with each account's own machines and local workspace.

## Approach

**Each extra account is its own process of the same app.** The process people have today stays as it is and becomes the hub, entry `main`. Entry `n` is a second Electron process with `STUDIO_HOME=<baseDir>/accounts/<id>` and its profile in `<that home>/electron`. Session, token file, saved machines, settings, local server, database, preview cookies, notifications and secrets are separate because the processes are. With one account no extra process runs.

1. **Account list (hub).** `<stateDir>/accounts.json`: id, user id, name, email, avatar address, signed in, port. No secrets, atomic writes. An unreadable file is kept aside and the app opens on `main`. `main` is never offered to "Add account".
2. **Child mode.** The hub spawns `process.execPath` (on AppImage too: the accounts always stop before the hub, whose mount they use) with `STUDIO_ACCOUNT_ID`, `STUDIO_HOME`, a fixed `STUDIO_PORT`, no updater, no terminal PATH install, and an IPC pipe. Before `ready`, a process with `STUDIO_ACCOUNT_ID` exits unless its home is absolute, is `accounts/<id>`, and the pipe exists. Its profile path has no fallback to main's.
3. **Pipe messages** (`apps/desktop/src/accounts/hubProtocol.ts`, schema-checked on both sides). Hub to child: state, show (with bounds), hide, link, prepare for update, stop. Child to hub: ready, shown, switch, add, claim, signed out, remove, waiting for a sign-in link, unused link, badge, relaunch, quit all.
4. **Switch.** The target gets the current window's bounds and shows; it answers `shown`; then the current main window hides. If the target does not answer in 20 s, or exits, the current window stays and says so. The shown account has the Dock icon; the others have none. Extra accounts that are signed in start 10 s after the hub is ready, one at a time, hidden.
5. **Claim before use.** The renderer asks its process to accept the signed-in user. Until the answer is `ok` for that user id nothing that uses the Clerk token mounts: relay session, route reconciler, session guard, link driver, onboarding's automatic turn-on, session record. `main` with older data accepts only the account named in `connect.machine-owners.v1` `lastAccount`, else `connect.session-record`, else the home's Connect link. Any other answer signs this entry out again and offers "Switch to <name>" or "Add <email> as its own account". Tokens never move between entries.
6. **One of a kind on the computer.** Only the hub owns global shortcuts, capture, Quick Ask, Jarvis, tray, login item, updates and the URL scheme. In this release these features work for the `main` account and say so in an extra account. Links go to the entry waiting for one, else to the entry that is shown. Any reveal in a child asks the hub for a switch first.
7. **Update and quit.** The idle check asks every process. Before an install the hub stops the children over the pipe, waits, then stops its own server. Recovery starts them again. A child without its pipe quits, with a hard exit after 10 s.
8. **Servers of one OS user.** `STUDIO_HOME` is in the environment of the account's server and so of its agents. A home id in that environment marks processes: the leftover sweep skips other homes, and the resource model attributes by it. The agent file guard covers `accounts/<id>/userdata`. The merged-clone sweep honours live paths other homes publish.
9. **Switcher.** `AccountMenu` shows the list on top. The web client uses one `accountSwitcher` interface with a desktop and a browser implementation.
10. **Browser.** The account id is part of the names of the four databases and of account-scoped local storage keys; today's names are bound to the account recorded by 1434 before its records are deleted. A change of account sets the active id and reloads every tab. Desktop windows do not use this.
11. **CPU and memory.** Optional `accountId` on owners and optional `byAccount` in the full snapshot only (the 4 KB summary stays). No new owner kind, no protocol bump.
12. **Usage.** Each home writes `<baseDir>/accounts/usage-owned/<id>.json` (provider session ids and hourly weights, no titles). A report counts its own sessions, folds other homes' into "Other accounts on this computer", and gives them to the outside estimate so they are not counted twice. Sessions nobody owns stay with `main`. No version bumps, only optional fields.

Rejected: several accounts in one process with one Electron session each (the first plan; see the facts above); Clerk multi-session; one install linked to several accounts (1736).

Risks: about 350 MB per open extra account before its server, measured on an empty page. Homes under one OS user can read each other's files, as any program of that user can: this separates one person's accounts, it does not protect people from each other, and the guide says so.

## Decisions

### Asked
- D-01 Build the whole solution: switcher, per-account install, resources and usage by account, up to five accounts, old implementation removed → yes (Anton, December 23, 2026).

### Defaulted (change any before sw-do)
- D-02 Each account has its own local workspace on this computer, not a shared one → yes (reversible).
- D-03 Extra accounts' local servers run while the app runs → yes.
- D-04 Provider sign-ins (Claude, Codex, Copilot) are shared by the accounts of one OS user → yes, so plan capacity is shared.
- D-05 Phones → next increment.
- D-06 A new account starts with a copy of the current look and language; after that each account keeps its own → yes (reversible).
- D-07 Quick Ask, capture shortcuts, Jarvis and installed-page launchers stay with the `main` account in this release → yes.

### Open
- none

## Tasks

### T-01 Account list, hub protocol and child mode
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/accounts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopUserData.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopConfig.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopClerk.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/accounts apps/desktop/src/app/DesktopUserData.test.ts

### T-02 Hub starts, switches and stops account processes
- AC: AC-01, AC-04, AC-14 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/accounts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopApp.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLifecycle.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/accounts apps/desktop/src/window apps/desktop/src/app/DesktopLifecycle.test.ts

### T-03 Links and one-of-a-kind features
- AC: AC-02, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopClerkOAuthTransport.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopClerk.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/app/DesktopClerkOAuthTransport.test.ts apps/desktop/src/quickEntry

### T-04 Updates wait for and stop every account
- AC: AC-14 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/updates, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopApp.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/updates

### T-05 Homes of one OS user leave each other alone
- AC: AC-15 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry/LeftoverProcesses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/WorkspaceSensitivePaths.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mergedCloneSweep.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/bootService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry/LeftoverProcesses.test.ts apps/server/src/workspace

### T-06 Claim before use
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/cloud, repositories/anton-abyzov/specwithcode/apps/web/src/components/cloud, repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/cloud apps/web/src/components/cloud

### T-07 Switcher menu, shortcuts and command palette
- AC: AC-01, AC-06, AC-07, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/account, repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n, repositories/anton-abyzov/specwithcode/packages/shared/src/keybindings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/keybindings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/keybindings.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/account apps/web/src/i18n apps/web/src/keybindings.test.ts

### T-08 Remembered accounts in the browser, 1434 removed
- AC: AC-06, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/cloud, repositories/anton-abyzov/specwithcode/apps/web/src/connection, repositories/anton-abyzov/specwithcode/apps/web/src/components, repositories/anton-abyzov/specwithcode/packages/client-runtime/src | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/cloud apps/web/src/connection packages/client-runtime/src/connection

### T-09 CPU and memory by account
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry, repositories/anton-abyzov/specwithcode/native/resource-monitor/src/machine.rs, repositories/anton-abyzov/specwithcode/packages/contracts/src/machineResources.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/resourceTelemetry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry apps/web/src/components/machineResources

### T-10 Usage by account
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage, repositories/anton-abyzov/specwithcode/packages/contracts/src/usageMachineReport.ts, repositories/anton-abyzov/specwithcode/packages/shared/src, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/usage packages/shared/src/usageMachineShare.test.ts apps/web/src/components/usage

### T-11 Guide and second-account notice
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-a-computer.md, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/i18n | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n

### T-12 Two real accounts on the released build
- AC: AC-13 | Files: .specweave/increments/2005-account-switcher/reports | Test: test -s .specweave/increments/2005-account-switcher/reports/release-check.md
