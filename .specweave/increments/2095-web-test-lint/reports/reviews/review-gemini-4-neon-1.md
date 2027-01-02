<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d head=f6e2e83ac84edcc5e84e050335887cd50cce361f at=2026-12-28T17:42:31.624Z -->
# Review: 2095 Web test lint (PR #2185)
Verdict: fix first · risk: medium · 34 files · 1 finding (1 high)
Reviewer context: new session (`gemini-4-neon` on Antigravity reviewing GPT-6.3-Astra on Codex)
Reviewed commit: `f6e2e83ac84edcc5e84e050335887cd50cce361f` (diff `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d..f6e2e83ac84edcc5e84e050335887cd50cce361f`)

## [high] [`apps/web/src/authBootstrap.test.ts:379`](file:///srv/specwithcode/minisforum/worktrees/specweave-umb/fix-web-lint-followups-1709/repositories/anton-abyzov/specwithcode/apps/web/src/authBootstrap.test.ts#L379-L389) JS `try/finally` inside `Effect.gen` skips test cleanup on rejection or timeout

Converting this test from `async` to `it.effect` + `Effect.gen` left `__resetDesktopPrimaryAuthForTests()` and `vi.unstubAllGlobals()` in a JavaScript `finally` block wrapping `yield* Effect.promise(() => vi.advanceTimersByTimeAsync(500))` and `yield* Effect.promise(() => result)`.

Also, `vi.stubGlobal("fetch", fetch)` at [line 358](file:///srv/specwithcode/minisforum/worktrees/specweave-umb/fix-web-lint-followups-1709/repositories/anton-abyzov/specwithcode/apps/web/src/authBootstrap.test.ts#L358) runs before four `yield* Effect.promise(() => import(...))` calls and `yield* FiberSet.makeRuntimePromise()`, outside the `try` block altogether. This breaks AC-03 ("preserve their assertions and cleanup").

Fix: register cleanup in `it.effect`'s scope using `yield* Effect.addFinalizer(() => Effect.sync(() => { __resetDesktopPrimaryAuthForTests(); vi.unstubAllGlobals(); }))` (or `Effect.ensuring`) right before `vi.stubGlobal("fetch", fetch)` and before `FiberSet.makeRuntimePromise()` (so LIFO scope close interrupts any active request fibers before unstubbing `fetch`), and remove the JS `try/finally` around `yield*`.

## Other reviewed files (no findings)

## Integration note

This excerpt preserves the verdict and source finding from [Review web test lint fixes](studio://thread/thread%3Adelegated-task%3Acommand%253Amcp%253A756b46cc-a1ba-40b5-93c5-39592a7d7079%253Adelegate-task%253Aweb-test-lint-2095-review-f6e2e83ac). The first review included dependency reads from a verification copy. We exclude those reads and the implementation claims based on them. The review cannot establish the denied dependency source within this workspace. The source alone shows four imports between installing the fetch stub and entering the cleanup block. The suite teardown at lines 146–155 does not restore the global stub.
