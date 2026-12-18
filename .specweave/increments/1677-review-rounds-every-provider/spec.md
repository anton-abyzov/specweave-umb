# Review rounds never reach the owner: coordinator ceiling and instructions for every provider

## Problem

On December 6, 2026 at 12:01 AM EST the owner again saw a card from the EasyChamp coordinator on m1: "Approve the final re-review of Console PR #605? ... SpecWithCode requires your approval for the re-review." His words: "Why do I keep seeing so many messages to approve those PR requests? It must be approved by default ... Reviews are always kind of recommended, and there is a track. We have review models, and we should control it through the settings in the application or per project."

Increment 1672 (app PR #1323, in 1.1.49) removed this card. It still appeared for two reasons, read from the m1 threads:

1. m1 runs SpecWithCode 1.1.35, which predates 1672. Its `delegate_task` answered the coordinator's round 8 (high-risk tier, 7 rounds done) with the old text: "round 8 is the owner's call ... Ask the owner with ask_user". The card was first raised December 5 at 7:43 PM EST, closed by an update attempt, and asked again at 11:59 PM EST when the next update attempt reopened it. m1's updater is stuck: "SpecWithCode 1.1.50 was asked for, but 1.1.53 is the update now available; choose Update now again to install it."
2. No machine on 1.1.49 or newer raised such a card (M5's cards since the release were checked). But `origin/main` still has a path that ends at the owner in exactly the m1 case. A project coordinator that delegates the review itself, in a run a worker's message started, is not "unlocked". At the ceiling (4, 6 or 8 rounds) it gets the text written for a worker: "end your turn with the open findings in your result; the project coordinator reads it". The coordinator is that reader, so its result goes to the owner, and a closure that needs a `ship` verdict has no way forward without him. EasyChamp's branch is at 7 rounds: after m1 updates, round 9 would hit this.

Also, the rule "never ask the user to approve a review" lives only in two tool descriptions. The instructions every provider receives say only "Ask the user for a decision with `ask_user`", and some harnesses shorten long tool descriptions.

## Scope

In: the review round gate for a project coordinator's own delegation, its refusal wording per caller, the shared orchestration instructions all providers receive, the guard test, the app doc, a request to bring m1 to the current build.

Out: the updater's version-bound "Update now" request (a separate increment if the owner wants it changed; 1673 already batches releases every 6 hours, which removes most of the churn that stranded m1). A wording filter on `ask_user` questions (false positives would block real owner cards). New settings: reviews stay governed by the Review track (Settings > Adversarial review order) and the per-project and per-thread review mode (1419). The reviewer order and review policy (1324).

## Acceptance Criteria

- [x] AC-01: A project coordinator's own review delegation at or past the ceiling starts, whoever woke the coordinator, once per run. The m1 case replayed (coordinator caller, run started by a worker's message, high tier, 7 then 8 rounds done) starts both rounds.
- [x] AC-02: A second past-ceiling round in the same coordinator run, and a round on an already reviewed commit, are refused with text addressed to a coordinator (settle it or send the worker on). A worker's refusals keep their wording. No refusal contains "owner", "ask_user", "approv", "the user" or "a card".
- [x] AC-03: The orchestration instructions sent to every provider (Claude, Codex, the ACP agents, Cursor, OpenCode, Pi), for both the worker and the coordinator role, say what `ask_user` is for and that a review, a re-review, another round, merging a green pull request, a retry and continuing planned work are never asked: reviews start with `delegate_task` on the project's Review track.
- [x] AC-04: Guard tests fail when the instructions of either role lose that rule, or when any review gate refusal for either caller pairs a review round with asking a person.
- [x] AC-05: `docs/orchestration-v2/orchestrator-mcp-server.md` describes the coordinator rule.
- [x] AC-06: The app PR is reviewed by Gemini 4 Neon and merged when green. No release is requested (not urgent: 1.1.49 and newer already stop the card).
- [x] AC-07: m1 is asked to install the current build through the app's own non-forced path, or the owner's one step is named in the report.

## Approach

1. `apps/server/src/review/reviewRounds.ts`: `reviewRoundRefusal` takes `lead` (the caller is the project's coordinator). A lead passes the ceiling once per run, like a run its lead unlocked; it does not pass the already-reviewed-commit stop, which would read the same code. Refusal text has a coordinator form.
2. `apps/server/src/mcp/OrchestratorMcpService.ts`: the gate passes `lead` from `isProjectCoordinatorThreadId(parent.thread.id, project)`; the usage-refresh shortcut follows it.
3. `apps/server/src/provider/StudioOrchestrationInstructions.ts`: the `ask_user` line names what a card is for and never for.
4. Tests: `reviewRounds.test.ts`, `OrchestratorMcpTaskRouting.test.ts`, `StudioOrchestrationInstructions.test.ts`.
5. Doc.

Rejected: dropping the ceiling (a worker and a reviewer that never converge would loop inside one run with nobody reading); a new setting for the ceiling (the owner asked for fewer questions, not more knobs); a wording filter on `ask_user`.

Risk: a coordinator and a worker could trade rounds forever. Each past-ceiling round needs a new coordinator run and a new commit (the same-commit stop stays for the coordinator), and each such round reads only the change since the last one.

## Decisions

### Asked
- none (the owner's message of December 6, 2026 is the decision)
### Defaulted (change any before sw-do)
- D-01: The ceiling stays as a loop guard for a worker reviewing alone. It never ends at a person: the worker reports to its coordinator, and the coordinator's own delegation passes it once per run.
- D-02: The same-commit stop holds for the coordinator too; only a person's own message or the coordinator's message to a worker covers it (unchanged from 1672).
- D-03: No new setting. The Review track and the review mode (project and thread) are the controls.
- D-04: The updater is not changed here.
### Open
- none

## Tasks

### T-01 A coordinator's own review delegation passes the ceiling
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewRounds.test.ts apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts

### T-02 Every provider's instructions say reviews are never asked
- AC: AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.test.ts, repositories/anton-abyzov/specwithcode/docs/orchestration-v2/orchestrator-mcp-server.md] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/StudioOrchestrationInstructions.test.ts

### T-03 Bring m1 to the current build
- AC: AC-07 | Files: [.specweave/increments/1677-review-rounds-every-provider/reports/m1-case.md] | Test: test -s .specweave/increments/1677-review-rounds-every-provider/reports/m1-case.md

### T-04 Review on Gemini 4 Neon and merge
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode] | Test: gh pr view --json state
