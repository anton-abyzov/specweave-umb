<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=copilot depth=standard repo=repositories/anton-abyzov/specwithcode base=daab97f1a91b5f5cb442a2485ce74f8c17c9c1bb head=d6e77ffa45b4191bb7c41b8fb4f937a46abee24d at=2026-11-30T21:27:47.575Z -->
# Review: 1443-prevent-main-process-crashes-from-settypeofservice-and-network-errors Prevent main-process crashes from setTypeOfService and network errors
Verdict: fix first · risk: high · 5 files · 2 findings (0 critical, 1 high, 1 medium)

Reviewed PR #1135 at `d6e77ffa45b4191bb7c41b8fb4f937a46abee24d` against `daab97f1a`. The PR changes two of the five increment files.

## [high] apps/desktop/src/electron/DesktopProcessErrorGuard.ts:461 Network wrappers still swallow fatal startup assertions

`new Error("socket hang up", { cause: new AssertionError({ message: "invalid startup state" }) })` logs network recovery and skips the fatal callback. A network-only `AggregateError` with that same cause behaves identically. Node's `AssertionError` carries `name: "AssertionError"` and `code: "ERR_ASSERTION"`, which miss the new name filter. A plain `Error("startup invariant violated")` also slips through. Reproduced against the reviewed source with an EventEmitter and an injected fatal callback. Handle non-network Error leaves under a network wrapper, including assertion failures. Keep delegating through wrapper nodes and preserve known transport error shapes.

The new check catches the prior direct TypeError cases, a RangeError four wrappers down, a TypeError in a cycle, and a plain object named TypeError. A mixed aggregate under two wrappers still escalates, and a nested network-only aggregate still recovers. At line 470 the walk treats a depth cutoff as clean. Nine generic wrappers above a fatal TypeError still bypass exit. The converse also occurs at the boundary. Seven generic wrappers between the outer network wrapper and an undici-shaped TypeError put its ECONNRESET at depth nine, which newly invokes the fatal callback. Ordinary `TypeError("fetch failed")` over ECONNRESET recovers with and without a network wrapper. Throwing `cause` or `name` accessors do not escape the classifier, but the failed read is treated as absent and can conceal a fatal cause. Cover unreadable fields, traversal limits, and the boundary fetch case explicitly.

## [medium] apps/desktop/src/electron/DesktopProcessErrorGuard.ts:798 Repeated installation adds duplicate process listeners

Two calls register two uncaught-exception and rejection listeners. Disposing the first restores the socket patches while the second listener remains. Reproduced with an injected EventEmitter and socket prototype. Track installation on the target process and give the socket patches the same ownership lifetime. This remains a follow-up.

AC-01 passes the synthetic probe for all six specified errnos, warning throttling, normal delegation, and unrelated exception propagation. AC-02 fails on the assertion repro. The offscreen check precedes installation. AC-03 is satisfied in source because the persistent listener is attached before the startup listener is removed. Its regression test emits one post-listen error. AC-04 is unverified at this head. Earlier ledger evidence refers to older commits. No suites, build, or checks copy ran.

Nits: none.
