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

## Approach

Resolve ID to declaration first, then resolve or create a machine-local binding. Verify canonical origin before attaching the worktree. Reuse the app's source control service and checks for an existing checkout. Do not scan parent directories.

## Tasks

### T-01 Resolve approved declarations consistently

- AC: AC-01, AC-02 | Files: worktreeSetGit.ts and ThreadLaunchService.ts | Test: differing roots, explicit bindings and duplicate origins.

### T-02 Prepare missing checkouts

- AC: AC-03, AC-04 | Files: source control and worktree resolver tests | Test: retries, concurrent requests, mismatched origin and outside paths.
