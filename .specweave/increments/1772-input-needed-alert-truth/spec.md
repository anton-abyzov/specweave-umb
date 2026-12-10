# Input needed alerts name the thread and question and drop settled relays

## Problem

On December 10, 2026, M5 showed "Input needed · Percy coordinator · Open topic" while the specweave coordinator the owner was reading had just said "Blockers: none". No card was open anywhere. The alert came from the Persi project's coordinator, whose report blocker relayed a question from its child topic "M5 CPU hog processes". The card was answered at 20:19:57 UTC and the child reported "Blockers: none" at 20:23 UTC. The coordinator relayed the question at 20:20, then restated it at 20:37, 20:39 and 20:40. Each turn's open-decision note asked it to restate what was still open and never said the linked topic had closed.

The alert also misled. It named the coordinator by its stored title, "Percy coordinator" (the old name). It did not say which project or what question. It appeared over another project's view.

## Scope

In: the open-decision note says which topics linked in the Blockers paragraph now have nothing open; the "Input needed" toast and system notification name the thread by its current name, the project when it is not the one on screen, and the question. Out: closing a relayed blocker without the agent's own report (it could hide a real question), and renaming stored thread titles.

## Acceptance Criteria

- [ ] AC-01: When a thread's open decision links `studio://thread/` topics in its Blockers paragraph, and a linked topic now has no open card and no open decision, the turn's note names that topic and says it has nothing open, so the agent can report "Blockers: none".
- [ ] AC-02: A linked topic that still has a card or decision open, or that cannot be read, is not named as settled.
- [ ] AC-03: The toast and system notification for a coordinator thread name it by its project's display name ("Persi", never "Percy coordinator").
- [ ] AC-04: The toast names the project when the thread belongs to a project other than the one on screen.
- [ ] AC-05: The toast shows the question: the open card's prompt, or the report blocker's text, shortened.
- [ ] AC-06: Unchanged: the toast closes when the card is answered or the thread's next report says "Blockers: none".

## Approach

- `apps/server/src/orchestration-v2/openDecisionNote.ts`: parse topic links from the blocker; `withOpenDecisionNote` takes the settled ones and adds one sentence.
- `apps/server/src/orchestration-v2/ProviderTurnStartService.ts`: read the linked shells (only when a note is added) and pass the settled ones.
- `apps/web/src/components/threadAlertText.ts` (new): pure helper for the toast's thread name, project and question; used by `ThreadNotificationCoordinator.tsx`.
- Rejected: auto-closing a coordinator blocker when its linked child settles. A coordinator's own question often links a finished worker ("[Release] is ready; should I ship?"), so it would hide real questions.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: a relayed blocker closes only through the agent's next report, with the note as evidence (no heuristic auto-close).
### Open
- none

## Tasks

### T-01 Note names settled linked topics
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/openDecisionNote.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/openDecisionNote.test.ts

### T-02 Toast names thread, project and question
- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/threadAlertText.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/threadAlertText.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/threadAlertText.test.ts
