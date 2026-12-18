<!-- specweave review: reviewer=gemini-4-neon family=google depth=adversarial -->
Verdict: fix first · risk: high · 5 files · 8 findings (1 critical, 3 high, 4 medium)

# Review: 1721 Shared repositories and context (PR #1418, round 1)

Reviewer context: fresh session (Gemini 4 Neon on Gemini CLI, reviewing Claude Opus 5.5)
Reviewed repository: `/Users/anton/.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode`
Reviewed commit: `812b357bd66916d60abf1f03f5141fb7b416c9b6` (`1721-shared-repos`, diff against `origin/main` `b5a60acb7`)
Design report: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md`
Tests run: `cd /Users/anton/.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode/apps/server && npx vp test run src/project/sharedRepositories.test.ts src/project/ProjectWorkspaceService src/project/projectEnvironmentContext.test.ts` (5 files, 37 passed)

## [critical] apps/server/src/project/ProjectWorkspaceService.ts:535-540,943-955 Single-repo projects and root repositories are excluded from `own`, breaking single-repo sharing and making AC-03 dead code

`sharedRepositoryParagraph` builds `own` exclusively from `availableRepositories(discovery)` (`ProjectWorkspaceService.ts:535-538`). However, `FolderLayout.ts:92-135` only walks subdirectories of `root` (`if (real === null || real === root) continue;` at `FolderLayout.ts:118`), and `ProjectRepositoryDiscovery.ts:237-241` explicitly skips any saved entry whose real path equals `root` when `layout.rootIsRepository` is true (`// The project folder's own repository needs no entry: a launch names it "."`). Consequently, `availableRepositories(discovery)` (`ProjectRepositoryDiscovery.ts:359-360`) never includes the project folder's own root repository (`"."`), even though `sharedRepositories.test.ts:10` assumes it does.

Concrete failures:
1. Two single-repo projects sharing one repository (each with its own clone) both get `own = []`, hit the early return at `ProjectWorkspaceService.ts:539-540`, and never see each other.
2. In an umbrella + standalone pair (such as EasyChamp holding `repositories/easychamp/ec-kernel` and a standalone `DCFC site` whose folder is `ec-kernel`), the standalone project never receives the shared-repository paragraph.
3. An umbrella project whose root folder is itself a Git repository never checks its root repository for sharing.
4. AC-03 (`ProjectWorkspaceService.ts:943-955`) is unreachable dead code: the bare-project guard already checks `settings.environment.repositories.length === 0` (line 952) and `discovery?.separateClones !== true` (line 954). Because `availableRepositories(discovery)` only yields `state: "available"` items from nested clones (`separateClones === true`) or saved entries (`settings.environment.repositories.length > 0`), `own` is always empty whenever lines 952 and 954 hold, so `sharedRepositoryText` is mathematically guaranteed to be `""` there.

Fix: When `discovery.rootIsRepository` is true (or `folder !== null`), also resolve the project's own root repository (using `identities.value.resolve(folder)` or `ProjectRepositoryDiscovery`) and include `{ relativePath: ".", origin }` in `own`.

## [high] apps/server/src/project/ProjectWorkspaceService.ts:551-566 Other projects are resolved only at `row.workspaceRoot`, missing umbrella/nested clones and approved extra folders

For each candidate project, `sharedRepositoryParagraph` only calls `identities.value.resolve(row.workspaceRoot!)` (`ProjectWorkspaceService.ts:554`). `RepositoryIdentityResolver.resolve` runs `git -C <workspaceRoot> rev-parse --show-toplevel` and `git -C <topLevel> remote -v` (`RepositoryIdentityResolver.ts:155-182`), so it sees at most the single repository directly containing `row.workspaceRoot`.

Concrete failures:
1. In the design report's own Mermaid model (`shared-repos-and-context-design.md:20-38`), both `EasyChamp` (`ec-console` + `ec-kernel`) and `Standalone project` (`ec-kernel` + `dcfc-site`) are multi-repo projects. Neither project's `workspaceRoot` is `ec-kernel`, so `resolve(row.workspaceRoot)` returns `null` (for a plain umbrella folder) or the umbrella's root repo, never `easychamp/ec-kernel`. Neither project detects the other.
2. Even after fixing the critical bug above for a single-repo `DCFC site`, `DCFC site` still cannot detect `EasyChamp` when `EasyChamp` holds `ec-kernel` as a nested repository under `repositories/easychamp/ec-kernel`.
3. A project sharing a repository via an approved extra folder (`workspaceSettings.environment.additionalFolders`, listed as the third sharing mechanism in `shared-repos-and-context-design.md:11`) is invisible on both the `own` and `others` sides.

Fix: Represent each candidate project with a list of repositories (its root repo if any, plus cached/discovered nested clones, saved repositories, and any Git checkouts in `additionalFolders`, bounded/cached off the critical path) instead of a single `repository: string | null`.

## [high] apps/server/src/project/sharedRepositories.ts:42-50 `ownerNameOfCanonicalKey` disagrees with `originLabel` on nested group paths and parses local path remotes

`ProjectRepositoryDiscovery.ts:87-91` produces `own[].origin` via `originLabel(remoteUrl)`, which calls `projectRepositoryIdentity(remoteUrl)` and strips only the host (`identity.slice(identity.indexOf("/") + 1)`):
- `https://gitlab.com/group/subgroup/repo.git` -> `"group/subgroup/repo"`
- `https://dev.azure.com/org/project/_git/repo` -> `"org/project/_git/repo"`

`ownerNameOfCanonicalKey` (`sharedRepositories.ts:42-50`) instead takes `parts.slice(-2).join("/").toLowerCase()`:
- `gitlab.com/group/subgroup/repo` -> `"subgroup/repo"`
- `dev.azure.com/org/project/_git/repo` -> `"_git/repo"`

Concrete failures:
1. Shared GitLab subgroup repositories and Azure DevOps repositories never match between `own` (`originLabel`) and `others` (`ownerNameOfCanonicalKey`).
2. Two unrelated Azure DevOps repositories with the same repo name under different orgs/projects collapse to `"_git/<repo>"`.
3. For local file-path remotes (`normalizeGitRemoteUrl` returns the raw path unchanged at `packages/shared/src/git.ts:246`, e.g. `/users/anton/org/repo` or `file:///tmp/org/repo`), `parts.length >= 3` holds so `ownerNameOfCanonicalKey` fabricates `"org/repo"` and can falsely match a real hosted remote of the same last two segments.
4. `RepositoryIdentityResolver.ts:96-100` prefers `upstream` when `origin` is absent, while `ProjectRepositoryDiscovery.ts:154` reads only `remote.origin.url`, causing asymmetric matching on clones with only `upstream`.

Fix: Derive keys on both sides with the same canonical helper (e.g. `originLabel` / `projectRepositoryIdentity` stripping only the host segment after rejecting non-host paths, or matching on full host + repository path so two different hosts cannot collide).

## [high] apps/server/src/project/ProjectWorkspaceService.ts:542-550,933-940 Personal assistant is not excluded as the caller, and automated fixture projects are not excluded from `candidates`

AC-02 requires that "linked copies of the same project, the personal assistant, chats, archived and deleted projects are left out".

Concrete failures:
1. While `candidates` filters out `row.workspaceSettings?.kind !== "personal"` (`ProjectWorkspaceService.ts:548`), the call site at `ProjectWorkspaceService.ts:933-940` does not skip `sharedRepositoryParagraph` when the calling project itself has `settings.kind === "personal"`. If the personal assistant has a folder holding or listing a repository, its `[environment]` section receives other projects' titles (including projects whose `assistantAccess` is `false`).
2. `candidates` (`ProjectWorkspaceService.ts:542-550`) does not exclude automated/temporary projects (`projectOrigin(row) === "automated"` from `packages/shared/src/projectOrigin.ts:1-55`). Release checks, acceptance runs, and temporary-token fixtures that check out a repo (such as `specwithcode`) will be injected into real user projects as `also used by "<fixture title>"`.

Fix: Guard line 934 with `settings.kind === "personal"` (returning `""`) and exclude `projectOrigin(row) === "automated"` from `candidates`.

## [medium] apps/server/src/project/sharedRepositories.ts:94-97 Unsanitized `other.title` interpolated directly into the environment context prompt

`sharedRepositoryContext` interpolates `other.title` verbatim as `"${title}"` (`sharedRepositories.ts:94`) with no newline stripping, quote escaping, or length cap. A project title containing line breaks (LF/CR) or markdown list syntax breaks out of the bullet list inside `[environment]`, and an abnormally long title expands the context block without bound.

Fix: Normalize whitespace (`replace(/\s+/g, " ").trim()`), escape or strip quotes, and cap title length before formatting.

## [medium] apps/server/src/project/ProjectWorkspaceService.ts:551-566 Per-turn cost and cache-miss Git spawns contradict the "no Git work per thread" claim

`ProjectContextDelivery.prepare` calls `workspace.contextSnapshot` on every turn (`apps/server/src/project/ProjectContextDelivery.ts:118`), not only once per thread. Inside `sharedRepositoryParagraph`, `Effect.forEach(candidates, row => identities.value.resolve(row.workspaceRoot!), { concurrency: 4 })` runs on every turn for every project with a non-null `own` origin.

`RepositoryIdentityResolver.resolve` is not a cache-only lookup (`RepositoryIdentityResolver.ts:283-318`):
- On cold startup or cache expiry, each candidate spawns `git rev-parse --show-toplevel` and `git remote -v` (plus `registry.resolveHandle` for unknown/Forgejo remotes in `apps/server/src/server.ts:472-490`).
- In `apps/server/src/server.ts:469`, `negativeCacheTtl` is **5 minutes** (default 1 minute at `RepositoryIdentityResolver.ts:23`), not 15 minutes. As `server.ts:464-467` documents, over half of projects on a real machine have no root repo or remote and expire every 5 minutes.
- With many projects on a machine (e.g. 50-100), every 5 minutes (for non-repo/umbrella projects) and every 15 minutes (for repo projects), a turn start blocks on O(N) `git` spawns before the model turn begins.

Fix: Use a cache-only peek (returning cached identities without spawning `git` on the turn-start hot path, letting background sweeps populate the cache) or maintain an asynchronously refreshed repository index per project.

## [medium] apps/server/src/project/sharedRepositories.test.ts:9-13 No integration tests for `ProjectWorkspaceService` wiring or AC-03

Only pure unit tests in `sharedRepositories.test.ts` were added; no tests were added to `ProjectWorkspaceService*.test.ts` or `projectEnvironmentContext.test.ts`. `sharedRepositories.test.ts:10` passes a synthetic `{ relativePath: ".", origin: "easychamp/ec-console" }` that `availableRepositories(discovery)` never produces in reality, hiding both the critical single-repo bug and AC-03 being unreachable dead code, as well as leaving exclusion of personal/chat/archived/deleted projects and `RepositoryIdentityResolver` integration untested.

Fix: Add integration tests on `ProjectWorkspaceService.contextSnapshot` covering: single-repo + single-repo, umbrella + single-repo (both directions), bare project bypassing the bare-project early return (AC-03), and exclusions (personal assistant as both caller and candidate, chat, archived, deleted, linked copy, automated).

## [medium] .specweave/increments/1721-shared-repos-and-context/reports/shared-repos-and-context-design.md:9-13,20-38,57-59 Inaccurate code citations and claims in the design report

1. Line 59: States "Read from the identity resolver's cache (15 minutes), so it adds no Git work per thread." In reality `resolve()` spawns `git` on cache misses and after TTL expiry (5-minute negative TTL in `apps/server/src/server.ts:469`, 15-minute positive TTL in `RepositoryIdentityResolver.ts:21`), and `contextSnapshot` runs on every turn (`ProjectContextDelivery.ts:118`).
2. Lines 20-38 and 57: Models `EasyChamp` and `Standalone project` as two multi-repo projects sharing `ec-kernel` and shows `easychamp/ec-kernel (repositories/easychamp/ec-kernel): also used by "DCFC site"`. The current code does not detect multi-repo candidates (Finding 2) and never emits the paragraph for a single-repo project (Finding 1).
3. Line 13: Cites `pullRequestProjectAssignment.logic.ts` for "Listed once per repository, under one project." `apps/web/src/components/pullRequest/pullRequestProjectAssignment.logic.ts:35-63` only deduplicates across **environments/machines** (`owner` maps `repositoryKey -> EnvironmentId`, leaving two projects on the same machine both in `assignment.get(environmentId)`). Same-machine per-repository PR deduplication happens server-side in `apps/server/src/pullRequest/PullRequestService.ts:814-854`.
4. Lines 9 and 11: Line 9 cites `ProjectFolderChange.tsx`, `1645-1647` where `1645-1647` are increment numbers rather than line numbers (the file is 986 lines; `FOLDER_OPTIONAL_TEXT` is at `apps/web/src/components/studio/ProjectFolderChange.tsx:30-32`). Line 11 cites `ProjectEnvironmentPaths.ts:262-300`, cutting off before `roots.add(real.value)` and `additionalFolders.push(real.value)` at `apps/server/src/project/ProjectEnvironmentPaths.ts:301-315`.

Nits: `sharedRepositories.ts:100` tells agents to record a fact about a shared repository "in the project that owns that subject", which contradicts D-03 in `spec.md` and `shared-repos-and-context-design.md:43,65` (which say repository code facts live in the repository's `AGENTS.md` or `docs/`, not in project memory).

## Author response (December 8, 2026)

All eight accepted and fixed in round 2:

1. Critical: discovery now reads the folder's own origin (`rootOrigin`), and `heldRepositories` puts it first as "." with available clones and saved checkouts. Tests cover single + single and umbrella + single in both directions.
2. High: other projects are compared by their whole repository list (root, nested clones, saved checkouts), not only their folder root. Extra folders stay out of scope and the report says so.
3. High: both sides use discovery's `originLabel` (host stripped, rest kept), so GitLab subgroups and Azure paths match only themselves; local-path remotes have no label and never match. `ownerNameOfCanonicalKey` is gone.
4. High: a personal-assistant caller gets no paragraph; automated projects are excluded from candidates.
5. Medium: titles are flattened to one line, quotes replaced, capped at 60 characters.
6. Medium: no Git on the turn path for other projects: `peekProjectRepositories` reads settled cache entries only, a refresh keeps the last answer, and never-read projects are read one at a time in the background (`warmProjectRepositories`). The identity resolver is no longer used.
7. Medium: tests now use real list shapes (root origin via a real Git fixture, peek behaviour, single/umbrella/subgroup/linked-copy cases).
8. Medium: the report's citations and claims are corrected; the context wording now points code facts at the repository (D-03).
