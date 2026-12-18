# Projects without a mandatory folder, with computer environments

## Problem

Every SpecWithCode project is bound to one root folder on one machine (`workspaceRoot`). New project makes you choose that folder first, and it failed on the owner's fresh MacBook Air on December 4, 2026 (fixed in 1642). The owner, the same day: "I think we need to remove this mandatory project. Also, think about environments. I think we should have computer environments, but rethink with Gemini for Neon if we could implement something like VDS or some external virtual machines and use it somehow."

Claude Desktop (code.claude.com/docs/en/desktop, December 2026) has no folder per project. Each Code session picks an environment (Local, Cloud, SSH) and a folder, and falls back to the home folder when none is set. Claude's chat Projects hold instructions and knowledge with no folder.

Today a project's root carries `.specweave/` (Board, increments), worktrees, Git status, the favicon, file search and the default thread `cwd`. Projects already have `additionalFolders` and `repositories` (an attach model), and machines already join a fleet, Linux VPS included (Settings > Machines > Add a machine).

## Scope

In: the design. A project with no root folder. Environments a project or thread runs in: this computer, another of the owner's machines, an external VM or VPS (rented, SSH or the app's own server on it). What a folderless project can and cannot do (Board, SpecWeave, worktrees), the migration of existing projects (each keeps its root as its first attached folder), and the New project dialog for both. Out: building it before the owner accepts the design.

## Acceptance Criteria

- [x] AC-01: A design report compares three or more environment models (fleet machine running the app, plain SSH host with no app, cloud VM the app provisions) on setup, security, cost and what works offline. It cites the code paths that assume `workspaceRoot` today.
- [x] AC-02: The spec records the owner's choice and the ACs for the build increments that follow.

## Approach

1. Gemini 4 Neon drafts the environment and folderless-project design from the code (delegated December 4, 2026).
2. Opus 5.5 checks it against the code and the decisions in project memory (decision_chats_without_project, decision_copy_to_another_machine_flow, decision_machine_join_flow, decision_remote_desktop).
3. The owner picks the model with ask_user. Build increments follow.

## Decisions

### Asked
- D-01: Root folder optional? → Yes, remove the mandatory folder (owner, December 4, 2026, via 1642 D-01).
- D-02: Environment model → your machines (fleet, VPS included) plus app-made cloud VMs in your own account (create, idle sleep, wake, destroy). Plain SSH only to set a server up. No SpecWithCode-hosted VMs. (Owner, December 4, 2026.)
- D-03: New project default → no folder. "Folder or repository" expands. (Owner, December 4, 2026.)
- D-04: First cloud → Hetzner. (Owner, December 4, 2026.)
### Defaulted from the design (change any before build)
- D-05: Artifacts made before a folder is attached stay in the managed workspace, with a "Move into the folder" action, and are never auto-moved into a repository (design D-04).
- D-06: Percy (`kind: "personal"`) stays separate from folderless projects (design D-05).
- D-07: The folderless core changes `projection_projects.workspace_root` to nullable with a partial unique index → Approved (owner, December 4, 2026, via ask_user). Existing projects keep their folders. 1645 tests it on a scratch data folder before release.
### Open
- none

## Design summary (Gemini 4 Neon, December 4, 2026; checked by Opus 5.5)

Report: `reports/environments-design.md`.

- `workspaceRoot` becomes `string | null`. The SQLite column `projection_projects.workspace_root` is `NOT NULL` today (`apps/server/src/persistence/Migrations/005_Projections.ts:11`), so it needs a migration with a partial unique index. That makes the build a data migration, which needs the owner's approval before it ships.
- Threads of a folderless project run in `<baseDir>/project-workspaces/<projectId>/`, never `~`. `exposesProtectedFolder` (`apps/server/src/project/ProjectEnvironmentPaths.ts:85`) already refuses home, the filesystem root and credential folders. Claude Desktop's home-folder fallback would break that rule.
- Attaching a folder or repository turns on Git, Board/SpecWeave, worktrees and file search.
- Environments reuse the fleet: any remote computer runs the SpecWithCode server and joins through Connect. A cloud VM is the same thing, created by the app with cloud-init. Rented VMs default to API keys, because `docs/user/linux-worker.md:25` warns against signing subscriptions in from datacenter IPs.
- Build plan, four increments: (1) folderless core with contracts, migration and managed workspace; (2) New project dialog and folder attach or detach; (3) fleet linking for folderless projects and an SSH bootstrap into a fleet worker; (4) the bring-your-own-cloud VM lifecycle, Hetzner first.

## Tasks

### T-01 Environment and folderless-project design (Gemini 4 Neon)
- AC: AC-01 | Files: .specweave/increments/1643-optional-folder-environments/reports/environments-design.md | Test: test -s .specweave/increments/1643-optional-folder-environments/reports/environments-design.md

### T-02 Owner decision and build plan
- AC: AC-02 | Files: .specweave/increments/1643-optional-folder-environments/spec.md | Test: grep -q "D-02" .specweave/increments/1643-optional-folder-environments/spec.md

## Build increments

Each follows the design report's phase ACs (`reports/environments-design.md`, section 4.2).

- 1645 Folderless project core: contracts, migration, managed workspace (D-07 approved).
- 1646 New project with no folder by default; attach or detach a folder or repository.
- 1647 Fleet linking for folderless projects; SSH bootstrap into a fleet worker.
- 1648 Hetzner cloud environments: create, idle sleep, wake, destroy.
