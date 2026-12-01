# A pull request the app cannot open says why and how to fix it in plain words

## Problem

The M5 thread "Server access and sign-in hardening" (1479, branch `server-access-hardening`) posted 33 "Could not open every pull request" notices between November 25, 2026 05:45 UTC (run 10) and November 26, 2026 21:24 UTC (run 94). Every one carries the same text:

```
specweave-umb: Source control provider github failed in createChangeRequest: GitHub returned an error: Validation Failed; must be a collaborator
```

Cause: `gh` on M5 holds two logins and the active one is `abycrash`, which has no write access to `anton-abyzov/specweave-umb` (and, until run 77, `anton-abyzov/specwithcode`). `GitHubCli.createPullRequest` POSTs `repos/<owner>/<name>/pulls` with the credential `GitHubCredentials.get` hands out, which was the active login. GitHub answers 422 "must be a collaborator". 1482 (PR #971, merged November 27, 2026) made REST calls on a repository path use the gh login named like the owner; the next finish on December 1, 2026 06:06:27 UTC opened `anton-abyzov/specweave-umb#430` as `anton-abyzov`.

Since 1482 shipped there has been no "Could not open" notice on M5 (query of every thread's `system_notice` items after November 27, 2026 07:20 UTC: zero), against 3 "Opened" notices.

Not the cause: the session's context size. The thread compacted 7 times (November 25 03:41, 04:18, 05:24, 06:26, 08:43, 12:11 and December 1 06:10 UTC); refusals came on both sides of each compaction, and #430 opened during the turn whose usage read 322,945 cache-creation tokens. The refusal is GitHub's answer to a server-side REST call that no model takes part in.

What is still wrong when the owner login cannot help (an organization-owned repository, or the owner login not signed in to `gh`):

1. The notice repeats the provider chain ("Source control provider github failed in createChangeRequest: GitHub returned an error: Validation Failed; ...") instead of the cause. The timeline row cuts it off before the reason.
2. It never says which login GitHub refused or how to fix it.
3. A worktree set joins each member's multi-line notice with "; ", so the second repository's text runs into the first one's `Command:` line.
4. The owner-login pick can still fall back to the active login silently: a failed or timed-out `gh auth status` leaves the login list empty for a minute, and the write goes out as `abycrash` again.
5. The timeline shows every finish notice, "Opened specweave-umb #430" included, as an orange alert, and a blocked notice is titled "Not merged" even when nothing was opened; the row truncates the text to one line.

## Scope

In: one retry of a write GitHub refused for access, as the owner-named login after re-reading gh's logins; a plain cause and fix for pull request refusals from GitHub (no write access, not found, signed out, rate limit, no commits between branches); the refused login and repository carried on the GitHub API error; a readable worktree-set notice.

Out: the owner-named rule itself (1482); `gh auth switch`; GitLab, Bitbucket, Azure, Forgejo; the context-window display (owned by another worker).

## Acceptance Criteria

- [ ] AC-01: A GitHub REST refusal (`GitHubApiResponseError`, `GitHubApiNotFoundError`) on a `repos/<owner>/<name>/...` path carries `repository` (`owner/name`) and `account`: the gh login it was sent as, "the token saved in Settings" or "the GH_TOKEN token". No token text is ever stored.
- [ ] AC-02: When GitHub refuses to open a pull request with "must be a collaborator", "must have push access" or "Resource not accessible", the finish notice's first line ends with `GitHub login <login> cannot write to <owner/name>` (after `Could not open a pull request:` or, in a set, the repository's label), the next line starts `Fix:` and names `gh auth login` for a login with write access, and the provider's own text stays in the details below.
- [ ] AC-03: Not found, signed out, rate limited and "No commits between" refusals get their own one-line cause and `Fix:` line in the same shape. Any other failure keeps today's text.
- [ ] AC-04: A worktree-set notice puts one short cause per repository on its first line and each repository's details in its own block, never joined into another block's `Command:` line.
- [ ] AC-05: When GitHub refuses a write on `repos/<owner>/...` for access and the request went out as a gh login not named `<owner>`, the app re-reads gh's logins and, if gh holds a login named `<owner>`, sends the request once more as that login. Never for a token saved in Settings or set in the environment, never when the owner login itself was refused.
- [ ] AC-06: The timeline row of a system notice shows its first line, wrapped instead of cut; opened, merged and auto-merge finish notices are not shown as warnings; the blocked notice is titled "Pull request blocked".

## Approach

1. `apps/server/src/sourceControl/GitHubApi.ts`: add optional `repository` and `account` to `GitHubApiResponseError` and `GitHubApiNotFoundError`; in `send`, keep the whole `GitHubCredential`; on a refusal, name the account (owner-picked login, Settings, env, else the active login from `credentials.logins`).
2. New `apps/server/src/orchestration-v2/pullRequestOpenFailure.ts`: `explainPullRequestOpenFailure(error)` walks the `cause` chain to the GitHub error and returns `{ cause, fix }` or null. Pure, unit tested.
3. `apps/server/src/orchestration-v2/ThreadFinishActionService.ts`: `failureNotice` uses the explanation for its first line and adds `Fix:`; `finishSet` builds the first line from each problem's first line and appends the blocks.
4. `GitHubApi.rest`: on a write refusal sent as another gh login, `credentials.logins(host, { fresh: true })`, then one more send when the owner login is held. `GitHubCredentials` records `login` (owner or pinned) and the environment variable's name.
5. `apps/web/src/session-logic.ts`: notice label is the first line; finish success notices drop `runtime.warning`. `MessagesTimeline.tsx`: system notice rows wrap (one class change; the file is over 1,500 lines already and does not grow otherwise).

Rejected: rewriting `SourceControlProviderError.message` in contracts (shared by every provider and the web client); retrying with every gh login until one works (sends a token to repositories its owner never chose).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The explanation lives in the server's finish notice, not in the contracts error → keeps the wire shape unchanged.
- D-02: The retry is limited to writes refused for access on a repository path, once, and only toward the owner-named login gh holds → never tries other logins.
### Open
- none

## Tasks

### T-01 GitHub refusals name the account and repository
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.refusal.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/sourceControl/GitHubApi.test.ts src/sourceControl/GitHubApi.refusal.test.ts`

### T-03 Owner-login retry after a refused write
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.refusal.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCredentials.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCredentials.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/sourceControl/GitHubApi.refusal.test.ts src/sourceControl/GitHubCredentials.test.ts`

### T-04 Timeline rows for finish notices
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.runtime-diagnostics.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/session-logic.runtime-diagnostics.test.ts`

### T-02 Plain cause and fix for a refused pull request
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestOpenFailure.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pullRequestOpenFailure.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadFinishActionService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadFinishActionService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCli.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/orchestration-v2/pullRequestOpenFailure.test.ts src/orchestration-v2/ThreadFinishActionService.test.ts src/sourceControl/GitHubCli.test.ts`

### T-05 Name and never re-send the refused login behind a stale login list
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.refusal.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/sourceControl/GitHubApi.test.ts src/sourceControl/GitHubApi.refusal.test.ts`

### T-06 System notice rows wrap
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.test.tsx | Test: `cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/chat/MessagesTimeline.test.tsx src/session-logic.runtime-diagnostics.test.ts`

### T-07 Retry a 404 write to the owner's private repository as the owner login
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.refusal.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/sourceControl/GitHubApi.refusal.test.ts`

### T-08 Fresh login read drops owner tokens; plain "Resource not accessible" counts
- AC: AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCredentials.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCredentials.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/gitHubWriteRefusal.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.refusal.test.ts | Test: `cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/sourceControl/GitHubCredentials.test.ts src/sourceControl/GitHubApi.refusal.test.ts`
