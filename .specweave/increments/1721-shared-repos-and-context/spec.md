# Projects that share a repository or shared context stay separate and store nothing twice

## Problem

Anton, December 8, 2026: one repository can serve two projects (a shared kernel), and shared context such as DCFC is used by EasyChamp and by a standalone project. Today two projects may already use one repository (own clones, nested folders or approved extra folders; only the exact same folder is refused, `orchestration-v2/ProjectCommands.ts:734-743`), but neither project knows the other uses it, so agents change shared code blindly and record its facts in both memories. A project also cannot read another project's memory, so shared context gets copied.

Design and evidence: `reports/shared-repos-and-context-design.md`.

## Scope

In: the model (project, repository, subject) with a diagram; telling each project's agents which of its repositories other projects on the same machine use; owner decisions for read-only related projects and a DCFC context project. Out: cross-project memory reads (D-01, follow-up after approval), moving any memory (D-02), Settings > Machines (another worker owns it).

## Acceptance Criteria

- [ ] AC-01: A design report names what the app does today with code citations, gives the project, repository and subject model with a diagram, and lists the owner decisions with recommended options.
- [ ] AC-02: A thread's environment section lists each of its project's repositories that another project on the same machine also uses, matched by `owner/name` not path, naming those projects; linked copies of the same project, the personal assistant, chats, archived and deleted projects are left out, and nothing is added when nothing is shared.
- [ ] AC-03: A project whose only extra context is a shared repository still gets that paragraph instead of the bare-project snapshot.
- [ ] AC-04: Project settings shows "Where it runs" (each machine's optional folder, Attach, Change, Detach) and the Use worktrees switch first in the Environment tab, not in General; Environment no longer lists the folder and machine a second time; search and every "attach a folder" link open Environment at that row.
- [ ] AC-05: The design report compares the model with Claude Code's projects and environments, says where the app-managed workspace lives, and proposes a move to a Persi folder that loses no data or session and keeps old paths working; nothing moves before Anton approves it.

## Approach

Pure matcher `apps/server/src/project/sharedRepositories.ts` (own found repositories vs other projects' last cached repository lists from `ProjectRepositoryDiscovery`; never-read or stale lists are read in the background, one at a time), wired into `ProjectWorkspaceService` snapshot and appended by `projectEnvironmentContext`. Any failure yields no paragraph. The web move is layout only: `ProjectWorkspaceSettings.tsx` renders the same `ProjectFolderChange` block in the Environment tab.

## Decisions

### Asked
- D-01 Read-only related projects (owner-set per project; memory and Library only; never the personal assistant, transcripts, instructions or secrets) → recommended yes; owner: pending
- D-02 DCFC as its own context project, existing DCFC facts moved with pointers left → recommended yes after D-01 ships; owner: pending
- D-06 Persi data folder (data migration): A keep `~/.specwithcode` as the hidden data root and add a visible `~/Persi` for files people open (app-managed project workspaces), moved by the app with a link left at the old path; B rename the whole root to `~/.persi` at startup before the database opens; C keep everything as is → recommended A; owner: **A** (decision card, December 8, 2026). Built in increment 1729-persi-visible-workspaces.

### Defaulted (change any before sw-do)
- D-03 Facts about a shared repository's code live in that repository (`AGENTS.md`, `docs/`), not in project memory (reversible working rule).
- D-04 Shared means same machine only; other machines' projects are not probed for this line (no network per thread start).
- D-05 "Where it runs" lives in the Environment tab (Anton, December 8, 2026: compare with Claude Code, which keeps folders in environments). The folder stays per machine inside it, because one project runs on several machines with a different folder or none on each. Reverses the direction of 1657 D-04 and 1700, which kept it in General.

### Open
- none

## Tasks

### T-01 Design report with model and diagram
- AC: AC-01 | Files: .specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md | Test: test -s .specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md

### T-02 Shared repositories in the environment section
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/sharedRepositories.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/sharedRepositories.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectEnvironmentContext.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/project/sharedRepositories.test.ts src/project/ProjectWorkspaceService

### T-03 Where it runs in the Environment tab
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectEnvironment.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/AttachFolderEmptyState.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/studio/ProjectWorkspaceSettings.test.tsx src/components/studio/AttachFolderEmptyState.test.tsx src/components/studio/ProjectWorkspace.threads.test.tsx

### T-04 Claude Code comparison and Persi folder proposal
- AC: AC-05 | Files: .specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md | Test: grep -q "Persi folder" .specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md
