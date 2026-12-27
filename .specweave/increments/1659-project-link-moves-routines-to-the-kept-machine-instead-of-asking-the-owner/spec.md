# Project link moves routines to the kept machine instead of asking the owner

## Problem

On November 24, 2026 the owner linked EasyChamp on m1 and m4 and wanted four m4 routines to run on m1. The link dialog only says "N routines on <joining> stop running … turn them off or delete them; create the ones you still need on <kept>" (`ProjectLinkDialog.tsx`). An agent on m1 then recreated the routines by hand (rewriting paths and models) and could not pause the m4 copies, because a fleet grant may never change another machine's routines (`refuseGrantRoutineChange`, `apps/server/src/mcp/workGrantAccess.ts`). Its report ended Blocked: "On m4: confirm the 4 routines are off … otherwise they may run twice tomorrow." The four m4 copies were in fact still enabled until a worker on m4 paused them at 19:03 UTC.

The rule against grants touching routines is deliberate and stays. The gap is that the link, which the owner approves on both machines, does not hand the routines over itself, although the app already has a safe move: `ScheduledTaskTransfer` (stage on target turned off, pause here, enable on target once, idempotent by operation id, used by Away mode).

## Scope

In: the link dialog lists the joining machine's routines with a per-routine choice (Move to <kept> (default), Keep on <joining>, Leave off), and the link commit runs each Move through the existing runner-move protocol; results show per routine; a routine that cannot move stays paused on the joining machine and is named.

Out: changing the grant rule; webhook routines (their URL is machine-local, they stay and are named); Chrome or account sign-ins the routine needs on the new machine (listed as a note, not moved).

## Acceptance Criteria

- [ ] AC-01: The link review lists each routine on the joining machine with Move to <kept> selected by default, plus Keep on <joining> and Leave off.
- [ ] AC-02: After the commit, every routine set to Move is staged on the kept machine, paused on the joining machine, then enabled on the kept machine exactly once, through `ScheduledTaskTransfer` with one operation id per routine; at no point are both copies enabled.
- [ ] AC-03: A move the target refuses or does not answer leaves the joining copy paused and the dialog names it with Try again; a retry with the same operation id never enables twice.
- [ ] AC-04: Webhook routines are never moved and are named as staying; a routine whose prompt names the joining machine's project folder gets that folder rewritten to the kept machine's folder.
- [ ] AC-05: The result lists, per moved routine, what may need setting up on the kept machine (for example a signed-in browser profile), from the routine's own brief, without blocking the link.

## Approach

1. `ProjectLinkDialog.tsx`: routine choices in the review.
2. Link commit path (`apps/server/src/project/ProjectLink.ts` commit, after the lock is released) calls `ScheduledTaskTransfer` per moved routine; the owner's approval of the link on both machines is the consent, recorded on the move.
3. Result rows in the dialog.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Default per routine is Move to the kept machine (matches what the owner did by hand).
- D-02 The grant rule stays: only the link, approved by the owner, moves routines.
### Open
- none

## Tasks

### T-01 Routine choices in the link review
- AC: AC-01, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectLinkDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectLinkDialog.test.tsx] | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectLinkDialog.test.tsx

### T-02 Commit moves routines through the runner move
- AC: AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskTransfer.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.routines.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectLink.routines.test.ts

### T-03 Per-routine results and setup notes
- AC: AC-03, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectLinkDialog.tsx] | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectLinkDialog.test.tsx
