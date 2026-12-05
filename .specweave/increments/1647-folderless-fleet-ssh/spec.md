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
- D-01 (agent, from the owner's "recommended approach"): the AC's `optionalProjectFolder` is a new capability, advertised in the environment capabilities and in `orchestrator_capabilities` features. 1.1.42 already says `folderlessProjects` and `projectCreateNoFolder`, but its `accept` still refuses a folderless copy, so neither can gate the link. The caller checks the peer before it writes anything, and sends `optionalProjectFolder: true` in prepare. A kept copy with no folder refuses a prepare without it (`needs_update`).
- D-02 (agent): a copy with no folder links only with another copy with no folder. A folder-backed copy and a folderless one are refused with `repository_mismatch` and told to attach or detach the folder first. Two folderless copies skip the fingerprint check: they share no repository to compare.
- D-03 (agent): the joining folderless copy takes the kept copy's goal and instructions at accept when its own are empty. Notes reach it through linked memory sync, which needs the folderless `preview` to work.
- D-04 (agent): the SSH bootstrap runs on this machine's server with the system `ssh`, `BatchMode=yes` and the user's own keys, agent or `~/.ssh/config`. It never asks for, receives or stores a password, and never accepts an unknown host key by itself. It reuses the 1648 single-use enrolment code, broker route and `fleet invite --coordinator` without changes to either. SSH hosts get their own records in the cloud environment store (`sshHosts`), never `StoredCloudEnvironment`, so no Hetzner call touches them.
- D-05 (agent): on a headless host, the owner's own SSH session running `fleet invite --coordinator <this machine>` takes the place of pressing Allow on the new machine, as `docs/user/linux-worker.md` already does by hand. Nothing turns on Allow workers: the host only joins, and the owner allows workers in Settings > Machines.
- D-06 (agent): the API-key default applies to a Linux machine added through Connect via SSH or a cloud environment. The app does not guess a machine's kind from its address.
### Open
- none

## Tasks

### T-01 Plan the tasks against the code
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: .specweave/increments/1647-folderless-fleet-ssh/spec.md | Test: grep -q "### T-02" .specweave/increments/1647-folderless-fleet-ssh/spec.md

### T-02 Link two copies with no folder, gated by optionalProjectFolder
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectLink.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/orchestratorFeatures.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/folderlessLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.folderless.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectLink.folderless.test.ts apps/server/src/project/ProjectLink.test.ts

### T-03 Add a folderless project to another machine without a clone or folder copy
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachine.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addFolderlessToMachine.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addFolderlessToMachine.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/project/addFolderlessToMachine.test.ts

### T-04 The app links and adds folderless copies, and names a machine that needs an update
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectLink.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectLink.folderless.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectLink.folderless.test.ts

### T-05 SSH bootstrap: plan, enrolment and run on the server
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/sshBootstrap.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sshBootstrap/sshBootstrapPlan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sshBootstrap/sshBootstrapPlan.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sshBootstrap/SshBootstrap.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/cloudEnvironmentCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/sshHostEnrolment.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/sshBootstrap apps/server/src/cloudEnvironments

### T-06 Add machine > Connect via SSH, and the API-key step for a Linux worker
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SshBootstrapSheet.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SshBootstrapSheet.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LinuxApiKeyStep.tsx, repositories/anton-abyzov/specwithcode/docs/user/linux-worker.md | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/settings/SshBootstrapSheet.test.tsx

### T-07 Ship: PR, release, two-server check, review
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: .specweave/increments/1647-folderless-fleet-ssh/reports/ | Test: test -f .specweave/increments/1647-folderless-fleet-ssh/reports/verification.md
