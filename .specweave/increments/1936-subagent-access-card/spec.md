# 1936 Subagent access requests answerable and discoverable

## Problem

On December 18, 2026, at 05:32:57 UTC, the delegated task "Persi Jarvis runs tests in VS Code" called `request_access` for Visual Studio Code. Its parent is "Persi Jarvis for Mac" (`mcp:98969a6e-5bb1-4f86-bdb1-4a087500607f`). Anton, on M5 with Persi 1.3.2, saw "Waiting for your answer: Claude wants to use Code". Neither the child nor the parent had a button to answer it. An unrelated "Input needed" toast from another thread sat over the view.

What failed:

- **Child controls.** On 1.3.2 the subagent slide-over renders the child transcript-only and hides the composer. The Allow/Deny card lives on the composer. PR #1778 (`fdfa89bfd7`, first in 1.3.4) shows the card in the slide-over, but nothing tests it: `SubagentPeek.test.tsx` mocks `ChatView`, and the overlay decision is inline in `ChatView.tsx:5317-5322` and `:16700-16701`.
- **Parent discoverability.** On main, the parent pane still has nothing that says a child waits on the owner:
  - The subagents chip shows no sign of a waiting child (`SubagentsChip.tsx:129-140`).
  - The Threads row that says "Approval requested" opens the parent, not the child (`ThreadsPane.tsx:1218-1221`).
  - The coordinator's "waiting for access" list skips nested subagents (`CoordinatorConversation.tsx:368-377`).
  - Opening the parent withdraws the child's toast (`ThreadNotificationCoordinator.tsx:400-408`).
- **Stale state.**
  - `studio_thread_read` reports `pendingRequestCount: 0` while an access or secret card is pending (`OrchestratorMcpService.ts:1083-1085`), so parents and coordinators report the child as working.
  - A pending card whose run ended is never closed: `LeakedNodeSettlement.ts:251-254` exempts it. It blocks settle and archive, and every click fails with `agent_stopped`.
- **Unrelated notifications.**
  - Every toast uses the same bare title, whatever thread it comes from (`ThreadNotificationCoordinator.tsx:772-792`).
  - A child's toast is raised even when that child's slide-over is open (`:880-885`).
  - One toast slot per host thread closes a parent's still-pending toast when its child raises one (`alertToasts.ts:24-28`).
- **Wording.** "Use Code" comes from the running app's short macOS name (`computerUseSteps.ts:798-815`). The agent asked for "Visual Studio Code".

Evidence: the map is in `reports/map.md` and the incident screenshots are in `reports/incident/`.

## Scope

In:
- The child slide-over card: tested, plus a footer that points at it.
- Parent-side entry points that open the waiting child.
- The pending count in `studio_thread_read`.
- Settling pending cards on ended runs.
- Toast source labels, suppression while the child is on screen, and one toast slot per request family.
- The full app name on access cards.

Out:
- Changing how app grants are keyed. Keying by bundle id instead of the running name changes an access path, so it waits for the owner (D-04).
- A subagent surface on the full-page `/_chat` parent route.
- Listing access cards in `studio_pending_request_list`.
- Moving the toast stack below the slide-over header.

## Acceptance Criteria

- [ ] AC-01: In the subagent slide-over, a delegated child's pending access card is visible and clickable, never hidden or inert. The footer tells the owner to answer the card above, and says "delegated task" for an app-owned child.
- [ ] AC-02: When a child waits on the owner, the parent's project pane shows a notice naming the child and what it needs. Its Open button opens that child's slide-over. The closed subagents chip shows a waiting dot.
- [ ] AC-03: In the Threads list, clicking a parent row whose "needs you" comes only from a child opens that child. The coordinator's waiting-for-access list includes nested subagents of its workers.
- [ ] AC-04: `studio_thread_read` counts the access and secret cards waiting on a live run in `pendingRequestCount`, and returns to 0 once the card is answered.
- [ ] AC-05: A pending access or secret card whose run ended at least 10 minutes ago is closed as cancelled. Thread settle and archive no longer wait on it. The child slide-over does not offer Allow/Deny for a card whose run has ended.
- [ ] AC-06: No in-app toast is raised for a child whose slide-over is open, and opening the slide-over withdraws that child's toast. A toast from a thread other than the one on screen starts with "Another thread:". A child's toast shown while its parent is on screen names it as a subagent of that parent.
- [ ] AC-07: A child's toast does not close its parent's toast for a different pending request.
- [ ] AC-08: An access card for a running app names the app the grant covers first, then its full name when that differs ("Use Code (Visual Studio Code)"). The full name is left out when it is not plain text, runs over 48 characters, or comes from a bundle other than the one the app runs from. The stored grant key stays unchanged.

## Approach

There are four lanes, one branch and one pull request each, all cut from app `main` at `90b3d63426`. The lanes share no files.

- **Lane A (T-01, T-02), web slide-over and parent.**
  - Move the overlay decision into a pure `composerOverlayState` helper in a new `ChatView.composerOverlay.ts`. `ChatView.tsx` must not grow, and it is already over 1,500 lines.
  - Build the slide-over footer and the run-ended check from one shared predicate.
  - Add a `SubagentNeedsYouNotice` to `ProjectWorkerPane` and a waiting dot to `SubagentsChip`.
  - Add `threadAttentionOpenTarget` in `shellModel.ts`, used by `ThreadsPane`, which must stay under 1,500 lines.
  - Put the nested-subagent expansion in `accessWaiting.ts`, so `CoordinatorConversation.tsx` does not grow.
- **Lane B (T-03), notifications.**
  - Add `subagentPeekStore.ts`, set where `ProjectWorkspaceSurface` opens and closes the slide-over.
  - `ThreadNotificationCoordinator` reads the store to suppress toasts, withdraw them and label their source.
  - `alertSourceLabel` lives in `threadAlertText.ts`. `alertToasts` keys by tag plus request family.
- **Lane C (T-04, T-05), server.**
  - Export one `pendingPersonCardCount` predicate from `ProjectionStore.ts`. `OrchestratorMcpService` and `handoffLocalThread` use it.
  - `LeakedNodeSettlement` settles pending cards on runs that ended at least `LEAKED_NODE_MIN_AGE` ago, with the shape `ProviderRuntimeRecoveryService` uses.
  - `DeferredThreadResolution` and `InactiveThreadArchiveGuard` count only cards on live runs.
- **Lane D (T-06), app name.**
  - Add an optional `displayName` to the app info contract.
  - The desktop app returns the bundle's own name when it differs from the running name.
  - `accessGate` uses that name for the label only. The key stays on the running name.

Risks:
- Settling a card on an ended run closes an access request. That is a tightening: the agent that asked has already stopped.
- The label change does not touch grant keys or gate checks (`computer/handlers.ts:245-249` compares keys only).

Rejected: patching the 1.3.2 build. Releases go from main only, and 1.3.4 already carries #1778.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 One increment, four pull requests (lanes A to D), so each review stays small. Reversible.
- D-02 A stale card is cancelled 10 minutes after its run ends, reusing `LEAKED_NODE_MIN_AGE`. Reversible.
- D-05 A card whose display name differs from the running name shows both, running name first: "<running name> (<display name>)". The card always names what Allow grants, and truncation can cut only the display name. The display name is shown only when it is plain text (no control, format, direction or zero-width characters, no parentheses), at most 48 characters, holds the running name as a whole word, and comes from the bundle the app runs from. Otherwise the card shows the running name alone. A display name alone, or first, would let an agent-made bundle hide or crowd out the app the grant covers (verifier and review findings). Not reversible without reopening that gap.
- D-06 Two pending requests from one thread each keep their own toast; only a newer toast for the same request replaces the older one. Reversible.
- D-03 The toast source prefix reads "Another thread:" and "Subagent of <parent>:". Native notifications keep their current label. Reversible.
### Open
- D-04 Keying app grants by bundle id, so a grant made while VS Code was closed matches "Code" once it runs. This changes an access path, so it waits for the owner.

## Tasks

### T-01 Slide-over card tested and footer pointing at it
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.composerOverlay.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.composerOverlay.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentPeek.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentPeek.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && corepack pnpm exec vp test run src/components/ChatView.composerOverlay.test.ts src/components/studio/shell/SubagentPeek.test.tsx

### T-02 Parent notice, chip dot, Threads row and coordinator list open the waiting child
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentNeedsYouNotice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkerPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkerPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentsChip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentsChip.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/accessWaiting.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/accessWaiting.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && corepack pnpm exec vp test run src/components/studio/ProjectWorkerPane.test.tsx src/components/studio/shell/SubagentsChip.test.tsx src/components/studio/shell/ThreadsPane.test.tsx src/studio/shellModel.test.ts src/studio/accessWaiting.test.ts src/studio/threadSubagents.test.ts

### T-03 Toasts name their source, stay off an open slide-over and keep one slot per request
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/subagentPeekStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.alertToast.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadAlertText.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadAlertText.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/alertToasts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/alertToasts.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && corepack pnpm exec vp test run src/components/ThreadNotificationCoordinator.alertToast.test.tsx src/components/ThreadNotificationCoordinator.test.tsx src/components/threadAlertText.test.ts src/alertToasts.test.ts

### T-04 studio_thread_read counts pending access and secret cards
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/handoffLocalThread.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpToolkit.integration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/pendingPersonCards.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && corepack pnpm exec vp test run src/mcp/OrchestratorMcpToolkit.integration.test.ts src/orchestration-v2/pendingPersonCards.test.ts

### T-05 Pending cards on ended runs are settled
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LeakedNodeSettlement.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LeakedNodeSettlement.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DeferredThreadResolution.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/DeferredThreadResolution.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/InactiveThreadArchiveGuard.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && corepack pnpm exec vp test run src/orchestration-v2/LeakedNodeSettlement.test.ts src/orchestration-v2/DeferredThreadResolution.test.ts

### T-06 Access cards name the app in full
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/computerUse.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/MacComputerUse.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseSteps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseSteps.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/accessGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/accessGate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/requestAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/requestAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseJxaScripts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/handlers.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && corepack pnpm exec vp test run src/access/accessGate.test.ts src/mcp/toolkits/orchestrator/requestAccess.test.ts src/mcp/toolkits/computer/handlers.test.ts && cd ../desktop && corepack pnpm exec vp test run src/computerUse/computerUseSteps.test.ts
