# Response to review-gemini-4-neon-2

Fixes are in anton-abyzov/specwithcode PR #1176 (tasks T-05 to T-08). Every new test below fails on main at `d8cea89c3` and passes on the PR.

## Finding 1 (Major): stale login list. Fixed (T-05)

In the retry handler of `rest` in `apps/server/src/sourceControl/GitHubApi.ts`, the sent-as login is now `refused.account ?? <active login from the fresh list>`. There is no retry when that login is the owner. When there is no retry, the error is rebuilt with `account` set to that login, so the notice names it.

Tests in `GitHubApi.refusal.test.ts`: "never retries the owner login a stale login list hid, and names it" and "names the active login a stale login list hid when there is no owner login". The harness's `logins` mock now returns the stale list on a non-fresh read; it used to fall back to the fresh list, which hid this finding.

## Finding 2 (Major): notice rows clipped. Fixed (T-06)

The system notice `<WorkLogRow>` in `apps/web/src/components/chat/MessagesTimeline.tsx` now passes `wrapLabel={workEntry.itemType === "system_notice"}`. Test: "wraps a system notice row instead of cutting its cause and Fix: line" in `MessagesTimeline.test.tsx`.

## Finding 3 (Major): 404 on a private repository write. Fixed (T-07)

AC-05 covers a write GitHub "refuses for access". GitHub reports a login that cannot see a private repository with a 404, so a 404 falls under that wording. The change is small and the retry keeps its limits: once, only toward the owner-named gh login, and never for a Settings or environment token. The retry now also catches `GitHubApiNotFoundError` on writes, and a 404 that is not retried names the login. Code that treats a 404 as a normal answer (`gitHubConditionalChecks.ts` and the stacks read in `GitHubPullRequestCli.ts`) only reads, so the retry never runs for it. Tests: "retries a write to a private repository GitHub hid behind a 404" and "names the login a 404 write went out as when gh holds no owner login".

## Finding 4 (Minor): negative owner-token cache survives `fresh: true`. Fixed (T-08)

`credentials.logins(host, { fresh: true })` in `GitHubCredentials.ts` now also drops the host's cached owner tokens. Test: "asks for the owner's token again after a fresh login read" in `GitHubCredentials.test.ts`.

## Finding 5 (Minor): regex needs a trailing "by". Fixed (T-08)

`GITHUB_WRITE_REFUSAL` in `gitHubWriteRefusal.ts` now matches `resource not accessible` with or without "by". Test: "matches GitHub's access refusals, with or without the trailing 'by'" in `GitHubApi.refusal.test.ts`.
