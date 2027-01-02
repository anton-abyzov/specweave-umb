# Plan: a Hetzner VM created from M5 is ready for threads with no extra clicks, can be shared with m4, and can sign in to Claude/Codex from M5

**Outcome:** The cloud VM shows `needs_grant` because of a real bug. After the VM joins M5's fleet, M5 never allows its own workers there. Fixing that needs a release on M5 only. Signing in to Claude/Codex on a headless VM and letting m4 use the VM are missing features. Both need one auth change on the VM, and the owner must approve it first. The "Allow swc-env-b67b7f29" card grants access in the wrong direction and should not be used here.

**Do this now, no release needed:** on M5, open Settings > Machines. In the fleet list, find the swc-env-b67b7f29 row and press **Allow workers**. No code is needed, because M5's server already holds the VM's management key (`apps/web/src/studio/fleetWorkers.ts:108-120`, `apps/server/src/fleet/workerGrantMint.ts:343-391`). There is no way today to sign in to a Claude subscription on that VM from M5.

## 1. Are the earlier findings right?

| Claim | Verdict | Evidence |
|---|---|---|
| AccountJoinCard grants the reverse direction (the VM would run work on M5) | Confirmed | `AccountJoinCard.tsx:64-65,84-90,396-404`; `IncomingWorkerSetup.tsx:33,331-339` |
| Allow is disabled by `unavailable` and the device code | Confirmed | `AccountJoinCard.tsx:688`; `IncomingWorkerSetup.tsx:290-293,376` |
| A coordinator session cannot approve a device | Confirmed | `deviceApprover.ts:78`; `connectDevicesHttp.ts:28-31` |
| M5's management key can mint the worker grant by itself | Confirmed | `workerGrantMint.ts:43,197-221,353-391`; `auth/http.ts:742-783`; `fleetRedemption.ts:24-29` |
| The broker adds the VM to the fleet but never allows workers | Confirmed (**bug**) | `cloudEnvironmentCore.ts:885-922`; `CloudEnvironments.ts:108,271-287`. Compare `addAndAllowWorkers` at `studioFleetHttp.ts:361-376` |
| "Repair the existing VM on the early-return path at 897-899" | **Wrong** | `enrolled()` needs a live `enrolmentHash` (`cloudEnvironmentCore.ts:754-765`). Join and paired wake both clear it (`:879,917`), so a joined VM never reaches that path. |
| "An agent on M5 can run `claude auth login` in a VM terminal" | **Wrong** | No server code forwards terminal RPCs with `managementToken`. Its only users are fleet sync, update, skills, gh copy and grants. `connectFleet` works over the tailnet only (`studioFleet.ts:490-506,98-99`), and cloud-init passes `--no-tailscale` (`cloudInit.ts:140`). |
| `needs_grant` comes from `not_allowed` | Confirmed | `remoteWorkerMatching.ts:339-357`; `RemoteWorkers.ts:707-716` |
| SSH hosts should be auto-allowed too | Rejected | The contract says Allow workers stays the owner's choice (`packages/contracts/src/cloudEnvironment.ts:117`; `sshHostRecords.ts:200,225`) |
| `workerAccess` exists on cloud environments | No | It is not in `CloudEnvironment` or `CloudCreateInput` (`cloudEnvironment.ts:85-109,191-195`) |
| "Only cloud files differ from v1.1.70" | Partly wrong | `ProviderAuthenticationSection.tsx` and the Antigravity provider files also changed. The grant, auth and AccountJoinCard files are identical. |
| Version of this checkout | Clarified | Branch `fix/1724-cloud-fleet-join` is pushed and tracks origin. HEAD is `v1.1.71-8-gb0ca3d9de`: `d41eea70e` and `b0ca3d9de` on top of `2598c273e`. |

## 2. Changes

```mermaid
flowchart LR
  A[A: auto-allow on join<br/>bug, M5 only] --> R1[VM usable for threads]
  B[B: fleet key approves app device<br/>on a headless VM<br/>feature + AUTH CHANGE] --> C1[C1: sign-in on cloud card]
  B --> C2[C2: let another machine use it]
  D[D: hide headless fleet VMs<br/>from AccountJoinCard<br/>UX bug] --> R1
```

### A. Allow M5's workers automatically when a cloud VM joins (bug; ship first)

**`apps/server/src/cloudEnvironments/cloudEnvironmentPorts.ts`**
- In `fleet` (`:82-97`), add `allowWorkers(fleetMachineId) => Effect<void, string>`.
- On the stored record (`:16-25`), add `workersPending: boolean`. A missing value reads as `false`.

**`apps/server/src/cloudEnvironments/CloudEnvironments.ts`** (`:271-287`)
- Implement `allowWorkers` as `grants.allow({ machineId, access: "full-access" })`. `grants` is already in scope at `:108`.
- Map each `FleetWorkerGrantError` reason to one plain sentence.
- Treat `rate_limited` as "try later", not as a failure.

**`apps/server/src/cloudEnvironments/cloudEnvironmentCore.ts`**
- `brokerFleet` (`:885-922`):
  - Leave the add as it is.
  - In the success write, also set `workersPending: true`.
  - Return the 200 first. Then fork `allowPending(environment.id)` into the layer scope.
  - Run it after the answer because the mint makes several 10-second calls (`workerGrantMint.ts:44`). Cloud-init's `curl --retry 5` (`cloudInit.ts:192`) would resend the POST if the answer is slow. The resend now gets `401 enrolment_invalid`, because the enrolment was already cleared.
- New `allowPending(id)`:
  - Runs under a per-environment guard (the existing `inFlight` set or the link lock).
  - Re-reads the record and returns if `!workersPending` or if `fleetMachineId` is null.
  - On success: `workersPending: false`, `detail: null`.
  - On failure: keep `state: "running"` and do not undo the add. Unlike `addAndAllowWorkers`, nobody is there to resend the line. Set `detail` to: "Joined your fleet; allowing its workers failed: <reason>. It retries every minute, or choose Allow workers on its card in Settings > Machines."
- `idleSweep` (`:1004`): for each environment with `workersPending && state === "running"`, call `allowPending`. The sweep runs every minute (`CloudEnvironments.ts:52`), which matches `MINT_INTERVAL` (`FleetWorkerGrants.ts:40`).
  - The marker is cleared only by a successful allow, so a later **Stop** is never undone.
  - Existing VMs have no marker, so they are never allowed silently. They need the one manual click.
- **Create sheet copy** (`apps/web/src/components/settings/CloudEnvironmentsSection.tsx`): add one line, "Agents on {this machine} can run work there with full access." That line is the owner's consent for the grant. `requireGrantManager` (`studioFleetHttp.ts:223-240`) is the gate the broker path skips.
- **Unchanged:** `cloudInit.ts` and `sshHostRecords.ts`.

**Tests** in `cloudEnvironmentCore.test.ts`, with a fake `allowWorkers`:
1. Join: answers 200, calls `allowWorkers(fleetId)` exactly once, and leaves `workersPending=false`, `detail=null`.
2. Allow fails: `state` stays `running`, `fleetMachineId` is kept, `detail` names Allow workers, `workersPending` stays true.
3. `idleSweep` retries a pending VM and stops after success.
4. `rate_limited` leaves the state as it is with no error detail.
5. A second fleet POST with the same code after join causes no second allow.
6. A record with no `workersPending` field is never allowed.
7. In `sshHostEnrolment.test.ts`: the SSH host path never calls `allowWorkers`.

**Release:** M5 only. The VM side (`pairing-token`, OAuth, `WorkGrants`) is already in v1.1.70.

### B. M5's fleet key may approve its own app's device on a headless VM (missing feature; **auth change, owner must approve**)

**Why one change covers both features:**
- Once M5's app is an approved device on the VM, the existing UIs work against `environmentId = VM`.
- `ClaudeSignIn` already uses `callbackMode: "client"` for a remote machine: the link opens on M5 and the code is pasted back (`ClaudeSignIn.tsx:73,180-184,216-228`; `ClaudeCliLogin.ts:379`).
- Codex can receive the sign-in callback on M5's local machine (`CodexChatGptAuth.ts:485`; `CodexAuthCallback.ts` header).
- The same session drives the account-join flow for m4 (section C2).

**The rule to approve.** A session may approve a pending Connect device code when all of these hold:
- `principal.kind === "coordinator"`;
- its subject is `FLEET_INVITATION_SUBJECT`;
- it is DPoP-bound;
- the machine has no desktop app set up. This is the same condition under which the startup link still counts as owner (`deviceApprover.ts:1-9,62-68`).

On machines with an app, nothing changes.

**`apps/server/src/auth/deviceApprover.ts`**
- `deviceApprover` (`:72-90`): before the coordinator `return null` at `:78`, return a new approver kind `{ kind: "fleet-manager", name: "<coordinator label>", key: null }` when the rule holds.
- Use it only for **approve**, not for deny or remove.
- `isMachineOwner` stays unchanged, so `requireGrantManager` still refuses coordinators.

**`apps/server/src/auth/connectDevicesHttp.ts`**
- Accept that approver for the approve endpoint only.
- Record it in the device list as "approved by <M5> with its fleet key".
- Advertise a capability, `connectDeviceFleetApproval`.

**`apps/server/src/studioFleetHttp.ts`**
- New route `approveFleetDevice({ id, code })`, gated by `requireGrantManager`, so only M5's owner app can call it.
- It forwards to the VM's approve endpoint with `target.managementToken` through `fleetRequest`. Follow the pattern in `sourceControl/gitHubSignInRpc.ts:134-140`.
- The code is never logged and the answer is `noStore`.

**Web**
- `InlineDeviceApprovalCode` (mounted at `AccountJoinCard.tsx:643`) and the environment-connect screen that shows `deviceApprovalCode`: when the machine is in this fleet with a saved key and the VM has the capability, show a button **"Approve from {here}"** that calls the route.
- Keep it as one owner click, not automatic.

**Tests**
- `deviceApprover` unit tests:
  - a coordinator fleet-invitation session approves on a headless machine;
  - it is refused when a desktop app is set up;
  - it is refused for an `mcp-client` worker grant, a phone-link session, a bot, and a non-DPoP session;
  - deny and remove are refused.
- Connect devices HTTP: the wrong-code limit (`DEVICE_APPROVAL_MAX_WRONG_CODES`) still applies.
- Fleet HTTP route:
  - a coordinator caller is refused;
  - a cross-site request is refused;
  - the code is absent from logs.
- Web logic: the button shows only with the capability and a saved key.

**Release:** both M5 and the VM need the new build.
- New VMs install the creator's version (`CloudEnvironments.ts:320`; `cloudInit.ts:85,139`).
- The existing VM can be updated from M5 with fleet update. A Linux boot service self-updates when M5 asks (`fleet/fleetUpdate.ts` header). It does not need to be recreated.

### C. Cloud card actions (missing feature; depends on B)

In `CloudEnvironmentsSection.tsx`, next to `LinuxApiKeyStep` (`:479`):

**C1. "Sign in Claude Code" / "Sign in Codex"**
- Mount `ClaudeSignIn` and `CodexSetupSection` with `environmentId = VM`. When M5's app is not yet approved, show B's approve button first.
- Show `LINUX_DATACENTER_WARNING` before a subscription sign-in, because subscription sign-ins from datacenter addresses risk account locks (`docs/user/linux-worker.md:24-31`).

**C2. "Let another machine use it"**
- Mount `AccountJoinCard environmentId={VM}`. Today it is mounted only for the primary environment (`MachinesSettings.tsx:311-314`).
- Picking m4 runs the existing account route:
  - the VM makes a line for m4 through M5's approved session;
  - m4 redeems it through `accountJoinFleetWorkers` (`studioFleetHttp.ts:841-884`), using M5's app session on m4.
- **Unverified:** whether `requireTrustedRequest`'s trusted-origin check on the VM accepts M5's app session over Connect (`studioFleetHttp.ts:211-217`). Prove it in the live re-test before building UI around it.

**Tests:** component tests for C1 and C2. They render only when `fleetMachineId` is set and the capability is present, and they pass the VM's environment id.

**Release:** with B.

### D. Hide fleet VMs this app created from AccountJoinCard (UX bug; small, M5 only)

- In `AccountJoinCard.tsx`, filter the machine list (`joinCardMachines` / `accountMachinesToOffer`) to drop environments listed as cloud VMs or SSH hosts in this app's cloud snapshot. Alternatively, show a one-line note pointing to their fleet row ("Allow workers").
- **Test:** a cloud VM is not offered, and an ordinary account machine still is.

## 3. What to defer

- **Reading m4 as "M5 allows m4 without a session to the VM":** M5's key cannot make a line for another coordinator. Pairing codes are pinned to the caller's own id (`auth/http.ts:756-765`), and `inviteFleetMachine` refuses coordinators (`studioFleetHttp.ts:656-672`). Widening that is a second auth change. Do it only if C2 fails its live test.
- **The provider-auth proxy** (new provider-auth endpoints on the VM plus a forwarder on M5): it covers sign-in only, not m4, terminals or settings. Keep it as the fallback if the owner rejects B.
  - Flows are bound to `ownerSessionId` (`ProviderAuthService.ts:52-62`), so it would also need a polling state endpoint.
- **An access picker at create:** default to `full-access` for now.
- **`apiKeyHelper` written by the server and cloud-init failing loudly when `claude` or `codex` is missing** (`cloudInit.ts:140`): these are worth doing, but they are separate.
- **Copying Claude sign-in tokens between machines:** refresh-token rotation conflicts.

## 4. Order and live re-test

1. **Today:** press Allow workers on the VM's fleet row on M5. A thread from M5 should then run on swc-env-b67b7f29.
2. **Ship A and D** in one app PR. It reaches M5 through the 6-hourly release. Re-test: create a new VM from M5. It must reach `running` and show `ready` in the machine list with no click. Then destroy it, with the owner's go-ahead, or let it auto-sleep.
3. **Owner approval for B's rule.** The coordinator must ask through `ask_user`; it is an auth change under `AGENTS.md`.
4. **Ship B and C.** Update M5. Then update the VM from M5 with fleet update. Re-test:
   - press "Approve from M5" on the PJ2SEV-style code;
   - sign in to Claude from the cloud card and paste `code#state`;
   - run a Claude thread on the VM;
   - in C2, pick m4. m4 must then list the VM as `ready`.

**Blockers:** B is an auth change and needs the owner's decision. The question: may a coordinator's fleet key approve a Connect device code on a machine that has no desktop app? Options:

- **(a)** Allow it as described in B. This is my recommendation: one rule unlocks both sign-in and m4, and it reuses the existing UIs.
- **(b)** Reject it, and build the provider-auth proxy for sign-in only. m4 stays manual: it needs a shell or a typed code on the VM.
- **(c)** Ship only A and D for now.