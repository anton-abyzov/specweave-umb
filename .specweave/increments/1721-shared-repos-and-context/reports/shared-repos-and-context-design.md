# Shared repositories and shared context: one home for each fact

December 8, 2026. Answers Anton's two cases: one repository used by several projects (a shared kernel), and shared context such as DCFC used by EasyChamp and a standalone project.

## What the app does today (read from `origin/main`)

| Question | Today | Source |
|---|---|---|
| Is a folder required? | No. Shipped in v1.1.59 (1700, PR #1393). A project with no folder runs in an app-managed workspace. A folder is needed per machine only for Git, worktrees, Board, file search and scripts. | `apps/web/src/components/studio/ProjectFolderChange.tsx:30-32` (`FOLDER_OPTIONAL_TEXT`); increments 1645-1647 |
| Can two projects use one exact folder? | No: one active project per folder per machine (`ProjectWorkspaceConflictError`). | `orchestration-v2/ProjectCommands.ts:734-743` |
| Can two projects use one repository? | Yes, three ways: each has its own clone; one project's folder is inside the other's (umbrella and nested repository); or one adds the other's checkout as an approved extra folder. Nothing checks folder ownership for extra folders. | `apps/server/src/project/ProjectEnvironmentPaths.ts:262-315` |
| Do two such projects merge in the sidebar? | No, as long as each has a logical project id, which every live project has. Grouping by repository applies only to old projects without one. | `client-runtime/state/projectGrouping.ts:136-157` |
| Pull requests of a shared repository | Each pull request is listed once: across machines one server lists a repository (`apps/web/src/components/pullRequest/pullRequestProjectAssignment.logic.ts:28-63`), and on one machine the server merges projects of the same repository (`apps/server/src/pullRequest/PullRequestService.ts:814-854`). Correct: a pull request belongs to its repository. | as cited |
| Does a project know its repository is shared? | No, before 1721. | |
| Can project A read project B's memory? | No. Knowledge search and memory reads are limited to the project's own threads; 1654 keeps it that way. | `studio_project_knowledge_search` |

## Model

```mermaid
flowchart LR
  subgraph Projects["Projects: identity, goal, threads, plans, memory"]
    EC["EasyChamp"]
    SA["Standalone project<br/>(uses DCFC)"]
    DC["DCFC<br/>(context project)"]
  end
  subgraph Repos["Repositories: code and its docs"]
    K["ec-kernel<br/>AGENTS.md, docs/"]
    CON["ec-console"]
    SITE["dcfc-site"]
  end
  EC -- "folder or clone, per machine" --> CON
  EC -- "uses" --> K
  SA -- "uses" --> K
  SA -- "uses" --> SITE
  DC -. "memory: club facts,<br/>contacts, dues rules" .-> DC
  EC -. "reads, never copies<br/>(D-01)" .-> DC
  SA -. "reads, never copies<br/>(D-01)" .-> DC
```

Three kinds of things, each with one home:

1. **Project**: identity, goal, instructions, threads, plans and memory. Linked across machines by its logical id. It never owns a repository exclusively.
2. **Repository**: the code. Shared freely: many projects may use one repository, each from its own folder or clone on each machine. Facts about the code (how to build it, its contracts, who depends on it) live in the repository itself (`AGENTS.md`, `docs/`), because every project that uses it reads those files already. Nothing about a repository's code is copied into project memory.
3. **Subject** (a club such as DCFC, a customer, a product line): facts that more than one project needs. A subject that several projects need becomes its own project, a context project, possibly with no folder. Its memory is the one home for those facts. Other projects read it; they do not copy it.

Rules that keep it from duplicating:

- A fact goes where its subject lives: code facts in the repository, subject facts in the subject's project, project-specific decisions in that project. A project's memory may point to another home ("DCFC dues rules: see DCFC project") but never restates it.
- A repository used by another project is named as shared in each project's context (built in 1721), so agents change it compatibly and record its facts once.
- Cross-project reads are read-only, opt-in by the reading project, set by the owner, and never reach the personal assistant, transcripts, instructions or secrets (D-01, to build in a follow-up).

## What 1721 builds

The environment section every thread receives now ends, when it applies, with:

> Repositories other projects on this machine also use. Each project keeps its own threads, plans and memory. A change here reaches them too, so keep shared code backward compatible, and record a fact about a shared repository once, in the project that owns that subject, rather than copying it here:
> - easychamp/ec-kernel (repositories/easychamp/ec-kernel): also used by "DCFC site"

(Wording since round 2 ends: "keep facts about a shared repository's code in that repository (its AGENTS.md or docs/), not in project memory".)

Matched by the origin without its host (`owner/name`, GitLab subgroups and Azure paths kept whole), never by path, so two clones in different folders count, and a project's own root repository, its nested clones and its saved checkouts all take part on both sides. Linked copies of the same project, the personal assistant (as reader and as candidate), chats, automated, archived and deleted projects are excluded, and titles are flattened to one short line.

Cost: other projects are read only from the repository-list cache (`peekProjectRepositories`), so building a thread's context never runs Git for another project. A project never read yet is read in the background, one at a time, and appears from a later turn. Not covered: a repository reached only through an approved extra folder, and projects on other machines (D-04).

## Decisions for Anton

- **D-01 Read-only related projects.** Let a project list "Related projects" in Project settings > General (owner-set). Its threads may then search and read those projects' memory and Library read-only through the existing knowledge tools, on the same machine or a linked copy. Never the personal assistant, transcripts, instructions or secrets, and no writes. **Recommended: yes.** It changes who can read what, so it waits for your approval.
- **D-02 DCFC as a context project.** Create a "DCFC" project (no folder needed) and move the DCFC facts now spread across EasyChamp memory and routines into it, leaving pointers. **Recommended: yes, after D-01 ships.** It moves existing memory, so it waits for your approval.
- **D-03 Repository facts in the repository.** Shared-kernel conventions go in that repository's `AGENTS.md` or `docs/`, not in any project's memory. **Recommended: yes** (a working rule, no code).

## Folders, environments and Claude Code (December 8, 2026)

Anton asked why Claude Code seems to have only environments and no project folder setting.

| | Claude Code (web, desktop) | SpecWithCode |
|---|---|---|
| Where code comes from | Web: repositories cloned into a fresh cloud VM for each session. Desktop: you pick an environment (Local, Cloud, SSH, WSL), then a folder. | The machine's own disk: a folder per machine, or none. |
| What an environment holds | A saved setup: network access, variables, setup script; local and SSH environments remember folders. Personal to the account. | A project's reach on one machine: its folder, repositories in it, allowed extra folders, connections. |
| One project on several machines | Not described. A cloud session never needs a local folder; local work is one folder on one computer. | Normal: M5 may have a folder, M4 none. Each machine row says which. |
| Where history lives | Cloud sessions in the claude.ai account; local history in `~/.claude/projects/`. | Each machine's app data, `~/.specwithcode/userdata`, synced between paired machines. |

The folder is not deprecated there: it moved inside the environment. A cloud environment needs none because the VM clones the repository for each session; a local or SSH environment still names a folder. SpecWithCode runs on the user's own machines, so a folder per machine is real data. It should not be one field on the project.

Decision D-05: "Where it runs" now opens first in the Environment tab, one row per machine (folder, or "No folder · app-managed workspace", with Attach, Change, Detach), followed by the repositories and allowed folders. General keeps name, goal and models.

```mermaid
flowchart LR
  P["Project cyber-security<br/>goal, memory, threads"] --> E["Environment tab"]
  E --> M5["M5: no folder<br/>~/.specwithcode/project-workspaces/e0935e6d…"]
  E --> M4["M4 (if added): its own folder, or none"]
  E --> R["Repositories and allowed folders<br/>(per machine)"]
```

### Where the app-managed workspace lives today

`<data folder>/project-workspaces/<project id>`; on M5 that is `~/.specwithcode/project-workspaces/e0935e6d-c5b9-4fac-939f-3731924c1b84` for cyber-security, its only entry (`managedProjectWorkspace`, `apps/server/src/project/ProjectRuntimeRoot.ts`). The database is in `~/.specwithcode/userdata`, worktrees in `~/.specwithcode/worktrees`.

### Persi folder (proposal, needs Anton's approval: D-06)

The Persi brand decision (December 8) keeps `~/.specwithcode`, the bundle ids and the update feed as install identifiers that never change, so any move is a data migration and waits for Anton.

- **A (recommended): two folders.** `~/.specwithcode` stays the hidden data root (database, worktrees, caches, keys). A visible `~/Persi` holds what people open: app-managed project workspaces and, later, exported reports. The app moves each `project-workspaces/<id>` folder on startup while no thread uses it (rename on the same volume, else copy, compare, then remove), and leaves a symbolic link at the old path, so thread history that names the old path still opens. No database file moves.
- **B: rename the root to `~/.persi`.** At startup, before the server opens the database: make a backup with `specweave-studio db snapshot`, copy the whole folder, compare file lists and sizes, switch, and leave `~/.specwithcode` as a link. Add `.persi` to `APP_HOME_SEGMENTS` (`apps/server/src/workspace/WorkspaceSensitivePaths.ts:78`) and `HOME_FOLDER_NAMES` (`apps/server/src/homeUsage/measure.ts:34`) first, so agents still treat it as app data. Paths in other machines' records, scripts, hooks and this umbrella's rules (`~/.specwithcode/m5/scratch/...`) keep working only through the link. Larger risk for no visible gain.
- **C: keep everything.** Name the folder "app data" in the UI only.

Both A and B are done by the app itself, never by an agent touching `userdata/statev2.sqlite*`, and each machine moves only its own folder.
