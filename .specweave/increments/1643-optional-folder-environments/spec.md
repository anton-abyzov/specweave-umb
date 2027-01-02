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
- D-07: The owner approved making `projection_projects.workspace_root` nullable with a partial unique index on December 4, 2026. Existing projects keep their folders. Increment 1645 tests the migration on a scratch data folder.

The owner chose the environments, default and provider in “Rethink new-project creation” (reply 434, recorded in `1c3e74b17`). The separate reply “Approve the migration” (533) is recorded in `2f71877dd`.

### Defaulted from the design (change any before build)
- D-05: Artifacts made before a folder is attached stay in the managed workspace, with a "Move into the folder" action, and are never auto-moved into a repository (design D-04).
- D-06: Percy (`kind: "personal"`) stays separate from folderless projects (design D-05).

### Open
- none

## Design summary (Gemini 4 Neon, December 4, 2026; checked by Opus 5.5)

The [original report](reports/environments-design.md) describes the December 4, 2026 app. Section 1 traces the root assumptions. Section 2 compares fleet, plain SSH, user-funded cloud and vendor-hosted machines. Its prices and wake times are design estimates. “Offline” describes losing the controlling laptop while the remote worker still has a network connection.

- At app commit `63909d115f`, the required field is at `packages/contracts/src/project.ts:193` (the report cites line 183) and `packages/contracts/src/orchestrationProject.ts:13`. SQLite required it too (`apps/server/src/persistence/Migrations/005_Projections.ts:11`). D-07 covers the change to `string | null`.
- Threads of a folderless project run in `<baseDir>/project-workspaces/<projectId>/`, never `~`. `exposesProtectedFolder` (`apps/server/src/project/ProjectEnvironmentPaths.ts:93`) already refuses home, the filesystem root and credential folders. Claude Desktop's home-folder fallback would break that rule.
- Attaching a folder or repository turns on Git, Board/SpecWeave, worktrees and file search.
- Each remote computer runs the server and joins the fleet. The app provisions cloud VMs with `cloud-init`. For rented VMs, `docs/user/linux-worker.md:24-30` recommends API keys and warns about datacenter sign-ins. This is onboarding advice. The app does not enforce an API-key-only rule.

## Tasks

### T-01 Environment and folderless-project design (Gemini 4 Neon)
- AC: AC-01 | Files: .specweave/increments/1643-optional-folder-environments/reports/environments-design.md | Test: test -s .specweave/increments/1643-optional-folder-environments/reports/environments-design.md

### T-02 Owner decision and build plan
- AC: AC-02 | Files: .specweave/increments/1643-optional-folder-environments/spec.md | Test: grep -q "D-02" .specweave/increments/1643-optional-folder-environments/spec.md

## Build increments

The [four phases in section 4.2](reports/environments-design.md#42-phased-build-plan-4-increments) define the original criteria. Each build spec below records the final criteria. The linked ledgers record the work and the completion events.

| Phase | Build criteria | What the criteria cover | Closure |
| --- | --- | --- | --- |
| 1 | [1645, AC-01 to AC-06](../1645-folderless-project-core/spec.md#acceptance-criteria) | Preserve existing roots, allow multiple folderless projects, run in a private workspace, keep memory and artifacts, and handle unavailable folder features safely. | [`8fdd79210`](../1645-folderless-project-core/ledger.jsonl) |
| 2 | [1646, AC-01 to AC-06](../1646-new-project-no-folder/spec.md#acceptance-criteria) | Create with just a name and environment, show the attach action, enable tools on attach, refuse busy detach, and cover UI and project tools. | [`8fdd79210`](../1646-new-project-no-folder/ledger.jsonl) |
| 3 | [1647, AC-01 to AC-05](../1647-folderless-fleet-ssh/spec.md#acceptance-criteria) | Link identity and memory without copying files, check peer support, use SSH only for setup, and test onboarding and key handling. | [`50351d03e`](../1647-folderless-fleet-ssh/ledger.jsonl) |
| 4 | [1648, AC-01 to AC-06](../1648-hetzner-cloud-environments/spec.md#acceptance-criteria) | Protect the owner's token, provision a labeled VM, show costs, wake on launch, confirm destruction and test the lifecycle. The final sleep criterion requires a verified snapshot before server deletion because power-off still bills. | [`aa8b61bc0`](../1648-hetzner-cloud-environments/ledger.jsonl) |

The [1646 deferrals](../1646-new-project-no-folder/spec.md#deferred) include direct cloning onto an existing folderless project and artifact visibility across attach and detach. This design check does not certify those features.

On December 5, 2026, the owner answered “Yes to all six” in “Rethink project folders and environments” (reply 255). [1657 D-01 through D-06](../1657-folders-optional-everywhere/spec.md#decisions) extend the original design to optional per-machine attachments, mixed linking, explicit migration review, settings, artifact handling and Board behavior. The decision is recorded in `08d53a96d`. The [1657 ledger](../1657-folders-optional-everywhere/ledger.jsonl) closed in `281395d47`.
