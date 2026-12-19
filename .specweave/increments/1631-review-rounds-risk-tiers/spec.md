# Review rounds count per PR with risk-tiered caps and a reviewer pick that keeps Gemini 4 Neon first

## Problem

The owner asked on December 4, 2026 whether 3 or 4 review rounds are needed by default. The Gemini 4 Neon analysis (`.specweave/reports/threads/2026-12-04-adversarial-review-rounds-marginal-value-f57bc9-1e9400.md`) measured 130 completed review waves:

- 54% ship in 1 round, 71% in 2, 82% in 3. Rounds past 2 pay off mainly on auth, security, fleet sync and migration work.
- 8.4% of recorded reviews re-read a commit that was already reviewed (1625 recorded rounds 2 and 3 fifteen seconds apart on `ed7ddd3a0`).
- The cap counts every recorded round of the increment (`apps/server/src/review/reviewRounds.ts`). In 1624 four pull requests each ran one round, so round 2 of `#1245` was refused as "round 5" and its re-review brief named another pull request's commit.
- A README change (1620) burned a third round on one sentence.
- Gemini 4 Neon, first in the reviewer order, was picked in 5.9% of delegations. It was skipped as "usage unknown" 162 times: the Copilot usage reading is reused for 5 minutes and counts as stale after 5 minutes, and the reviewer pick reads the cached provider list without refreshing it.

## Scope

In: the app's round counting, caps and re-review brief (`delegate_task` reviews and the automatic review thread), the reviewer pick's usage handling, and the project memory that states the review rules.

Out: resetting the count after a `ship` verdict, a per-increment risk override in spec.md, changes to the SpecWeave CLI's record format, and any change to who may review (families, billing consent).

## Acceptance Criteria

- [ ] AC-01: Rounds are counted per branch: a recorded review counts only when its commit is on the branch under review (an ancestor of its head in the recorded repository). Reviews of sibling pull requests of the same increment do not count, and the re-review brief names the last reviewed commit of this branch. A record whose commit cannot be placed still counts.
- [ ] AC-02: A review delegation is refused when every repository under review is at a commit that already has a recorded review, with the report path and verdict in the message. A run a person started may still ask for it.
- [ ] AC-03: The change's risk tier comes from its changed files: docs (only documentation, copy and increment files), high (auth, security, crypto, fleet sync, migrations) or standard. Unknown changes are standard.
- [ ] AC-04: Automatic caps per tier: docs 1 round, a second only after a "fix first" verdict, never a third; standard 2 rounds, a third only when the last report has a critical or high finding, never a fourth; high 4 rounds. Past the cap the next round is the owner's call, as today, and the refusal says which tier and rule applied.
- [ ] AC-05: Every round after the first tells the reviewer to read only the change since the last reviewed commit, verify the earlier findings, and not re-audit passed code; on a docs change it also says wording is not a high finding.
- [ ] AC-06: Before picking a reviewer, the app refreshes usage for reviewer-order entries whose reading is stale or failed, waiting at most 4 seconds; a slower read keeps running and never fails the review.
- [ ] AC-07: A reviewer whose last usage reading is stale but showed room (under 80% used, read within the last hour, no refusal since) keeps its place in the order instead of being skipped as "usage unknown". A stale reading at 80% or more, older than an hour, or followed by a refusal is still skipped.
- [ ] AC-08: The Copilot usage reading is reused for 2 minutes, so a reading never ages to the 5-minute staleness line between two status checks.

## Approach

All code is in `repositories/anton-abyzov/specwithcode`.

1. `apps/server/src/review/reviewBranch.ts` (new): bounded read-only `git` calls (head, `merge-base --is-ancestor`, changed files against the default branch) and `readBranchReviewRounds`, which filters `readIncrementReviewRecords` to the branch and reports whether the head is already reviewed.
2. `apps/server/src/review/reviewRisk.ts` (new): pure `reviewRiskTier(paths)` and `REVIEW_ROUND_CAPS`.
3. `reviewRounds.ts`: `reviewRoundRefusal` takes the tier, the last verdict and whether the last report has a critical or high finding; `reviewDeltaLines` adds the round 2+ rules.
4. `OrchestratorMcpService.ts` and `AdversarialReviewService.ts` use the branch rounds. The automatic review thread already starts once per increment, so only `delegate_task` refuses an already reviewed head.
5. `packages/shared/src/adversarialReview.ts`: `staleUsageHadRoom` beside `usageNeverRead` in `resolveReviewer`.
6. `apps/server/src/review/reviewerUsageRefresh.ts` (new): the bounded refresh, called from both pick sites.
7. `copilotUsageLimits.ts`: `COPILOT_USAGE_CACHE_TTL_MS` to 2 minutes.

Rejected: scoping by pull request number (records carry a repository and commit, not a number, and a branch exists before its pull request); raising `FALLBACK_USAGE_MAX_AGE_MS` (it also governs limit fallback, where a stale reading must not count as room).

Risk: a rebase makes earlier commits unreachable, so their rounds stop counting from records. The count of this thread's earlier same-title review delegations still applies, as today.

## Decisions

### Asked
- D-01 How many rounds by default → risk-tiered caps per pull request: docs 1 (at most 2), standard 2 soft and 3 hard, high-risk 4; rounds after the first read only the delta (owner, through the coordinator, December 4, 2026, taking the analysis's recommendation).
- D-02 Reviewer pick → bounded Copilot usage refresh before resolving, and Gemini 4 Neon keeps its place when its last reading had room (same message).
### Defaulted (change any before sw-do)
- D-03 "Per PR" is implemented as per branch by commit ancestry.
- D-04 "Had room" means under 80% used, read within 60 minutes, no refusal since.
- D-05 The standard tier's third round is gated on a `[critical]` or `[high]` finding in the last report; whether it is functional is the reviewer's call, held by the brief.
- D-06 Copilot usage is reused for 2 minutes instead of 5.
### Open
- none

## Review

- reviewer: google (gemini-4-neon)
- required: true

## Tasks

### T-01 Risk tier and caps
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRisk.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRisk.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewRounds.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewRisk.test.ts apps/server/src/review/reviewRounds.test.ts

### T-02 Rounds per branch and the already reviewed commit
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewBranch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewBranch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/incrementReview.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewBranch.test.ts apps/server/src/review/AdversarialReviewService.test.ts

### T-03 Reviewer pick: refresh and stale reading with room
- AC: AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/adversarialReview.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/adversarialReview.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewerUsageRefresh.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewerUsageRefresh.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/copilotUsageLimits.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/adversarialReview.test.ts apps/server/src/review/reviewerUsageRefresh.test.ts apps/server/src/provider/copilotUsageLimits.test.ts

### T-04 Project memory and skill text
- AC: AC-04 | Files: none | Test: grep -rnE "round" repositories/anton-abyzov/specweave/plugins/specweave/skills/review/SKILL.md

No SpecWeave skill states a round count (the review skill only says how to send round 2 and later), so no skill text changes. The project memory entries "Review and closure rules" and "Adversarial reviewer model" carry the new rules.
