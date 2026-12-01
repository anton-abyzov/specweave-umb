# Review: 1577 Cut advisor and review token spend
Verdict: fix first

Reviewer context: independent GPT-6.2-Sol review of Claude Opus 5.5 changes. Reviewed `4afa9e757e88ac0b759ac1192af0783e83ccb403` against `c8231fdde`, scoped to increment 1577 and its runtime callers. Findings: 0 critical, 2 high, 4 medium, 0 low. Citations are app repository paths at the reviewed commit.

## [high] apps/server/src/orchestration-v2/ProviderTurnStartService.ts:1107 Idle restart discards a buffered Claude wake

A coordinator's final background shell can finish after an hour of root inactivity. Claude buffers the completion, then clears the pending roster (`apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts:6861` and `:6672`). When Claude begins the wake turn, the adapter asks the server for a continuation (`:6535`, `:6592`). At that point there can be no pending roster entries or running native subagents, so the idle restart takes the fresh-session path. Opening the replacement closes the old query and clears its wake state (`:8771`). The continuation reads a buffer keyed by the new native ID and settles without delivering a prompt or replaying the old output (`:9059`, `:9222`). A normal user turn arriving in that same window can also replace the process before the queued wake drains. Exclude provider-buffered continuations from cold restart and guard normal turns against undrained wake output using live adapter state. Add an integration case for the final opaque background task completing after the idle threshold.

## [high] apps/server/src/mcp/OrchestratorMcpService.ts:3747 An agent's card answer is treated as owner approval

`messageFromPerson` checks the conversation role and excludes several wake markers, but ignores the real sender and card provenance (`apps/server/src/review/reviewRounds.ts:38`). The server dispatches answers to ordinary `ask_user` cards as `createdBy: "user"` and `creationSource: "server"` even when an agent answered (`apps/server/src/orchestration-v2/Orchestrator.ts:9317`). The projected card retains the answer's actual provenance, and the existing `answeredCardByPerson` helper checks it (`apps/server/src/orchestration-v2/messageSenderNote.ts:128`). An agent answer that starts a queued run therefore qualifies that run to launch round four without the owner. Use the shared sender and card-provenance checks alongside the wake exclusions. Test agent and person answers through the real delegation gate.

## [medium] apps/server/src/review/reviewRounds.ts:95 Ordinary work can exhaust the review allowance

The same-title count filters app-owned origin and advisor purpose but never checks review routing. Three implementation delegations under the same normalized title can block the first automatic review. Even one same-title implementation delegation in the current run can consume the owner's exception through `apps/server/src/mcp/OrchestratorMcpService.ts:3751`. Count explicitly classified review children in both checks. Record review identity for new delegations and use supported review metadata for old ones.

## [medium] apps/server/src/mcp/OrchestratorMcpService.ts:3741 The round check runs before idempotency and outside task creation

A stable `clientRequestId` retry of a third automatic review can now be rejected as a fourth review if the first response was lost. A retry of the owner's one extra review can likewise see that same task as an already-used allowance. Both refusals happen before the command ID and existing child are resolved at `:3868`. Conversely, parallel requests with distinct IDs can both use the same pre-dispatch snapshot and pass the same remaining slot before either creates a child at `:3943`. Apply the gate to new child creation after identifying retries, and serialize the check with creation for the calling thread.

## [medium] apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts:8865 Native Agent launches can escape counting before a wake attaches

The hook reads the active-turn Ref synchronously. Ordinary prompted turns install the Ref before offering the prompt (`:9168`, `:9218`), so reused queries see the current run. A native wake is already producing CLI activity before the app installs its continuation turn. The adapter explicitly handles `task_started` in this interval (`:6406`). The hook has no run ID during that interval, so the launch proceeds and is cached as seen without charging any run (`apps/server/src/orchestration-v2/Adapters/ClaudeSubagentLaunchHook.ts:51`, `:101`). A repeated hook call after attachment returns the existing result without charging the wake either. Reserve a wake-scoped counter before the first Agent launch and carry the count into the attached run. Test a hook call before attachment and the next ten after attachment. This path was traced in source without a live Claude run.

## [medium] apps/server/src/review/adversarialReviewPrompt.ts:56 Automatic re-review gives two different diff scopes

With a previous review record, the prompt first says to review only the delta since the reviewed SHA (`:51`, `apps/server/src/review/reviewRounds.ts:27`). Step 1 then directs the reviewer to the full PR or merge-base diff and every changed file. That makes a reachable prior SHA insufficient to avoid a full reread. Generate one diff instruction from the selected scope and include the full scan only as the fallback. Assert the complete prompt for a re-review rather than checking only for the SHA's presence.

## Verification

- Seven focused suites passed, 122 tests total. The app checkout was at `edb1c24933e42fd0e6d9040da7e56316fcbddc99`. Its scoped review, MCP, orchestration and advisor sources matched the pinned commit. The diff passed `git diff --check`. No full `specweave verify` receipt was present and I did not run a full suite.
- Direct checks against the pinned helper source reproduced the ordinary-task title count, classification of the server-generated card reply and the cold-restart predicate with an empty roster. I traced the provider wake and delegation paths through their callers. No live provider integration was run.
- The coordinator predicate checks the designated project coordinator and the Claude driver. The accepted usage lookup matches the native identity, so the old reading alone cannot immediately retrigger a completed rotation. The delegated advisor setting is written in the creation event and feeds the runtime and consult gate. I found no projection defect in that path. The command field is optional and the thread field predates this change. I did not test mixed-version clients or establish which build served the advisor consult for this review.
- The connector environment override and Fable model choice passed focused tests. The existing controlled connector probe measures Claude Code with the environment flag, and a production advisor consult on the changed build remains unmeasured in the supplied evidence.
