<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=daab97f1a91b5f5cb442a2485ce74f8c17c9c1bb head=cc58b5e515a71364b9d90a64d1f164905a50817e at=2026-11-30T21:50:06.145Z -->
# Review: 1477-repository-pull-request-and-preview-browser-safety Repository, pull request and preview-browser safety
Verdict: fix first

Reviewed commit: `cc58b5e515a71364b9d90a64d1f164905a50817e` (PR #1140). Scope was the two-file delta from `daab97f1a` and the merge paths it relies on. Source review only. No tests were run in this round.

## [high] apps/server/src/pullRequest/GitLabPullRequestProvider.ts:266 GitLab drops the reviewed head for merge and auto-merge
The client enables head pinning using the server-wide flag at `apps/web/src/components/pullRequest/PullRequestDetailPanel.tsx:704`. The server checks the head and forwards the SHA for both actions at `apps/server/src/pullRequest/PullRequestService.ts:2094` and `:2125`. The GitLab adapter omits it, and `apps/server/src/pullRequest/GitLabPullRequestCli.ts:1380` invokes `glab mr merge` with no reviewed SHA. A push from A to B after the server validates A but before glab reads the merge request can merge B or arm auto-merge for B. Carry A into the host operation as a precondition, or reject pinned actions that cannot enforce it.

## [high] apps/server/src/pullRequest/AzureDevOpsPullRequestProvider.ts:590 Azure DevOps drops the reviewed head for completion and auto-complete
The adapter receives the verified SHA and omits it from the CLI call. The immediate-completion and auto-complete arguments at `apps/server/src/pullRequest/AzureDevOpsPullRequestCli.ts:300` and `:304` carry state and options only. If the source advances from A to B between server validation and the CLI's fresh operation, completion can act on B or auto-complete can arm for B. Carry the reviewed source commit through completion and reject pinned operations for which the host cannot enforce it.

## [high] apps/server/src/pullRequest/BitbucketPullRequestProvider.ts:308 Bitbucket drops the reviewed head for merge
The adapter strips the verified SHA, and `apps/server/src/pullRequest/BitbucketPullRequestApi.ts:820` sends only the merge strategy. If a push from A to B lands after the server's head check and before that POST, the request can merge B. Enforce the reviewed SHA at the host or reject the pinned merge if the host cannot do so.

## Resolved from round 1
`apps/server/src/pullRequest/ForgejoPullRequestProvider.ts:442` now sends the checked SHA as `head_commit_id`. Forgejo binds that JSON field to `HeadCommitID`, passes it to the merge implementation, and rejects a mismatch against the fetched tracking ref before merging. Normal Forgejo merges with a supplied SHA reach this POST. The service rejects Forgejo stack and auto-merge actions at `apps/server/src/pullRequest/PullRequestService.ts:1991` and `:2006`. [Forgejo request form](https://codeberg.org/forgejo/forgejo/src/branch/forgejo/services/forms/repo_form.go#L466), [merge handler](https://codeberg.org/forgejo/forgejo/src/branch/forgejo/routers/api/v1/repo/pull.go#L1022), [SHA check](https://codeberg.org/forgejo/forgejo/src/branch/forgejo/services/pull/merge_prepare.go#L59).

GitHub direct merge, merge queue and auto-merge arming send `expectedHeadOid` at `apps/server/src/pullRequest/GitHubPullRequestCli.ts:2822`. GitHub stacks validate the supplied layer heads and send the checked target SHA to `merge-async` at `apps/server/src/pullRequest/githubStackActions.ts:174` and `:259`. The round 1 asset finding remains a follow-up.

Nits: None.
