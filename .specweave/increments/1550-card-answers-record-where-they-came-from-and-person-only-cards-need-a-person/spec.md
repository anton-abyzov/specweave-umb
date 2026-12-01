# 1550 Card answers record where they came from and person-only cards need a person

## Problem

Follow-up to the 1498 review (`.specweave/increments/1498-mcp-servers-can-ask-you-to-open-a-link-in-claude-threads/reports/review.md`, rounds 2 and 3): a card answer carries no trustworthy "who". References are on the app's `origin/main` (`3c29c4075`, November 28, 2026).

- **One unchecked command.** Almost every card is answered through one command, `runtime-request.respond`:
  - tool approvals;
  - `user_input` questions and ask_user;
  - Codex yes/no forms;
  - Claude MCP forms and link cards (1481, 1498);
  - project-action and Gmail-send cards.

  Its payload (`packages/contracts/src/orchestrationV2.ts:3647-3658`) has no principal, machine or session. `ws.ts:2103-2108` stamps every command `createdBy:"user"`, `creationSource:"web"`, whatever the session. `dispatchRuntimeRequestRespond` (`apps/server/src/orchestration-v2/Orchestrator.ts:9008`) checks request status only.
- **The only agent marker is client-set.** It is `answeredByThreadId`, which the sender sets itself. `checkFormResponse` (`ClaudeFormResponses.ts:291-342`) refuses an agent only when that field is present, so a raw RPC that leaves it out passes as the person.
- **Client commandIds may start with `server:`.** `OrchestrationEventStore.ts:292` then records actor `"server"`.
- **Secret and access cards record no actor.** They have their own RPCs (`ws.ts:2350`, `ws.ts:2354`, `secrets/SecretRequests.ts:94-182`, `access/AccessRequests.ts:227`).
- **A fleet-paired window and machine A's code share one principal.** A window on machine A that reaches machine B over the tailnet fleet pairing (`studioFleet.ts:493-533`) holds a `one-time-token` session whose principal is `coordinator{A}` (`auth/http.ts:743-747`, `EnvironmentAuth.ts:1266`). A's management key (`fleet-invitation`) and A's worker grants (`mcp-client`, `McpOAuth.ts:502-520`) carry the same principal. So whoever holds A's fleet token can mint a WebSocket session on B and answer:
  - link cards (1498);
  - form cards (1481);
  - tool approvals, secret cards and access cards.
- **Phone codes are already safe from other machines.** `phoneMint` refuses any coordinator principal (`studioFleetHttp.ts:1097-1100`), so only a non-coordinator session on B with `access:write` can mint a `phone-link` code. That means B's own app, an approved device, or local code on B. A hub's management key cannot mint one.
- **Code on B can pose as the owner (residual, below).** The local CLI credential (`<secretsDir>/local-cli-credential.bin`) can mint an `access:write` pairing code that passes `isLocalOwnerSession` (`RpcAuthorization.ts:505-529`). Agent shells are not blocked from the CLI (`AgentProtectedPaths.ts:13-31`).
- **What already exists.** `apps/server/src/auth/personDevice.ts:66-87` defines a person's own approved device: a Connect or phone-link sign-in, own approved `jkt` key, no principal, not a bot.

## Scope

In:
- a server-derived provenance (`answeredBy`) on every card answer;
- one gate that decides who may accept each card kind;
- an in-process `system` provenance for the app's own responders;
- refusing client `server:` commandIds;
- the project-action gate placed before the change is applied;
- a person-only card that says where to answer before the press when the window is on a fleet-paired tailnet route;
- the refusal wording and the resolved card's line;
- the raw-RPC proof matrix;
- 1.0/1.1 wire compatibility.

Out:
- device approval itself (1327, 1517 have their own gate);
- provenance of messages typed in a remote thread;
- Codex and Copilot URL mode;
- OS-level proof of a press against code running as the owner on B itself (residual, below).

Residual, stated: this proves a credential class, not a finger on a button. This increment closes the cross-machine hole: no credential issued to or minted by another machine (a coordinator principal) can accept a person-only card on B. Code running as the owner on B itself can still pose as the owner in several ways:
- forge the installed-service owner-proof header (`EnvironmentAuth.ts:1249-1267`);
- mint a pairing or phone code with the local CLI or the startup link and redeem it;
- approve its own device key through the startup link (`auth/deviceApprover.ts:43-57`).

Codes minted on B carry no record of who minted them. Recording that needs a new column on `auth_pairing_links` and `auth_sessions` plus a migration (`persistence/AuthPairingLinks.ts:156-169`), which this increment does not take (D-10). Code that steals a window's device key on A can also still answer.

## Acceptance Criteria

- [ ] AC-01: Every card answer records `answeredBy`, derived only from B's own session row or from an in-process argument. Covered answers: respond, dismiss, secret, access, project-action and Gmail-send. Fields:
  - `presence`: `person`, `code` or `system`;
  - `route`: `own-app`, `connect-device`, `phone`, `fleet-window`, `worker-grant`, `management-key`, `local-cli`, `mcp-client`, `server` or `unknown`;
  - `machineId` and `machineLabel`, when known (for a coordinator principal, the calling machine A);
  - `deviceLabel` and `deviceShortId`, for a Connect device or phone (a device carries no machine identity);
  - `threadId`, when an agent answered.

  It is stored as a snapshot on the `runtime-request.updated` event and on the turn item, never as a reference to a session row (those are deleted 7 days after they end). It never holds answer content (1481). It is never read from `team_rules_command_actors`. On commands it is a server-only field, the pattern `OrchestrationV2ServerCommand` already uses (`orchestrationV2.ts:3972-3990`). It is absent from the public command schema, stripped at transport decoding, and required on the server command type for respond and dismiss, so the compiler finds every responder.
- [ ] AC-02: Classification on B, from its own session row and, for the own-app row, the request it arrived on. "Coordinator principal" means `principal.kind === "coordinator"`; sessions default to a `{kind:"device"}` principal (`PairingGrantStore.ts:482`).

  | Session | presence | route |
  |---|---|---|
  | `desktop-bootstrap` meeting every `isOwnApp` condition (`auth/personDevice.ts:163-174`: no coordinator principal, `access:write`, not a bot, no bound device or device key, arrived from this machine) | person | own-app |
  | `desktop-bootstrap` failing any of them (for example `auth session issue --subject desktop-bootstrap`, a bot, `EnvironmentAuth.ts:1436-1446`) | code | local-cli |
  | Approved Connect device per `personDevice.ts` | person | connect-device |
  | `phone-link` session, no coordinator principal, not a bot | person | phone |
  | `one-time-token` session, no coordinator principal, not a bot (a browser or app paired on this machine) | person | paired-window |
  | `device-approval` session from device sign-in (`deviceSignInHttp.ts:204-210`; approving the code needs the machine's owner, never a coordinator), no coordinator principal, not a bot | person | paired-window |
  | Coordinator principal on `fleet-invitation` (the management key) | code | management-key |
  | Coordinator principal on `one-time-token` (a code minted by the management key, a fleet-paired tailnet window) | code | fleet-window |
  | Coordinator principal on any other subject | code | fleet-window |
  | `mcp-client` (worker grant, or an outside MCP client) | code | worker-grant or mcp-client |
  | `local-cli-owner`, `local-cli-credential`, any bot session | code | local-cli |
  | `administrative-bootstrap` startup link | code | local-cli |
  | `reusable-dev-token` (dev mode only) | person | own-app |
  | Any other or unknown subject | code | unknown |

  `answeredByThreadId` or any client field can never raise presence. Existing sessions keep their class after the update, because the class comes from fields every session row already has. No one needs to pair again.
- [ ] AC-03: One gate enforces this card table. Decline, Cancel and Deny stay open to every route, so Stop, settle, timers and dismiss keep closing cards. One exception stays from 1481 and 1520: an agent (an answer with a thread) never answers an MCP form or link card, not even with a Decline. "Accept" means every decision that is not decline or cancel: `accept`, `acceptForSession`, `acceptAlways` (`providerPolicy.ts:50-56`), a submitted form, a link's done answer, Save, Allow, or any card answer that is not the card's decline value.

  | Card | Accept needs |
  |---|---|
  | Every `mcp-elicitation` (Claude forms and links, Codex, OpenCode, ACP) | person; or `system` Full access when `isConfirmOnlyElicitation` holds (0936 AC-03) |
  | Tool approval (`command`, `file-read`, `file-change`, `permission`) | person, or `system` Full access |
  | Secret card (Save), access/computer-use card (Allow) | person |
  | Project-action card (APPROVE, `ProjectActionRequests.ts:779-780`) | person |
  | Gmail-send card (any answer other than its decline, `google/sendApproval.ts:101-118`, id prefix taken after stripping reopen prefixes) | person |
  | Other `user_input` question, ask_user | anyone; an agent is recorded as code with its thread |

  The project-action gate runs inside `ProjectActionRequests.answer` before the change is applied (today it applies at `:801-811` and forwards at `:782-789`). The forwarded answer carries the caller's provenance.

  A refused accept answers: "Only you can answer this card, from {machine}'s own app or a device you approved there." The card stays open.
- [ ] AC-04: Full access still auto-accepts tool approvals and Codex confirm-only elicitations on arrival, at start, on the 2-minute sweep and on retry (0936 AC-03). Settle, the unattended timers and turn-end sweeps still close cards. Each carries `presence: system` through an in-process argument that no RPC can set. A command reaching the orchestrator without provenance counts as code.
- [ ] AC-05: Intake checks:
  - A WebSocket client command whose `commandId` starts with `server:` is refused at intake, with "This command id is reserved."
  - A client-sent `answeredBy` is discarded and replaced by the derived one.
  - The same refusal holds for every other WebSocket input that takes a client `commandId` and records events under it (thread launch, adversarial review, project mutations and the rest), because an event's actor is read from the `server:` prefix.
- [ ] AC-06: A window whose route to B is a fleet-paired tailnet route shows a person-only card's accept buttons as unavailable before the press, with "Answer this over SpecWithCode Connect or in {machine}'s own app." Decline stays available. The note shows when both hold: the client's connection registry says the active route is a tailnet bearer route (`client-runtime/src/connection/routes.ts:117-144`), and B reports that this session is not a person. B reports the session's own class as an optional `cardAnswerPresence` on `/api/auth/session`, using the same classifier as an answer. An older B reports nothing, and the window then blocks nothing before the press. Access, secret, project-action and Gmail-send cards follow the same rule.
- [ ] AC-07: The proof matrix, as server tests at the narrowest real boundary (classifier, intake and gate, with the real auth layer where existing tests provide one).
  - A raw WebSocket `runtime-request.respond` accept is refused for a Claude form, an MCP link card, a tool approval, a Codex confirm-only elicitation outside Full access, a project-action APPROVE and a Gmail Send. The secret Save and the access Allow are refused too.
  - Each refusal is checked for each of these sessions:
    - a management-key session;
    - a pairing code minted by it (a fleet-paired window);
    - a `desktop-bootstrap` session issued by `auth session issue`;
    - a `local-cli-credential` session;
    - a startup-link session.
  - A worker grant cannot open `/ws` (`EnvironmentAuth.ts:541-548`). Through `studio_pending_request_respond` it answers only `user_input` questions, recorded as code with its thread.
  - B's own app, a paired window, an approved Connect device and a `phone-link` session still accept each card.
  - A coordinator session cannot mint a phone code.
  - Decline passes from every session.
  - Full access still auto-accepts.
  - A project-action APPROVE refused by the gate applies nothing.

  The table of results is saved in `reports/proof-matrix.md`.
- [ ] AC-08: Wire compatibility:
  - The new `answeredBy` is optional everywhere.
  - A 1.0 web client's schema accepts events that carry it (a decode test on the old schema shape).
  - The iPhone decoders accept it (a Swift decode test in `apps/ios/SWCKit/Tests/SWCWireTests` on a fixture carrying the field).
  - Rolling B back to 1.0 ignores the stored field.
  - No database migration.
  - Against a 1.0 caller, a 1.1 machine applies the same rule (B cannot verify a caller's version).
  - A 1.0 machine B behaves as today.
- [ ] AC-09: A resolved card shows one line from `answeredBy`:
  - "Answered by you on {machine}";
  - "Answered from {device}";
  - "Accepted automatically (Full access)";
  - "Answered by {thread} on {machine}";
  - "Answered by code on {machine}".

  A card with no `answeredBy` shows no line. These are cards closed by a provider or an update, and cards from before this change. D-08's "missing means code" applies to the gate only. A refused accept shows AC-03's message on the card.

- [ ] AC-10: A session that is not a person cannot raise a thread to Full access. Otherwise it could do so and let Full access accept waiting tool approvals and confirm-only elicitations as `system`. The refusal covers all three routes:
  - `thread.runtime-mode.set` to `full-access`;
  - a settings write that raises a project's default runtime mode to Full access;
  - `thread.move-to-project` into a project whose default is Full access.

  Lowering the mode stays open to everyone. MCP tools keep their existing rule, that a target can never run with broader modes than its caller.

  The rule also sits on the card, so a route that is missed cannot get around it. Full access accepts a card as the app only when:
  - the card arrived while the thread was already in Full access; or
  - a person made the thread's latest raise into Full access.

  A card that was waiting from before a raise by code stays with you. So does one from before a raise that names no one. Cards that arrive while Full access is in effect are still accepted on arrival, so a worker launched in Full access keeps answering its own new cards (0936 AC-03). Each raise records when it happened, who made it and which cards were waiting at that moment (`fullAccessRaise` on the thread, `pendingAtRaise`). "Waiting from before" is decided by that list, in the order the orchestrator applied the commands, never by comparing clocks: a card recorded in the same millisecond as the raise, or under a clock stepped back, is judged by whether it was waiting when the raise was applied. The provider's own subagents ask under their parent's raise, so their waiting cards are listed with it. A raise recorded before the list existed counts only cards created strictly after it. A thread created in Full access counts from its creation. A thread already in Full access with no record (raised before this change, or imported) also counts from its creation, so it keeps answering cards left over from before a restart (AC-04); before this change Full access accepted everything that waited, so this opens nothing new.

  Routines and handoffs carry the caller's provenance, never `system`:
  - a routine save or run from a session that is not a person cannot raise the routine's existing thread to Full access, with the same message;
  - a scheduled or webhook run raises the thread as the person or code that last saved the routine (it restores the saved mode, no escalation);
  - a handoff received by a session that is not a person keeps this machine's own mode for the project. The handoff still lands.

## Approach

Order:

1. Contract and classifier (T-01).
2. Intake (T-02).
3. Gate, then secret and access (T-03 and T-04, in parallel).
4. iPhone decode test and web (T-05 and T-06, in parallel).
5. Proof and compatibility (T-07).

Pieces:
- **Contract and classifier.** The contract is `packages/contracts/src/cardAnswerProvenance.ts`, one Effect schema. `apps/server/src/auth/answerProvenance.ts` is a pure classifier from session facts (subject, principal, scopes, client device type, bound device, device key, whether the request arrived from this machine) to the AC-02 table. It reuses `personDevice.ts` (`isOwnApp` conditions, approved devices). Resolvers for the machine label and the device label and short ID are passed in as inputs.
- **Intake.** `ws.ts` (hook lines only) classifies the session once per connection and on each card answer. It refuses `server:` ids and attaches `answeredBy` to the server command, then passes provenance to `ThreadMessageIntake` and the secret and access services. `answeredBy` lives on the server-only command type and is stripped from client input.
- **The gate.** `apps/server/src/orchestration-v2/CardAnswerGate.ts` holds the AC-03 table. `Orchestrator.ts` calls it in `dispatchRuntimeRequestRespond` and writes `answeredBy` on `runtime-request.updated` and the turn item (hook lines only). `ClaudeFormResponses.ts` replaces its `answeredByThreadId` checks with the gate. `ProjectActionRequests.answer` calls the gate before applying anything.
- **Responders.** Every responder passes provenance:
  - `FullAccessApprovals.ts`, settle (`Orchestrator.ts:3638-3646`), dismiss (`:9306-9314`) and `serviceUpdate/ServiceUpdatePreparation.ts` pass `system`;
  - `ProjectActionRequests.ts` and the `OrchestratorMcpService.ts` dismiss path forward the caller's provenance;
  - `mcp/toolkits/thread/handlers.ts` passes code with the thread.
- **Web.** It reads `answeredBy` for the resolved line, and reads the active route kind to show the AC-06 note before the press.

Rejected:
- Trusting a flag A sends in the pairing request: the management key can mint pairing codes itself (`auth/http.ts:729-740`).
- Reusing `team_rules_command_actors`: it is client-reported.
- Keying `system` on the `server:` commandId prefix: clients can send it.
- A device code for tailnet windows: it adds a step, while Connect is the window's first route.
- DPoP on the iPhone's `phone-link` exchange: `phoneMint` already refuses coordinator principals, so another machine cannot mint a phone code. DPoP would cap the session at 1 hour (`EnvironmentAuth.ts:1270-1277`) and need a new approval of the phone's key on B.
- Recording who minted each pairing code (D-10): this needs a migration and only narrows the residual for code that already runs as the owner on B.

Risks:
- A responder that dispatches accept without `system` would stop Full access. Making the field required on the server command type surfaces each one at compile time, and the T-07 matrix and the `FullAccessApprovals` tests guard it.
- An owner on a tailnet-only route can no longer accept cards there. AC-06 says so before the press.
- 1388 (active draft) also edits `RpcAuthorization` owner-only rules. This increment adds no rule there.

## Decisions

### Asked

- D-01 Fleet-paired tailnet windows → code. A person-only card says to answer over Connect or on the machine (owner approved the plan with this recommendation, November 28, 2026: "Yes, it's approved. Go ahead and implement it fully.").
- D-02 Local CLI sessions → code (same approval). Narrowed by review round 1: this covers the `local-cli-*` and bot sessions themselves. Codes those sessions mint are part of the stated residual (D-10).
- D-03 Hub-linked iPhone → person only with its own key (same approval). Withdrawn by review round 1: `phoneMint` refuses coordinator principals (`studioFleetHttp.ts:1097-1100`), so the threat it answered does not exist, and a `phone-link` session counts as person with no iOS change.
- D-04 1.0 callers → the same rule whatever the caller's version (same approval).
- D-05 Codex yes/no forms under Full access keep auto-accepting, 0936 AC-03 (owner, November 28, 2026).

- D-06 Project-action and Gmail-send cards are person-only. Owner accepted the recommendation on November 28, 2026: "Go ahead and do what's recommended ... record all those 10 answers that you used."
- D-07 The `administrative-bootstrap` startup link counts as code when it answers directly. The desktop app and Connect are the owner's surfaces. Owner accepted the recommendation on November 28, 2026: "Go ahead and do what's recommended ... record all those 10 answers that you used."
- D-08 A command that reaches the gate without provenance counts as code. A card with no `answeredBy` shows no line. Owner accepted the recommendation on November 28, 2026: "Go ahead and do what's recommended ... record all those 10 answers that you used."
- D-09 The resolved-card line wording in AC-09. Owner accepted the recommendation on November 28, 2026: "Go ahead and do what's recommended ... record all those 10 answers that you used."
- D-10 No migration. Codes minted on B are classified by their subject and principal only, so local code that mints a code is a stated residual. Closing it needs a column on `auth_pairing_links` and `auth_sessions` and a migration, which needs the owner, as a follow-up. Owner accepted the recommendation on November 28, 2026: "Go ahead and do what's recommended ... record all those 10 answers that you used."

### Defaulted (change any before sw-do)

- none

### Open

- none

## Review

- Plan round 1 (November 28, 2026): Claude Opus 5.5 on m4. Gemini 4 Neon on m4 failed on start, and on M5 every Neon route was out of quota or billed per token. GPT-6.2 Sol on M5 answered "Selected model is at capacity." So this round was not cross-family.
  - Verdict: fix first. 3 blockers, 7 should-fixes, 4 nits.
  - All were folded in. The project-action gate moves before apply, the own-app row follows `isOwnApp`, and the migration was dropped (D-10). Also folded: the server-only required field, the accept semantics per card, D-03 withdrawn, the AC-07 rows, the Swift decode test and no line for absent provenance.
  - Findings are in `reports/review-plan-round-1.md`.
- Code review round 1 (November 28, 2026): GPT-6.2 Sol on m4. Verdict: fix first, 1 blocker and 3 should-fixes, all fixed in T-10. Findings and responses are in `reports/review.md`.
- Code review round 2 (November 28, 2026): GPT-6.2 Sol on m4, head `8f5e5e476`. Verdict: fix first, 1 blocker and 3 should-fixes, all fixed in T-11. A change forwarded to a routine's runner is recorded there as code from the sending machine, never as the person it claims (AC-02). Findings and responses are in `reports/review.md`.
- Code review round 3 (November 28, 2026): GPT-6.2 Sol, head `cf7319011`. Verdict: fix first, 1 blocker and 1 should-fix, both fixed in T-12. Full access judges a waiting card by the list of cards waiting when the raise was applied, not by wall time, and the early briefing rewrite reads, replaces and deletes in one write. Findings and responses are in `reports/review.md`.

## Tasks

### T-01 Provenance contract and session classifier
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/answerProvenance.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/answerProvenance.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/personDevice.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/auth/answerProvenance.test.ts

### T-02 Intake: derive provenance, refuse reserved ids
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/providerPolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts

### T-03 The card gate and the app's own responders
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerGate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ClaudeFormResponses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessApprovals.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectActionRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.claudeForms.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/CardAnswerGate.test.ts apps/server/src/orchestration-v2/Orchestrator.claudeForms.test.ts apps/server/src/orchestration-v2/FullAccessApprovals.test.ts

### T-04 Secret and access cards
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/secrets/SecretRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/secrets/SecretRequests.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/secrets/SecretRequests.test.ts apps/server/src/access/AccessRequests.test.ts

### T-05 iPhone decodes the new field
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWireTests/CardAnswerProvenanceDecodeTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWireTests/Fixtures/cardAnswerProvenance.json | Test: swift test --package-path apps/ios/SWCKit --filter CardAnswerProvenanceDecodeTests

### T-06 Resolved line, refusal and the tailnet note on the card
- AC: AC-03, AC-06, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/cardAnswerLine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/cardAnswerLine.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/DecisionCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPendingApprovalPanel.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/messageSenderNote.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/cardAnswerLine.test.ts

### T-07 Proof matrix and wire compatibility
- AC: AC-04, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.compat.test.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/proof-matrix.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts packages/contracts/src/cardAnswerProvenance.compat.test.ts

### T-08 Full access needs a person to raise it; reserved ids on every input
- AC: AC-05, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerIntake.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerIntake.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRuntimeAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMoveService.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/CardAnswerIntake.test.ts apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts

### T-09 Review round 2 fixes: Full access raise provenance, routines and handoff
- AC: AC-04, AC-05, AC-08, AC-10 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/fullAccessRaise.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/fullAccessRaise.compat.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessApprovals.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessApprovals.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMoveService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRuntimeAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskOwnThread.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskOwnThread.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/handoffCarriedMode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/MachineHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/MachineHandoff.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/MachineHandoffFolders.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/wsServerRpcGroup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/wsServerRpcGroup.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/proof-matrix.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/FullAccessRaise.test.ts apps/server/src/orchestration-v2/FullAccessApprovals.test.ts apps/server/src/orchestration-v2/CardAnswerIntake.test.ts apps/server/src/orchestration-v2/CardAnswerGate.test.ts apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts apps/server/src/scheduledTasks/ScheduledTaskOwnThread.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts apps/server/src/fleet/MachineHandoff.test.ts apps/server/src/fleet/MachineHandoffFolders.test.ts apps/server/src/wsServerRpcGroup.test.ts packages/contracts/src/fullAccessRaise.compat.test.ts

### T-10 Review round 1 fixes
- AC: AC-01, AC-03, AC-08, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskStorage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskOwnThread.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.runNowGrant.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.control-reads.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.compat.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/accessRequest.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/secretRequest.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/personOnlyRefusal.compat.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/secrets/SecretRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/secrets/SecretRequests.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/secretRequest.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.grantRoutines.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/away/AwayRunner.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/proof-matrix.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/review.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts apps/server/src/scheduledTasks/ScheduledTaskOwnThread.test.ts apps/server/src/mcp/toolkits/thread/handlers.runNowGrant.test.ts apps/server/src/orchestration-v2/Orchestrator.control-reads.test.ts apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts apps/server/src/access/AccessRequests.test.ts apps/server/src/secrets/SecretRequests.test.ts packages/contracts/src/cardAnswerProvenance.compat.test.ts packages/contracts/src/personOnlyRefusal.compat.test.ts packages/client-runtime/src/secretRequest.test.ts apps/server/src/mcp/OrchestratorMcpService.grantRoutines.test.ts apps/server/src/project/AideBriefingSetup.test.ts

### T-11 Review round 2 fixes
- AC: AC-03, AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskOwnThread.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskForwardedEdit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunnerWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunnerReceive.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskRunner.provenance.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/cardAnswerLine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/cardAnswerLine.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.test.tsx, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/proof-matrix.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/review.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/AideBriefingSetup.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.provenance.test.ts apps/server/src/scheduledTasks/ScheduledTaskOwnThread.test.ts, and from apps/web node ../../node_modules/vite-plus/bin/vp test run src/components/chat/cardAnswerLine.test.ts src/components/chat/MessagesTimeline.test.tsx

### T-12 Review round 3 fixes
- AC: AC-04, AC-08, AC-10 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/fullAccessRaise.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaisePending.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskReplaceUnchanged.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.test.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/spec.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/proof-matrix.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/review.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/FullAccessRaise.test.ts apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts apps/server/src/orchestration-v2/FullAccessApprovals.test.ts apps/server/src/orchestration-v2/FullAccessProviderMatrix.test.ts apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts apps/server/src/project/AideBriefingSetup.test.ts packages/contracts/src/fullAccessRaise.compat.test.ts

### T-13 Review round 4 fixes
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskReplaceUnchanged.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/spec.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/review.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts apps/server/src/project/AideBriefingSetup.test.ts

### T-14 Review round 5 fixes
- AC: AC-03, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessCommit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskReplaceUnchanged.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/spec.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/review.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts apps/server/src/scheduledTasks/ScheduledTaskService.routines.test.ts

### T-15 Review round 6 fix
- AC: AC-03, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/EventSink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessCommit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/spec.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/review.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts

### T-16 Review round 7 fix
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessCommit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/spec.md, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/review.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/FullAccessRaise.integration.test.ts

Verify and close 1550.
