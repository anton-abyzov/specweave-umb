# Hetzner cloud environments

## Problem

Part of 1643 (projects without a mandatory folder, with computer environments). The owner chose the design on December 4, 2026. Design: `.specweave/increments/1643-optional-folder-environments/reports/environments-design.md`, section 4.2, phase 4 (BYO Cloud VM Lifecycle (Hetzner First, Extensible Adapter)).

Goal: Users can create, auto-sleep, wake, and destroy cloud Linux environments from SpecWithCode using their own cloud API token.

Owner decisions (1643 D-02, D-04): VMs are made in the owner's own Hetzner account; SpecWithCode hosts nothing. Rented VMs use API keys (`docs/user/linux-worker.md`). The Hetzner token is a secret: ask for it with request_secret, never in chat. Depends on 1645 and 1647.

## Scope

In: the ACs below. Out: the other 1643 phases.

## Acceptance Criteria

- [ ] AC-01: A `CloudEnvironmentProvider` adapter interface (`create`, `status`, `sleep`, `wake`, `destroy`, `listSizes`) is implemented for Hetzner Cloud (first provider), with the user's API token stored privately via `request_secret` / OS keychain and never logged or exposed to agents.
- [ ] AC-02: Creating a cloud environment provisions a VM with `cloud-init` that installs the verified SpecWithCode server + `specwithcode provision` and joins the user's fleet via a short-lived one-time Connect invite token (outbound-only; no inbound ports opened; API keys never placed in `cloud-init` user-data).
- [ ] AC-03: The machine card in **Settings → Machines** and the Environment picker show live VM state (`creating`, `running`, `sleeping`, `destroying`) and estimated hourly/monthly cost from the provider API.
- [ ] AC-04: Idle auto-sleep powers off the VM after a user-configured idle window (default 30 min) only when zero threads, routines, or transfers are active; launching a thread on a sleeping environment wakes it automatically and reports wake progress.
- [ ] AC-05: Destroying a cloud environment requires explicit user confirmation, refuses while threads are running (unless forced), revokes its fleet device/Connect trust, and deletes the VM via the provider API.
- [ ] AC-06: Adapter contract tests (with mocked Hetzner API) verify create, idle-sleep guard, wake-on-launch, and destroy + trust revocation.

## Approach

Follow the design report, phase 4. Check every claim it makes against the code before building.

## Decisions

### Asked
- See 1643 D-01 to D-04 (owner, December 4, 2026).
### Open
- none

## Tasks

### T-01 Plan the tasks against the code
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/1648-hetzner-cloud-environments/spec.md | Test: grep -q "### T-02" .specweave/increments/1648-hetzner-cloud-environments/spec.md
