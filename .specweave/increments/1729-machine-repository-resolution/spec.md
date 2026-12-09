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
- [ ] AC-05 A registered project folder whose path now resolves elsewhere (a symlink, or a folder that was moved and linked from the old path) is followed when the place it leads to is the same repository: a git checkout whose canonical origin equals the origin known for the project folder. The app repairs the registration itself and the turn runs; the owner is not asked to move the project in settings. A target with a different, missing or unknown origin still fails with today's message, and approved extra folders are checked again under the new root and never widened.
- [ ] AC-06 No path in this flow ends by asking the owner to register, add or move a folder when the declared origin can be resolved or cloned; a refusal names the reason (mismatched origin, conflicting folder, no credentials).

## Approach

Resolve ID to declaration first, then resolve or create a machine-local binding. Verify canonical origin before attaching the worktree. Reuse the app's source control service and checks for an existing checkout. Do not scan parent directories.

The moved-folder case (linux-mini, December 8, 2026): `/home/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specweave` began to resolve to `/srv/work/github/...` and every turn failed with `folder_changed` ("Move the project to its new folder in project settings"). `ProjectEnvironmentRuntime.ts` deliberately never follows a moved folder, because the approval was given for the old place. The proof that allows following it is repository identity, not the path: the resolved target must be its own git checkout with the same canonical origin (`owner/name` on the same host) that the app already knows for this project folder. Without a known origin, or for a folder that is not a repository, the refusal stays.

## Tasks

### T-01 Resolve approved declarations consistently

- AC: AC-01, AC-02 | Files: worktreeSetGit.ts and ThreadLaunchService.ts | Test: differing roots, explicit bindings and duplicate origins.

### T-02 Prepare missing checkouts

- AC: AC-03, AC-04 | Files: source control and worktree resolver tests | Test: retries, concurrent requests, mismatched origin and outside paths.

### T-03 Follow a project folder that moved when it is the same repository

- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentPaths.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentService.ts and their tests | Test: symlinked root with the same origin runs and repairs; symlinked root with another origin, with no origin and a non-repository target still fail; extra folders are not widened.
