# Projects without a mandatory folder, with computer environments

## Problem

Every SpecWithCode project is bound to one root folder on one machine (`workspaceRoot`). New project makes you choose that folder first, and it failed on the owner's fresh MacBook Air on December 4, 2026 (fixed in 1642). The owner, the same day: "I think we need to remove this mandatory project. Also, think about environments. I think we should have computer environments, but rethink with Gemini for Neon if we could implement something like VDS or some external virtual machines and use it somehow."

Claude Desktop (code.claude.com/docs/en/desktop, December 2026) has no folder per project. Each Code session picks an environment (Local, Cloud, SSH) and a folder, and falls back to the home folder when none is set. Claude's chat Projects hold instructions and knowledge with no folder.

Today a project's root carries `.specweave/` (Board, increments), worktrees, Git status, the favicon, file search and the default thread `cwd`. Projects already have `additionalFolders` and `repositories` (an attach model), and machines already join a fleet, Linux VPS included (Settings > Machines > Add a machine).

## Scope

In: the design. A project with no root folder. Environments a project or thread runs in: this computer, another of the owner's machines, an external VM or VPS (rented, SSH or the app's own server on it). What a folderless project can and cannot do (Board, SpecWeave, worktrees), the migration of existing projects (each keeps its root as its first attached folder), and the New project dialog for both. Out: building it before the owner accepts the design.

## Acceptance Criteria

- [ ] AC-01: A design report compares three or more environment models (fleet machine running the app, plain SSH host with no app, cloud VM the app provisions) on setup, security, cost and what works offline. It cites the code paths that assume `workspaceRoot` today.
- [ ] AC-02: The spec records the owner's choice and the ACs for the build increments that follow.

## Approach

1. Gemini 4 Neon drafts the environment and folderless-project design from the code (delegated December 4, 2026).
2. Opus 5.5 checks it against the code and the decisions in project memory (decision_chats_without_project, decision_copy_to_another_machine_flow, decision_machine_join_flow, decision_remote_desktop).
3. The owner picks the model with ask_user. Build increments follow.

## Decisions

### Asked
- D-01: Root folder optional? → Yes, remove the mandatory folder (owner, December 4, 2026, via 1642 D-01).
### Defaulted (change any before sw-do)
- none
### Open
- D-02: Which environment model, and whether the app provisions VMs itself.

## Tasks

### T-01 Environment and folderless-project design (Gemini 4 Neon)
- AC: AC-01 | Files: .specweave/increments/1643-optional-folder-environments/reports/environments-design.md | Test: test -s .specweave/increments/1643-optional-folder-environments/reports/environments-design.md

### T-02 Owner decision and build plan
- AC: AC-02 | Files: .specweave/increments/1643-optional-folder-environments/spec.md | Test: grep -q "D-02" .specweave/increments/1643-optional-folder-environments/spec.md
