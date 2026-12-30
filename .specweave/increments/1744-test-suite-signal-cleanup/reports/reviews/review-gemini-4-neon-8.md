<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a head=6e81ca6510c6315d40eb62a867830ad6b0ef730f at=2026-12-29T14:51:22.437Z -->
# Review: 1744-test-suite-signal-cleanup (PR #2235: stale signed-out refusal guard and flaky test settles)
Verdict: ship · risk: low · 4 files · 0 findings (0 critical, 0 high)
Reviewer context: new session (Gemini 4 Neon on Antigravity; cross-family review of Claude Opus 5.6 PR)

- Pull request: https://github.com/anton-abyzov/persi/pull/2235
- Reviewed repository: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/app` (`anton-abyzov/persi`, base `origin/main` `a36acd3bdb7d7c413a22add1a70bc61c1bebe4a3`)
- Reviewed commit: `6e81ca6510c6315d40eb62a867830ad6b0ef730f`
- Date: December 29, 2026
- CI status: 26 successful, 0 failing, 0 pending (`iOS Device Layout` and all PR Gate shards green).

## Summary

- `apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift:404-410`: Real session loss cannot be missed. `LiveEngine`, `ConnectRuntime`, `ConnectAccount`, and `AppModel` are all `@MainActor`. When both `connect.account.currentUser` and `model?.connect?.user` are `nil`, Clerk holds no session and the account card already shows signed out; any late-restored session only re-populates `model.connect.user` after `connect.relay.environments()` succeeds (`LiveEngine+Connect.swift:500-523`), and a dead late session triggers `connectSessionRejected()` directly at `:509`. When either `currentUser` or `model?.connect?.user` is non-nil, the refusal captures `connect.signInGeneration` and spawns the `@MainActor` task. Every write to `signInGeneration` (`LiveEngine+Connect.swift:81` via `endRejectionHandling()` called from `connectSignIn:207`, `signOutOfConnect:242`, `connectSessionRejected:379`, `connectDeleteAccount:418`; and `forgetConnect:630` called from `signOutOfConnect:255` and `connectDeleteAccount:439`) corresponds to a newer sign-in, an active sign-out/deletion, or a session rejection that already cleared `model.connect.user = nil`.
- `apps/ios/SWCKit/Tests/SWCSyncTests/SignInRecoveryTests.swift:135-158,329`: All three changed tests still prove their titles. The first two inject a pre-sign-in `.needsRepair`/`.signedOut` refusal right before `connectSignIn` and late-restore `connectRefresh` and assert `confirmCount == 0` alongside reconnection. The third waits on `until { h.model.machine(env)?.status == .connected }` to tolerate `schedulePublish()` coalescing after `socketConnected` unblocks the waiting send.
- `apps/server/src/mcp/toolkits/fileTransfer/handlers.test.ts:976-1050`: Switching the three post-`ended` reads from single `copy.call` to `copy.settle` removes the race between `action === "close"` firing before `runBulk` records its final outcome and `answerWithin`'s timeout. `settle` skips only `status === "running"`, so `"done"`, `"interrupted"`, and `"abandoned"` are asserted directly and `link.scans === 1` still proves finished copies never restart.

Nits: none.
