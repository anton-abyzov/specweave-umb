# Prevent missing-worktree thread trap

## Problem

On December 20, 2026 thread `1258 migrate probe` (`mcp:02d6624f-d626-46fa-85e8-80fb1f8f3ec4`) on m1 failed every send with `workspace-branch-missing`: "This thread's folder ... was deleted outside Persi, and its branch `specweave-studio/acc47006` no longer exists, so Persi can't restore it." Both claims are false and the thread could not be continued.

Evidence (m1, repo at `b48165a1b`):

1. A thread binding stores only `worktreePath` and `branch` (`packages/contracts/src/orchestrationV2.ts:496-497`). The repository that owns the worktree is not recorded anywhere for a single worktree.
2. On November 28, 2026 the project folder was changed from `/Users/antonabyzov/swc-projects/specweave` to `/Users/antonabyzov/Projects/github/specweave-umb` (`ProjectFolderChange.change`, keep=true). Threads in their own managed worktree are left as they are, with no record of the old repository (`apps/server/src/project/ProjectFolderChange.ts:441-460`, `:867-887`).
3. The folder was removed on December 5, 2026 with `git worktree remove`. The branch still exists in the old clone with 0 unique commits. The sibling thread `1258 move runner` had its folder removed by Persi's own cleanup on November 19, 2026 and sits in the same trap.
4. At the next send `restoreMissingWorktree` searched only the current project folder and a folder guessed by name next to it (`apps/server/src/orchestration-v2/ThreadWorkspaceRestore.ts:121-169`). The former project folder was never tried.
5. The name guess (`/Users/antonabyzov/Projects/github/specweave`, a different clone) made `ownedFolder` true (`ThreadWorkspaceRestore.ts:266-270`), so the run settled at once as non-retryable `workspace-branch-missing` (`apps/server/src/orchestration-v2/ProviderTurnStartService.ts:753-777`) with a hard-coded message (`:175-186`).
6. The thread never started a run, so nothing could have been lost by starting it on a fresh folder, yet it was bricked.

So Persi's own cleanup followed by Persi's own project folder change leaves an open thread unrecoverable, and the message blames the user.

## Scope

In:

- A durable owner record for every managed single worktree, written when Persi creates it, before Persi's cleanup removes it, and when the project folder changes.
- Restore that reads the owner record first, then also tries the project's former folders, and decides "the branch was deleted" only from a repository known to own the folder.
- A truthful message for both restore paths (turn start and the Recreate action).
- Automatic fresh start for a thread that never started a run when its branch cannot be found anywhere.
- A server test that "Use the project folder" works after a `workspace-branch-missing` failure and the next send starts.

Out:

- Worktree sets (they already carry a manifest with each member's repository).
- The thread card's increment badge wording for a paused increment (`apps/web/src/studio/threadPlanProgress.ts:109-119`) and the title-number match. Reported, not changed.
- New client buttons. Mobile, iOS and Android stay message-only.
- Finding who ran the December 5 removal (not recorded on m1).

## Acceptance Criteria

- [ ] AC-01: When Persi creates a managed single worktree for a thread (launch and received handoff), it writes `.<folder name>.worktree-origin.json` next to the folder with the absolute repository and the branch. The record survives the folder's removal and is deleted when the thread's worktree manifest files are deleted.
- [ ] AC-02: Before Persi's chat-folder cleanup removes a single worktree, and when a project folder change leaves a thread in its own managed worktree, the owner record exists (written from the folder's git registration, or from the previous project folder when the folder is already gone and that folder has the branch). A project folder change never overwrites an existing record. A record naming another repository is replaced only when git itself just proved ownership: the cleanup's reading of the folder's registration, or a worktree add that just succeeded. Only folders under the managed worktrees directory get a record.
- [ ] AC-03: Restore of a missing single worktree tries the recorded repository first. With no record, it also tries each former project folder whose name equals the worktree's parent folder name, after the current project folder. A thread whose folder Persi's cleanup removed and whose project folder then changed gets its folder back on the next send, with its branch, from the original repository.
- [ ] AC-04: `ownedFolder` is true only when a repository that authoritatively owns the folder (owner record, the single repository of sibling checkouts, the current project folder, or a matching former project folder) answers that the branch is missing. A folder next to the project that merely has the same name never makes it true; that case keeps the retryable `workspace-missing` path.
- [ ] AC-05: The `workspace-branch-missing` message and the Recreate action's `branch-missing` message name the repositories that were checked, never say "deleted outside Persi" or that the branch "no longer exists", and give a `git -C <repository> branch <branch> <commit>` hint.
- [ ] AC-06: At turn start, when the branch is found in no repository and the thread never started a run (every other run has no `startedAt`, no provider thread has a native reference, the thread was not forked or handed off with history, and the branch is still a temporary worktree branch), Persi recreates the folder at the same path on a new branch of the same name from the project's default branch, writes the owner record, logs it, and the turn starts. Any thread that fails one of these checks keeps the refusal, and no existing branch or folder is ever deleted or rewritten.
- [ ] AC-07: After a run fails with `workspace-branch-missing`, a `thread.metadata.update` with `worktreePath: null` and the matching `expectedWorktreePath` is accepted, and the next turn start skips the restore and proceeds.

## Approach

1. `apps/server/src/worktreeOrigin.ts` (new, next to `worktreeSet.ts`): `worktreeOriginPath`, `readWorktreeOrigin`, `writeWorktreeOrigin` (atomic, refuses to replace a record that names another repository), `removeWorktreeOrigin`. A separate file, because a non-null `readWorktreeSet` changes behavior in six modules.
2. `ThreadWorkspaceRestore.ts`: `restoreMissingWorktree` takes `formerRoots`; the owner record's repository is tried first and alone decides when present and reachable; `worktreeRepositoryCandidates` inserts basename-matched former roots after the current root; each candidate carries whether it is authoritative, and `ownedFolder` uses only those. Add `recreateOnFreshBranch`. Rewrite the `branch-missing` RPC text.
3. Former roots: a read-only query of the project's past `workspaceRoot` values from the project event history (`project.created` and `project.meta-updated`), wired at both call sites.
4. Writers of the owner record: `ThreadLaunchService.ts` after `createWorktree`, `handoff/HandoffReceiver.ts` where the received worktree is created, `worktreeCleanupRemoval.ts` next to `keepReflog`, `project/ProjectFolderChange.ts` for threads staying in a managed worktree. Removal alongside the set manifest cleanup.
5. `ProviderTurnStartService.ts`: message builder from facts; fresh-start branch inside `checkAndRestore` under the same folder lease.
6. `docs/operations/worktree-cleanup.md`: the owner record and the restore order.

Rejected:

- Reusing `.worktree-set.json` with one member (changes six modules, and set restore has no fallback).
- A schema field on the thread (touches contracts, decider, projection, and does nothing for existing threads).
- Rebinding threads during a folder change (adds worktree I/O and undo paths to a guarded multi-step change).
- Falling back to the project folder automatically (puts the agent in the shared checkout without consent).

Risks: more repositories get `git worktree prune` during restore; a former folder can hold another branch with the same name (limited by the basename gate and by the owner record taking priority); the fresh start runs in the current project folder, which may be a different repository than the launch one (the same place "Use the project folder" leads, and only for a thread with nothing to lose).

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Probe thread → settled with a note, not recreated; it never ran and its branch tip is in `origin/develop` (reversible: reopen the thread).
- D-02 Owner record as a sidecar file plus former folders from history for existing threads → both, per the advisor's review (history alone is not a durable guarantee).
- D-03 Fresh start gate → "no run ever started", stricter than "no run completed". The advisor preferred explicit recovery only; kept automatic because the fresh start deletes nothing, lands where "Use the project folder" already leads, and the request asks that empty threads are not bricked (reversible).
- D-04 Increment 1258 → stays paused; T-05 is blocked on linking m1's project to m4 and T-06 is open.

### Open
- none

## Tasks

### T-01 Owner record module
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/worktreeOrigin.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeOrigin.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/worktreeOrigin.test.ts

### T-02 Restore reads the owner record and former project folders
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadWorkspaceRestore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadWorkspaceRestore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFormerRoots.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFormerRoots.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadWorkspaceRestore.test.ts

### T-03 Write the owner record at launch, handoff, cleanup and folder change
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffReceiver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupRemoval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.ts, and their test files | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectFolderChange.test.ts apps/server/src/worktreeCleanupSweep.test.ts

### T-04 Truthful message and fresh start at turn start
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadWorkspaceRestore.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts

### T-05 Recovery action after a branch-missing failure
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/runtimeLayer.test.ts, web tests that assert the old wording | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts

### T-06 Docs, review, merge and close
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/operations/worktree-cleanup.md | Test: specweave verify 1983-prevent-missing-worktree-trap
