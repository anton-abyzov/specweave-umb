# Prevent premature unblocked stops and tighten Full access approval guards

## Problem

Unblocked Full access Persi workers still stop mid-task without hitting usage limits, and unnecessary approval or `Input needed` pauses still interrupt the user:

1. **Premature unblocked stops with zero engine recovery:** On January 1, 2027, `Video factory for viral SpecWithCode reels` (`codex` / `GPT-6.3-Astra`, runs 172–174) finished two walkthrough previews after the user approved `"YES!"`, wrote `"The full six-chapter revision remains unfinished, and publication is on hold. All decisions resolved."`, and sat idle for 6 hours. When woken by an inter-thread FYI (run 173), it replied `"Noted..."` and stopped again. When asked why it stopped (run 174), it admitted `"No, the full revised video isn't ready yet. I'm not blocked. I stopped prematurely..."` and stopped again. In `Orchestrator.ts`, the only post-completion wake (`nonPrClosureThreadEligible`) fires strictly after all increment tasks are already done; incomplete increment tasks and explicit premature-stop admissions never auto-continue.
2. **Repeated `**Blockers:**` and `Input needed` toast spam:** `withOpenDecisionNote` instructs non-user wakes to restate unchanged `**Blockers:**` even though `reportedBlockerState.ts` already carries the open decision across turns, and `ThreadNotificationCoordinator.tsx` keys `action.reason === "message"` by `latestRunId`, so every later turn on a thread with an unchanged carried blocker (e.g., `Open-source game streaming repo promotion` on `m4` run 18, and 13 repeats on Video Factory runs 159–171) re-pops an `Input needed` toast.
3. **Runtime instructions invite early stops:** `REPORT_RULES` in `RuntimeInstructions.ts` permits agents to `"name it as the next step"` instead of executing remaining unblocked work, and `STUDIO_FULL_ACCESS_DECISIONS_INSTRUCTIONS` lacks an explicit anti-premature-stop rule.
4. **Full access approval guard defects and stale pending cards (January 1 M5 audit):**
   - `fullAccessAskGuard.ts` falsely suppressed a real `@handle` public-post question (R346) because `MUST_ASK_SIGNALS` missed `@handle` / bare publish targets and `ORDINARY_OPEN_OR_SWITCH` matched the Markdown link caption `[Open full-size preview](...)`; it also missed diagnostic/device pairing (`MUST_ASK_SIGNALS`) and missed common routine process approvals (ordinal review rounds, increment closure, preflight/build checks, merge/ship phrasing).
   - `OrchestratorMcpService.ts` (`openMessageQuestions`) reads raw pending `user_input` rows without filtering `supersededMessageUserInputRequest` or `answeredRuntimeRequestCopy`.
   - `ServiceUpdateReopenQuestions.ts` captures and reopens dead-end unreadable-page `payment:v1:` cards (`isUnreadablePagePaymentCard`) that carry no `Allow` option.

## Scope

In:
- Bounded, lock-checked unfinished-work auto-continuation engine (`unfinishedWorkContinuation.ts`) wired into `Orchestrator.ts` `handleTerminalRun` before `finalizeAppOwnedSubagent` delivers a premature completion to a parent coordinator, handling both incomplete manual-bound active SpecWeave increments and explicit unblocked unfinished-work admissions (preserving publication holds, Stop, holds, settlement, rate limits, external waits, review-only/sibling-owned work, and pending decisions).
- Exclude unfinished-work auto-continuation runs from `supersededMessageUserInputRequest` (shared + SQL projection) so an automatic wake never hides a genuine pending decision card.
- Inter-thread FYI wake continuation hint (`messageSenderNote.ts`), non-user open-decision carry without forced `**Blockers:**` repetition (`openDecisionNote.ts`), and unresolved-episode deduplication for `action.reason === "message"` toasts (`ThreadNotificationCoordinator.tsx`).
- Stronger anti-premature-stop execution wording in `RuntimeInstructions.ts`.
- `fullAccessAskGuard.ts` safety fixes (strip Markdown links/code spans before ordinary-use matching, protect `@handle`/bare public posts and pairing, expand routine process refusal recall, clarify policy-refusal prefix), superseded card filtering in `OrchestratorMcpService.ts`, and unreadable-page payment card exclusion in `ServiceUpdateReopenQuestions.ts`.

Out:
- Modifying or resuming live Video Factory film production or editing live `statev2.sqlite*` files.
- Weakening any protected approval gate (public posts/messages, spend, migrations, auth/payment changes, cloud resource deletion, unique work deletion, human-only steps, user Stop/Deny).

## Acceptance Criteria

- [ ] AC-01: When an eligible Full-access, non-plan thread (including coordinator-launched workers with `defersPullRequestWatchToParent === false`) completes cleanly with no queued/held runs, pending requests, open `reportedBlocker`, active subagents, external wait, or Stop/limit, Persi automatically dispatches a bounded continuation (deterministic `message:unfinished-continue:<runId>`, rechecked under `threadDispatch.withLock`, before `finalizeAppOwnedSubagent` delivers a premature completion) when either (a) its manually bound active SpecWeave increment still has `pending`/`in_progress` tasks (excluding review-only, sibling-owned, or PR-watched threads) or (b) its final assistant message explicitly admits unblocked unfinished work (including `"remains unfinished, and publication is on hold"` while preserving the publication restriction), stopping after a bounded cap per genuine person turn or on stagnation (zero progress).
- [ ] AC-02: Unfinished-work continuation runs never supersede pending `message`-mode `user_input` cards in `supersededMessageUserInputRequest` or `ProjectionStore.ts`.
- [ ] AC-03: Inter-thread FYI wakes (`messageSenderNote.ts`) remind workers to continue unfinished unblocked work instead of going idle; `openDecisionNote.ts` stops instructing non-user wakes to restate unchanged `**Blockers:**` and clarifies that resolving a decision does not end unfinished work; `ThreadNotificationCoordinator.tsx` deduplicates unchanged `action.reason === "message"` blocker toasts within an unresolved episode while still alerting again if resolved and later re-raised.
- [ ] AC-04: `RuntimeInstructions.ts` removes permission to `"name it as the next step"` for unblocked agent work in `REPORT_RULES` and instructs Full access threads not to stop after partial milestones, status answers, FYI wakes, or resolved decisions while assigned unblocked work remains.
- [ ] AC-05: `fullAccessAskGuard.ts` preserves protected questions including `@handle` / bare public-post questions containing Markdown preview links (R346) and pairing/session prompts (R444/R445), refuses expanded routine process approval cards (ordinal review rounds, merge/ship, close increment, preflight/build-and-test), and prefixes refusal messages as non-user policy refusals.
- [ ] AC-06: `OrchestratorMcpService.ts` (`openMessageQuestions`) excludes answered copies and superseded `message`-mode `user_input` requests; `ServiceUpdateReopenQuestions.ts` excludes unreadable-page `payment:v1:` cards (`isUnreadablePagePaymentCard`) at capture and reopen while preserving real checkout payment cards and unknown records.

## Approach

1. **`packages/shared/src/projectAttention.ts` + `apps/server/src/orchestration-v2/ProjectionStore.ts`**: Export `UNFINISHED_WORK_CONTINUATION_MESSAGE_PREFIX = "message:unfinished-continue:"` and exclude runs with that `userMessageId`/`startMessageId` prefix from `supersededMessageUserInputRequest` (both TS and SQL projection).
2. **`apps/server/src/orchestration-v2/unfinishedWorkContinuation.ts` + `Orchestrator.ts`**: Implement pure eligibility, admission detector, progress/stagnation check, genuine-person-turn cap counter, and continuation prompt builder. Wire into `Orchestrator.ts` `handleTerminalRun` after `releaseUnattendedHolds` + `startNextQueuedRun` and before `finalizeAppOwnedSubagent` so a coordinator-launched worker that auto-continues does not prematurely finalize and suppress its real final report.
3. **`messageSenderNote.ts`, `openDecisionNote.ts`, `ThreadNotificationCoordinator.tsx`**: Add concise continuation hint to inter-thread/peer sender notes; refine `withOpenDecisionNote` for non-user wakes vs. person wakes; track `action.reason === "message"` through unresolved episode dedupe in `ThreadNotificationCoordinator.tsx`.
4. **`RuntimeInstructions.ts` + tests**: Update `REPORT_RULES` and `STUDIO_FULL_ACCESS_DECISIONS_INSTRUCTIONS` (keeping prompt length tight within budget).
5. **`fullAccessAskGuard.ts`, `OrchestratorMcpService.ts`, `ServiceUpdateReopenQuestions.ts` + tests**: Fix Markdown-link stripping and `MUST_ASK_SIGNALS`, broaden routine process refusal recall and clarify refusal copy, align `openMessageQuestions` with `supersededMessageUserInputRequest` + `answeredRuntimeRequestCopy`, and filter `isUnreadablePagePaymentCard` at capture and reopen.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Cap automatic unfinished-work continuations at 2 consecutive runs per genuine person turn (including card answers and Telegram), plus immediate stop on stagnation (zero new tool calls and no reduction in remaining increment tasks) → reversible constant in `unfinishedWorkContinuation.ts`.
- D-02 Reuse `defersPullRequestWatchToParent` semantics for coordinator-launched worker eligibility so top-level and coordinator-owned workers qualify while nested worker subagents defer to their parent → reversible helper parameter.

### Open
- none

## Tasks

### T-01 Unfinished-work continuation module and Orchestrator wiring
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/projectAttention.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/unfinishedWorkContinuation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/unfinishedWorkContinuation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts | Test: persi checks run -- npx vp test run apps/server/src/orchestration-v2/unfinishedWorkContinuation.test.ts packages/shared/src/projectAttention.test.ts

### T-02 FYI wake hint, open-decision carry, and blocker toast episode dedupe
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/messageSenderNote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/messageSenderNote.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.alertToast.test.tsx | Test: persi checks run -- npx vp test run apps/server/src/orchestration-v2/messageSenderNote.test.ts apps/server/src/orchestration-v2/openDecisionNote.test.ts apps/web/src/components/ThreadNotificationCoordinator.alertToast.test.tsx

### T-03 Runtime instructions anti-premature-stop hardening
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/fullAccessDecisions.test.ts | Test: persi checks run -- npx vp test run apps/server/src/provider/RuntimeInstructions.test.ts apps/server/src/provider/fullAccessDecisions.test.ts

### T-04 Full access ask guard fixes and stale/unreadable card reconciliation
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/fullAccessAskGuard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/fullAccessAskGuard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdateReopenQuestions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdateReopenQuestions.test.ts | Test: persi checks run -- npx vp test run apps/server/src/mcp/fullAccessAskGuard.test.ts apps/server/src/serviceUpdate/ServiceUpdateReopenQuestions.test.ts
