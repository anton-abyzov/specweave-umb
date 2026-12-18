<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=copilot depth=standard repo=repositories/anton-abyzov/specwithcode base=daab97f1a91b5f5cb442a2485ce74f8c17c9c1bb head=8e89a33dfba49dfefc76a6e945442f67daa7c4ea at=2026-11-30T21:30:32.838Z -->
# Review: 1447-machine-filter-includes-remote-workers Machine filter includes remote workers
Verdict: ship · risk: low · 5 files · 1 finding (0 critical, 0 high, 1 medium)

Reviewed PR #1137 at `8e89a33dfba49dfefc76a6e945442f67daa7c4ea` against `daab97f1a91b5f5cb442a2485ce74f8c17c9c1bb`. Three files change in this round. The review covered all five app files named by the increment.

## [medium] apps/web/src/components/studio/shell/ThreadsPane.tsx:569 Visible waiting row also marks its machine as hiding a wait

Use a linked, reachable thread that is already in Needs you and has an open PR. Its follower reports `following / waiting_on_you`. Select Open PR and leave the machine on All, or select the waiting row's own machine. The row stays visible and line 549 correctly skips counting it. The follower then falls through with synthetic facts that say it has no open PR, so line 570 increments the waiting count and adds a dot even though the wait is visible. The same applies when a matching Agent filter exposes the row. Check the matching row's facts for represented following workers. Preserve the separate auth-paused card behavior because its access prompt can be hidden independently of its row.

## Acceptance evidence

- AC-01 and AC-02 pass source inspection. Worker machines enter the options, open counts use deduplicated facts, and the card list and empty state share the selected machine and menu-filter scope.
- AC-03 passes the required cross-machine stale-row case. With All or the worker's own machine selected and no menu filter, the worker does not add a dot. A different machine selection adds it on the worker's machine, including a third machine. A same-machine Needs you row hidden by that selection supplies the count once. Auth-paused workers retain their dot and chip when their row's execution has moved. Finished, stopped and launch-unknown workers do not supply a dot. The worker feed is keyed by host and project and queries that project ID.
- AC-04 is unverified at this head. The ledger cites earlier unit tests, typecheck and a headless screenshot. PR #1137 did not yet have a passing checks receipt and the screenshot is absent from the supplied increment's reports directory. This review used source inspection only.

Nits: None.
