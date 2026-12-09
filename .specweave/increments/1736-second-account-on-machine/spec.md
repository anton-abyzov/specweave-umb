# A second person's account on a machine linked to another Connect account

## Problem

On December 9, 2026 the owner photographed "Set up SpecWithCode Connect" on a machine and asked to rethink the limit it shows: "This machine is linked to another SpecWithCode Connect account. Sign in with that account to change it." His case: a second person, with her own Connect account, wants to use the Linux machine that is registered to his account. He asked two things: can one machine serve more than one account or subscription, and does that make sense at all. The photo was read locally and is not stored in the repository. Account email addresses are left out of this spec on purpose.

What the code says (specwithcode `origin/main` `489d27897e`; revised after two rounds of Gemini 4 Neon design review, `reports/reviews/review-gemini-4-neon-1.md` and `review-gemini-4-neon-2.md`, each finding re-checked in code):

- **The limit is deliberate.** A machine's Connect link belongs to the account that made it (`CLOUD_LINKED_USER_ID`). The server signs a link proof only for that account (`apps/server/src/cloud/CloudLink.ts`, `validateProofCloudUser`), and it mints Connect sessions only for that account's proof (`proofOption.value.sub !== linkedCloudUserId`). A window signed in to another account can neither link nor unlink (`apps/web/src/cloud/useCloudLinkController.ts`, `apps/web/src/cloud/cloudLinkAccount.ts`). Increment 1652 added this after an account change moved a machine away from its owner's phones.
- **An instance is one OS user.** Projects, threads, memory, provider sign-ins, secrets and the terminal all live in one service process and one home folder. A Connect account is only a route to that instance. Projects are machine-scoped, with no per-account isolation (decision of December 4, 2026). A session that can open a terminal can read every file that OS user can read, sign-in tokens included. So two accounts on one instance would share everything, whatever the app's lists show.
- **The screens are a dead end.** `apps/web/src/components/cloud/ConnectOnboardingDialog.tsx` does not read the other-account state: both toggles and Continue stay active beside the refusal. `apps/web/src/components/settings/ThisMachineAdvanced.tsx` leaves its Connect and phone-activity switches active too. Nothing says what the second person can do instead.
- **The path that exists for another account gives away the whole machine.** A join line made on the machine and redeemed by the second person's own computer hands that computer a management key with every standard client scope plus `access:write`, `fleet:update` and `fleet:skills` (`apps/server/src/fleet/fleetRedemption.ts:24-29`). Holding that key makes her computer a managing coordinator, and the server then resets its work grant to the owner's own: all projects, all sign-ins (`apps/server/src/fleet/WorkGrants.ts`, `withOwnIdentity`). The "Who is it for" choice is hidden for such a grant (`apps/web/src/components/settings/MachineWorkGrants.tsx:450`), so it cannot be marked "Someone else's machine". Her app can open every project and a terminal, and her agents can spend the owner's subscriptions. Increment 1388 (paused) describes the same gap from the other side.
- **A second instance under a second OS user nearly works.** On Linux the service is a per-user systemd unit (`apps/server/src/cloud/bootService.ts`, `systemctl --user`), state is under the user's home, a server outside the desktop app picks a free port (`apps/server/src/cli/config.ts`, `findAvailablePort`), loopback HTTP and websockets are authenticated, and the relay's same-hardware replacement is scoped to one account, so one account's link cannot replace the other's (`infra/relay/src/environments/EnvironmentLinker.ts`). The relay's second-free-account guard does not hit this setup: the identity it compares includes the instance's data folder (`apps/server/src/cloud/MachineHardwareIdentity.ts:150-162`, `realPath(serverConfig.baseDir)`), which differs per OS user. Each person's instance takes a managed link on her own account's limit. Gaps found:
  - Sync's staging folder is one fixed path in the system temp folder, owned by whichever user synced first; the other user's Sync fails with "Sync's staging folder could not be used." (`apps/server/src/fleet/ProjectSyncExtras.ts:622-627`).
  - Folders that already exist are not tightened to mode 700, and the boot service creates its folders and `boot-service.log` under the default umask (`apps/server/src/config.ts:218-246`, `apps/server/src/cloud/bootService.ts:1063,1096`). On a host whose home folders are world-readable, one user could read the other's logs.
  - Both instances report the same machine name, so the two rows cannot be told apart.
  - The default port goes to whichever instance starts first, so a bookmarked local address can land on the other person's instance (it refuses the sign-in, but confuses).
  - The Switch client talks to a fixed loopback port with no credential (`apps/server/src/studio/SwitchClient.ts:9`, `http://127.0.0.1:8318`, `/api/state`, `/api/select`, `/api/policy`). A second user's instance would show the first user's subscription capacity and could change which sign-in the first user's Switch selects. Loopback is shared by every user on a host; file permissions do not cover it. The usage hub client on port 8317 was checked too: it reads its config and key only from the user's own home, so another user's hub is not reached without that user's key (`apps/server/src/usage/localUsageHubs.ts`).
  - Tailscale Serve is one mapping per host (`apps/server/src/tailscalePublish.ts`), so only one of the two instances can use the Tailscale route.
  - Running after logout needs linger, which only an administrator can turn on (`bootService.ts`, `linger-disabled`).
- **Several subscriptions of one person already work.** Provider instances are per machine and a work grant can list single instances (`packages/contracts/src/studioFleet.ts`, `StudioWorkGrantAccounts` kind `listed`). The owner's machines already run two Copilot sign-ins side by side.

Answers this spec rests on:

1. One hardware machine can serve two people, as two instances under two OS users, each linked to its own account. One instance cannot serve two accounts safely, and should not try.
2. One machine with several subscriptions makes sense for one person. Two people's subscriptions inside one OS user does not: each can read the other's tokens, and one person's sign-in would be doing another person's work. Whether a given plan allows that is for its own terms to say; none were looked up for this spec, so the design does not depend on it: each person uses their own sign-in. SpecWithCode never bills for model use, so nothing here resells tokens.

## Scope

In:
- The dead-end dialog and Settings > Machines say what to do, with no active controls that cannot work.
- A supported "own profile" path: two instances under two OS users on one host do not collide (Sync staging, folder permissions, port, name), with a setup check and a user guide.
- A proof on a scratch Linux host with two OS users.

Out:
- Linking one instance to two accounts, and a forced unlink from a non-owner window (rejected below).
- A guest seat inside the owner's instance (per-account project visibility, a guest principal). This is an auth change, sized under Decisions as option B, and overlaps 1388 and Team plans (0897).
- Narrowing what a join line grants to another person's computer. It is an access change and belongs to 1388; here the guide only says what it grants.
- The relay's install guard and its text (1649 owns them; they do not affect two OS users).
- Setting up the second person's profile on the owner's Linux machine, and anything on her own computers. That is an owner step after this ships.
- macOS and Windows profile setup beyond the guide. Both already run one instance per logged-in user.

## Acceptance Criteria

- [ ] AC-01: When the machine is linked to another account, "Set up SpecWithCode Connect" shows a labelled notice instead of the red line: this machine belongs to another SpecWithCode Connect account, with three choices: "Sign in with that account"; "This is my computer and I changed accounts" (the 1652 steps: sign in with the earlier account, turn Connect off, then sign in with the new one); and "Someone else uses this computer too" (opens the guide of AC-06 at `https://github.com/anton-abyzov/specwithcode/blob/main/docs/user/share-a-computer.md`, as the other guide links do). The Publish toggles are inactive, Continue and "Not now" are replaced by Close, and the dialog never moves to the Connect devices step. No email address or account id is shown.
- [ ] AC-02: Settings > Machines shows the same three choices under "Connect: linked to another account", and the Connect and phone-activity switches in This machine > Advanced are inactive with that reason. A fully signed-out window keeps today's behaviour (it may turn Connect off).
- [ ] AC-03: Sync's staging folder is per OS user (keyed by uid, or under the instance's own data folder). Two OS users on one host can each run a Sync send; a test runs `stagingRoot` against a folder owned by another uid and passes.
- [ ] AC-04: The instance's base, state and log folders are mode 700 after every start and after `service install`, including folders that already existed, and `boot-service.log` is mode 600. The service's umask is not changed, so files that agents, terminals and builds create in the person's projects keep their usual modes. Tests start from a 755 folder and a 644 log and find 700 and 600.
- [ ] AC-05: `specwithcode service install` accepts a name and a port and writes both to one settings file in the instance's base folder before it compares or restarts the service, so giving them to an already installed service takes effect. The boot service reads the port from that file when it writes the unit, and the label resolver reads the name from it, so both survive restarts and `specwithcode update`. `specwithcode service status` on Linux reports for the current OS user: name, port, and whether linger is on (with the one administrator command when it is off, never run by the app). It asks only the default port on loopback for its unauthenticated descriptor and warns when an instance with another environment id answers there, and when that instance reports the same name. The check runs only when the command is run, never at service start, and never changes a name by itself.
- [ ] AC-06: `docs/user/share-a-computer.md` covers: a person who changed accounts on their own computer (move the link: sign in with the earlier account, turn Connect off, sign in with the new one); one person with several subscriptions (works today, provider instances); two people on one computer (one OS user and one instance each, own Connect account, own provider sign-ins, own link slot, a set name and port, Connect rather than Tailscale Serve for the second instance); that a join line gives the other computer the whole machine, sign-ins included; why one instance is never linked to two accounts; that an administrator of the computer can read every user's files; and that each person signs in to providers with their own plan and should check that plan's terms before letting anyone else's work run on it. It names no person and no email address.
- [ ] AC-09: On Linux an instance uses the Switch service on the loopback port only when the process listening there runs as the instance's own OS user; otherwise Switch reads as not installed, with no request sent to `/api/select`, `/api/policy` or `/api/refresh`. A test with a listener owned by another uid proves no request is sent. On macOS and Windows today's behaviour stays, and the guide says so.
- [ ] AC-07: On a scratch Linux host with two OS users, each installs and starts its own instance. Evidence in `reports/`: two environment ids, two ports, two names, each user denied read access to the other's data and log folders, a Sync send from each, a stand-in Switch listener under the first user that the second instance never calls, and a sign-in added in one absent from the other's provider list. No owner machine and none of the second person's computers is used.
- [ ] AC-08: Typecheck and the touched unit tests pass; required pull request checks are green after a Review-track review.

## Approach

Recommended design, option A: **one instance, one owner account; a second person gets their own instance under their own OS user.** The operating system already isolates files, processes and tokens between users. The app has to stop hiding that path and remove the few places where two instances on one host collide.

1. Web: `ConnectOnboardingDialog.tsx` reads `isLinkedToAnotherAccount` (already computed for the controller) and renders the notice of AC-01. `MachineSummary.tsx` (renders the "linked to another account" fact) gains the two choices, and `ThisMachineAdvanced.tsx` gates its switches. Strings go through the i18n catalogs.
2. Server: `ProjectSyncExtras.ts` keys the staging root by uid. `config.ts` and `bootService.ts` create and chmod the base, state and log folders to 700 and the boot log to 600; the unit's umask stays as it is. `cli/service.ts` writes the name and port to a settings file in the base folder before `reconcileService` decides whether anything changed; `BootService.make` reads the port from it when it builds the unit (so `cli/update.ts`, which reinstalls without flags, keeps it), and `ServerEnvironment.ts` passes the stored name to the label resolver. `service status` prints the AC-05 lines, reading the port from `serverRuntimeState.ts`.
3. Docs: `docs/user/share-a-computer.md`, linked from `docs/user/add-a-machine.md`.
4. Proof: a VM with two users (a container reports no hardware identity, so use a VM to exercise a real link path where possible), headless, evidence in `reports/`.

No auth change, no data migration, no relay change. That is why A can ship without a further approval once the direction is chosen.

Options compared:

| | A: own profile per person (recommended) | B: guest seat in the owner's instance | C: wording only |
|---|---|---|---|
| Isolation between the two people | By the OS: separate files, processes, tokens | By app rules only; a terminal or an agent run crosses it | None needed, nothing shared |
| Second person's phone and window reach it over Connect | Yes, through her own link | Yes, through a guest grant | No |
| Provider sign-ins | Each person's own, in their own home | Hers would sit in the owner's home | Not applicable |
| Billing | Each account uses its own link slot | Owner's slot only | No change |
| Auth change | None | New principal, per-account project visibility, relay listing for a second account | None |
| Size | Small (6 tasks) | Large; overlaps 1388 and 0897 | One task (AC-01, AC-02) |

Rejected:
- **Two accounts on one link (co-owners).** The relay could hold two rows, but the instance has one OS user, so both accounts would hold every project, token and secret. It would also undo 1652 (an account change moving a machine away from its owner) and 1434 (a window keeping the previous account's machines).
- **A forced unlink by a signed-in non-owner.** Anyone with a window on the machine could take it from its owner's phones. 1652 D-02 keeps this closed.
- **Per-account project visibility as the isolation.** It hides rows; it does not stop a terminal, an agent or a file read in the same OS user.
- **Recommending today's join line for another person.** It hands over the whole machine, the owner's sign-ins included.
- **A tighter umask on the service unit** (round 1 draft of AC-04). Agent tool calls, terminals and builds are children of the service, so every file they create in the person's projects would become owner-only. Replaced by explicit modes on the app's own folders.
- **Naming the second instance by probing the default port at start** (first draft of AC-03). Two services starting together race for the port, the answer is not kept, and any local process can answer on that port. Replaced by a stored name and a status-time warning.

Risks:
- Two instances double the idle memory on one box, and the service unit caps memory per instance, not per machine. The guide says so.
- Only one instance per host can use Tailscale Serve. The second uses Connect, which costs one managed link on her account.
- The second person's profile on the owner's Linux machine needs an administrator there to create the OS user and turn on linger.
- Switch itself answers any local process on its port, with or without SpecWithCode. AC-09 stops this app from using another user's Switch; it does not close Switch. The guide says not to run Switch on a computer shared with someone you would not show your subscription list to.
- An administrator of the host can read every user's files. Option A isolates two ordinary users from each other, not a user from the machine's administrator. The guide says so.

## Decisions

### Asked
- D-01 Direction → pending (the owner's choice between A, B and C; recommendation A). A decision card accompanies the decision report in `reports/`. No code before the answer.
### Defaulted (change any before sw-do)
- D-02 The notice never shows whose account the machine is linked to, not even masked → default. The machine stores only an account id, and a second person does not need the owner's address.
- D-03 No relay change. The install guard compares an identity that includes the data folder, so two OS users are two installs → default (corrected by review finding 1; the first draft wrongly said the guard would refuse the second person).
- D-04 The name and port of a second instance are set by the person at install and stored; nothing renames an instance by itself → default (review finding 3).
- D-05 No "Add a person to this computer" wizard that creates OS users → default. Creating users needs administrator rights the app never takes.
- D-06 Review round 1 (Gemini 4 Neon on Gemini CLI, fix first, 4 high and 2 medium): all six findings confirmed in code at `489d27897e` and folded in. Finding 1 corrected the install-guard claim; 2 added AC-03 and the Tailscale limit; 3 replaced the probe; 4 corrected what a join line grants; 5 added AC-04 and the port; 6 fixed the task Files and the guide's test.
- D-07 Review round 2 (same reviewer, fix first, 2 high and 3 medium): all five confirmed in code and folded in. The umask change was dropped for explicit folder modes; the stored name and port are read by the boot service so an update keeps them; the status check is limited to what another user's instance exposes; `ProjectSyncExtras.round9.test.ts` joined T-02; the guide link and the "Not now" button are specified. The reviewer confirmed round 1 findings 1 and 4 closed and listed two fixed loopback ports (8318 Switch, 8317 usage hub) as not colliding. The author then read both for leakage, not collision: Switch is reachable across users (new AC-09, T-06), the usage hub is not. The notice gained a third path for a person who changed accounts on their own computer, and the provider-terms sentence was reworded because no plan's terms were looked up. Both rounds' open items were about how option A is built, not about the direction, but AC-09 is a new isolation finding, so a third round reviews this revision.
### Open
- none

## Review

Reviewer order: Gemini 4 Neon on Copilot (High), then Gemini 4 Neon on Gemini CLI. No GPT reviewer.

## Tasks

### T-01 Dead-end notice in the Connect dialog and on the machine page
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/cloud/ConnectOnboardingDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/cloud/ConnectOnboardingDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSummary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSummary.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ThisMachineAdvanced.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineNextStep.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineNextStep.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/cloudLinkAccount.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/useCloudLinkController.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/cloud/ConnectOnboardingDialog.test.tsx src/components/settings/MachineSummary.test.tsx src/components/settings/machineNextStep.logic.test.ts src/cloud/cloudLinkAccount.test.ts

### T-02 Two OS users on one host do not collide: Sync staging and folder modes
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSyncExtras.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSyncExtras.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSyncExtras.round9.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/config.ts, repositories/anton-abyzov/specwithcode/apps/server/src/config.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/bootService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/bootService.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/ProjectSyncExtras.test.ts apps/server/src/fleet/ProjectSyncExtras.round9.test.ts apps/server/src/config.test.ts apps/server/src/cloud/bootService.test.ts

### T-03 A stored name and port, and the service status check
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/service.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/service.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironmentLabel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironmentLabel.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverRuntimeState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/bootService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/bootService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/update.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/service.test.ts apps/server/src/environment/ServerEnvironmentLabel.test.ts apps/server/src/cloud/bootService.test.ts

### T-04 Guide: share a computer
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-a-computer.md, repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md | Test: cd repositories/anton-abyzov/specwithcode && test -f docs/user/share-a-computer.md && ! grep -Eq "[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.(com|org|net|io|dev)" docs/user/share-a-computer.md

### T-06 Switch only from the same OS user
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/studio/SwitchClient.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studio/SwitchClient.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studio/Capacity.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/studio/SwitchClient.test.ts

### T-05 Two-user proof, review and merge
- AC: AC-07, AC-08 | Files: .specweave/increments/1736-second-account-on-machine/reports/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/cloud apps/web/src/components/settings apps/server/src/fleet/ProjectSyncExtras.test.ts apps/server/src/fleet/ProjectSyncExtras.round9.test.ts apps/server/src/cli/service.test.ts apps/server/src/cloud/bootService.test.ts
