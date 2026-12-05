# Hetzner cloud environments

## Problem

Part of 1643 (projects without a mandatory folder, with computer environments). The owner chose the design on December 4, 2026. Design: `.specweave/increments/1643-optional-folder-environments/reports/environments-design.md`, section 4.2, phase 4 (BYO Cloud VM Lifecycle (Hetzner First, Extensible Adapter)).

Goal: Users can create, auto-sleep, wake, and destroy cloud Linux environments from SpecWithCode using their own cloud API token.

Owner decisions (1643 D-02, D-04; approved December 4, 2026: "go ahead with the recommended approach"): VMs are made in the user's own Hetzner account; SpecWithCode hosts nothing and adds $0. Rented VMs use API keys (`docs/user/linux-worker.md`). Depends on 1645 and 1647.

Token handling (owner, December 4, 2026; `.specweave/increments/1643-optional-folder-environments/reports/monetization.md`, sections 3, 6 and 9):

- The Hetzner token is kept only on the user's own machines, through request_secret or the OS keychain. It is never asked for in chat.
- It never goes to SpecWithCode servers, logs or agents.
- There is no hosted scheduler: create, sleep, wake and destroy all run from one of the user's own machines.

## Scope

In: the ACs below. Out: the other 1643 phases.

## Acceptance Criteria

- [ ] AC-01: A `CloudEnvironmentProvider` adapter interface (`create`, `status`, `sleep`, `wake`, `destroy`, `listSizes`) is implemented for Hetzner Cloud (first provider). Setup guides the user to make a dedicated Hetzner Project and a Read & Write token for it. The token is stored privately via `request_secret` / OS keychain on the user's own machine and is never logged, sent to SpecWithCode servers or exposed to agents. Every server, snapshot and Primary IP the app creates carries the app's labels, and the app only ever changes or deletes resources that carry them.
- [ ] AC-02: Creating a cloud environment provisions a VM with `cloud-init` that installs the verified SpecWithCode server + `specwithcode provision` and joins the user's fleet via a short-lived one-time Connect invite token (outbound-only; no inbound ports opened; API keys and the Hetzner token never placed in `cloud-init` user-data). The invite links the VM under the inviting Clerk user through the same atomic reserve a laptop uses (`infra/relay/src/environments/ManagedEndpointProvider.ts:1115-1145`), so it counts against the free managed link limit. At the limit, create offers the user's own route (Tailscale or their own tunnel) instead of failing.
- [ ] AC-03: The machine card in **Settings → Machines** and the Environment picker show live VM state (`creating`, `running`, `sleeping`, `destroying`), estimated hourly/monthly cost from the provider API, the route type, managed link slot use (for example "2 of 3"), and the snapshot and Primary IPv4 cost.
- [ ] AC-04: Idle auto-sleep runs after a user-configured idle window (default 30 min) only when zero threads, routines, or transfers are active. Because Hetzner bills powered-off servers, sleep snapshots the VM and then deletes it, and never deletes before the snapshot is confirmed available. Wake recreates the VM from the snapshot and keeps its fleet device identity, without a new invite. Sleep releases the managed link and wake reserves it again; on a full limit, wake says why and offers the user's own route. Wake runs from one of the user's own machines: launching a thread on a sleeping environment wakes it automatically and reports wake progress.
- [ ] AC-05: Destroying a cloud environment requires explicit user confirmation, refuses while threads are running (unless forced), revokes its fleet device/Connect trust, releases the managed link, and deletes the VM, the app's snapshots and the app's Primary IPs via the provider API, so nothing the app created keeps billing.
- [ ] AC-06: Adapter contract tests (with mocked Hetzner API) verify create, labels, the invite counting against the link limit and the own-route offer at the limit, idle-sleep guard, snapshot-before-delete, sleep releasing the link, wake-on-launch, wake at a full limit, and destroy leaving nothing Hetzner still bills plus trust revocation.

## Approach

Checked against the code on December 5, 2026 (app `origin/main` `cf75fc720`):

- The relay has no enrolment token. A machine links with challenge, proof and link calls made with the user's Connect bearer (`apps/server/src/cloud/CloudLink.ts:1021`, `apps/web/src/cloud/linkEnvironment.ts:309`). The bearer lives in the app window (Clerk), not in the server, unless the machine signed in with `connect link`.
- A released tunnel keeps its allocation and still holds the account slot; only an unlink frees it (`infra/relay/src/environments/ManagedEndpointAllocations.ts:262-276`). Removing a fleet machine does not unlink it.
- A relink with the same environment id and key keeps the same hostname (`ManagedEndpointProvider.ts:1090-1113`).

Design:

1. **Broker link.** The creating machine is the broker. Cloud-init gives the VM only the broker's Connect address and a single-use enrolment code (30 minutes, stored hashed). The VM's server runs its normal link, but sends the challenge and link calls to the broker instead of the relay. The broker forwards them with the user's bearer: its own stored `connect link` token when it has one, otherwise a fresh Clerk token from an open app window. The VM signs the proof with its own key, so the relay's atomic reserve runs under the inviting user exactly as for a laptop, and a full limit returns the relay's own `environment_link_limit_exceeded`.
2. **Fleet pairing.** Once linked, the VM mints its usual `fleet invite --via connect` line for the broker and posts it with the code; the broker adds it with `addFleetMachine`. No person types a code.
3. **Sleep** checks the VM is idle (no runs, queued work, requests, routines or folder copies), stops its service so it releases its tunnel, snapshots, waits for the snapshot to be available, deletes the server (its auto Primary IP goes with it), then unlinks the environment to free the slot.
4. **Wake** recreates the server from the snapshot with the same name, so `/etc/machine-id`, keys and fleet files come back. Fresh user-data carries a new enrolment code. The VM clears only its stored link and relinks through the broker, so its fleet identity and Connect hostname are unchanged.
5. **Destroy** unlinks, removes the fleet machine, and deletes the server, labelled snapshots and labelled Primary IPs.
6. **Token** goes through a write-only RPC into the macOS login Keychain (`/usr/bin/security`, token on stdin, read back to confirm). On Linux, or when the Keychain refuses, it goes into the broker machine's private secret store (`<stateDir>/secrets`, folder mode 0700). It never leaves that machine, is not in settings, logs or user-data, and agents cannot read it through the app. Proof limit: a shell running as the same OS user could still read it (`security find-generic-password`, or the file).

## Decisions

### Asked
- See 1643 D-01 to D-04 (owner, December 4, 2026). Owner approved the recommended approach on December 4, 2026, with the corrections in Problem and the ACs.
### Made here
- D-01: Broker link instead of a relay enrolment endpoint, so 1648 needs no change in `infra/relay` (owned by 1649).
- D-02: With no hosted scheduler, idle sleep and wake run only while the broker machine is on. The card says so. If the broker has no stored Connect token and no app window is open, a woken VM waits for the next open window to relink.
- D-03: Servers keep an auto-assigned Primary IPv4, because GitHub and npm need IPv4 egress. It is deleted with the server on sleep, so it costs nothing while asleep.
### Open
- none

## Tasks

### T-01 Plan the tasks against the code
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/1648-hetzner-cloud-environments/spec.md | Test: grep -q "### T-02" .specweave/increments/1648-hetzner-cloud-environments/spec.md

### T-02 Hetzner adapter
- AC: AC-01, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/** | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/cloudEnvironments/hetzner

### T-03 Environment service, token store, broker and RPC
- AC: AC-01, AC-02, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/**, repositories/anton-abyzov/specwithcode/packages/contracts/src/**, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/cloudEnvironments

### T-04 VM side: broker link, connect broker command, cloud-init
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloud/**, repositories/anton-abyzov/specwithcode/apps/server/src/cli/** | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/cloud/CloudLinkBroker.test.ts

### T-05 Idle sleep, wake on launch, destroy
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/**, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/thisMachineLoad.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/cloudEnvironments

### T-06 Machines settings card and picker state
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/CloudEnvironments*.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings*.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/DraftMachinePicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/**, repositories/anton-abyzov/specwithcode/apps/web/src/state/cloudEnvironments.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/** | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/CloudEnvironmentsSection.test.tsx

### T-07 Docs, release and verification
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/docs/user/cloud-environments.md, .specweave/increments/1648-hetzner-cloud-environments/reports/** | Test: test -f .specweave/increments/1648-hetzner-cloud-environments/reports/verification.md
