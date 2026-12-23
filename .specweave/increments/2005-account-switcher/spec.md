# Account switcher and usage by account

## Problem

Anton uses Persi with several accounts and wants what Instagram does: two to five accounts signed in at once, one tap to switch, each with its own things, and the computer's power shared between them (Anton, December 23, 2026).

Today one window holds one Persi account. Changing it means signing out, a full sign-in through the browser, and a cleanup that removes the previous account's machines from the window (1434). That cleanup is a planner over "who saved which machine" with four high review findings still open: it can orphan cached chats, give a re-paired machine to the wrong account, clear the cache at startup, and bring a dropped machine back from a pairing in flight. One Persi install is linked to one account, so the second account has no workspace on the same computer (1736 explains this and offers only "use another computer or OS user"). The CPU page and the usage page do not say which account used what.

Facts the design rests on:

- Clerk production runs in single-session mode. That limits sessions per Clerk client, not per computer. The desktop app stores the client token itself (`clerk:token-cache:*`), so several stored tokens are several clients. No Clerk setting changes.
- Measured with a spike on Electron, December 23, 2026: two windows on the same `studio://app` origin, one on the default session and one on `persist:...`, keep separate local storage and IndexedDB across restarts, and the main process tells the account from `event.sender.session` for both sync and async IPC. The protocol handler has to be registered on each session, otherwise the page fails with `ERR_FAILED`.
- `DesktopBackendPool` already runs several local servers side by side, each with its own port and home.
- Every home under one OS user reads the same Claude and Codex transcripts, so the usage page of a second home would count the first one's work.

## Scope

In: the desktop app (macOS, Windows, Linux) with up to five accounts; one local Persi home per account; the switcher, its shortcuts and command palette entries; the browser app with remembered accounts; removal of 1434's owner planner; CPU and memory by account; usage by Persi account and by provider account (Gmail address); docs and the eight phrase catalogs.

Out: iPhone and Android (each needs its own token store work; a separate increment); several people sharing one OS user (1736 stands: a person needs their own OS user); moving chats or projects from one account to another; limits on CPU per account; keeping an extra account's local server running after the desktop app quits; any change to the Clerk instance, its plan or session length; deleting an account's local home.

## Acceptance Criteria

- [ ] AC-01: The account menu lists every account on this computer with avatar, name and email, a check on the current one and "Needs sign-in" on an expired one. One click switches. "Add account" is offered below five accounts and opens the provider's account chooser. The other accounts stay signed in.
- [ ] AC-02: After a switch the window shows only the chosen account's machines, projects, chats, drafts and notifications. Nothing of another account is readable from it: storage, saved machines, sign-in token and local server access are each decided by the main process from the window's session, never from a value the page sends.
- [ ] AC-03: The account that was signed in before the update keeps its session, machines, drafts, layout and local workspace with no migration step, and its local server and installed service are untouched.
- [ ] AC-04: Every account has its own local workspace on this computer (own home, port, environment id and Connect link). Switching away does not stop the other accounts' threads.
- [ ] AC-05: An entry belongs to one account for good. Signing in as another account inside it never mixes the two: a known account is switched to, a new one gets its own entry. A late token save from the window being left cannot land in another entry or bring the wrong account back.
- [ ] AC-06: Signing out affects one account. "Sign out of all accounts" affects all. Removing an account from the list keeps its local home on disk and says so. A cancelled "Add account" leaves nothing in the list.
- [ ] AC-07: `mod+alt+1` to `mod+alt+5` switch to that account, and the command palette has "Switch to <name>" and "Add account". On Windows and Linux AltGr never triggers a switch.
- [ ] AC-08: In a browser the menu remembers accounts (name, email, avatar, never a token), keeps each account's saved machines and drafts apart, and switching is a sign-in with the address filled in.
- [ ] AC-09: 1434's planner, its stores and its tests are gone, and tests show its four open findings cannot happen.
- [ ] AC-10: The machine resources page shows CPU and memory by account on this computer: each Persi account's home, other OS users by user name on Linux and macOS, and the rest. The rows add up to the machine's total. Older clients and servers still decode the frames.
- [ ] AC-11: The usage page of an account counts only that account's work on a shared computer, and says how much other accounts on this computer used. The report can be filtered and grouped by provider account (the Gmail address). Totals are unchanged by grouping.
- [ ] AC-12: Every new phrase exists in the eight catalogs, the guide `docs/user/share-a-computer.md` covers the switcher, and 1736's notice offers "Switch to <name>" or "Add that account".
- [ ] AC-13: The released build is checked with two real accounts: add, switch both ways, restart, sign out of one, with each account's own machines and local workspace.

## Approach

**An account entry is a browser session, a token, a machine list and a local home.** The main process owns the list in `<stateDir>/accounts.json` (id, user id, name, email, avatar address, order, last used; no secrets). The first entry, `main`, is today's data: the default Electron session, the existing token key, `connection-catalog.json`, and the existing home or installed service. This is why AC-03 needs no migration. Entry `n` gets `persist:persi-account-<id>`, the token key `account:<id>:__clerk_client_jwt`, `accounts/<id>/connection-catalog.json`, and the home `<baseDir>/accounts/<id>`.

1. **`DesktopAccounts` service** (`apps/desktop/src/accounts/`). List, active entry, `add`, `switchTo`, `claim`, `signedOut`, `remove`. `entryOf(webContents)` compares session objects; unknown sessions get no entry and every account-scoped call refuses them. Writes are atomic and serialized.
2. **Sessions.** `ElectronProtocol` registers the scheme on each entry's session before its first window. What is set on the default session today (microphone permission handler, share downloads) is set on each entry's session through one helper.
3. **Token.** The app takes over the three `clerk:token-cache:*` handlers, as it already does for the OAuth transport, and keys them by the sender's entry. A window that is being left is retired first: its later saves are dropped.
4. **Claim before use.** `ManagedRelayAuthProvider` asks the main process to claim the signed-in user for its entry before it activates the relay session or touches a saved machine. Answers: `ok`, or `moved` (the account belongs to another entry or gets a new one; the main process moves the token there, retires the window and switches).
5. **Windows.** `createMain` and `openProjectWindow` pass the entry's partition. A switch opens the target's main window at the same bounds and closes the old one after the new one has shown itself; if the new one fails to load, the old one stays. Project windows stay open with their own account. Project windows are keyed by entry and project. The quick entry window follows the active account; installed pages keep the account that installed them.
6. **Local homes.** `DesktopAccountBackends` registers one pool instance per extra entry (`account:<id>`), with its own port, no Tailscale Serve and no network exposure. It starts on the first switch, and for entries already signed in 10 seconds after launch, so their routines run and other machines reach them. `getLocalEnvironmentBootstraps` and the local bearer answer for the sender's entry, with that entry's instance as `primary`.
7. **Switcher.** `accountMenuModel` gains the list; `AccountMenu` renders it on top. The client talks to one `accountSwitcher` interface with a desktop and a browser implementation.
8. **Browser.** The IndexedDB name and account-scoped local storage keys carry the account id; the first account keeps today's names. Changing account sets the active id and reloads every tab. This replaces 1434.
9. **CPU and memory.** The server lists sibling homes from the `accounts` folder and their `server-runtime.json` (pid checked live), assigns process trees by the nearest such root, and adds processes of other OS users by uid. New optional `byAccount` in the totals; no new owner kind.
10. **Usage.** Each home records which provider sessions its own threads ran. The report drops sessions another home on this computer owns and returns their sum as "Other accounts on this computer". Sessions nobody owns (a plain terminal) stay with `main`. A provider account filter and grouping use the existing `<driver>:<email>` key; the grouping runs after the merge and the "outside your machines" estimate.

Rejected: Clerk multi-session (changes the instance for every user and older app); swapping one token under one window and namespacing about 20 storage keys (a missed key leaks, and a late save races); one install linked to several accounts (1736); one renderer kept alive per account (about 300 MB each, for a switch that is about one second slower).

Risks: a second local server costs memory (measured in T-04). Homes under one OS user can read each other's files, as any program of that user can: this separates one person's accounts, it does not protect people from each other, and the guide says so.

## Decisions

### Asked
- D-01 Build the whole solution: switcher, per-account install, resources and usage by account, up to five accounts, old implementation removed → yes (Anton, December 23, 2026).

### Defaulted (change any before sw-do)
- D-02 Each account has its own local workspace on this computer, not a shared one → yes (reversible).
- D-03 Extra accounts' local servers run while the app runs → yes.
- D-04 Provider sign-ins (Claude, Codex, Copilot) are shared by the accounts of one OS user → yes, so plan capacity is shared.
- D-05 Phones → next increment.
- D-06 Theme, layout and window position are shared by all accounts → yes.

### Open
- none

## Tasks

### T-01 Account list, sessions and sign-in tokens per account
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/accounts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopClerk.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronProtocol.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/accounts

### T-02 Machine list and local server access follow the window's account
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopConnectionCatalogStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/DesktopLocalEnvironmentAuth.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/app/DesktopConnectionCatalogStore.test.ts apps/desktop/src/backend/DesktopLocalEnvironmentAuth.test.ts

### T-03 Windows switch between accounts
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/quickEntry, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/window

### T-04 A local home per account
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/accounts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopApp.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/accounts apps/desktop/src/backend

### T-05 Switcher menu, shortcuts and command palette
- AC: AC-01, AC-06, AC-07, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/account, repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk, repositories/anton-abyzov/specwithcode/apps/web/src/i18n, repositories/anton-abyzov/specwithcode/packages/shared/src/keybindings.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/account apps/web/src/i18n

### T-06 Claim before use, remembered accounts in the browser, 1434 removed
- AC: AC-05, AC-06, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/cloud, repositories/anton-abyzov/specwithcode/apps/web/src/connection, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/connection | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/cloud apps/web/src/connection packages/client-runtime/src/connection

### T-07 CPU and memory by account
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/resourceTelemetry, repositories/anton-abyzov/specwithcode/packages/contracts/src/machineResources.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/machineResources | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/resourceTelemetry apps/web/src/components/machineResources

### T-08 Usage by account
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage, repositories/anton-abyzov/specwithcode/packages/shared/src/usageMachineShare.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/usage packages/shared/src/usageMachineShare.test.ts apps/web/src/components/usage

### T-09 Guide and second-account notice
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-a-computer.md, repositories/anton-abyzov/specwithcode/apps/web/src/cloud | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n

### T-10 Two real accounts on the released build
- AC: AC-13 | Files: .specweave/increments/2005-account-switcher/reports | Test: test -s .specweave/increments/2005-account-switcher/reports/release-check.md
