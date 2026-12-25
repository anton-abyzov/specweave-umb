# A missing project folder never stops a project

## Problem

On December 24, 2026 on m4 the project AI Resets stopped answering. Its folder `/Users/antonabyzov/Projects/github/ai-reset` is a symlink onto the external drive "SanDisk APFS". With the drive away:

- The project coordinator refused every message: "The coordinator did not answer. This thread's workspace folder no longer exists or is not a directory ... Restore the folder at this path before retrying; switching models will fail the same way."
- The hourly routine thread failed with "Thread folder is missing" and offered only "Resolve thread".
- After 3 such failures the failure breaker refused every later hourly run without ever checking the folder again, and each refusal was saved as another failed run.
- The banner "Project folder ... is missing on m4" offered only Relink.

The owner's decision, December 24, 2026: "We must never face such a problem because the project folder is not mandatory." A project with no folder already runs in an app-managed folder (1645, 1730). A project whose folder is missing does not.

Evidence at `origin/main` `2d850c3c7` of `repositories/anton-abyzov/specwithcode` (paths under `apps/server/src/`):

- `orchestration-v2/RuntimePolicy.ts:196-210` uses a non-null `workspaceRoot` as the turn folder with no check.
- `orchestration-v2/ProviderSessionManager.ts:2465-2477` stats it and raises `ProviderWorkspaceMissingError` (`provider/Errors.ts:47-57`).
- `orchestration-v2/ProviderTurnStartService.ts:708-714,1008-1050` recreates only threads with a worktree path and a branch; a root thread settles as `workspace_missing`, not retryable, and `orchestration-v2/ProviderFailure.ts:59-63` holds its queue.
- `project/ProjectEnvironmentRuntime.ts:202-251` is a second gate: with saved folders or repositories it rejects a missing root (`project/ProjectEnvironmentPaths.ts:286-292`), even for a thread in a healthy worktree.
- `orchestration-v2/RunFailureBreaker.ts:13,48-62` counts trailing failed runs by status only; `orchestration-v2/Orchestrator.ts:6255-6266` and `:2211` refuse at dispatch; `scheduledTasks/ScheduledTaskService.ts:1463-1495` records the refusal as a failed run.
- `workspace/WorkspaceFileSystem.ts:891` creates a deleted root on an editor save.
- Web: `apps/web/src/components/studio/ProjectFolderHealthNotice.tsx`, `apps/web/src/components/studio/CoordinatorFailureCard.tsx:122`, `apps/web/src/components/chat/useWorkspaceMissingRecovery.ts:104-141`.

Investigation: `.specweave/reports/threads/2026-12-22-thread-folder-missing-ai-resets-33b445-4674bd.md`. Code maps and three design proposals for this increment: `~/.specwithcode/m4/scratch/2026-12-24-2033-missing-folder/`.

## Scope

In: the server run-folder decision for root threads and coordinators, the environment gate, live-session and Claude transcript handling when the folder flips, the agent note, launches, routine checks, the failure breaker and held queues, the editor-save guard, the project banner, the coordinator failure card, the thread error banner, the runbook.

Out: any schema or data migration; rewriting `workspaceRoot`; cloning or creating anything at a dangling link or on an absent drive; moving files made in the app folder back into the returned folder; persisting a project's origin; converting a missing-folder project to folderless; recreating a worktree whose owning repository is gone; `runtimeRootOf` and `ensureProjectRuntimeRoot` falling back (see Approach); the AI Resets project, its folder, symlink and routine on m4 (another thread repairs them).

## Acceptance Criteria

- [ ] AC-01: A coordinator turn in a project whose folder is missing (deleted, a dangling symlink, or a path on an absent drive) completes, for a project with and without saved folders or repositories, and for a coordinator thread that already existed
- [ ] AC-02: A root thread and a routine in that project run in the app-managed folder, and each turn tells the agent the project folder path, why it is unavailable (link target or first absent path), where it runs now, and that repository files are not there and must not be recreated or cloned there
- [ ] AC-03: Nothing is created or written at the missing path or its link target by a turn, a routine tick, a launch or an editor save; after the folder returns, the next turn of the same thread runs in it with its conversation intact, with no action by the user
- [ ] AC-04: A folder the server cannot read (permission denied, I/O error) does not fall back; the failure names that cause
- [ ] AC-05: A thread in its own worktree keeps running when the project folder is missing and its worktree is present; a worktree thread whose folder and owning repository are both gone still stops with `workspace_missing`
- [ ] AC-06: A new worktree launch that needs the missing project folder is refused before a thread is created, naming the path and the way back; a launch in the project folder works; a routine's check command does not run in the app folder and is recorded as deferred, not failed
- [ ] AC-07: Runs that failed with `workspace_missing` do not count toward the failure breaker, so a routine with an existing streak of them runs on its next tick with no migration; three provider failures still pause a thread, with or without folder failures between them
- [ ] AC-08: A queue held by a `workspace_missing` failure is released by itself on the next routine tick once the thread's folder resolves; a person's Stop and a Resolve hold stay
- [ ] AC-09: The project banner says where work runs now, names the link target or the absent drive, offers Relink and Try again, and offers Clone again only when a saved repository URL identifies the project's repository and the parent folder exists; it rechecks by itself while the folder is missing
- [ ] AC-10: The coordinator failure card and the thread error banner for a missing project folder offer Relink and Try again, do not offer Switch model, and recognise failures stored before this release
- [ ] AC-11: Existing projects get all of the above with no manual step and no stored row rewritten
- [ ] AC-12: The UI states of AC-09 and AC-10 are checked headless, with screenshots saved in the increment's `reports/`

## Approach

One opt-in resolver decides the run folder. The strict helpers stay strict.

1. `project/ProjectRunFolder.ts` (new). `inspectProjectFolder(root)` returns `present`, `absent { reason: "deleted" | "dangling_link" | "not_a_folder", linkTarget?, firstMissing? }` or `unreadable { code }`, using `stat`, `lstat` and `readlink`. ENOENT, ENOTDIR and a non-directory are absent. EACCES, EPERM, EIO and ELOOP are unreadable. `resolveRunFolder(baseDir, project)` returns `{ cwd, missingProjectFolder? }`: the stored root when present or unreadable, the app-managed folder (`ensureProjectRuntimeRoot` with a null root) when absent. It checks on every call, with no cache, so a returned folder is used on the next turn. Without `ServerConfig` it returns the stored root, as today.
2. `orchestration-v2/RuntimePolicy.ts`: root threads take the resolver's folder; the policy gains optional `missingProjectFolder` (set for worktree threads too, cwd unchanged); `noShell.writableRoot` uses the resolved folder.
3. `project/ProjectEnvironmentRuntime.ts` (and the matching branch in `ProjectEnvironmentPaths.ts`): when the root is absent, branch before the root checks. Validate additional folders and repositories saved outside the root on their own; grant nothing derived from the root; never re-home `.studio-repositories` into the app folder; skip the `folder_changed` and protected-folder checks for the app folder only.
4. Raw `worktreePath ?? workspaceRoot` sites use the resolver: `project/ProjectCoordinatorService.ts:334`, `orchestration-v2/ProviderFallbackWorker.ts:2118`, `orchestration-v2/AdvisorFallback.ts:107`, `orchestration-v2/MachineLimitHandoff.ts:500,644`, `mcp/OrchestratorMcpService.ts:3013`, `orchestration-v2/ThreadLaunchService.ts:448`. Each is read first; one that only compares or labels may stay, with a note.
5. `orchestration-v2/ProviderSessionManager.ts`: the live session entry stores the missing-folder state it was opened with. A change of that state (not a raw cwd comparison, so symlinked roots and managed link-backs are untouched) releases an idle non-shared session and reopens; a session with a running turn keeps its folder for that turn. Before reopening a Claude session in another folder, its transcript is copied with the existing relocation (`project/ProjectFolderChange.ts` `relocateSessions`, `provider/Drivers/ClaudeTranscriptTransfer.ts`); the newest copy wins so turns made during the outage survive the return trip. The cross-folder resume failure is confirmed with a scratch transcript before this is built.
6. Agent note: `project/ProjectContextRuntime.ts` and `project/projectEnvironmentContext.ts` add a `missingFolder` line beside `noFolder` on every turn while the state is set, bypassing the bare-project early return.
7. Launch and checks: `ThreadLaunchService` root launches use the resolver and skip setup scripts; a worktree launch that needs the missing root is refused before the thread exists (never converted to a root thread, which would edit the main checkout when the folder returns). `ScheduledTaskService` records a routine check as deferred with the reason instead of running it in the app folder.
8. Breaker: `RunFailureBreaker.trailingFailedRuns` receives the error items and skips runs whose failure code is `workspace_missing` without resetting the streak; both `Orchestrator` call sites pass them. `workspace_branch_missing` still counts. Before `routineInFlight`, `ScheduledTaskService` releases a queue held only by a `workspace_missing` failure when the thread's folder resolves, with no breaker consent and never over a Stop or Resolve hold.
9. Writers: `WorkspaceFileSystem.writeFile` refuses before its recursive mkdir when the workspace folder is not a directory. Every other writer in the consumer map already checks the root first; each is re-read and pinned by a test or a note in `reports/writers.md`.
10. Errors and UI: `ProviderWorkspaceMissingError` copy names the link target or first absent path and no longer says "restore the folder" for a project root. `ProjectFolderCheck` gains optional `missing { reason, linkTarget, firstMissing, runFolder, cloneUrl }`. `ProjectFolderHealthNotice` shows it with Relink, Try again and Clone again, and polls while missing. `CoordinatorFailureCard` and the thread banner key on the failure code and also match the stored legacy sentence.
11. `docs/operations/missing-thread-folder.md`: project folders, links to external drives, routines and the breaker.

Rejected: falling back inside `runtimeRootOf` or `ensureProjectRuntimeRoot` (about 20 callers would silently re-home, among them repository clones into the app folder and plan verification in an empty folder); converting the project to folderless (a drive is away only for a while, and it is a data change); retrying the turn until the folder returns (the coordinator would still not answer); creating the folder at the stored path (it would hide a returning drive or shadow the repository).

Risks: Claude context across a folder flip (item 5, tested both ways); an agent reporting success from an empty folder (the note, deferred checks, refused worktree launches, and the banner naming the run folder); files made during the outage stay in the app folder (named in the banner, never merged silently); a worktree whose owner is gone fails every tick without the breaker stopping it (each tick starts no provider; kept as a failed run so it stays visible).

## Decisions

### Asked
- none (the brief fixes the rule: a missing project folder never stops a project; design left to this thread; no migration)

### Defaulted (change any before sw-do)
- D-01 Opt-in resolver, strict helpers unchanged (see Rejected).
- D-02 Team rules (changed after review round 1): rules are read for the stored project folder, not the app folder. A folder that is not there keeps the last rules read for it. On a machine whose owner set zones, a missing folder with no earlier reading is held with the reason, since its remotes cannot be matched to a zone; a machine without zones runs the turn. This is the one case where a missing folder still stops a turn, and only where an administrator's zones could not otherwise be enforced.
- D-03 Reports, designs, sheets and Library keep refusing while the folder is missing, with the missing-folder reason; only the turn folder falls back. Saving a thread report to the app folder is the one opt-in.
- D-04 Clone again shows only with a saved repository URL for the root and an existing parent folder, never for a dangling link or absent drive.
- D-05 A drive that returns between dispatch and turn start costs that run its checkpoint diff; the choice is not pinned per run.

### Open
- none

## Tasks

### T-01 Run-folder resolver
- AC: AC-02, AC-03, AC-04, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRunFolder.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRunFolder.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectRunFolder.test.ts

### T-02 Turn folder, environment gate and raw root sites
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.folderless.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderAdapter.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentPaths.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectCoordinatorService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectCoordinatorService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/MachineLimitHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/RuntimePolicy.folderless.test.ts apps/server/src/project/ProjectEnvironmentRuntime.test.ts apps/server/src/project/ProjectCoordinatorService.test.ts

### T-03 Sessions and Claude transcript across a folder flip
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderSessionManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderSessionManager.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/ClaudeTranscriptTransfer.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/ClaudeTranscriptTransfer.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Errors.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderSessionManager.test.ts apps/server/src/provider/Drivers/ClaudeTranscriptTransfer.test.ts

### T-04 Agent note
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectEnvironmentContext.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectEnvironmentContext.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/projectEnvironmentContext.test.ts

### T-05 Turn start, launch, routine checks and the save guard
- AC: AC-01, AC-03, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/WorkspaceFileSystem.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/WorkspaceFileSystem.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts apps/server/src/orchestration-v2/ThreadLaunchService.test.ts apps/server/src/workspace/WorkspaceFileSystem.test.ts

### T-06 Breaker and routines recover by themselves
- AC: AC-06, AC-07, AC-08, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RunFailureBreaker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RunFailureBreaker.dispatch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/RunFailureBreaker.dispatch.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts

### T-07 Banner, coordinator card and thread banner
- AC: AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectFolderHealthNotice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorFailureCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/coordinatorFailure.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/useWorkspaceMissingRecovery.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/WorkspaceMissingRecovery.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/orchestrationV2ThreadError.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/coordinatorFailure.test.ts apps/server/src/project/ProjectFolderChange.test.ts

### T-08 Headless UI check, writers note and runbook
- AC: AC-03, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/missing-folder-check.mjs, repositories/anton-abyzov/specwithcode/docs/operations/missing-thread-folder.md, .specweave/increments/2033-missing-project-folder-keeps-working/reports/writers.md, .specweave/increments/2033-missing-project-folder-keeps-working/reports/missing-folder-banner.png | Test: node apps/web/tests/project-workspace/missing-folder-check.mjs

### T-09 Review, merge, urgent release and released-build check on m4
- AC: AC-01, AC-07, AC-11 | Files: .specweave/increments/2033-missing-project-folder-keeps-working/reports/release-check.md | Test: a disposable project on m4 whose folder is a dangling symlink under `~/.specwithcode/m4/scratch/` gets a coordinator answer on the released build
