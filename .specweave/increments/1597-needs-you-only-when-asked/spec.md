# Needs you only when a person must act: held queues and stale subagent requests stop counting

## Problem

On December 1, 2026, at 10:55 AM EST, the owner's Threads pane on M5 read "3 need you · partial, 1 on M5 · 12 working". The Needs you group listed "Remote desktop to m1" with "Queue held" and "1 request from subagents", but the worker was progressing. A popup said "Input needed on m3: Tandem voice and report synthetic monitoring".

The owner wrote: "I don't believe that we have anything here that is really blocked ... Go ahead and fix when we show it, when it really needs me."

Cause on M5: the worker's first delegated attempt, `rd-multi-session-1`, failed on November 28. It kept one held queued message, the coordinator relaying the owner's control-grant decision. The relaunched attempt, `rd-multi-session-2`, carried the work on. The app treated a held queue as a "needs you" action (`observeProjectThread` pushed a `held` request). Subagent actions fold into their root, so the worker counted in the badge, was listed under Needs you, and raised the "Queued messages need a decision" popup.

The m3 popup's thread is in a project m3 does not share with M5 (`outside_grant_scope`), so it could not be read from M5.

## Scope

In: a held queue (a thread's own, or a subagent's) is not a "needs you" item in counts, groups, subagent request lists or popups. It still shows as "Queue held" in its own tone. The stale held message behind the screenshot is cleared.

Out: other reasons keep counting:

- an answer card, a permission or sign-in prompt
- a plan ready to review
- a report's Blockers
- a usage-limit stop (1578)

The m3 popup is not covered.

## Acceptance Criteria

- [x] AC-01: A held queue, on a thread or on a subagent folded into it, adds nothing to the project count, the Needs you group or the "N requests from subagents" list.
- [x] AC-02: A held queue raises no desktop popup.
- [x] AC-03: The row still says "Queue held" with a distinct held tone, and Overview still says "N queued messages held · Resume or discard" without an attention mark.
- [x] AC-04: The stale held message on `rd-multi-session-1` is cleared.

## Approach

- `packages/client-runtime/src/state/projectAttention.ts`: drop the `held` request.
- `apps/web/src/studio/projectWorkspaceModel.ts`: a held queue no longer forces Needs you.
- `apps/web/src/studio/shellModel.ts`: new `held` tone.
- `threadCards.css`: a muted ring.
- `apps/web/src/studio/overviewModel.ts`: the held state wording no longer depends on attention.

Rejected: counting only stale held queues. The owner and coordinator asked that a held queue alone never count.

## Decisions

### Asked

- D-01: Should a held queue alone count as Needs you? No. The owner said so on December 1, 2026: "fix when we show it, when it really needs me". The coordinator relayed it as "A held queue alone ... should show as working or held, not as needs you".

### Defaulted

- D-02: The cancelled message's content is already recorded as D-05 in `decision_remote_desktop.md`, so cancelling it loses nothing.

### Open

- none

## Tasks

### T-01 Held queues stop counting; held tone; clear the stale card

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/threadCards.css, tests beside each | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/projectAttention.test.ts apps/web/src/studio (1,875 pass). The web components and studio suites, 14,649 tests, also pass.

PR: https://github.com/anton-abyzov/specwithcode/pull/1187

Merged on December 1, 2026 as `bb0c7d46875c72b5674d1fa9041562bc0d98cb3c` (all 27 checks green) and sent to the "Release SpecWithCode 1.1" thread. The stale held message on `rd-multi-session-1` was cancelled. The m3 popup (`outside_grant_scope`) was not checked.
