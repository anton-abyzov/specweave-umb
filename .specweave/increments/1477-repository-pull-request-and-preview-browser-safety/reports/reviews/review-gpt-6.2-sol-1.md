<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=f8dfa59022804c9ef3c3412853b8ab9fcd578e26 head=daab97f1a91b5f5cb442a2485ce74f8c17c9c1bb at=2026-11-30T21:32:38.087Z -->
# Review: 1477-repository-pull-request-and-preview-browser-safety Repository, pull request and preview-browser safety
Verdict: fix first · risk: high · 61 files · 2 findings (0 critical, 1 high, 1 medium)

## [high] apps/server/src/pullRequest/ForgejoPullRequestProvider.ts:437 Forgejo merge drops the reviewed head
The server advertises head pinning at `apps/server/src/environment/ServerEnvironment.ts:386` and passes the verified SHA to the provider at `apps/server/src/pullRequest/PullRequestService.ts:2125`. If the Forgejo PR advances from A to B after that check and before the merge POST, the provider sends only the merge method, so Forgejo can merge B even though the reviewer saw A. The unpinned provider body predates 1477, but it leaves the new AC-15 guarantee incomplete. Send the verified SHA as `head_commit_id` and assert it in the provider's merge request fixture. [Forgejo merge handler](https://codeberg.org/forgejo/forgejo/src/branch/forgejo/routers/api/v1/repo/pull.go#L1022)

## [medium] apps/server/src/assets/AssetAccess.ts:1246 Preview rejects links between equivalent asset extensions
An HTML preview that loads `cover.jpg` through an in-workspace link to `assets/cover.jpeg` now gets no asset. Both paths pass the allowed-extension and canonical containment checks, and both types map to `image/jpeg`, but the new suffix comparison rejects them. The same comparison blocks issuing a standalone image preview at line 577. This regresses AC-10's valid-link case. Allow explicit equivalent suffixes while retaining the canonical target checks and the boundary between passive assets and HTML.

Nits: `apps/server/src/pullRequest/mergeMessage.ts:17` leaves a previously recognized agent footer when the agent link URL has a bracketed path component. A Node probe confirmed the changed answer for AC-07.
