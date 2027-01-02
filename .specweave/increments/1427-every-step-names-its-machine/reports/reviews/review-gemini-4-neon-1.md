<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=copilot depth=standard repo=repositories/anton-abyzov/specwithcode base=a36acd3bdb7d7c413a22add1a70bc61c1bebe4a3 head=f288365ae588be39d17fd054c96c1bb0807aedda at=2026-12-29T16:02:56.959Z -->
# Review: 1427 PR #2245 coordinator message refusals and start-only deadline test
Verdict: ship · risk: low · 7 files · 4 findings (0 critical, 0 high, 2 medium, 2 low)
Reviewer context: new session

Reviewed commit `f288365ae588be39d17fd054c96c1bb0807aedda` (PR #2245, base `0d793007a5`, branch `fix/1427-revoked-refusal`) in `repositories/anton-abyzov/specwithcode`. Prior round commit `91cdba369d9fb2efff5da76bf962b69f602a1e71` is not reachable in this repository history (and covered an unrelated November 2026 two-file window-label delta), so the full 7-file PR diff `0d793007a5..f288365ae588be39d17fd054c96c1bb0807aedda` was reviewed. Static code review only: tests and builds were not executed here because `/Users/anton/.specwithcode/m4/scratch/2026-12-29-close-1427/app` is outside this session's allowed workspace paths, `repositories/anton-abyzov/specwithcode` is on `main`, and no packages were installed.

## Answers to review questions

- **Admission checks:** No admission check, grant check, or setting is weakened or altered. `handoffPeers.ts:761` adds `grant: "revoked"` metadata to the existing 401 `HandoffPeerError` without changing `reportRejected` or `code`/`check`/`uncertain`. `handoffRoute.ts:256-267` stays inside the existing `if (ruled !== null)` 403 `needs_grant` refusal and delegates to `messages.value.ruled` (error type `never` in `CoordinatorMessageReceiver.ts:1330-1333`). `CoordinatorMessageOutbox.ts:408-435` (`namingBoth`) runs only inside `Effect.catch` and always re-fails with `HandoffPeerError`.
- **Other callers of `HandoffPeerError.grant`:** Unchanged. Exhaustive search across `apps/` and `packages/` confirms only `CoordinatorMessageOutbox.ts:414` and `coordinatorMessageRefusals.ts:36-38` read `HandoffPeerError.grant`; all other callers (`LinkedPeerSync.ts`, `PersonalShareEngine.ts`, `PersonalContinuation.ts`, `CoordinatorLease.ts`, `HandoffTransferRunner.ts`, `HandoffMoves.ts`, `LinkedPeerRoute.ts`) inspect `code`, `local`, `check`, `uncertain`, `needsUpdate`, `message`, or `removedAt`.
- **Sentence accuracy:** True on delivery for real revoke (401 and subsequent local `revoked`), `expired`, `not_allowed` (`none`), and receiver Team rules (`machines: "none"` and `"same-rules"`). Inaccurate on report reads (`coordinator-message-read`), which are worded as message sends, and imprecise for non-revocation HTTP 401 causes (findings below).
- **Tests:** The three end-to-end delivery tests in `coordinatorMessageRevoked.test.ts` and the start-only retry-deadline test in `RunExecutionService.test.ts:3808-3848` prove what they claim. Report-read refusals through `namingBoth` and `ruled` are untested.
- **Remaining refusals that do not name both machines:** Sender-side `handoffPeers.ts` Team-rules, hold, and Tailscale-only refusals (`handoffPeers.ts:587-609, 670-681`) leave `error.grant === undefined` and bypass `namingBoth`, alongside pre-existing receiver/route/outbox refusals (`CoordinatorMessageReceiver.ts:1417-1421`, `handoffPeers.ts:826-832`, `handoffRoute.ts:207,223,313,321,324`, and local pre-send checks in `CoordinatorMessageOutbox.ts:516-787`).

## [medium] apps/server/src/handoff/handoffRoute.ts:256-267 and apps/server/src/project/CoordinatorMessageOutbox.ts:764-773 report-read refusals are worded as message sends

When a coordinator calls `studio_coordinator_message_read` (`coordinator-message-read`) and is refused by the report host's Team rules (`handoffRoute.ts:259,265`) or because the caller's grant on the report host is revoked, expired, missing, or rejected with 401 (`CoordinatorMessageOutbox.ts:773`), the error uses `ruledMessageRefusal` (`coordinatorMessageRefusals.ts:26-27`: `"${receiver} refused ${sender}'s message: ${reason}"`) or `endedAccessMessage` (`coordinatorMessageRefusals.ts:35-40`: `"${receiver} no longer takes messages from ${sender}..."` / `"${receiver} takes no messages from ${sender}: ..."`). Both machines are named, but the caller was reading a report rather than sending a message (contrast `CoordinatorMessageReceiver.ts:1381`, which says `"refused ...'s report read."`). Fix: pass the action (`"message"` vs `"report read"`) into `ruled` and `namingBoth`/`endedAccessMessage`.

## [medium] apps/server/src/handoff/handoffPeers.ts:587-609 and 670-681 sender-side Team-rules and Tailscale-only grant refusals bypass `namingBoth` and omit machine names

`namingBoth` (`CoordinatorMessageOutbox.ts:414`) only rewrites errors with `error.grant !== undefined`. Three `code: "needs_grant"` refusals in `handoffPeers.ts` reachable from `coordinator-message` and `coordinator-message-read` leave `grant` undefined:

- `handoffPeers.ts:670-681` (`LEAVES_THIS_MACHINE` hold via `teamRulesHoldRefusal`): names neither machine.
- `handoffPeers.ts:587-594` (`FleetError("team-rules")` from the sender's `reach.machines: "none"`, `"same-rules"`, or `reach.connect: false`): names neither machine (and uses `"this machine"` for Connect) or only the receiver (`"same-rules"`).
- `handoffPeers.ts:602-609` (`FleetError("connect-unbound")`): says `"${target.label} answers only through Persi, and this machine's work grant there works only over Tailscale."`, naming the sender as `"this machine"`.

Pre-existing receiver/route refusals that also do not name both machines remain at `CoordinatorMessageReceiver.ts:1417-1421` (report limits), `handoffPeers.ts:826-832` (older receiver 404), and `handoffRoute.ts:207,223,313,321,324`. Fix: tag or rewrite local `needs_grant` peer refusals in `namingBoth` with both machine labels.

## [low] apps/server/src/handoff/handoffPeers.ts:753-763 non-revocation HTTP 401 causes map to the revoked-grant sentence

`handoffRoute.ts:186-188` answers HTTP 401 for every `EnvironmentAuth.authenticateMcpClient` failure (`EnvironmentAuth.ts:1893-1957`), which includes unapproved Connect devices (`refuseUnapprovedDevice`, line 1931), unbound bearers over Connect (line 1910), and DPoP proof failures (line 1916). Setting `grant: "revoked"` on all 401s causes `endedAccessMessage` to say `"<receiver> no longer takes messages from <sender>. The user can allow it on <receiver> in Settings > Machines."` even when the failure is device approval or DPoP verification. This extends the pre-existing 401-to-revoked assumption in `handoffPeers.ts:755-758` rather than introducing a new failure mode.

## [low] apps/server/src/handoff/coordinatorMessageRevoked.test.ts:201-242 and apps/server/src/orchestration-v2/RunExecutionService.test.ts:3808-3848 narrow test assertions

`coordinatorMessageRevoked.test.ts` exercises `outbox.send` across all four refusal paths but has no test for `outbox.read` (`coordinator-message-read`) through `namingBoth` or receiver Team rules. `RunExecutionService.test.ts:3845-3846` asserts `attempts === 1` (proving no second offer occurred after `authorityEndsAt: 1_000` elapsed during the 10-second retry wait) without asserting that the recorded error event carries `START_AUTHORITY_ENDED`.

Nits: `endedAccessMessage` (`coordinatorMessageRefusals.ts:39`) words missing-grant slightly differently from `ungrantedMessageRefusal` (`coordinatorMessageRefusals.ts:22`).

Verdict: ship
