# Worktrees only for real building work

## Problem

With the project's Use worktrees switch on, every `studio_thread_launch` that names no workspace gets a new worktree. `projectLaunchWorkspace` (`apps/server/src/mcp/toolkits/project/handlers.ts`) returns a worktree for a single-repo project (`launchWorkspaceDefault`), an empty thread folder for an umbrella of separate clones, and a worktree set for any increment, whatever the task is.

So a question, a review, a promo video, a social post or a one-file docs fix each cost a checkout, and an install when tests run. Anton approved on November 14, 2026 that simple tasks skip the worktree (`decision_use_worktrees_placement.md`) and listed the "Agent decides" default as a product follow-up. On December 17, 2026 he asked again: create worktrees only for real building work, not promotion, video, social posts or simple changes.

Routines have the same gap: `scheduledTaskWorkspaceStrategy` (`apps/server/src/mcp/OrchestratorMcpService.ts`) gives every run of an unbound routine a fresh worktree in a single-repo project.

## Scope

In:

- One pure selector, `launchPlacement`, in `apps/server/src/mcp/toolkits/project/launchWorkspace.ts`, that decides root or worktree for a launch that names no workspace, from structured signals only.
- `projectLaunchWorkspace` uses it for local `studio_thread_launch` (and so for a remote launch, which runs the same handler on the destination machine with `increment` and `taskClass` forwarded).
- Routines created over MCP start in the project folder.
- The launch notice for a root pick says why and how to move to a worktree.
- Tool and parameter descriptions that tell callers what the default is.
- Tests of the selector and of the handler.

Out:

- Composer launches. The person's "Current checkout" / "Use worktree" choice is explicit and stays as it is.
- `delegate_task` and `create_threads`: they share the parent's checkout today (an existing binding) and do not change.
- Removing existing worktrees (M5 owns that cleanup).
- Classifying the message text by keywords. The repository picker already rejected bare-word matching (increment 1323), and words like "video" or "docs" appear in building tasks too.

## Acceptance Criteria

- [ ] AC-01: With Use worktrees on, a `studio_thread_launch` that names no workspace starts in the project folder (`{type:"root"}`) unless a building signal applies: `increment: "none"`, no increment and no other signal, a `taskClass` of review, research, summary, translation, transcript, animation-draft or animation-final, or an existing increment whose kind is marketing, social-post, owner-task or release.
- [ ] AC-02: It gets today's worktree (single worktree, empty thread folder, or increment worktree set, as before) when the launch passes `increment: "new"`, or names an open or inherited increment whose kind is feature or fix (or has no kind metadata, which reads as feature), unless its task class is review, research or summary, which only read.
- [ ] AC-03: An edit-capable launch that would start in the project folder gets a worktree instead when another thread of the same project, other than its coordinator, has a run going or queued in the project folder (no worktree) on this machine. Read-only task classes (review, research, summary) still start in the project folder.
- [ ] AC-04: An explicit `workspaceStrategy` (root, worktree or existing worktree) is honored as before, and with Use worktrees off every launch starts in the project folder as before.
- [ ] AC-05: A root pick made by the selector carries a notice, in the launcher's `workspaceNotice` and the thread's first message, that names the reason and says how to get a worktree if the work grows into a feature, many files, or a long-lived pull request: `studio_worktree_handoff`, or in a folder of separate clones (which may not be a Git repository) a relaunch with `increment: "new"` or an explicit worktree.
- [ ] AC-06: A routine created or updated over MCP without a bound thread starts each run in the project folder; an existing routine keeps the strategy it was saved with.
- [ ] AC-07: The project context line every thread reads, the `studio_thread_launch` description and its `workspaceStrategy` hint say that the project folder is the default and that `increment: "new"`, a feature or fix increment or an explicit worktree strategy gets a worktree, within the tool-text size ceiling (`scripts/prompt-size.baseline.json`).

## Approach

1. `launchWorkspace.ts`: add `launchPlacement({ incrementRef, incrementKind, taskClass, rootBusy })` returning `{ placement: "root" | "worktree", reason }`, plus `ROOT_PLACEMENT_NOTICE(reason)`. Order: `"new"` → worktree; review/research/summary → root; a resolved increment → its kind (`boardWorkKind`), feature/fix → worktree, others → root; `"none"` → root; read-only task class → root; else root. A root pick for an edit-capable launch turns into a worktree when `rootBusy`.
2. `handlers.ts` `projectLaunchWorkspace`: take the raw `increment` ref, the resolved increment's kind, `taskClass`, and a `rootBusy` read from `listProjectThreads` shells (`worktreePath === null`, `activeRunId !== null`, not the caller). Ask the selector after the switch check, before the worktree-set and separate-clones branches.
3. Read the increment kind (`readIncrementKind` in `launchWorkspace.ts`) from `metadata.json` (`kind`, `category`, `type`, `tags`, never the title) through `boardWorkKind`.
4. `OrchestratorMcpService.ts`: `scheduledTaskWorkspaceStrategy` returns root for unbound routines.
5. Descriptions in `tools.ts` (tool text and `workspaceStrategy` hint), kept under the `tools:project` size ceiling; the shared `increment` hint stays as it is.

Rejected: keyword classification of the message (misfires, see Out); a worktree for every `taskClass: "code"` launch (most small fixes come through with it).

Risk: a building task launched with no increment now starts in the project folder. The notice tells the thread to hand itself off, and CORE rules already require an increment for feature work.

## Decisions

### Asked
- D-01 Which tasks get a worktree → new features, broad changes, overlapping parallel edits in one repo, long-lived PRs; root for everything else (Anton, December 17, 2026, relayed by the coordinator).
### Defaulted (change any before sw-do)
- D-02 Signals are structured only (increment ref, increment kind, taskClass, busy project folder); no message keywords.
- D-03 Increment kind fix gets a worktree (a planned fix is code work); release gets root (ops).
- D-04 Routines start in the project folder; existing saved routines keep their strategy.
- D-05 A busy project folder means a run going or queued in the project folder on this machine, by any thread but the project's coordinator (it runs there and only routes work). Truly simultaneous launches can still both pick the folder (check then act, no reservation); accepted as a proof limit.
- D-07 Read-only task classes (review, research, summary) start in the project folder even for a feature or fix increment; only `increment: "new"` overrides (round 1 review, medium).
- D-08 A remote launch forwards `taskClass` with `increment`, so the destination machine places the thread by the same rules (round 1 review, high).
- D-06 An increment's kind comes from `metadata.json` `kind`, `category`, `type` and `tags` only; titles and folder names never count (review finding).
### Open
- none

## Tasks

### T-01 Placement selector and notice
- AC: AC-01, AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/launchWorkspace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts

### T-02 Wire studio_thread_launch to the selector
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts

### T-03 Routines start in the project folder
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.routineWorkspace.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/OrchestratorMcpService.routineWorkspace.test.ts

### T-05 Review fixes: remote task class, run machine, read-only classes
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/remoteLaunch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/launchWorkspace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/RemoteWorkers.test.ts apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts

### T-04 Descriptions and server typecheck
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectEnvironmentContext.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectEnvironmentContext.test.ts | Test: node node_modules/typescript/bin/tsc --noEmit --project apps/server/tsconfig.json

## Closure

Closed past the verify gate on Anton's decision (December 18, 2026, decision card). Merged as anton-abyzov/persi#1780 (squash `5dabcf741`) after CI 18 pass, 0 fail on `6a3055d1d`. Gemini 4 Neon on Antigravity review: Verdict: ship (round 2); every finding fixed. Local verify fails only in unrelated suites: the linux-mini checks copy under `~/.specwithcode` hits the file guard (`EACCES`, "Credential and app state files are protected."), and the same tests fail on the pre-PR commit `8e86c4c30`.
