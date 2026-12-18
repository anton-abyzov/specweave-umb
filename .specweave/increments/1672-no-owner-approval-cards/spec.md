# Review rounds and other obvious process steps never ask the owner

## Problem

On December 5, 2026 the owner answered three cards that asked him to approve a review round: increment 1649 round 4, the Chrome extension PR #1313 round 4, and m1's "Approve the independent review of Console PR #605 ... SpecWithCode needs direct approval because increment 1049 is over its review limit." His words: "I'm constantly asked to confirm or allow/approve the re-review of some actions. This must never happen."

The cause is in the app. `delegate_task` counts review rounds per branch and caps them by the change's risk (`apps/server/src/review/reviewRisk.ts`: documentation 1 to 2, a standard change 2 to 3, auth, security, fleet sync and migrations 4). Past the cap `reviewRoundRefusal` (`apps/server/src/review/reviewRounds.ts`) refuses unless a person's own message started the turn, and its text tells the agent: "Ask the owner with ask_user ... and end your turn". The `delegate_task` description repeats it ("the next round is the owner's call ... ask them with ask_user"). So every agent that needs one more round, often because closure requires a `ship` verdict it does not have yet, puts a card in front of the owner and stops.

The cap was meant to save reviewer tokens (increment 1631). It never needed a person: the owner has nothing to add to "may the reviewer read the fix".

## Scope

In: the review round gate of `delegate_task`, its refusal text, the tool descriptions and the agent instructions that send process steps to the owner, the app docs that describe the gate, and the sw-* skills where they do the same. A report of every place found.

Out: the cards for real owner-only decisions (spending money, public posts, payment flows, auth changes, data migrations, discarding work that exists nowhere else, physical checks). Card answer provenance (1550). The reviewer order and review policy (1324). EasyChamp.

## Acceptance Criteria

- [ ] AC-01: A review round past the tier's usual count (documentation 1, standard 2, high risk 4) starts with no person involved: `delegate_task` does not refuse it, whoever started the turn.
- [ ] AC-02: The only automatic stop is a runaway ceiling per branch (documentation 4, standard 6, high risk 8) and the already-reviewed commit. Both refusals tell the agent what to do itself and contain none of "owner", "ask_user" or "approve".
- [ ] AC-03: At the ceiling a worker is told to end its turn with the open findings in its result for its coordinator; a turn started by the project coordinator's message, or by a person's own message, may start one more round. No text tells an agent to ask for it.
- [ ] AC-04: The `delegate_task` description states the new rule and says never to ask the owner for a review round; the `ask_user` description names what a card is for (owner-only decisions) and what it is never for (review rounds, re-reviews, merging a green pull request, retries, continuing planned work).
- [ ] AC-05: A guard test fails when any agent-facing refusal of the review gate, or the two tool descriptions, pairs a review round with asking the owner.
- [ ] AC-06: The report `reports/owner-approval-prompts.md` lists every place found in the app, the prompts, the tool descriptions and the sw-* skills, with what changed for each.
- [ ] AC-07: The app change is merged and its release requested; skill changes, if any, are released by the SpecWeave process.

## Approach

1. `apps/server/src/review/reviewRisk.ts`: `REVIEW_ROUND_CAPS` becomes `{ usual, ceiling }` per tier.
2. `apps/server/src/review/reviewRounds.ts`: `reviewRoundRefusal` allows every round below the ceiling, refuses a commit that was already reviewed, and at the ceiling stops by itself. Input `startedByPerson` becomes `unlocked` (a person's or the coordinator's message started the run), used only at the ceiling. New `messageFromCoordinator`.
3. `apps/server/src/mcp/OrchestratorMcpService.ts`: the gate computes `unlocked`; the usage-refresh shortcut follows the new refusal.
4. `apps/server/src/mcp/toolkits/orchestrator/tools.ts`: `delegate_task` and `ask_user` descriptions.
5. Instructions and docs found by the sweep.
6. Tests: `reviewRounds.test.ts`, `reviewRisk.test.ts`, `OrchestratorMcpTaskRouting.test.ts`, `tools.test.ts` guard.

Rejected: removing the count entirely (a reviewer and an author that never converge would loop without end); keeping the cap and sending the card to the coordinator (the coordinator would forward it to the owner, as m1's did).

## Decisions

### Asked
- none (the owner's message of December 5, 2026 is the decision)
### Defaulted (change any before sw-do)
- D-01: Rounds below the ceiling are automatic for every tier; the tier's usual count stays only as wording in the reviewer's brief.
- D-02: Ceilings are 4, 6 and 8. They exist to stop a loop, not to save tokens.
- D-03: A person's own message still unlocks one round at the ceiling, since "review it again" from the owner must work; nothing tells an agent to ask for it.
- D-04: This replaces the "Past the cap the next round is the owner's call" rule of 1631.
### Open
- none

## Tasks

### T-01 Report every place that sends a process step to the owner
- AC: AC-06 | Files: [.specweave/increments/1672-no-owner-approval-cards/reports/owner-approval-prompts.md] | Test: test -s .specweave/increments/1672-no-owner-approval-cards/reports/owner-approval-prompts.md

### T-02 Review rounds run automatically, with a self-stopping ceiling
- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRisk.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewRounds.test.ts apps/server/src/mcp/OrchestratorMcpTaskRouting.test.ts

### T-03 Tool descriptions, instructions and docs stop sending process steps to the owner
- AC: AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.test.ts, repositories/anton-abyzov/specwithcode/docs] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/orchestrator/tools.test.ts

### T-04 Review, merge and release
- AC: AC-07 | Files: [repositories/anton-abyzov/specwithcode] | Test: gh pr view --json state
