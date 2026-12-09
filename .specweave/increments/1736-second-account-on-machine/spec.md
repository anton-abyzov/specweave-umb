# A second person's account on a machine linked to another Connect account

## Problem

On December 9, 2026 the owner photographed "Set up SpecWithCode Connect" on a machine and asked to rethink the limit it shows: "This machine is linked to another SpecWithCode Connect account. Sign in with that account to change it." His case: a second person, with her own Connect account, wants to use the Linux machine that is registered to his account. He asked two things: can one machine serve more than one account or subscription, and does that make sense at all. The photo was read locally and is not stored in the repository. Account email addresses are left out of this spec on purpose.

What the code says (specwithcode `origin/main` `489d27897e`):

- **The limit is deliberate.** A machine's Connect link belongs to the account that made it (`CLOUD_LINKED_USER_ID`). The server signs a link proof only for that account (`apps/server/src/cloud/CloudLink.ts`, `validateProofCloudUser`), and it mints Connect sessions only for that account's proof (`proofOption.value.sub !== linkedCloudUserId`). A window signed in to another account can neither link nor unlink (`apps/web/src/cloud/useCloudLinkController.ts`, `apps/web/src/cloud/cloudLinkAccount.ts`). Increment 1652 added this after an account change moved a machine away from its owner's phones.
- **An instance is one OS user.** Projects, threads, memory, provider sign-ins, secrets and the terminal all live in one service process and one home folder. A Connect account is only a route to that instance. Projects are machine-scoped, with no per-account isolation (decision of December 4, 2026). A session that can open a terminal can read every file that OS user can read, sign-in tokens included. So two accounts on one instance would share everything, whatever the app's lists show.
- **The dialog is a dead end.** `apps/web/src/components/cloud/ConnectOnboardingDialog.tsx` does not read the other-account state. Both toggles and Continue stay active beside the refusal, and nothing says what the second person can do instead.
- **The path that exists for another account is wider than it reads.** A join line made on the machine and redeemed by the second person's own computer hands that computer a management key with every standard client scope plus `access:write` (`apps/server/src/fleet/fleetRedemption.ts`, `FLEET_INVITE_SCOPES`). "Someone else's machine" narrows only the agents' work grant: no sign-ins, linked projects only (`apps/server/src/fleet/workGrantPolicy.ts`, `newGrantDefaults`). Her app can still open every project and a terminal on the machine. Increment 1388 (paused) describes the same gap from the other side.
- **A second instance under a second OS user nearly works.** On Linux the service is a per-user systemd unit (`apps/server/src/cloud/bootService.ts`, `systemctl --user`), state is under the user's home, and a server outside the desktop app picks a free port (`apps/server/src/cli/config.ts`, `findAvailablePort`). Three gaps:
  - Both instances report the same machine name, so the two rows cannot be told apart.
  - Running after logout needs linger, which only an administrator can turn on (`bootService.ts`, `linger-disabled`).
  - The relay refuses a second free account's managed link from the same hardware from January 4, 2027 (`infra/relay/src/environments/LinkEligibility.ts`, `DEFAULT_INSTALL_GUARD_ENFORCE_AFTER` in `infra/relay/src/Config.ts`). The identity it compares is machine-wide (`/etc/machine-id`, `apps/server/src/cloud/MachineHardwareIdentity.ts`). This is in code on main; the production configuration (pepper, date override) was not checked. Accounts with a limit override or an entitlement are exempt, own routes such as Tailscale are not affected, and its message ("Sign in with that account, or link this machine with your own route") does not mention a second person.
- **Several subscriptions of one person already work.** Provider instances are per machine and a work grant can list single instances (`packages/contracts/src/studioFleet.ts`, `StudioWorkGrantAccounts` kind `listed`). The owner's machines already run two Copilot sign-ins side by side.

Answers this spec rests on:

1. One hardware machine can serve two people, as two instances under two OS users, each linked to its own account. One instance cannot serve two accounts safely, and should not try.
2. One machine with several subscriptions makes sense for one person. Two people's subscriptions inside one OS user does not: each can read the other's tokens, and consumer plans are sold per person, so one person's sign-in doing another person's work is account sharing under those plans' terms. Shared use belongs on team or enterprise seats, or on each person's own sign-in. SpecWithCode never bills for model use, so nothing here resells tokens.

## Scope

In:
- The dead-end dialog and the Settings > Machines line say what to do, with no active controls that cannot work.
- A supported "own profile" path: a second OS user's instance on the same hardware gets a distinct name, a setup check and a user guide.
- The relay's second-account refusal text names the second-person case and its ways out.
- A proof on a scratch Linux host with two OS users.

Out:
- Linking one instance to two accounts, and a forced unlink from a non-owner window (rejected below).
- A guest seat inside the owner's instance (per-account project visibility, a guest principal). This is an auth change, sized under Decisions as option B, and overlaps 1388 and Team plans (0897).
- Any change to the install guard's rule, date or exemptions (1649 owns it). D-03 records the workaround.
- Setting up the second person's profile on the owner's Linux machine, and anything on her own computers. That is an owner step after this ships.
- macOS and Windows profile setup beyond the guide. Both already run one instance per logged-in user.

## Acceptance Criteria

- [ ] AC-01: When the machine is linked to another account, "Set up SpecWithCode Connect" shows a labelled notice instead of the red line: this machine belongs to another SpecWithCode Connect account, with two choices, "Sign in with that account" and "Use this computer with your own account" (opens the guide of AC-05). The Publish toggles are inactive, Continue is replaced by Close, and the step tabs do not advance. No email address or account id is shown.
- [ ] AC-02: Settings > Machines shows the same two choices under "Connect: linked to another account". A fully signed-out window keeps today's behaviour (it may turn Connect off).
- [ ] AC-03: An instance that starts while another SpecWithCode instance of a different OS user answers on the same host names itself "<host> (<os user>)" by default, in its descriptor and everywhere the name is shown. A name the owner already set is never changed. The first instance keeps its name.
- [ ] AC-04: `specwithcode service status` on Linux reports, for the current OS user: the port in use, whether another user's instance runs on this host, and whether linger is on, with the one administrator command to turn it on when it is off. It never runs that command itself.
- [ ] AC-05: `docs/user/share-a-computer.md` covers: one person with several subscriptions (works today, provider instances); two people on one computer (one OS user and one instance each, own Connect account, own provider sign-ins); what a join line to another person's computer really grants; why one instance is never linked to two accounts; whose link slot each instance uses; and that provider plans are per person. It names no person and no email address.
- [ ] AC-06: The `second_free_account` text says this computer already has a free link under another account and lists the ways out: your own route (Tailscale or your own Cloudflare tunnel), an extra link on your account, or signing in with the first account. The relay rule is unchanged.
- [ ] AC-07: On a scratch Linux host with two OS users, each installs and starts its own instance. Evidence in `reports/`: two environment ids, two ports, two names per AC-03, neither user can read the other's state folder (mode 700 checked), and a sign-in added in one is absent from the other's provider list. No owner machine and none of the second person's computers is used.
- [ ] AC-08: Typecheck and the touched unit tests pass; required pull request checks are green after a Review-track review.

## Approach

Recommended design, option A: **one instance, one owner account; a second person gets their own instance under their own OS user.** The operating system already isolates files, processes and tokens between users. The app only has to stop hiding that path and make two instances on one host tell-apart.

1. Web: `ConnectOnboardingDialog.tsx` reads `isLinkedToAnotherAccount` (already computed for the controller) and renders the notice of AC-01; `machineNextStep.logic.ts` and its card gain the two choices. Strings go through the i18n catalogs.
2. Server: the descriptor's default label gains the OS user when another user's instance is found on the host (probe the default port's unauthenticated descriptor on loopback and compare environment ids; no new listener, no cross-user file read). `cli/service.ts` prints the AC-04 lines from `bootService.ts`'s existing linger states.
3. Client runtime: `packages/client-runtime/src/relay/errorPresentation.ts` rewords `second_free_account`.
4. Docs: `docs/user/share-a-computer.md`, linked from `docs/user/add-a-machine.md`.
5. Proof: a container or VM with two users, headless, evidence in `reports/`.

No auth change, no data migration, no relay change. That is why A can ship without a further approval once the direction is chosen.

Options compared:

| | A: own profile per person (recommended) | B: guest seat in the owner's instance | C: wording only |
|---|---|---|---|
| Isolation between the two people | By the OS: separate files, processes, tokens | By app rules only; a terminal or an agent run crosses it | None needed, nothing shared |
| Second person's phone and window reach it over Connect | Yes, through her own link | Yes, through a guest grant | No |
| Provider sign-ins | Each person's own, in their own home | Hers would sit in the owner's home | Not applicable |
| Billing | Each account uses its own link slot | Owner's slot only | No change |
| Auth change | None | New principal, per-account project visibility, relay listing for a second account | None |
| Size | Small (5 tasks) | Large; overlaps 1388 and 0897 | One task (AC-01, AC-02) |

Rejected:
- **Two accounts on one link (co-owners).** The relay could hold two rows, but the instance has one OS user, so both accounts would hold every project, token and secret. It would also undo 1652 (an account change moving a machine away from its owner) and 1434 (a window keeping the previous account's machines).
- **A forced unlink by a signed-in non-owner.** Anyone with a window on the machine could take it from its owner's phones. 1652 D-02 keeps this closed.
- **Per-account project visibility as the isolation.** It hides rows; it does not stop a terminal, an agent or a file read in the same OS user.
- **Recommending today's join line for another person.** It hands out a management key with window scopes and `access:write`. Fine between people who share everything, wrong as the default answer.

Risks:
- Two instances double the idle memory on one box, and the service unit caps memory per instance, not per machine. The guide says so.
- The loopback probe in step 2 tells one user that another user runs the app. The descriptor is already unauthenticated on loopback (accepted in 1388), so nothing new is disclosed.
- From January 4, 2027 a second free account's managed link from the same hardware may be refused. Until 1649 decides otherwise, the second person uses her own route, or the owner sets a limit override on her account in Connect admin (existing, audited route).
- The second person's profile on the owner's Linux machine needs an administrator there to create the OS user and turn on linger.

## Decisions

### Asked
- D-01 Direction → pending (the owner's choice between A, B and C; recommendation A). A decision card accompanies `reports/decision.md`. No code before the answer.
### Defaulted (change any before sw-do)
- D-02 The notice never shows whose account the machine is linked to, not even masked → default. The machine stores only an account id, and a second person does not need the owner's address.
- D-03 No change to the install guard here; the workaround is an own route or an owner-set limit override → default. A "household" exemption (the first account vouches for a second on the same hardware) is a billing rule and belongs to 1649.
- D-04 The name suffix is the OS user name, applied only to the instance that starts second → default.
- D-05 No "Add a person to this computer" wizard that creates OS users → default. Creating users needs administrator rights the app never takes.
### Open
- none

## Review

Reviewer order: Gemini 4 Neon on Copilot (High), then Gemini 4 Neon on Gemini CLI. No GPT reviewer.

## Tasks

### T-01 Dead-end notice in the Connect dialog and on the machine card
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/cloud/ConnectOnboardingDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/cloud/ConnectOnboardingDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineNextStep.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/cloudLinkAccount.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/cloud/ConnectOnboardingDialog.test.tsx src/cloud/cloudLinkAccount.test.ts

### T-02 A second instance on one host names itself and reports its setup
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironmentLabel.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/hostInstances.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/hostInstances.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/service.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/bootService.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/environment/hostInstances.test.ts apps/server/src/cloud/bootService.test.ts

### T-03 Second-account refusal text
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/errorPresentation.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/errorPresentation.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/relay/errorPresentation.test.ts

### T-04 Guide: share a computer
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-a-computer.md, repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md | Test: cd repositories/anton-abyzov/specwithcode && grep -c "@" docs/user/share-a-computer.md | grep -qx 0

### T-05 Two-user proof, review and merge
- AC: AC-07, AC-08 | Files: .specweave/increments/1736-second-account-on-machine/reports/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/cloud apps/server/src/environment packages/client-runtime/src/relay
