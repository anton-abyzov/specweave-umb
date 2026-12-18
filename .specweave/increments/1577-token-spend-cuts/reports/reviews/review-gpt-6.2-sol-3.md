<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=3f15fe4f3a43d577f737d6a18aee6f944ed1b19d head=60d9806adaae657ebd4dfccf9b2b0faa8197421c at=2026-11-30T21:33:57.764Z -->
# Review: 1577 Cut advisor and review token spend, round 3
Verdict: ship

Reviewer context: GPT-6.2-Sol on Codex, fresh from the Claude Opus 5.5 implementation. Reviewed PR #1134 at `60d9806adaae657ebd4dfccf9b2b0faa8197421c`, limited to `e6e17cb92..60d9806ad` and the five round-two findings. One medium follow-up. Zero critical, high or low findings. Paths and line numbers refer to the reviewed app commit.

## [medium] apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts:9171 A stopped wake can still charge the next run

When an idle wake calls the Agent hook before its continuation attaches, the hook records the launch against the app thread (`apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.ts:73–96`). Stop can close the Claude query while `activeTurn` is null and clear its wake state (`ClaudeAdapterV2.ts:9336–9370`). That teardown clears wake frames and continuation requests (`:4720–4739`), while the launch count lives in the adapter-wide hook factory (`:3940–3942`). The next turn to attach on the same app thread, including an ordinary user turn on a replacement query, takes the stopped wake's count (`:9171`, `ClaudeSubagentLaunchHook.ts:64–71`). One such launch causes the person's tenth launch to be denied. I reproduced that denial with two hook instances for the same thread and traced the Stop path through the adapter. Follow-up: scope unattached counts to the wake's query and discard them when that wake is discarded. This affects the next turn's available launch slots after teardown and can ship as a follow-up.

## Round-two disposition

1. **High, notification-only buffer.** Fixed for idle rotation. The per-native-thread probe sees the buffered notification before a continuation is offered and clears after delivery (`ClaudeAdapterV2.ts:9678–9689`, `:9225–9238`). The turn-start service includes the probe in `undeliveredNativeOutput` (`apps/server/src/orchestration-v2/ProviderTurnStartService.ts:1125–1139`), which makes `coordinatorIdleRestart` return false and leaves this turn on the resume path (`:1142–1165`). The adapter regression test exercises the notification-only interval and drain.
2. **Medium, failed refresh.** Fixed. The in-lock refresh failure returns the retryable `orchestration_error` before seeding or dispatch (`apps/server/src/mcp/OrchestratorMcpService.ts:3996–4011`, `:4065–4070`). The regression test checks that no delegation is dispatched.
3. **Medium, unclassified reviewers.** Fixed. Both the existing-routing and absent-routing paths persist `taskClass: "review"` for an unclassified reviewer (`OrchestratorMcpService.ts:901–916`). The named-model regression test checks the delegated request.
4. **Medium, early Agent launches.** Fixed for a wake that attaches and makes every launch before attachment. The new test proves the next user run receives all ten slots in that case (`apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.test.ts:213–224`). The Stop-before-attachment case remains the follow-up above.
5. **Low, bindings for refused reviews.** Fixed. Inside the review lock, the gate must succeed before the binding effect runs, and the binding runs before child dispatch (`OrchestratorMcpService.ts:3968–3973`, `:4065–4070`).

## Verification

Four focused suites passed 62 tests, and the selected Claude adapter notification regression passed, for 63 total. `git diff --check e6e17cb92..60d9806ad` passed. The separate hook reproduction confirmed the medium finding. No full `specweave verify` receipt was present, and this round used focused tests and source tracing without a live Claude session. The app source was read-only.
