# One send, one message: no duplicate messages from the composers under load

## Problem

On December 6, 2026 at about 1:12 AM EST the owner's message to the specweave coordinator on M5 ("I want to install Percy or SpecWeaveCode ... to my Apple Watch right now...") appeared twice in a row. His words: "sometimes when it's quite a heavy load ... it posts duplicated messages ... maybe ... the button gets kind of disabled, and then I type a space and then submit again, and it kind of doubles."

Evidence, live database on M5 (`orchestration_v2_projection_messages`, thread `project-coordinator:aed6d625-...`):

- `coordinator-send:...:4b367b9b-...`, created 06:09:40.878 UTC, text ends `duo. ` (one space).
- `coordinator-send:...:ef2ce410-...`, created 06:09:45.268 UTC, text ends `duo.  ` (two spaces).

Two commands with two ids, 4.4 s apart, differing by one typed space. Neither is a replay: increment 1668's held send replays an unchanged draft once and ends on an edit.

Cause, on `origin/main` at `ed96134f7`:

1. **The box stays editable while a send is in flight.** `CoordinatorComposerForm` (`apps/web/src/components/studio/CoordinatorComposer.tsx`) turns the Send button off while `submitting`, and leaves the textarea as it is.
2. **A send that succeeded leaves its text in the box if the box changed meanwhile.** `submitCoordinatorDraft` ends with `composer.clearSentPrompt(promptRevision)`, and `clearSentPrompt` (`apps/web/src/studio/projectCoordinatorComposer.ts`) clears only when `state.promptRevision === revision`. One typed space changes the revision, so the sent text plus a space stays, Send turns on again, and the next Enter sends it.
3. **The send's identity is its text.** `routingSend` (`apps/web/src/components/studio/ProjectWorkspaceSurface.tsx`) takes the command id from `receipt.forPrompt(JSON.stringify([project.id, text, sourceThreadId, attachments]))` and forgets it on success. The same message with one more space is a new command, and the server (`ProjectCoordinatorAttachments.send`) rightly accepts it.

Under load the send takes seconds instead of milliseconds, which is what opens the window for the extra key.

Reproduced headlessly on the released 1.1.55 build (server paused for 2.5 s while the send is in flight, a space typed, Enter pressed again): the stand-in provider received the message twice in 2 of 5 timings. Log: `~/.specwithcode/m5/scratch/2026-12-06-duplicate-send/repro-1.1.55.log`.

The same two faults exist in neighbours:

- **Project-routed sends from the thread view** (`sendProjectComposerDraft` in `apps/web/src/studio/projectMessageRouting.tsx`): its `clear` skips when `promptRef.current !== prompt`, and it sends through the same `routingSend`.
- **Thread composer** (`onSend` in `apps/web/src/components/ChatView.tsx`): one press cannot send twice (`sendInFlightRef`, one `commandId` and `messageId` per press, reused by `retryTransientSend`). But a send that fails without a clear answer puts the draft back, and the next press makes new ids, so a message that did land is sent again.

Percy has no composer of its own: it uses the coordinator composer (a `personal` project) and the thread view. The React Native app sends from a durable outbox that keeps one id per message and is not affected.

## Scope

In: the web app's coordinator composer (projects and Percy), project-routed sends from the thread view, the thread composer's resend after an unconfirmed failure, server tests for repeated command ids, and a headless scenario added to 1668's harness.

Out: the native iOS, Android and Watch apps; changing what 1668's held send does (when it holds, its 10 minutes, its 30 s rule); a server rule that drops same-text messages by time (a person may send "continue" twice on purpose).

## Acceptance Criteria

- [ ] AC-01: While a coordinator send is in flight the composer shows "Sending…" and Send is off; a second click or Enter starts no second send. The box stays open for typing the next message.
- [ ] AC-02: When a coordinator send is confirmed, its text leaves the box even if the box changed during the send; only what was typed after it stays. The same holds for project-routed sends from the thread view.
- [ ] AC-03: A coordinator message goes out without trailing whitespace, and a draft whose send was not confirmed keeps its command id when sent again with the same content apart from trailing whitespace.
- [ ] AC-04: A thread message whose send failed without a clear answer keeps its command id and message id when the restored draft is sent again unchanged apart from trailing whitespace. This holds for a message with files or context cards too, as long as they are the same (follow-up PR 1353, after the independent review of `fc7f16fb3`).
- [ ] AC-05: The server answers a repeated coordinator command id, one after another or at the same time, with success and one stored message.
- [ ] AC-06: 1668's held send is unchanged: a held message is replayed once, and a press at the moment of the replay adds no second message.
- [ ] AC-07: The headless scenario `coordinator-slow-edit` delivers each message once on a build of this branch (1.1.55 delivers two).

## Approach

1. `apps/web/src/lib/sendIdentity.ts` (new, pure): `outgoingText` (no trailing whitespace), `draftSendFingerprint`, `remainderAfterSent` (what was typed after a sent text), and a small per-draft registry that keeps the ids of an unconfirmed send until it is confirmed or the content changes.
2. Coordinator composer: a visible "Sending…" while `submitting`; `clearSentPrompt(revision, sentText)` removes the sent text by the remainder rule; `submitCoordinatorDraft` sends `outgoingText`.
3. `routingSend`: the receipt key uses `outgoingText`, so a trailing space is the same message while it is unconfirmed.
4. `sendProjectComposerDraft`: `clear` uses the remainder rule.
5. Thread composer: an unconfirmed failure remembers `{ messageId, commandId }` for the restored draft; the next send of the same content reuses them. The server already answers a repeated command id with the first result.
6. Tests: unit and component tests in the web app, service tests on the server, and the harness scenario.

Decision: the coordinator's text stays in the box until the server confirms, and is cleared then, whatever was typed after it. Clearing it at the press would lose the message if the window reloads while the server is failing. The box is not locked: typing the next message during a send is existing, tested behaviour (`ProjectWorkspace.attachments.test.tsx`, "preserves newer composer input"), and a lock would stop typing for seconds exactly when the machine is loaded.

Rejected: a server window that drops a repeated text (blocks deliberate repeats); reusing an id for an edited message (the server would answer with the first text and the edit would vanish silently).

Risk: 1668's held send reads `submitting` and the draft's fingerprint. Neither changes; AC-06 and the harness guard it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 No lock; clear the sent text on confirmation even when the box changed after it → as above (reversible). The task asked for a lock; it was dropped because it removes type-ahead and the clear rule already closes the duplicate.
- D-02 Only trailing whitespace is ignored in a message's identity; any other edit is a new message → default (reversible).
### Open
- none

## Tasks

### T-01 Send identity helpers
- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/lib/sendIdentity.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/sendIdentity.test.ts] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run src/lib/sendIdentity.test.ts

### T-02 Coordinator composer locks, shows Sending and clears what was sent
- AC: AC-01, AC-02, AC-03, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorComposer.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.attachments.test.tsx] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run src/components/studio/CoordinatorComposer.test.ts src/components/studio/ProjectWorkspace.attachments.test.tsx src/components/studio/useCoordinatorHeldSend.test.tsx

### T-03 Project-routed sends clear what was sent
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectMessageRouting.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectMessageRouting.test.ts] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run src/studio/projectMessageRouting.test.ts

### T-04 Thread composer keeps ids across an unconfirmed failure
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run src/lib/sendIdentity.test.ts

### T-05 Server tests for repeated command ids
- AC: AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectCoordinatorService.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && vp test run apps/server/src/project/ProjectCoordinatorService.test.ts

### T-06 Headless scenario, review on Gemini 4 Neon, PR and merge
- AC: AC-07 | Files: [.specweave/increments/1681-composer-duplicate-send/reports/] | Test: node ~/.specwithcode/m5/scratch/2026-12-06-duplicate-send/harness/verify-held-send.mjs <evidence> <app> coordinator-slow-edit coordinator coordinator-instant
