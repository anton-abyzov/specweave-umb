<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=../../../.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode base=b5a60acb7fb7cdbf34d363d03c08753c3e69bfcb head=05351c74cf369ce990b251a8466e94bf2d725db3 at=2026-12-08T22:07:01.565Z -->
Verdict: ship · risk: low · 6 files · 4 findings (0 critical, 0 high, 4 medium)

# Review: 1721 Shared repositories and context (PR #1418, round 2)

Reviewer context: fresh session (Gemini 4 Neon on Gemini CLI, reviewing Claude Opus 5.5)
Reviewed repository: `/Users/anton/.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode`
Reviewed commit: `05351c74cf369ce990b251a8466e94bf2d725db3` (`1721-shared-repos`, diff since round 1 `812b357bd66916d60abf1f03f5141fb7b416c9b6`)
Design report: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md`
Tests run: `cd /Users/anton/.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode/apps/server && npx vp test run src/project/ProjectRepositoryDiscovery.test.ts src/project/sharedRepositories.test.ts src/project/ProjectWorkspaceService src/project/projectEnvironmentContext.test.ts` (6 files, 49 passed)

## Round 1 findings disposition

- **R1-1 [critical]** (`ProjectWorkspaceService.ts:535-540,943-955`, single-repo/root repository excluded from `own` and AC-03 dead code): **closed**. `ProjectRepositoryDiscovery.ts:304-309` now populates `rootOrigin` for root checkouts (using `repositoryInspectionEnv()`), `sharedRepositories.ts:56-64` (`heldRepositories`) includes `{ relativePath: ".", origin: list.rootOrigin }` ahead of available `found` clones, and `ProjectWorkspaceService.ts:936,941` passes `heldRepositories(discovery)` and checks `sharedRepositoryText === ""` before the bare-project early return.
- **R1-2 [high]** (`ProjectWorkspaceService.ts:547-557`, other projects resolved only at `workspaceRoot`): **closed**. `ProjectWorkspaceService.ts:547-561` now peeks each peer's `ProjectRepositoryDiscovery` and extracts `heldRepositories(known?.value ?? null)`, covering `rootOrigin`, nested clones, and saved external checkouts. Approved extra folders are explicitly documented as out of scope in the design report.
- **R1-3 [high]** (`sharedRepositories.ts:44-50`, `ownerNameOfCanonicalKey` vs `originLabel` mismatch and local-path parsing): **closed**. `ownerNameOfCanonicalKey` and `RepositoryIdentityResolver` usage were removed; both sides now use `originLabel` (`ProjectRepositoryDiscovery.ts:89-93`) backed by `projectRepositoryIdentity` (`packages/contracts/src/projectEnvironment.ts:19-67`), which rejects non-`https:`/`ssh:` remotes (including local paths and `file://`) and preserves GitLab subgroups and Azure DevOps paths.
- **R1-4 [high]** (`ProjectWorkspaceService.ts:537-544,940-949`, personal assistant caller and automated fixture candidates): **closed**. `ProjectWorkspaceService.ts:931` skips `sharedRepositoryParagraph` when `settings.kind === "personal"`, and `ProjectWorkspaceService.ts:544` excludes `!isAutomatedProject(row)`.
- **R1-5 [medium]** (`sharedRepositories.ts:62-97`, unsanitized `other.title` in prompt): **closed**. `sharedRepositories.ts:50-53` (`safeTitle`) collapses whitespace/newlines, replaces straight and curly double quotes with `'`, and truncates to 60 characters.
- **R1-6 [medium]** (`ProjectWorkspaceService.ts:547-557`, per-turn Git spawns on cache misses): **closed**. `ProjectWorkspaceService.ts:548-562` reads peers synchronously via `peekProjectRepositories` and queues unread peers for single-file background warming in `warmProjectRepositories`.
- **R1-7 [medium]** (`sharedRepositories.test.ts`, missing `ProjectWorkspaceService` integration tests): **open (see finding 4 below)**. Discovery unit tests for `rootOrigin`/`peekProjectRepositories` were added (`ProjectRepositoryDiscovery.test.ts:248-263`), but `ProjectWorkspaceService.contextSnapshot` wiring and AC-03 remain untested.
- **R1-8 [medium]** (`shared-repos-and-context-design.md`, inaccurate citations and claims): **closed**. Citations (`ProjectFolderChange.tsx:30-32`, `ProjectEnvironmentPaths.ts:262-315`, `pullRequestProjectAssignment.logic.ts:28-63`, `PullRequestService.ts:814-854`), background warm-up behavior, and `AGENTS.md`/`docs/` wording are aligned with the code.

## [medium] apps/server/src/project/ProjectRepositoryDiscovery.ts:413-427 Microtask gap in `warmProjectRepositories` can strand newly queued projects

`warmProjectRepositories` clears `warming = null` in a `.finally()` chained onto the `async` IIFE (`ProjectRepositoryDiscovery.ts:425-427`). When the `while (warmQueue.size > 0)` loop exits, the IIFE promise resolves and schedules `.finally()` at the end of the microtask queue rather than resetting `warming` synchronously.

Concrete failure: `warmProjectRepositories` awaits `discoverProjectRepositories(A)` (`ProjectRepositoryDiscovery.ts:419-423`), which returns the shared `cached.value` promise. If a concurrent `contextSnapshot(A)` awaits that same `cached.value` promise, when it resolves, the warmer's continuation exits the empty `while` loop and schedules `.finally()`, then `contextSnapshot(A)`'s continuation runs before `.finally()`, calls `warmProjectRepositories([B])`, inserts `B` into `warmQueue`, hits `if (warming !== null) return;` (`ProjectRepositoryDiscovery.ts:413`), and returns. `.finally()` then runs and sets `warming = null`, leaving `B` stranded in `warmQueue` with no active runner until another turn calls `warmProjectRepositories`.

Fix: Move `warming = null` into a `try { while (warmQueue.size > 0) { ... } } finally { warming = null; }` block inside the `async` body so `warming` resets synchronously as soon as the loop exits.

## [medium] apps/server/src/project/ProjectRepositoryDiscovery.ts:339-345,418 Stale `peekProjectRepositories` when a peer's saved repositories or nested clones change

Folder changes (`workspaceRoot` changing) are handled safely: `peekProjectRepositories` checks `cached?.workspaceRoot === workspaceRoot` (`ProjectRepositoryDiscovery.ts:344`), and `discoverProjectRepositories` drops prior `settled` state when `workspaceRoot` changes (`ProjectRepositoryDiscovery.ts:384`). However, `peekProjectRepositories` ignores both `saved` repository entries and cache age (`cached.at`).

Concrete failure: Once project B is warmed for its `workspaceRoot`, if the user adds or removes a saved external repository in project B's `workspaceSettings.environment.repositories` (or adds/deletes a nested clone under project B's folder) while working in project A, `peekProjectRepositories(B.projectId, B.workspaceRoot)` continues returning the stale `settled` list indefinitely and `warmProjectRepositories` skips B (`ProjectRepositoryDiscovery.ts:418`). Project A never sees the change until a thread opens in project B or the server restarts.

Fix: Compare `saved` (the same `key` used by `discoverProjectRepositories`) and `CACHE_MS` in `peekProjectRepositories` (or return `{ value, stale }`) so `sharedRepositoryParagraph` can still use the last settled answer synchronously on the current turn while queueing a background refresh in `warmProjectRepositories`.

## [medium] apps/server/src/project/ProjectWorkspaceService.ts:517-520,541 Synchronous `realpathSync` per project row in `sharedRepositoryParagraph`

`sharedRepositoryParagraph` filters `rows` with `!isChatProject(row)` (`ProjectWorkspaceService.ts:541`), which calls `isScratchWorkspaceRoot(serverConfig.value.baseDir, row.workspaceRoot)` (`ProjectWorkspaceService.ts:517-520`). In `apps/server/src/project/scratchProject.ts:31-37`, `isScratchWorkspaceRoot` runs synchronous `NodeFS.realpathSync.native` on both the scratch folder and every candidate's `workspaceRoot`.

Concrete failure: `apps/server/src/project/scratchProject.ts:39-52` explicitly provides `storedScratchRootMatcher(baseDir)` (used by `ProjectStore.ts:320`) so scanning stored project roots "never touches a root's disk, which can be a network mount that does not answer." On a machine with an unmounted or hung network volume in any unrelated project's `workspaceRoot`, every `contextSnapshot` call blocks the server event loop synchronously.

Fix: Construct `storedScratchRootMatcher(serverConfig.value.baseDir)` once per `sharedRepositoryParagraph` call and check `!isScratch(row.workspaceRoot)`.

## [medium] apps/server/src/project/sharedRepositories.test.ts (Round 1 finding 7) Still no `ProjectWorkspaceService.contextSnapshot` integration tests for wiring or AC-03

Round 2 added `rootOrigin` and `peekProjectRepositories` unit tests in `ProjectRepositoryDiscovery.test.ts:248-263`, and updated unit tests in `sharedRepositories.test.ts`. No test exercises `ProjectWorkspaceService.contextSnapshot`, `sharedRepositoryParagraph`, `warmProjectRepositories`, or `projectEnvironmentContext` with `sharedRepositories`.

Concrete failure: A regression in the bare-project early-return guard (`ProjectWorkspaceService.ts:941`, AC-03), the personal-assistant caller exclusion (`ProjectWorkspaceService.ts:931`), or the candidate exclusions (`ProjectWorkspaceService.ts:536-545`) would pass the entire 6-file, 49-test suite undetected.

Fix: Add an Effect test (following `ProjectWorkspaceEnvironment.test.ts`) creating two real temp git repos sharing an origin, warming the peer, and asserting that a bare single-repo project receives the `[environment]` shared-repository paragraph while personal, automated, archived, deleted, and linked-copy peers are excluded.

---

Nits: (1) Commit `05351c74c` includes unrelated formatting-only diffs in 5 untouched files (`ProjectContextAdapters.test.ts`, `ProjectContextLineDiff.ts`, `ProjectContextLineDiff.test.ts`, `TaskRouting.startEffort.test.ts`, `whiteboardLint.ts`); revert before merge. (2) `ProjectRepositoryDiscovery.ts:348-351`: `forgetProjectRepositories` clears `cache` without clearing `warmQueue`, so an in-flight warm loop can repopulate `cache`. (3) `ProjectRepositoryDiscovery.ts:412`: `if (warmQueue.size < 200)` prevents updating an existing `project.projectId` entry when the queue is full (`if (warmQueue.has(project.projectId) || warmQueue.size < 200)`). (4) `shared-repos-and-context-design.md:59-64`: update the blockquote directly instead of keeping the round-1 wording with a parenthetical correction below it.
