# Thread pushes and pull requests use the repository owner's GitHub login and say why a push failed

## Problem

On M5 the thread finish action (Settings: open a pull request when a thread finishes) keeps posting "Could not open every pull request: specweave-umb: Git command failed in GitVcsDriver.pushCurrentBranch.pushWithUpstream (...): Git command exited with a non-zero status. ... Command: git  Exit code: 128". M5's database held 21 such notices from two threads ("Desktop preview consent, pairing guards and relay", "Agent approvals and provider isolation hardening") within about an hour on November 24, 2026, all for the umbrella repository.

Cause, reproduced in `/Users/anton/.specwithcode/worktrees/specweave-umb/preview-pairing-relay-hardening`:

```
remote: Permission to anton-abyzov/specweave-umb.git denied to abycrash.
fatal: unable to access 'https://github.com/anton-abyzov/specweave-umb.git/': The requested URL returned error: 403
```

`gh` on M5 holds two logins; the active one is `abycrash`, which GitHub refuses for `anton-abyzov/*`. git's helper for github.com is `gh auth git-credential`, which only serves the active login (asked for `username=anton-abyzov` it returns nothing). The same push succeeds with the `anton-abyzov` login. The active login is not switched because the Copilot instances on M5 may rely on it (the Gemini 4 Neon reviewer runs there). Agents work around it per command with `GH_TOKEN="$(gh auth token --user anton-abyzov)"`; the app cannot.

Four app defects turn one credential mismatch into a stream of unreadable errors:

1. The push error hides git's own words. `fatal: ... error: 403` matches none of the failure patterns in `GitVcsDriverCore.ts`, push calls do not set `includeFatalLine`, so the notice has no reason and says only "Command: git".
2. Nothing tells the user what to do: no account names, no fix.
3. The app never tries the login that owns the repository, for the push or for the pull request REST calls that follow it (`GitHubCli.createPullRequest` goes through `GitHubCredentials.get(host)`, which also uses the active or pinned login).
4. `ThreadFinishActionService.finishSet` (worktree sets) reports a failure after every finished turn. The single-repository path already remembers the last failure per checkout state (`checkoutSignature`, `FAILURE_RETRY_AFTER_MS`); the set path does not.

## Scope

In: push failure classification and readable detail; an auth fix hint naming the logins; one retry of a refused github.com push with the gh login named like the repository owner; owner-named login for GitHub REST calls on a repository; once-per-state failure notices for worktree sets.

Out: changing which gh login is active; storing tokens anywhere; SSH remotes; GitLab, Bitbucket and Azure; a Settings UI for per-owner accounts; skipping the umbrella member of a worktree set (see D-01).

## Acceptance Criteria

- [x] AC-01: A push that git reports as `The requested URL returned error: 401` or `403`, or as `Permission to <repo> denied to <login>`, fails with reason `authentication_failed` (the existing literal; the `GitCommandFailureReason` set does not change), and the error detail ends with git's last `fatal:` line with any URL credentials removed.
- [x] AC-02: A failed push notice shows the command the app ran, for example `Command: git push origin HEAD:refs/heads/<branch>`, instead of `Command: git`. Only app-built push arguments are shown; no remote URL, environment or token.
- [x] AC-03: When a github.com push is refused for credentials, the notice names the login GitHub refused (from `gh auth status`, not from `remote:` lines) and says how to fix it: which other gh login matches the repository owner, or `gh auth login` when none does, and `gh auth setup-git` when git has no helper for github.com.
- [x] AC-04: When a push to `https://github.com/<owner>/<repo>` is refused for credentials and `gh` holds a login named `<owner>` (case-insensitive) other than the one that was refused, the app retries that push once with that login's token, passed only through the process environment (`gitHubSpawnEnvironment`), and the push succeeds. A token saved in Settings or a `GH_TOKEN` in the environment is never overridden. No retry for other failure reasons, other hosts, or SSH remotes.
- [x] AC-05: GitHub REST calls on a repository path (`repos/<owner>/<name>/...`, including pull request create and edit) use the gh login named `<owner>` when gh holds it and no token is saved in Settings or set in the environment; otherwise the existing order (pinned account, then active login) applies. With `abycrash` active and `anton-abyzov` held, the finish action opens the umbrella pull request on M5.
- [x] AC-06: A worktree-set finish posts the same failure at most once per checkout state of its members, and again only after a member's state changes or `FAILURE_RETRY_AFTER_MS` passes, as the single-repository path does.

## Approach

1. `apps/server/src/vcs/GitVcsDriverCore.ts`: add the HTTP 401/403 `fatal: unable to access ... returned error: 40[13]` shape to the `authentication_failed` pattern; set `includeFatalLine: true` on the four `pushCurrentBranch` git calls; let `pushCurrentBranch` take an optional `env` (declared in `GitVcsDriver.ts`) and pass it to `runGit`. Keep new logic in a new module where possible: the file is already over 1,500 lines, so it must not grow by more than the call-site changes.
2. New `apps/server/src/git/gitHubPushAccount.ts`: parse the push remote URL (https github.com or `*.ghe.com` only) to `host/owner`; list gh logins via `gh auth status` (no `--show-token`); pick the owner-named login; fetch its token with `gh auth token --hostname <host> --user <login>` through `GitHubCredentials` (new owner-aware read); build the env with `gitHubSpawnEnvironment`. `GitManager.ts` push step: on `GitCommandError` with reason `authentication_failed`, retry once with that env; on a second failure, fail with the hint from AC-03.
3. `apps/server/src/sourceControl/GitHubCredentials.ts`: `get(host, { owner })`. Order: Settings token, environment token, gh login named `owner` (cached per host and login, 5 minutes like today), pinned account, active login. `GitHubApi.ts`: pass the owner parsed from `repos/<owner>/` paths.
4. `apps/server/src/orchestration-v2/ThreadFinishActionService.ts`: `failureNotice` prints the push command for push operations and the AC-03 hint; `finishSet` remembers the last failure per thread with the joined `checkoutSignature` of the ready members.
5. Tests next to each module (`*.test.ts`), plus a GitManager test where the first push is refused and the retry with the owner login succeeds, then the PR is created with the same owner credential.

Risks: the owner-named rule picks the wrong login when an organization has the same name as a user login on the machine (cannot happen on GitHub: user and organization names share one namespace). The extra `gh auth status` and `gh auth token --user` calls only run after a refusal or on a repository whose owner differs from the active login, and are cached.

Rejected: `gh auth switch` on the machine or in the app (it changes every thread's and Copilot's account); showing raw stderr (git echoes argv and remote URLs, which can carry credentials; the contract keeps stderr off errors on purpose).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Skip the umbrella push when the thread's pull requests already exist → not done. The umbrella member had real 1478 commits ahead of `main` and no pull request, so skipping it would strand them; the notice spam is fixed by AC-06 and the refusal by AC-04/AC-05 instead.
- D-02: Owner-named login precedence → after a token saved in Settings and an environment token, before the pinned account and the active login.
- D-03: Machine fix on M5 → owner-scoped git helper `credential.https://github.com/anton-abyzov.helper` (empty reset, then `gh auth token --user anton-abyzov`), no `gh auth switch`; backup at `~/.specwithcode/m5/scratch/2026-11-24-git-push-credentials/gitconfig.before`.
### Open
- none

## Tasks

### T-01 Classify refused pushes and keep git's fatal line
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriverCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriverCore.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/vcs/GitVcsDriverCore.test.ts

### T-02 Owner-named GitHub login for repository REST calls
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCredentials.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCredentials.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/sourceControl/GitHubCredentials.test.ts src/sourceControl/GitHubApi.test.ts

### T-03 Retry a refused push once with the owner's login and explain the fix
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/git/gitHubPushAccount.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/gitHubPushAccount.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/git/gitHubPushAccount.test.ts src/git/GitManager.test.ts

### T-04 Readable notices, once per checkout state for worktree sets
- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadFinishActionService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadFinishActionService.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/orchestration-v2/ThreadFinishActionService.test.ts

### T-05 Resolve the five owner selection and push diagnostic findings
- AC: AC-01, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriverCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriverCore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubApi.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/gitHubPushAccount.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/gitHubPushAccount.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/vcs/GitVcsDriverCore.test.ts apps/server/src/sourceControl/GitHubApi.test.ts apps/server/src/git/gitHubPushAccount.test.ts apps/server/src/git/GitManager.test.ts
