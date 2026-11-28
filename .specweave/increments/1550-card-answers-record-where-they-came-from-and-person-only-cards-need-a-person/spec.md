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
- **A hub-linked iPhone can be impersonated.** It redeems a `phone-link:<hub>:<session>` code that B minted at the hub's management-key request (`phoneLinks.ts:285`, `studioFleetHttp.ts:1108-1117`). iOS sends no DPoP on that exchange (`MachineHTTP.swift:123-140`), so the hub's token holder can redeem the code itself.
- **Code on B can pose as the owner.** The local CLI credential (`<secretsDir>/local-cli-credential.bin`) can mint an `access:write` pairing code that passes `isLocalOwnerSession` (`RpcAuthorization.ts:505-529`). Agent shells are not blocked from the CLI (`AgentProtectedPaths.ts:13-31`).
- **What already exists.** `apps/server/src/auth/personDevice.ts:66-87` defines a person's own approved device: a Connect or phone-link sign-in, own approved `jkt` key, no principal, not a bot.

## Scope

In:
- a server-derived provenance (`answeredBy`) on every card answer;
- one gate that decides who may accept each card kind;
- an in-process `system` provenance for the app's own responders;
- refusing client `server:` commandIds;
- the hub-linked iPhone's own key on its code exchange;
- the refusal wording and the resolved card's line;
- the raw-RPC proof matrix;
- 1.0/1.1 wire compatibility.

Out:
- device approval itself (1327, 1517 have their own gate);
- provenance of messages typed in a remote thread;
- Codex and Copilot URL mode;
- OS-level proof of a press against code running as the owner on B itself (residual, below).

Residual, stated: this proves a credential class, not a finger on a button. Code running as the owner on B can still forge B's own app. Examples are the installed-service owner-proof header (`EnvironmentAuth.ts:1249-1267`) and `auth session issue` while the service is stopped. Code that steals a window's device key on A can also still answer.

## Acceptance Criteria

- [ ] AC-01: Every card answer records `answeredBy`, derived only from B's own session row or from an in-process argument. Covered answers: respond, dismiss, secret, access, project-action and Gmail-send. Fields:
  - `presence`: `person`, `code` or `system`;
  - `route`: `own-app`, `connect-device`, `phone`, `fleet-window`, `worker-grant`, `management-key`, `local-cli`, `mcp-client`, `server` or `unknown`;
  - `machineId` and `machineLabel`, when known (for a coordinator principal, the calling machine A);
  - `deviceLabel` and `deviceShortId`, for a Connect device or phone (a device carries no machine identity);
  - `threadId`, when an agent answered.

  It is stored as a snapshot on the `runtime-request.updated` event and on the turn item, never as a reference to a session row (those are deleted 7 days after they end). It never holds answer content (1481). It is never read from `team_rules_command_actors`.
- [ ] AC-02: Classification on B, from its own session row:

  | Session | presence | route |
  |---|---|---|
  | `desktop-bootstrap` (spawned app, or installed-service owner proof) | person | own-app |
  | Approved Connect device per `personDevice.ts` | person | connect-device |
  | `phone-link` session bound to the phone's own approved key | person | phone |
  | `phone-link` session without its own key | code | phone |
  | Any `coordinator` principal: management key (`fleet-invitation`) | code | management-key |
  | A pairing code it minted, a fleet-paired tailnet window | code | fleet-window |
  | `mcp-client` (worker grant, or an outside MCP client) | code | worker-grant or mcp-client |
  | `local-cli-owner`, `local-cli-credential`, and every session minted from one (`pair`, `auth session issue`) | code | local-cli |
  | `administrative-bootstrap` startup link | code | local-cli |
  | `reusable-dev-token` (dev mode only) | person | own-app |
  | Any other or unknown subject | code | unknown |

  A session minted by a code session is code. The pairing code records the minting session's presence, and redemption keeps it. `answeredByThreadId` or any client field can never raise presence.
- [ ] AC-03: One gate enforces this card table. Decline, Cancel and Deny stay open to every route, so Stop, settle, timers and dismiss keep closing cards.

  | Card | Accept, Allow or Save needs |
  |---|---|
  | Claude MCP form (with or without fields) | person |
  | MCP URL link card | person |
  | Tool approval (`command`, `file-read`, `file-change`, `permission`) | person, or `system` Full access |
  | Codex confirm-only elicitation | person, or `system` Full access (0936 AC-03) |
  | Secret card, access/computer-use card, Gmail-send card, project-action card | person |
  | `user_input` question, ask_user | anyone; an agent is recorded as code with its thread |

  A refused accept answers: "Only you can answer this card, from {machine}'s own app or a device you approved there." The card stays open.
- [ ] AC-04: Full access still auto-accepts tool approvals and Codex confirm-only elicitations on arrival, at start, on the 2-minute sweep and on retry (0936 AC-03). Settle, the unattended timers and turn-end sweeps still close cards. Each carries `presence: system` through an in-process argument that no RPC can set. A command reaching the orchestrator without provenance counts as code.
- [ ] AC-05: Intake checks:
  - A WebSocket client command whose `commandId` starts with `server:` is refused at intake, with "This command id is reserved."
  - A client-sent `answeredBy` is discarded and replaced by the derived one.
- [ ] AC-06: The hub-linked iPhone binds its own DPoP key on the `phone-link` code exchange, the same Secure Enclave key it uses for Connect. B then classifies that session as person. A phone on an older app, or the hub's token holder redeeming the code itself, gets a code session: it can decline but not accept person-only cards.
- [ ] AC-07: The proof matrix, as one server integration test against a real auth and orchestration layer:
  - A raw `runtime-request.respond` accept is refused for a Claude form, an MCP link card, a tool approval and a Codex confirm-only elicitation outside Full access. The secret Save and the access Allow are refused too.
  - Each refusal is checked for each of these sessions:
    - a management-key session;
    - a pairing code minted by it;
    - a fleet-paired window;
    - a worker grant through `studio_pending_request_respond`;
    - a local-CLI-minted code;
    - a `phone-link` session without its own key.
  - B's own app, an approved Connect device and a key-bound phone still accept each card.
  - Decline passes from every session.
  - Full access still auto-accepts.

  The table of results is saved in `reports/proof-matrix.md`.
- [ ] AC-08: Wire compatibility:
  - The new `answeredBy` is optional everywhere.
  - A 1.0 web client's schema and the iPhone 0.1.8 decoders accept events that carry it (decode tests on the old schema shapes).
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

  A refused accept shows AC-03's message on the card.

## Approach

Order:

1. Contract and classifier (T-01).
2. Intake (T-02).
3. Gate, then secret and access (T-03 and T-04, in parallel).
4. Phone and web (T-05 and T-06, in parallel).
5. Proof and compatibility (T-07).

Pieces:
- **Contract and classifier.** The contract lives in `packages/contracts/src/cardAnswerProvenance.ts`: one Effect schema, all fields optional except `presence`. `apps/server/src/auth/answerProvenance.ts` maps a session (subject, principal, `jkt`, device list, minting session) to the AC-02 table and reuses `personDevice.ts`. The pairing code store gets a `mintedPresence` field, set from the minting session when the code is created.
- **Intake.** `ws.ts` (already over 1,500 lines, so hook lines only) calls the classifier once per command and drops any client `answeredBy`. It refuses `server:` ids and passes provenance into `ThreadMessageIntake` and the secret and access services.
- **The gate.** `apps/server/src/orchestration-v2/CardAnswerGate.ts` holds the card table. `Orchestrator.ts` calls it in `dispatchRuntimeRequestRespond` and writes `answeredBy` on `runtime-request.updated` and the turn item (hook lines only). `ClaudeFormResponses.ts` replaces its `answeredByThreadId` checks with the gate.
- **Responders.**
  - `FullAccessApprovals.ts` and the settle, timer and sweep paths pass `system`.
  - `ProjectActionRequests.ts` and the `OrchestratorMcpService.ts` dismiss path forward the caller's provenance instead of dropping it.
  - `mcp/toolkits/thread/handlers.ts` always passes code with the thread.
- **iPhone.** It signs the `phone-link` exchange with its DPoP key, and the server binds `jkt` the way Connect does.
- **Web.** The web reads `answeredBy` for the resolved line.

Rejected:
- Trusting a flag A sends in the pairing request: the management key can mint pairing codes itself (`auth/http.ts:729-740`), so any such flag is forgeable.
- Reusing `team_rules_command_actors`: it is client-reported.
- Keying `system` on the `server:` commandId prefix: clients can send it today.
- A new device code for tailnet windows (D-01 b): it adds a step, while Connect is already the window's first route (`client-runtime/src/connection/routes.ts:117-144`).

Risks:
- A missed responder path that dispatches accept without `system` would silently stop Full access. The T-07 matrix and the existing `FullAccessApprovals` tests guard it.
- An owner on a tailnet-only route can no longer accept cards there. The refusal names Connect and the machine's own app.
- 1388 (active draft) also edits `RpcAuthorization` owner-only rules. This increment adds no rule there.

## Decisions

### Asked

- D-01 Fleet-paired tailnet windows → code. A person-only card says to answer over Connect or on the machine (owner approved the plan with this recommendation, November 28, 2026: "Yes, it's approved. Go ahead and implement it fully.").
- D-02 Local CLI sessions and the codes they mint → code (same approval).
- D-03 Hub-linked iPhone → person only once it binds its own key. Until then it can decline but not accept (same approval).
- D-04 1.0 callers → the same rule whatever the caller's version (same approval).
- D-05 Codex yes/no forms under Full access keep auto-accepting, 0936 AC-03 (owner, November 28, 2026).

### Defaulted (change any before sw-do)

- D-06 Project-action and Gmail-send cards are person-only (reversible).
- D-07 The `administrative-bootstrap` startup link counts as code. The desktop app and Connect are the owner's surfaces (reversible).
- D-08 A command that reaches the orchestrator without provenance counts as code (fail closed, reversible).
- D-09 The resolved-card line wording in AC-09 (reversible).

### Open

- none

## Review

- Pending: one adversarial review of this plan and one of the code (Gemini 4 Neon, else GPT-6.2 Sol, never Grok).

## Tasks

### T-01 Provenance contract and session classifier
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/answerProvenance.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/answerProvenance.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/PairingGrantStore.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/auth/answerProvenance.test.ts

### T-02 Intake: derive provenance, refuse reserved ids
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/providerPolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ThreadMessageIntake.test.ts

### T-03 The card gate and the app's own responders
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerGate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ClaudeFormResponses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessApprovals.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectActionRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.claudeForms.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/CardAnswerGate.test.ts apps/server/src/orchestration-v2/Orchestrator.claudeForms.test.ts apps/server/src/orchestration-v2/FullAccessApprovals.test.ts

### T-04 Secret and access cards
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/secrets/SecretRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/secrets/SecretRequests.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/secrets/SecretRequests.test.ts apps/server/src/access/AccessRequests.test.ts

### T-05 Hub-linked iPhone binds its own key
- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/EnvironmentAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/phoneLinkKeyBinding.test.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineHTTP.swift | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/auth/phoneLinkKeyBinding.test.ts

### T-06 Resolved line and refusal on the card
- AC: AC-03, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/cardAnswerLine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/cardAnswerLine.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/DecisionCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPendingApprovalPanel.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/messageSenderNote.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/cardAnswerLine.test.ts

### T-07 Proof matrix and wire compatibility
- AC: AC-04, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.compat.test.ts, .specweave/increments/1550-card-answers-record-where-they-came-from-and-person-only-cards-need-a-person/reports/proof-matrix.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts packages/contracts/src/cardAnswerProvenance.compat.test.ts

Verify and close 1550.
