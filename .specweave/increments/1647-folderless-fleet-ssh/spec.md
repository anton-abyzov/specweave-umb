# Fleet linking for folderless projects and SSH setup

## Problem

Part of 1643 (projects without a mandatory folder, with computer environments). The owner chose the design on December 4, 2026. Design: `.specweave/increments/1643-optional-folder-environments/reports/environments-design.md`, section 4.2, phase 3 (Fleet Linking for Folderless Projects & One-Click SSH Bootstrap).

Goal: Folderless projects link cleanly across fleet machines (metadata + memory sync), and users with an existing Linux VPS can turn it into a fleet environment from the app.

Owner decision (1643 D-02): plain SSH is only a way to set a fleet worker up, never a place agents run. Depends on 1645.

## Scope

In: the ACs below. Out: the other 1643 phases.

## Acceptance Criteria

- [ ] AC-01: Linking a folderless project across two 1.1 fleet machines syncs its logical identity, goal, instructions, and `project_memory` without requiring a Git remote or running `discoverCopyScopes`.
- [ ] AC-02: Linking a folderless project to an older peer that lacks `optionalProjectFolder` capability is refused with a clear upgrade message rather than crashing.
- [ ] AC-03: "Add machine → Connect via SSH" runs a guided, auditable bootstrap over the user's SSH connection that installs the verified SpecWithCode release archive, runs `specwithcode provision`, and pairs the machine via a one-time Connect invite token (never storing SSH passwords or turning on `Allow workers` automatically).
- [ ] AC-04: On a newly joined Linux VPS, onboarding defaults to API-key setup (showing the datacenter-IP subscription warning from `docs/user/linux-worker.md`) and transfers keys via sealed `studio_file_transfer` (`umask 077`).
- [ ] AC-05: Tests verify folderless logical-project linking, capability gating against older peers, and idempotent SSH bootstrap dry-run/plan output.

## Approach

Follow the design report, phase 3. Check every claim it makes against the code before building.

## Decisions

### Asked
- See 1643 D-01 to D-04 (owner, December 4, 2026).
### Open
- none

## Tasks

### T-01 Plan the tasks against the code
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: .specweave/increments/1647-folderless-fleet-ssh/spec.md | Test: grep -q "### T-02" .specweave/increments/1647-folderless-fleet-ssh/spec.md
