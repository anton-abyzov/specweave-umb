**Short answer:** this card grants in the wrong direction. Settings > Machines > AccountJoinCard is "Let another of your machines run work HERE". Picking the VM in it on M5 sets `here` to M5 and `coordinator` to the VM (AccountJoinCard.tsx:84-90, 396-404). Allow would let the VM's agents run work on M5, and the VM would get a year-long management key to M5 (AccountJoinCard.tsx:647-653, IncomingWorkerSetup.tsx:337-339). It does nothing toward M5 running work on the VM. The grant that is actually missing is M5's worker grant on the VM. M5 can mint that grant on its own with the fleet management key it already holds, and nobody has to type a code on the VM.

**Why Allow is disabled**
- The button is disabled when `pending || unavailable !== null || onAllow === null` (AccountJoinCard.tsx:678, 686).
- `unavailable` is set because M5's app is not connected to the VM and the VM returned an approval code (IncomingWorkerSetup.tsx:290-295). `waitingCode` then shows the code box instead of the button text (IncomingWorkerSetup.tsx:376, AccountJoinCard.tsx:615-623).
- `connected` and `approvalCode` come from M5's app connection to the VM (AccountJoinCard.tsx:401-402). Choosing an account machine opens it through Persi Connect (AccountJoinCard.tsx:261-269).

**What PJ2SEV is**
- It is the device-approval code from the 1327 device gate. It is not a worker or fleet code.
- The VM refused M5's app's Connect sign-in with `device_not_approved` and attached the code (EnvironmentAuth.ts:704-733).
- The gate applies only to Connect (subject `connect`) and phone-link sessions (ConnectDeviceTrust.ts:163-184). The VM's fleet key for M5 is a different kind of session and is not gated.
- Only two kinds of session on the VM can approve the code: an owner session (desktop bootstrap or the startup link) or a device the VM already approved (deviceApprover.ts:43-61, 72-90). A coordinator session returns null at deviceApprover.ts:78.
- The refusal text itself says a headless machine needs `specwithcode service restart` and the Pairing URL from the service log within 5 minutes (connectDevicesHttp.ts:48-53). I found no CLI command that approves a Connect device.
- So on a VM with no SSH and no UI, nobody can approve PJ2SEV.

**What Allow would call if it were enabled**
- AccountJoinCard does not pass `coordinatorFleetId` (AccountJoinCard.tsx:396-424). With `fleetAccountJoinWorkers` and operate scope on the VM, Allow takes the account route (IncomingWorkerSetup.tsx:286-289, 344-345).
- That route calls `joinAccountMachineForWorkers` (fleet.ts:405-420). M5 makes a line for itself, and the VM's `accountJoinFleetWorkers` adds M5 to the VM's fleet and allows the VM's workers on M5 (studioFleetHttp.ts:835-884).
- Two other routes exist: `setUpIncomingWorkers` (IncomingWorkerSetup.tsx:37-115) and `allowIncomingFleetWorkers` (studioFleetHttp.ts:886-988). Every route gives the VM workers on M5. None gives M5 workers on the VM.

**What `fleet invite --coordinator <M5>` already gave M5**
- On redeem, M5 gets a session on the VM with principal `{kind:"coordinator", environmentId: M5}`, valid 365 days (studioFleetInvite.ts:50, 58-71).
- `FLEET_INVITE_SCOPES` is defined at fleetRedemption.ts:24-29. It is `AuthStandardClientScopes` plus `access:write`, `fleet:update` and `fleet:skills`.
- `AuthStandardClientScopes` covers orchestration read and operate, settings, providers, environment maintain, preview, diagnostics, terminal read and operate, source control, filesystem read and write, and relay read (auth.ts:235-249).
- What it cannot do: approve devices (deviceApprover.ts:78) or change worker access on the VM as owner (studioFleetHttp.ts:227-240).

**Can M5 grant itself workers on the VM without a code? Yes.**
1. In M5's Settings > Machines fleet list, the VM's row has an "Allow workers" button (StudioFleetConnections.tsx:288-296, 446-466). No code field appears while M5 holds a working key for the VM (fleetWorkers.ts:117-120).
2. The button calls `allowFleetWorkers` on M5's own server (fleet.ts:346-361, fleetRequest.ts:142-160, studioFleetHttp.ts:785-798).
3. That runs `FleetWorkerGrants.allow` (FleetWorkerGrants.ts:456-487), then `mintWorkerGrant` with the management token (workerGrantMint.ts:348-395).
4. The token mints a single-use pairing code on the VM through `POST /api/auth/pairing-token` with the orchestration scopes (workerGrantMint.ts:43, 197-221).
5. The VM accepts that request from a coordinator session holding `access:write` (auth/http.ts:738-784). M5 then exchanges the code for a key-bound grant (workerGrantMint.ts:377-390).
6. That clears `needs_grant`, which is `not_allowed` with no other problem (remoteWorkerMatching.ts:338-357, RemoteWorkers.ts:707-716).

**Root cause in the cloud flow:** after the VM's line is redeemed, the broker only runs `ports.fleet.add` and marks the VM `running` (cloudEnvironmentCore.ts:885-922; CloudEnvironments.ts:271-287). It never calls `grants.allow`, even though `FleetWorkerGrants` is already in scope (CloudEnvironments.ts:108). So every new cloud VM starts in `needs_grant`.

**Claude Code sign-in:** this is separate from Persi grants. Once workers are allowed, the app's own route is to have an agent on M5 send the key to the VM as an encrypted secret transfer that asks for approval (LinuxApiKeyStep.tsx:37). A subscription `claude auth login` still needs the URL and pasted code. An agent on M5 can run that through the VM terminal, since the fleet key has terminal scopes (auth.ts:243-244).

**v1.1.70 compared with this checkout:** this checkout's HEAD is now `b0ca3d9de` (origin/main plus two local commits, `d41eea70e` and `b0ca3d9de`). I compared it with `v1.1.70`. All the cited files are identical, except that cloudEnvironmentCore.ts gained a 2 GB memory floor (+16/−2 lines, above line 370). The `brokerFleet` behaviour is unchanged, but its line numbers in `v1.1.70` are about 14 lower.

FIX:
**Right now (user action, no code change):** on M5, open Settings > Machines. In the fleet list, find the swc-env-b67b7f29 row (StudioFleetConnections.tsx), choose an access cap and press "Allow workers". Ignore the AccountJoinCard and do not allow from it: it would let the VM run work on M5. After the grant, an agent on M5 can sign Claude Code in on the VM, either through a VM terminal (`claude auth login`, with the code pasted back) or with a key sent as a secret transfer.

**Code fix 1 (smallest):** grant automatically when a cloud VM joins.
- Where: in `brokerFleet` in `cloudEnvironmentCore.ts`, after `ports.fleet.add` succeeds (around lines 905-922). Alternatively, inside `ports.fleet.add` in `CloudEnvironments.ts:272-287`.
- What: call `FleetWorkerGrants.allow({ machineId: added.success, access: <the cap chosen at create, default full-access> })`.
- How to wire it: add a `fleet.allowWorkers(fleetMachineId, access)` port backed by `grants.allow` (`grants` is already yielded at CloudEnvironments.ts:108).
- Failures: on failure, record `detail` but leave the VM in `running`. `grants.allow` already rate-limits mints and records the problem on the machine.

**Code fix 2:** stop offering cloud VMs and other machines without an app in AccountJoinCard.
- Where: `joinCardMachines` / `accountMachinesToOffer`, or the label in AccountJoinCard.tsx.
- What: filter them out, or show a note that points to "Allow workers" on the fleet row. This card asks for the reverse direction and for a device code that cannot be typed on a headless box.

RISKS:
- **Auto-grant needs the owner's intent recorded at create time.** `grants.allow` mints a credential on another machine, and the HTTP route deliberately requires an owner, same-origin request (studioFleetHttp.ts:223-240). Calling it from the broker skips that gate. The access cap the user picks when creating the VM should be treated as that consent.
- **Over Connect, the mint needs a key-bound (DPoP) grant.** It fails with `unsupported` or `pairing_unavailable` if the VM build lacks DPoP or M5 has no proof key (workerGrantMint.ts:370-376).
- **Mints are rate-limited per machine** (FleetWorkerGrants.ts:467-473), so an immediate retry can fail.
- **Leftover device request:** PJ2SEV will stay pending on the VM. A typo-safe way to clear it on a headless machine does not exist without the startup link from the service log (connectDevicesHttp.ts:48-53).
- **Not verified at runtime:** I traced all of this statically and ran nothing. Fleet row status and DPoP support on the VM are inferred from code only.**Outcome:** The VM needs no UI and no new CLI command. The user is on the wrong card, and the broker fleet step never asks for workers.

**1. Wrong card, wrong direction.** `AccountJoinCard` sets up the opposite grant. It lets the chosen machine (the VM) run work on *this* machine (M5). The code says so at apps/web/src/components/settings/IncomingWorkerSetup.tsx:33: "The remote machine is the coordinator and this machine the destination". The props say the same at AccountJoinCard.tsx:64-65. The button is disabled because `blocked = pending || unavailable !== null` (AccountJoinCard.tsx:688). `unavailable` holds "Open Persi on {machine} and type this code" (IncomingWorkerSetup.tsx:290-293). That code is a device approval M5's app needs on the VM (IncomingWorkerSetup.tsx:376), so on a headless VM it can never finish.

**2. The grant M5 needs is minted from M5 alone.**
- `fleet invite` on the VM creates a one-time redeem credential with `principal {kind:"coordinator", environmentId: <M5>}` (studioFleetInvite.ts:203-209). The scopes are FLEET_INVITE_SCOPES, which include orchestration read/operate and access:write (fleetRedemption.ts:24-29, contracts auth.ts:235-243).
- `fleet add` on M5 redeems it for a one-year management token.
- `mintWorkerGrant` with no pairing code uses that token to call `/api/auth/pairing-token` on the VM (workerGrantMint.ts:199-220, 343-391). The VM copies the coordinator principal from the calling session into the pairing code (auth/http.ts:756-783).
- The OAuth decision refuses a worker client whose name claims another coordinator (auth/McpOAuth.ts:536-546).
- On the VM, `WorkGrants.forCoordinator` creates the policy itself (`upsertPolicy`/`freshPolicy`, WorkGrants.ts:474-516, 557-558). It marks the grant "self"/own because M5 holds the fleet-invitation session (WorkGrants.ts:367-374).
- In short, M5 calls `FleetWorkerGrants.allow({machineId, access})` (FleetWorkerGrants.ts:117-121, 456-487) and the VM does nothing.

**3. The gap.** The normal "Add a machine" path calls `addAndAllowWorkers`, which runs add and then `grants.allow` (studioFleetHttp.ts:361-376). The cloud port only adds:
- `fleet.add` calls `addFleetMachine` and stops (cloudEnvironments/CloudEnvironments.ts:271-287), even though `grants` is in scope at line 108.
- `brokerFleet` records `fleetMachineId` and `state: "running"` with no allow (cloudEnvironmentCore.ts:885-921).
- SSH hosts skip it on purpose: "adding it grants no workers" and the detail text says "Allow workers in Settings > Machines" (sshHostRecords.ts:200-226).
- So the machine sits at `not_allowed`, which shows as `needs_grant` (remoteWorkerMatching.ts:339-357, RemoteWorkers.ts:715).

**4. Workaround today.** On M5, open Settings > Machines and choose **Allow workers** on the swc-env-b67b7f29 fleet card (StudioFleetConnections.tsx:288-296). It needs no code, because the management token mints one (workerGrantMint.ts:343-347).

**5. A headless CLI exists, but cloud-init should not use it.** `specwithcode auth pairing create --coordinator <id>` takes a coordinator id (cli/auth.ts:164-176). Using it would mean carrying a second secret back through the broker, and the management token already does the job. Add nothing to cloud-init.

**Versions:** this checkout is v1.1.71+7 (`d41eea70e`). `git diff v1.1.70` touches cloudInit.ts, cloudEnvironmentCore.ts and sshHostRecords.ts. None of those changes reach brokerFleet's add/allow logic or the fleet port in CloudEnvironments.ts, so 1.1.70 behaves the same.

**Claude sign-in (separate issue):** the server already reads `CLAUDE_CODE_OAUTH_TOKEN` (provider/ProviderInstanceEnvironment.ts:23, 32; ClaudeProvider.ts:105). One headless route is `claude setup-token` run on M5, with the token sent to the VM as a secret transfer. The other is running `claude auth login` in a terminal on the VM opened from M5, since the management key holds terminal scopes. I did not trace either route end to end.

FIX:
The change is server-only on the creating machine (M5). Leave cloudInit.ts unchanged.

1. **Port.** In cloudEnvironmentPorts.ts `fleet` (around lines 78-95), add `allowWorkers: (fleetMachineId: string, access: StudioFleetWorkerAccess) => Effect.Effect<void, string>`.

2. **Live layer.** In CloudEnvironments.ts (around lines 271-287), implement it as `grants.allow({ machineId: fleetMachineId, access })`. `grants` is already in scope at line 108. Map the FleetWorkerGrantError to a message.

3. **Cloud VMs.** In cloudEnvironmentCore.ts `brokerFleet`, right after a successful `ports.fleet.add` (around lines 905-921), call `ports.fleet.allowWorkers(added.success, environment.workerAccess ?? "full-access")`.
   - On failure, do not undo the add. `addAndAllowWorkers` undoes it (studioFleetHttp.ts:376-395), but a cloud VM has nobody to retry the line. Keep `fleetMachineId` and set `detail: "Joined; allowing workers failed: <reason>. Choose Allow workers on its card in Settings > Machines."`.
   - Also attempt the allow on the early-return path at lines 897-899, when `fleetMachineId` is set but `FleetWorkerGrants.status` is `not_allowed`. This repairs the existing swc-env-b67b7f29.
   - The 1-minute MINT_INTERVAL (FleetWorkerGrants.ts:40) does not get in the way of a single call.

4. **Access level.** Optionally add `workerAccess` to the create input and the stored environment, chosen in the create sheet. The default is "full-access", which matches the web default (apps/web/src/studio/fleetWorkers.ts:52).

5. **SSH hosts.** Make the same call in sshHostRecords.ts `fleet` (lines 200-226) and change the detail at line 225 to "In your fleet; workers allowed". The owner started Connect via SSH from M5, which is the same consent as creating a VM. If the owner wants SSH to stay opt-in, add an "Allow workers" checkbox to SshBootstrapSheet instead.

6. **UI.** Hide machines this app created (cloud or SSH) from AccountJoinCard's list, or point them to their fleet card. AccountJoinCard grants the reverse direction and can never finish on a headless VM.

**Why it is safe**, as a chain:
- (a) `brokerFleet` acts only on a valid, single-use, 30-minute enrolment code (`enrolled(code)`, cloudEnvironmentCore.ts:887). The code was minted by M5 and exists only in M5's store and the VM's cloud-init.
- (b) The line must name the environment id that linked with that same code (`cloudFleetLineRefusal`, CloudEnvironments.ts:273-274; cloudEnvironmentCore.ts:904).
- (c) The VM's invitation and management token carry principal coordinator=M5 only. COORDINATOR in cloud-init comes from M5 and is validated (cloudInit.ts:80-81; studioFleetInvite.ts:203-209).
- (d) Pairing codes minted with that token can only carry M5's principal (auth/http.ts:756-765). The OAuth decision refuses any worker client named for another coordinator (McpOAuth.ts:536-546).
- (e) The VM records a policy only for that coordinator (WorkGrants.ts:474-516).

So only the machine that created the VM, and that holds its enrolment code, can ever be allowed. Nothing new goes into cloud-init or crosses the broker. The grant is revocable from M5 (Stop) and from the VM (WorkGrants revoke).

RISKS:
Auto-allow at full-access gives agents on M5 full runtime on the VM without a separate click. That is acceptable for a VM M5 created, but it should be stated in the create sheet. If the allow fails after a successful add, the VM stays listed at needs_grant, so the detail text must name the Allow workers button. The grant mint goes over Connect and needs a DPoP-bound key (workerGrantMint.ts:376-381). If M5 has no fleet proof key it fails with pairing_unavailable, and only Allow workers with a typed code fixes that. A VM woken before it ever joined reaches brokerFleet through the same path, so it is covered. I did not run tests or builds, and did not trace the Claude subscription sign-in routes end to end.**Short answer:** remote provider sign-in already exists, and it works per environment. Claude Code and Codex can both be signed in on another machine from the main machine's UI. What blocks a cloud VM is that M5's app cannot open a session to the VM at all. Over Persi Connect only, that session needs a device code typed on the VM, or Tailscale. Apart from the cloud files below, main matches v1.1.70: `git diff v1.1.70 HEAD` touches only `cloudEnvironments/*`, `provision/plan.ts:293` (a copy string) and two wording fixes in `docs/user/linux-worker.md`. Every file named in this answer has the same content in v1.1.70 and main.

**1. What exists for remote sign-in**
- The RPCs `provider.auth.start/complete/respond/cancel/subscribe` are at `packages/contracts/src/rpc.ts:538-548`. Each needs `AuthProvidersManageScope` (`apps/server/src/auth/RpcAuthorization.ts:138-148`). The interaction types are browser, deviceCode, terminal (which can carry a deviceCode) and credentials (`packages/contracts/src/providerSetup.ts:87-130`).
- Claude Code: `apps/server/src/provider/ClaudeCliLogin.ts:1-14,40` runs `claude auth login` with no terminal. It reads the OAuth link the command prints (`:67-80`) and writes a pasted `code#state` to stdin (`:87-105`, `:266-280`).
  - The UI side is `apps/web/src/components/settings/ClaudeSignIn.tsx`. It treats the machine as remote when `environmentId !== primaryEnvironmentId` (`:73`). It then starts the flow with `callbackMode: "client"` (`:180-184`), opens the link on the user's own machine (`:107-118`) and sends the pasted code back with `completeProviderAuth` (`:216-228`).
  - This is already the UX the task asks for: link shown in M5, opened in M5's browser, code pasted back.
- Codex: in `apps/server/src/provider/CodexChatGptAuth.ts:485`, `callbackMode === "client"` skips the VM's loopback server. `apps/server/src/provider/CodexAuthCallback.ts` (module header) says "A connected local environment receives the callback; only the remote environment owns tokens." `CodexSetupSection.tsx:242-243` is environment-scoped in the same way.
- Every query and command takes an `environmentId` (`ProviderSetupSection.tsx:112-113`, `ClaudeSignIn.tsx:62-65`). So it only works when M5's app holds a connected, authorized session to the VM's environment.

**2. Why M5's app cannot reach the VM's environment**
- AccountJoinCard points the wrong way for this job. It is "Let another of your machines run work here" (`AccountJoinCard.tsx:82-88`). Clicking Allow would give the VM a one-year management key to M5 (`:712-716`; confirm text at `IncomingWorkerSetup.tsx:331-336`).
  - The button is disabled because `unavailable` is set: M5's app device is not approved on the VM, so it shows "Open Persi on {machine} and type this code" (`IncomingWorkerSetup.tsx:286-290`). That is wired into `blocked` at `AccountJoinCard.tsx:688,733`.
- The right action for `needs_grant` is **Allow workers** on the VM's row in Settings > Machines > fleet list (`StudioFleetConnections.tsx:286-296`, calling `allowStudioFleetWorkers` at `:461`). M5's server holds the VM's management key from `fleet add`, so no code is needed (`apps/web/src/studio/fleetWorkers.ts:108-120`, `pairingConfigured`). The cloud flow says the same: `sshHostRecords.ts:200,225` ("adding it grants no workers … Allow workers in Settings > Machines").
- Device approval on the VM cannot be done headless. Only the machine owner (the desktop app, or the startup link in the service log) or an already approved device may approve (`apps/server/src/auth/deviceApprover.ts:1-10,72-90`). The fleet-invitation subject is excluded explicitly (`apps/server/src/auth/connectDevicesHttp.ts:28-31`). A coordinator principal also returns null (`deviceApprover.ts:77`).
- Opening the VM through M5's fleet key does not work either. `connectFleet` (`apps/server/src/studioFleet.ts:477-560`) mints a browser pairing token only over the tailnet (`:490-506`). A machine reachable only over Connect gets "That machine answers only through Persi Connect right now, and opening it in this window needs Tailscale" (`:98-99`). Cloud-init provisions with `--no-tailscale` (`cloudInit.ts:140`), so this path is closed for cloud VMs.
- M5's server does hold the scopes. `FLEET_INVITE_SCOPES` (`apps/server/src/fleet/fleetRedemption.ts:24-29`) includes `AuthStandardClientScopes`, which carry providers:manage and terminal:operate (`packages/contracts/src/auth.ts:235-249`). Nothing forwards provider.auth or terminal.open RPCs for the app with that key.

**3. Can M5 open a terminal on the VM?** Not today. `terminal.open` needs `AuthTerminalOperateScope` on the VM's own environment session (`RpcAuthorization.ts:298`), and that session is blocked by the device code or the Tailscale-only `connectFleet`, as above. No other remote-terminal route exists. A worker thread on the VM cannot run `claude auth login` for you, because the agent itself needs a signed-in provider.

**4. What the product says today for rented VMs:** use API keys, not subscriptions.
- `docs/user/linux-worker.md:24-31,188-226` recommends keys. The cloud card shows `LinuxApiKeyStep` (`CloudEnvironmentsSection.tsx:479`).
- That step's last part is "Commands on the host" (`LinuxApiKeyStep.tsx:52-56`, `apps/web/src/cloud/sshBootstrap.logic.ts`, `CLAUDE_KEY_HELPER_STEPS`). Writing the `apiKeyHelper` settings needs a shell on the VM, which a cloud VM does not have. That is a second gap.
- Provisioning lists "Sign in to Claude Code … `claude`" and "`codex login`" as user steps (`apps/server/src/provision/runner.ts:347-359`). These also assume a shell.

**5. Where the Claude CLI comes from on a cloud VM:** cloud-init does not install it, but `specwithcode provision --standalone --no-tailscale` does (`cloudInit.ts:139-140`).
- The runner's user-level loop installs node, gh, claude and codex (`provision/runner.ts:199-203`).
- `installClaude` (`apps/server/src/provision/install.ts:237-247`) downloads the pinned `CLAUDE_VERSION` from downloads.claude.ai with a pinned SHA-256 (`plan.ts:34`). It puts it in `~/.local/share/claude/versions/<ver>` with a launcher at `~/.local/bin/claude` (`binDir` default at `apps/server/src/provision/probe.ts:118`). This runs as the worker user.
- Codex goes to `~/<persi home>/tools/codex/<ver>` with a link in the same bin folder (`install.ts:251-293`).
- If provision fails, cloud-init only prints "provision reported a problem" (`cloudInit.ts:140`), so `claude` can be missing without anyone noticing.

**Best UX for a headless VM:** reuse `ClaudeSignIn` and `CodexSetupSection` unchanged, with `callbackMode: "client"`. The VM's Claude CLI prints the URL, M5 shows it and opens it in the user's browser, and the user pastes `code#state` back. What is missing is a transport that lets M5's app reach the VM's provider.auth.* RPCs without a code typed on the VM; see the proposed fix. Show the existing datacenter warning (`LINUX_DATACENTER_WARNING`) before a subscription sign-in. Offer "Use an API key" (send the key with studio_file_transfer, then the server writes `apiKeyHelper`) as the default for rented VMs.

FIX:
**Now (no code change):** on M5, open Settings > Machines and use "Allow workers" on swc-env-b67b7f29's fleet row (`StudioFleetConnections.tsx:286-296`). It needs no code because M5's server holds the VM's key. Do not use AccountJoinCard: it would make the VM manage M5. Provider sign-in on the VM still cannot be finished from M5's UI today.

**Smallest product fix:** add a coordinator-side proxy for provider sign-in.

1. In `apps/server/src/studioFleetHttp.ts`, next to `signInFleetTailscale` (`:771`), add `fleetProviderAuth{Start,State,Complete,Cancel}`. They are gated by `requireGrantManager`. Each call forwards to the fleet machine with M5's stored `managementToken`, over the same `fleetRequest`/Connect link that remote workers use. That token already carries `AuthProvidersManageScope` (`fleetRedemption.ts:24-29`, `auth.ts:239`).
2. On the VM, expose `ProviderAuthService` start, complete and state over HTTP. Accept only coordinator principals with providers:manage. Force `callbackMode: "client"` so the VM never opens a browser or a loopback port.
3. In `ClaudeSignIn.tsx` and `CodexSetupSection.tsx`, add a transport switch. When the environment is a fleet machine reachable only over Connect and the app has no session there, use the proxy commands instead of `serverEnvironment.*`. Mount them in the fleet row or the cloud card (`CloudEnvironmentsSection.tsx:479`) as "Sign in Claude Code on swc-env-…". The URL, browser and paste UX stays the same.

**Alternative:** let `connectFleet` (`studioFleet.ts:490-506`) mint a DPoP-bound app session over Connect, not only over the tailnet. This also gives M5 terminals and Settings on the VM. It changes a stated security choice ("must never live on the internet-facing Connect address"), so it needs the owner's sign-off as an auth change.

**Also:**
- Have cloud-init fail visibly when `claude` or `codex` is missing after provisioning (`cloudInit.ts:140`).
- Have the server write the `apiKeyHelper` settings when a key arrives at `LINUX_KEY_PATH`, so `LinuxApiKeyStep` no longer needs "Commands on the host".

RISKS:
- Subscription sign-ins from datacenter addresses can get accounts locked. The product's own docs warn about this (`docs/user/linux-worker.md:24-31`, `LINUX_DATACENTER_WARNING`). Any remote sign-in UI should show that warning and offer an API key first.
- A provider-auth proxy over Connect sends OAuth codes through the internet-facing relay. They are single-use and PKCE/state-bound, but this still deserves a security review.
- Widening `connectFleet` to Connect, or letting fleet keys approve devices, changes auth boundaries that the code deliberately set (`studioFleet.ts:494-497`, `connectDevicesHttp.ts:28-31`, `deviceApprover.ts:77`). Under the project rules that needs the owner's approval.
- Not checked live: whether provision actually succeeded on swc-env-b67b7f29 (no Persi RPC or cloud calls were allowed). `claude` may be missing if provisioning failed.