<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=3f15fe4f3a43d577f737d6a18aee6f944ed1b19d head=e6e17cb92482dbd94e8f98e6fb177666b62f82e6 at=2026-11-30T21:27:49.769Z -->
# Review: 1577 Cut advisor and review token spend, round 2
Verdict: fix first

Reviewer context: GPT-6.2-Sol reviewing Claude Opus 5.5. Reviewed PR #1134 at `e6e17cb92482dbd94e8f98e6fb177666b62f82e6`, with the PR diff scoped to the merge base of `origin/main` and the reviewed head. Round one reviewed `4afa9e757e88ac0b759ac1192af0783e83ccb403`. Findings: 1 high, 3 medium, 1 low. Citations are app repository paths at the reviewed head.

## [high] apps/server/src/orchestration-v2/ProviderTurnStartService.ts:1125 Idle rotation can still discard the last shell completion

An opaque `local_bash` completion is buffered before the adapter clears the last Waiting entry (`apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts:6672` and `:6863`). Claude may delay starting the wake. The buffer then contains only a notification for a task outside the registered subagent map, so the adapter probe returns false (`:9627–9656`). An ordinary turn arriving in that interval has neither a provider-created start message nor a queued wake to guard it. At the idle and token thresholds, the turn allocates a new native ID (`ProviderTurnStartService.ts:1183`, `ClaudeAdapterV2.ts:9690`). Opening it clears the old ID's wake state (`ClaudeAdapterV2.ts:8776–8784`). The background completion and its queued native wake are lost. The existing adapter test establishes the notification-only interval and shows that the generic pending-work probe returns false while the notification remains buffered (`ClaudeAdapterV2.test.ts:10133–10179`). That test replaces a process on the same native ID, so its later replay does not cover idle rotation.

Expose undelivered wake output for the native thread being rotated and preserve the same native ID through delivery. Add a case where an ordinary turn arrives after the last opaque notification clears the roster and before Claude emits the first wake frame.

## [medium] apps/server/src/mcp/OrchestratorMcpService.ts:3984 A failed refresh reopens the slot the lock was meant to protect

Two callers can load the same parent snapshot with two prior reviews. The first caller acquires the lock and creates round three. If the in-lock lookup for the second caller fails transiently, the gate falls back to its pre-lock snapshot, still sees two, and can dispatch round four without owner approval. The same fallback can let parallel callers spend the owner's one extra review twice. Return a retryable error when the authoritative child lookup fails. The retry exemption at `:3986` is sound when the fresh lookup succeeds. The early generic fan-out gate at `:3914` also still uses the initial snapshot, so the round-specific exemption does not guarantee that every in-flight duplicate reaches dispatch.

## [medium] apps/server/src/mcp/OrchestratorMcpService.ts:901 Explicit reviews of unclassified model families can disappear from the count

A review with a pinned target has no auto-routing decision (`:2430–2447`, `apps/server/src/project/TaskRouting.ts:68–74`). If the selected runnable review model has family `other`, the named-review path accepts it (`apps/server/src/review/reviewDelegation.ts:111–127`), but `reviewRouting` returns the existing null routing. The newly narrowed predicate (`apps/server/src/review/reviewRounds.ts:88–94`) then omits the child from both same-title and same-run checks. Three such same-title PR reviews without an increment still leave the count at zero. Persist `taskClass: "review"` for every explicit review even when there is no recognized reviewer family.

## [medium] apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.ts:71 A wake with only early launches charges a later run

The hook adopts the unattached set only when a new tool use arrives with a run ID. If a wake starts one or more Agents before Studio attaches the continuation and makes no new Agent calls after attachment, the set survives the completed wake. A later user run's first Agent inherits the prior work and can be denied before it reaches ten. Subsequent pre-attachment wakes can also share that stale set. The new test exercises a wake that launches again after attachment (`ClaudeSubagentLaunchHook.test.ts:197–208`). Bind the set to the wake at run attachment and retire it when that wake ends. Test a wake whose only Agent launches occur before attachment, followed by a new user run.

## [low] apps/server/src/mcp/OrchestratorMcpService.ts:3950 Refused reviews leave launch bindings for children that never existed

A review with a resolved increment seeds the child binding before the gate runs at `:4040–4044`. Each rejected request with a new command ID can write a separate binding file for an uncreated child. The writer persists the binding to disk (`apps/server/src/project/ThreadIncrementProgress.ts:1120–1144`). Move the binding write after the gate passes and keep it ahead of dispatch so the child can load its increment on the first turn.

## Round-one disposition

1. Buffered wake: current and queued provider continuations now guard idle rotation. A notification-only buffer remains exposed as described above.
2. Card provenance: fixed for the reported server-generated card reply. The real `delegateTask` test path accepts the person's answer and refuses a code answer.
3. Ordinary work in the review count: fixed for implementation children. The narrowed predicate now misses explicit reviews with unclassified models.
4. Retry and concurrency: fresh reads and the lock fix the original stale-snapshot path on successful reads. The failed refresh still permits a stale check.
5. Early Agent launches: fixed when the same wake makes a new launch after attachment. Wakes without one can charge later runs.
6. Incremental prompt: fixed. Step 1 uses the recorded SHA, and the whole diff is a fallback.

## Verification

Six focused suites passed 78 tests on the reviewed head. Two selected Claude adapter tests also passed, and the PR diff passed `git diff --check`. The remaining failure paths were traced through the pinned source. No full `specweave verify` receipt was present. I did not run full verification or a live Claude session.
