# Resolve project repositories on each machine

## Problem

The linux-mini project points to the SpecWeave CLI checkout inside the umbrella. Its saved environment lists zero repositories. The coordinator's note names the app using an umbrella-relative path. The worktree resolver accepts a saved repository ID or resolves a path against the local project root. It consequently looks inside the CLI checkout for the app. A bare ID is also treated as a relative path when there is no matching saved ID.

## Scope

Use a project-owned repository declaration shared across linked machines. Give each declaration a stable ID and canonical origin. Keep checkout paths and authorization local. A note containing an origin is evidence for discovery and does not grant file access.

## Acceptance Criteria

- [ ] AC-01 The same ID resolves on two linked machines with different project roots. Both thread launch and add-repository use the destination machine's resolver.
- [ ] AC-02 The resolver uses an existing approved checkout with the declared origin. Multiple matching checkouts remain distinct and use an explicit binding or a managed copy.
- [ ] AC-03 If no eligible checkout exists, the app clones the declared origin into a managed project folder with existing credentials. Concurrent attempts converge on one complete checkout. A failed clone can be retried.
- [ ] AC-04 A mismatched origin, an unapproved outside path or a conflicting existing folder cannot be adopted or overwritten.
- [ ] AC-05 A project whose registered folder is reached through a link (a linked home or parent folder, or a folder moved with a link left behind) keeps running. With nothing approved beyond the folder itself (no extra folders, no saved repositories) the turn follows the link, as a thread in the project folder already does. With approved folders or saved repositories, the turn follows the link only when a saved repository is found at the same place really inside the new folder with its saved remote; otherwise today's refusal stays. Saved approvals are checked again and never widened, and the registration is not rewritten from a turn.
- [ ] AC-06 No path in this flow ends by asking the owner to register, add or move a folder when the declared origin can be resolved or cloned; a refusal names the reason (mismatched origin, conflicting folder, no credentials).

## Approach

Resolve ID to declaration first, then resolve or create a machine-local binding. Verify canonical origin before attaching the worktree. Reuse the app's source control service and checks for an existing checkout. Do not scan parent directories.

The linked-folder case (linux-mini, December 8, 2026): the project folder there has always been reached through a linked parent folder. Turns ran until a repository was added to the thread; that wrote the thread folder's manifest, which switched on the folder check in `ProjectEnvironmentRuntime.ts`, and every later turn failed with `folder_changed` ("Move the project to its new folder in project settings"). So this increment's own automatic add would break the next turn on every project attached through a link. The project's repository identity is read from the live folder, through the link, so it cannot vouch for the link; the two rules in AC-05 rest on what was approved instead. Changing a project's folder stays with `ProjectFolderService`.

Declarations are the project's `repositories.md` note, which already travels to every linked copy with each repository's path, remote and key, plus the clones in the folder. An entry is matched by path, by `owner/name` or key, or by bare name when only one repository has it. Resolution order: the project folder's own repository, a saved environment repository with that origin, a clone in the folder, then a managed clone under the app's data folder (`project-repositories/`), never at the coordinator's relative path, which on a deeper root would nest it in another checkout. No binding is saved in the environment settings.

## Tasks

### T-01 Resolve approved declarations consistently

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/DeclaredRepositories.ts (new), worktreeSetGit.ts, ThreadLaunchService.ts, ThreadRepositories.ts, WorktreeMcpService.ts and layer wiring | Test: differing roots, explicit bindings and duplicate origins.

### T-02 Prepare missing checkouts

- AC: AC-03, AC-04 | Files: source control and worktree resolver tests | Test: retries, concurrent requests, mismatched origin and outside paths.

### T-03 Keep a project attached through a link running

- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentPaths.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentService.ts and their tests | Test: a project attached through a linked parent with nothing else approved gets a repository added to a thread and the next turn starts; with saved repositories the link is followed only on the saved-repository proof; extra folders are not widened.
