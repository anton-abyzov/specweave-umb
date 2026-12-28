# Writers under the project folder (AC-03)

Every server path that creates folders or files under a project's stored folder, and what it does while that folder is missing. Paths are under `repositories/anton-abyzov/specwithcode/apps/server/src/`. Read at the branch `2033-missing-project-folder-keeps-working`.

## Changed in this increment

| Writer | Before | Now |
|---|---|---|
| Editor save, `workspace/WorkspaceFileSystem.ts` `writeFile` | `mkdir -p` recreated a deleted root | Refuses before the mkdir with `MissingWorkspaceFolderError`; test "does not make a deleted project folder again by saving into it" |
| Turn folder, `orchestration-v2/RuntimePolicy.ts` | Stored root passed to the provider | App-managed folder; the stored path is only read (`project/ProjectRunFolder.ts`) |
| Narrow conversation writes, `RuntimePolicy.ts` `noShell.writableRoot` | Stored root | App-managed folder, also for a conversation bound to another checkout |
| Worktree recreate, `orchestration-v2/ProviderTurnStartService.ts` | `git worktree add` under the root | Skipped when the target is inside the absent root |
| Skill links, `ProviderTurnStartService.ts` | Linked into the turn folder | Skipped while the folder is missing |
| Root launch and setup scripts, `orchestration-v2/ThreadLaunchService.ts` | Dead path as cwd | App-managed folder, setup skipped |
| Worktree launch and worktree tools, `ThreadLaunchService.ts`, `mcp/WorktreeMcpService.ts`, `mcp/toolkits/worktree/handlers.ts` | git run in the dead folder | Refused before a thread or worktree exists |
| Routine check command, `scheduledTasks/ScheduledTaskService.ts` | `/bin/sh` with the dead root | Deferred with the reason, not run |

## Already refused a missing root (unchanged, re-read)

Each checks that the root exists before its mkdir, so it fails instead of creating the path.

| Writer | mkdir | Guard |
|---|---|---|
| Reports | `project/ThreadReports.ts:332` | `:736`, `:324` |
| Sheets | `project/OfficeArtifacts.ts:84`, `:155` | `:76-82` |
| Whiteboards | `project/WhiteboardArtifacts.ts:209` | `:202-208` |
| Forms | `project/FormArtifacts.ts:238` | `:231-237` |
| Documents | `mcp/toolkits/office/document.ts:203` | `:197` |
| Office editor saves | `workspace/WorkspaceFileSystem.ts:859` | `:840` |
| Library | `project/ProjectLibrary.ts:703` | `:687` |
| Designs | `design/DesignStore.ts:192` | `:178` |
| Snapshot copy | `artifactSnapshots/SnapshotService.ts:194` | `:429` |
| Repository prepare | `project/ProjectEnvironmentService.ts:323` | `:289` |
| Repository sync | `project/ProjectRepositoryPresence.ts:307` | `:238` |
| SpecWeave init | `project/SpecweaveSetup.ts` | `:276` |

Line numbers in this table are from the base commit `2d850c3c7`.

## Creates a folder only when asked

`workspace/WorkspacePaths.ts:161-162` makes a folder only with an explicit `createIfMissing` (new project, relink). Project updates do not pass it.

## Not under the project folder

Declared clones go to the app folder (`project/DeclaredRepositories.ts:300,440`). Launch bindings go to the user's home (`project/ThreadIncrementProgress.ts:1164-1178`).

## Known limits

- A worktree recorded by its real path, inside a project folder stored through a link, is compared by path text. The recreate guard can miss it when the spellings differ (review finding, low).
- Clone again is a person's action and writes at the stored path. It is offered only for a deleted folder with a saved repository URL and an existing parent, and never under `/Volumes`, `/mnt`, `/media` or `/run/media`.
