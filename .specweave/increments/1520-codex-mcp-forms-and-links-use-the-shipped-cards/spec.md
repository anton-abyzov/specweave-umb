# Codex MCP forms and links use the shipped cards

## Problem

In a Codex thread, two kinds of MCP request are declined before anyone sees them (app `origin/main` `3c29c4075`):

- A form with a required field that has no default. `toMcpElicitationResponse` in `apps/server/src/provider/CodexMcpElicitation.ts` returns `decline`, and the handler in `CodexAdapterV2.ts` sends it at once.
- Every URL-mode request (`payload.mode === "url"`), for the same reason.

Claude threads already show both as cards: forms since 1481 (`McpElicitationForm.tsx`) and links since 1498 (`McpElicitationUrlCard.tsx`). The Codex declines also leave no trace in the thread. The only record is a server log line, so the person never learns that a server asked for something.

Source: report `.specweave/reports/threads/2026-11-25-mcp-november-2026-upgrades-features-gaps-and-ski-392614-07463f.md` ("What next", item 1) and `09-fable-pass-2.md`.

## Scope

In:

- A Codex form with a required field and no default, and every Codex URL request, are shown on the shipped form card and link card.
- Only a person answers them. An agent never does, Full access never does, and an automatic accept never does.
- Every remaining automatic decline or cancel in the Codex handler shows a thread notice.

Out:

- Project connections and ACP field types.
- Codex yes/no forms. They keep the generic approval and, under Full access, the automatic accept (owner decision, November 28; 0936 AC-03). `isConfirmOnlyElicitation` keeps its code.
- Matching a `-32042` retry to the person's earlier answer, as Claude does. Codex retries were not observed.
- In-thread OAuth sign-in for MCP servers.

## Acceptance Criteria

- [ ] AC-01: A Codex `form` (also `openai/form` and `openaiForm`) whose required field has no default, and whose schema the shared parser reads, is shown on the form card. The card's turn item carries `elicitation` with mode `form` and the server's schema, and offers only Decline and Cancel. The person's Submit reaches Codex as `{ action: "accept", content }`, with the content checked against the form. Decline and Cancel reach Codex as `decline` and `cancel`.
- [ ] AC-02: A Codex `url` request whose link passes `checkMcpElicitationUrl` is shown on the link card, with the link exactly as the server sent it. "I'm done, continue" reaches Codex as `{ action: "accept" }`. Decline and Cancel reach Codex as `decline` and `cancel`.
- [ ] AC-03: The orchestrator applies the 1481 and 1498 answer rules to Codex cards. An agent's answer is refused. An accept without the card's own answers is refused: Full access, any automatic responder, or a bare accept on a link card. An answer sent before the card's item lands, other than Decline or Cancel, is refused. Raw form answers stay out of durable records and reach the Codex adapter only through the in-process hand-off.
- [ ] AC-04: Codex yes/no elicitations are unchanged. They keep the generic approval card with Approve, and under Full access they are still accepted automatically. `isConfirmOnlyElicitation` keeps its code, and Full access never accepts a Codex card.
- [ ] AC-05: Every remaining automatic decline or cancel in a Codex turn shows a `system_notice` in the thread. The cases, with the Claude notice text reused:
  - a refused link;
  - a link in a turn without a person (a worker, a routine, or an agent's message);
  - a form the card cannot show;
  - a form that asks for a secret;
  - an unattended form nobody answered in 5 minutes;
  - an answer that does not fit the form, or whose hand-off was lost.

  Each notice has its own id per request. A request with no active turn has no turn to hold a notice, so it stays a log warning (proof limit).
- [ ] AC-06: A pending Codex card is swept as cancelled at the end of its provider turn, as Claude forms are (1493), and the EventSink guard never lets that sweep erase an answer.

## Approach

1. `apps/server/src/orchestration-v2/ClaudeFormResponses.ts`:
   - Add `CODEX_CARD_NATIVE_PREFIX = "mcp-elicitation-card:"`.
   - `isClaudeFormRequest` also accepts a Codex request whose native id starts with that prefix.
   - Today's Codex yes/no approvals keep `mcp-elicitation:<server>`, so they never match.
   - This one predicate drives the person-only gate (`checkFormResponse`), the turn-end sweep (`isDismissedAtTurnEnd`) and the EventSink cancellation guard, so all three cover Codex cards with no change of their own.
2. New `apps/server/src/provider/CodexMcpElicitationCard.ts`, so `CodexAdapterV2.ts` (already 8,459 lines) grows only by its wiring.
   - `planCodexMcpElicitation` is a pure function. Its result is one of:
     - `approval` for today's yes/no path;
     - `answer` with a response and an optional notice;
     - `card` with the elicitation and the response for each answer.
   - `showCodexMcpCard` is the effect that emits the card, waits for the person or the unattended timer, and settles it with the 1493 closing protocol (`beginClosingClaudeForm`).
   - Its dependencies are injected so tests drive it without a Codex process.
   - The module reuses the Claude notices, `elicitationResultForDecision`, `checkMcpElicitationUrl`, `isClaudeTurnWithoutPerson`, `isUnattendedClaudeTurn` and `ELICITATION_CARD_OPTIONS`.
3. `CodexAdapterV2.ts`:
   - The handler finds the turn first, then the studio-code auto-accept, then the plan.
   - It reads who is present from the owner turn (`approvalOwnerCodexTurn`), not a subagent's.
   - A new pending kind `mcp-card` holds the answer Deferred. `respondToRuntimeRequest` takes the handed-off raw answers for it.
   - Notices are `system_notice` turn items on the owner turn.
4. `FullAccessApprovals.ts`: update the stale comment only.
5. Tests:
   - `CodexMcpElicitationCard.test.ts` covers the plan and the card;
   - `Orchestrator.claudeForms.test.ts` adds Codex-driver cases;
   - `FullAccessApprovals.test.ts` covers both sides of the split.

Rejected:

- Widening the driver check alone, which would refuse the Full access accept on Codex yes/no approvals.
- Removing the Full access exemption (owner kept it).

Risks:

- A Codex Stop leaves the handler waiting on its Deferred, as every Codex approval does today. The turn-end sweep closes the card durably, and a later answer is refused.
- No live Codex MCP server is exercised in tests (proof limit).
- A schema's numeric bound reaches the app already decoded to a JavaScript number, so a bound with more digits than a double holds (`minimum: 1.0000000000000001`) is checked as its rounded value. No code in the app sees the original text (proof limit, review round 18).
- The turn-end wiring in `CodexAdapterV2.ts` (`closeTurnMcpCards`, `closingCardTurns`) has no adapter-level unit test; the card's own close paths are tested (proof limit).

## Decisions

### Asked
- D-01: Should Codex yes/no forms under Full access still auto-accept? Yes: keep `isConfirmOnlyElicitation` and 0936 AC-03 (owner, November 28, via the coordinator).
### Defaulted (change any before sw-do)
- D-02: Turns without a person follow the Claude rules. A link is declined with a notice. A form in an unattended thread shows its card and is cancelled after 5 minutes with a notice (reversible).
- D-03: Codex `openai/form` and `openaiForm` requests whose schema the shared parser reads use the form card. A Codex form the parser cannot read is cancelled with a notice, as in Claude (reversible).
- D-04: The card's native id is `mcp-elicitation-card:<server>:<random uuid>`. The handler sees no per-request JSON-RPC id, and `elicitationId` is chosen by the server (reversible).
- D-05: The yes/no reader answers a form only when it can read every field and every choice word by word as yes, no, or how long (once, session, always, the current chat). Every field, required or optional, must be such a choice, a how-long switch named so by its key, or an optional free field with no default that is left empty. A field with choices is answered from its yes, never from its default. Any other field, an unread schema, or nested choices go to the form card for the person, Full access included. A wording the reader does not know asks the person, never the reverse (review rounds 3 to 6, reversible).
### Open
- none

## Tasks

### T-01 Codex cards pass the person-only gate, the turn-end sweep and the cancel guard
- AC: AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ClaudeFormResponses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.claudeForms.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessApprovals.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessApprovals.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Orchestrator.claudeForms.test.ts apps/server/src/orchestration-v2/FullAccessApprovals.test.ts

### T-02 Codex required-field forms and links open the shipped cards, and declines show notices
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexMcpElicitationCard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexMcpElicitationCard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/CodexMcpElicitationCard.test.ts apps/server/src/provider/CodexMcpElicitation.test.ts

## Review

Adversarial review: Gemini 4 Neon if it has quota, else GPT-6.2 Sol, else Muse Wonder Full 1.0 at High. Never Grok.
