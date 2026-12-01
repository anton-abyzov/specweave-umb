<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=055acf0988544aa950960aa3f3727908cce97366 head=118e8b0fc539551cf018a1d9a9c4300a112aa6f9 at=2026-12-01T15:02:21.682Z -->
Reviewer: gemini-4-neon (google)
Verdict: ship
Author family: claude
Repo: app (specwithcode)
Head: 118e8b0fc539551cf018a1d9a9c4300a112aa6f9
Base: 40dd16b72a0137683b8d12400f0aba8e1ffb6115
Date: December 1, 2026

## Round 1 findings check

1. **Finding 1 (Major) — Fixed.** `apps/server/src/sourceControl/GitHubApi.ts:703-725` now derives `sentAs = refused.account ?? logins.find((login) => login.active)?.login` from the fresh login list, skips retrying when `sentAs?.toLowerCase() === ownerLogin`, and rebuilds `GitHubApiResponseError` / `GitHubApiNotFoundError` via `refusalOf` (`GitHubApi.ts:218-225`) with `account: sentAs` whenever the original refusal was unnamed. `apps/server/src/sourceControl/GitHubApi.refusal.test.ts:76` removes the test-masking fallback in the mock `logins` helper, and `GitHubApi.refusal.test.ts:181-207` covers both scenarios (active owner login not retried and named; active non-owner login named when no owner login is held).

2. **Finding 2 (Major) — Fixed.** `apps/web/src/components/chat/MessagesTimeline.tsx:7214` passes `wrapLabel={workEntry.itemType === "system_notice"}` to `<WorkLogRow>`, disabling `WorkLogLine`'s `truncate [&_*]:whitespace-nowrap` (`apps/web/src/components/chat/WorkLog.tsx:66`) so `whitespace-pre-line break-words` wraps the cause and `Fix:` lines cleanly. Covered by `apps/web/src/components/chat/MessagesTimeline.test.tsx:1368-1394`.

3. **Finding 3 (Major) — Fixed.** `apps/server/src/sourceControl/GitHubApi.ts:696-727` now catches `GitHubApiNotFoundError` alongside `isWriteRefusal(error)` on non-GET writes to `repos/<owner>/...` when `credentialSource === "gh"`, retrying once as the owner login if held and naming `account: sentAs` otherwise. Covered by `apps/server/src/sourceControl/GitHubApi.refusal.test.ts:209-234`.

4. **Finding 4 (Minor) — Fixed.** `apps/server/src/sourceControl/GitHubCredentials.ts:421-434` invalidates cached owner-token entries tracked in `ownerKeys` for the host alongside `loginCache` when `logins(host, { fresh: true })` runs, preventing a recently cached `GitHubNotSignedInError` for the owner from falling back to the active login on retry. Covered by `apps/server/src/sourceControl/GitHubCredentials.test.ts:355-368`.

5. **Finding 5 (Minor) — Fixed.** `apps/server/src/sourceControl/gitHubWriteRefusal.ts:8` matches `resource not accessible` with or without a trailing `by`. Covered by `apps/server/src/sourceControl/GitHubApi.refusal.test.ts:255-268`.

## New findings

None (0 Major, 0 Minor). All 7 changed files in `118e8b0fc5` are scoped to the round 1 fixes, preserve all fields on rebuilt refusal errors, keep retries bounded to a single owner-login attempt on `gh`-backed writes, and passed PR #1176 CI (`PR Gate`, server/web/packages suites, typecheck).

## AC check

- **AC-01**: Pass — `GitHubApiResponseError` and `GitHubApiNotFoundError` carry `repository`, `account`, and `credentialSource` with no token text; stale-list unnamed refusals are now populated from the fresh active login (`apps/server/src/sourceControl/GitHubApi.ts:707-720`).
- **AC-02**: Pass — Write refusals including plain `"Resource not accessible"` (`apps/server/src/sourceControl/gitHubWriteRefusal.ts:8`) format `<summary>: GitHub login <login> cannot write to <owner/name>` and `Fix:` with `gh auth login`, and now retain `<login>` even after a stale login cache (`apps/server/src/sourceControl/GitHubApi.ts:707-720`, `apps/server/src/orchestration-v2/ThreadFinishActionService.ts:335-342, 415-420`).
- **AC-03**: Pass — Preserved from round 1 (`apps/server/src/orchestration-v2/ThreadFinishActionService.ts:328-376`).
- **AC-04**: Pass — Preserved from round 1 (`worktreeSetFailureNotice`).
- **AC-05**: Pass — Refused `gh` writes (403/422 write refusals and 404 on private owner repos) re-read `gh` logins with `{ fresh: true }`, drop stale owner-token cache entries (`apps/server/src/sourceControl/GitHubCredentials.ts:426-433`), never retry when the active owner login itself was refused or for Settings/env tokens, and retry once when `gh` holds the owner login (`apps/server/src/sourceControl/GitHubApi.ts:689-728`).
- **AC-06**: Pass — `system_notice` rows pass `wrapLabel={workEntry.itemType === "system_notice"}` (`apps/web/src/components/chat/MessagesTimeline.tsx:7214`) so the cause and `Fix:` lines wrap instead of truncating, non-error finish notices drop warning styling, and blocked notices use `"Pull request blocked"`.

Verdict: ship
