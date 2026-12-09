# App-managed project workspaces move to a visible Persi folder

## Problem

A project with no folder runs in an app-managed workspace at `~/.specwithcode/project-workspaces/<project id>` (`apps/server/src/project/ProjectRuntimeRoot.ts:43`). That folder is hidden, so the documents, sheets and designs the app makes for such a project are hard to find. On December 8, 2026 Anton chose option A on the 1721 D-06 decision card: keep `~/.specwithcode` as the hidden data root and move only these workspaces to a visible `~/Persi`, done by the app, with a link left at each old path. Evidence: `.specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md` ("Persi folder").

## Scope

In: the installed app's managed-workspace root becomes `~/Persi/Projects`; a startup move of existing workspaces with a link at each old path; Claude transcripts follow the new folder; both roots recognized everywhere the old one was. Out: the database, worktrees, caches and every other `~/.specwithcode` file (never move); friendly folder names (folder name stays the project id); deleting workspaces; test, dev and scratch data folders (they keep `<data folder>/project-workspaces`).

## Acceptance Criteria

- [ ] AC-01: With the installed data folder (`~/.specwithcode`), a project with no folder runs in `~/Persi/Projects/<id>`; any other data folder keeps `<data folder>/project-workspaces/<id>`, and `SPECWITHCODE_MANAGED_WORKSPACES_DIR` overrides both for checks.
- [ ] AC-02: At server start, each real folder in the old root moves to the new root by rename and leaves a link at the old path; running it again changes nothing; an existing target or a link is never overwritten or merged; a rename that cannot happen (another disk, permission) leaves the data in place and links the new path to it, so nothing is lost and both paths open the same files.
- [ ] AC-03: After the move, a Claude thread of that project continues with its history: its transcript is copied to the new folder's Claude project folder, and cached agent processes still in the old folder are released.
- [ ] AC-04: The old and new roots are both treated as app-managed: attaching either (or a folder inside it) as a project folder is refused, and a client that echoes either path back for a folderless project is accepted.
- [ ] AC-05: No agent or script moves M5's live folders by hand; the move happens only when the released app starts.

## Approach

`ProjectRuntimeRoot.ts`: `managedWorkspacesRoot(baseDir)` (override env, else `~/Persi/Projects` when `baseDir` resolves to `~/.specwithcode`, else `<baseDir>/project-workspaces`) and `legacyManagedWorkspacesRoot(baseDir)`; `managedProjectWorkspace` keeps its signature so its call sites do not change. `namesFolderlessProject` and `isInsideManagedProjectWorkspaces` accept both roots. New `ManagedWorkspaceMove.ts`: the idempotent rename-and-link move (junction on Windows), returning which projects moved. `ProjectFolderChange.ts` exposes `relocateManagedWorkspace(projectId, cwd)` reusing `relocateSessions`. A startup step runs the move, then relocates moved projects' Claude transcripts. Risk: a provider other than Claude that keys history by folder; Codex keys by session id. Rejected: moving the whole data root (option B) and keeping the link as the working path (Claude would key history by the resolved path anyway).

## Decisions

### Asked
- D-01 Where app-managed workspaces live → visible `~/Persi`, moved by the app with links at the old paths (Anton, 1721 D-06 card, December 8, 2026: "A: add visible ~/Persi")
### Defaulted (change any before sw-do)
- D-02 Path is `~/Persi/Projects/<project id>`: a `Projects` folder leaves room for later visible folders (reports) and the id keeps names unique.
- D-03 Only the installed data folder moves; tests, dev servers with an explicit data folder and scratch checks keep the old layout unless the override env is set.
### Open
- none

## Tasks

### T-01 Managed-workspace root and both-roots checks
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRuntimeRoot.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRuntimeRoot.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/project/ProjectRuntimeRoot.test.ts src/project/ProjectFolderChange

### T-02 Startup move with links and transcript relocation
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedWorkspaceMove.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedWorkspaceMove.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/project/ManagedWorkspaceMove.test.ts
