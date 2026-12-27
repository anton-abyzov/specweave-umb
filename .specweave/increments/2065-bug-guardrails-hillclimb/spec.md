# Hill-climb CI guardrails that would have prevented past Persi bugs

## Problem

On December 25, 2026 Boris Cherny (Claude Code) posted a prompt he likes: look at every past bug and regression, implement the CI checks that would have prevented them, prefer simple checks such as types and lint rules, make them robust, and "hill climb until you find the guardrails that would have prevented 90% of past breakages". He adds that Claude struggles to reach 90% and that on the Claude Code codebase it reached "like 30-40%" after a night of work (https://x.com/bcherny/status/2136639215517786301). The post is one paragraph. It names no scoring method, no held-out set and no repository. Two replies ask for what is missing: revert the fix and confirm the check goes red, and hide the most recent month of bugs and replay it.

Persi has the same gap. Its repository (`anton-abyzov/persi`) has a lint plugin of its own with 18 rules, but pull request CI runs only the 5 rules about tests. Full lint runs by hand only, last on November 13, 2026. On `97f4dc5b70` it reports 4,898 findings. Nobody has measured which past bugs a cheap check would have stopped.

## Reading of the request

- **"The tool"** is the Persi app, `anton-abyzov/persi`: the post is about one's own codebase, and Persi is the tool this project builds.
- **"90%"** is the share of past bugs that CI guardrails would have stopped before merge. It is the number in the post. Anton accepts less when 90% is not reachable.

## Scope

In: a census of past defects from the history of `main`; a frozen metric and splits; a replay scorer; new or newly enforced guardrails (types, lint rules, repository invariants) found one round at a time; their place in the required PR gate; a log of every round; a report.

Out: fixing every old finding a new rule reports (only new ones fail); tests written for one past bug as a source of the headline (general behaviour checks that meet `docs/internals/testing.md` may count); other repositories; paid API calls; public posts.

## Metric (revision 2, frozen before any score; changed after Astra's plan review)

**Case.** One distinct defect that was on `main` and was first effectively fixed by a later change on `main` (first-parent history, October 12 to December 25, 2026, releases excluded). Follow-up repairs of the same failure are one case. The buggy tree is the fix's first parent, the fixed tree is the fix.

**Prevented.** All four must hold:

1. A guardrail that knows nothing of the bug reports a finding in a file the fix changed or the fault names, and that finding is gone in the fixed tree. Distance to the fault only sorts candidates.
2. A judge who did not write the rule, reading both trees, confirms that the finding names the defect or its direct cause, and that a safe version passes the rule. Deleting the code is not proof.
3. Replaying the change that introduced the flagged code, the finding is new in that change, so the gate would have gone red there.
4. The guardrail runs in a required PR job on that change's paths.

An unknown introduction, a failed replay or a language no guardrail reads counts as not prevented and stays in the denominator.

**Headline.** Prevented cases divided by ALL cases, with a 95% Wilson interval, given for the blind split, the validation split and the whole window. It describes this period of this repository. It is not a forecast and not comparable in method with the post's 30-40%.

**Splits.** By change, assigned by hash before mining. Blind: December 15 to 25, without the 73 changes seen while planning. Before December 15: 70% train, 30% validation. Validation and blind are both scored once, after the guardrails are frozen. Rule authors read train cases and the December 14 tree only. A case that repairs the same failure as a train case is moved out of the held-out splits and counted.

**False alarms.** Every change that touches a path the guardrail reads is eligible, fixes included. A new finding is an alarm until a judge calls it a real problem; unresolved counts as an alarm. Budget on train changes: at most 1% of eligible changes for one guardrail, 5% for the set. The frozen set is measured once more on the held-out changes, with the one-sided 95% upper bound.

**Keep rule.** One guardrail, or one family with one cause, per round, compared with the set kept so far. Keep it for a net gain of at least 2 prevented train cases introduced by different changes, inside both budgets, with passing and failing examples beyond the source patches. A rare high-consequence rule below 2 may be listed as advice, not counted. Stop after 20 rounds or 4 dropped rounds in a row. Every round is logged with cases gained and lost.

**No count baseline.** The gate compares findings one to one with the merge base, so swapping an old finding for a new one fails and there is no allowance file to raise.

**Secondary number.** Recurrence: put an old bug back into today's code; does required CI go red? Regression tests count here. It is reported apart, because a test written after the bug says nothing about prevention.

## Acceptance Criteria

- [x] AC-01: `reports/article.md` states what the post says, what it leaves out, and what we did the same and differently.
- [x] AC-02: Every non-release change on `main` in the window is classified, and an independent audit of a random sample gives the census error rate. (Accepted departure, December 26, 2026: 73 changes seen while planning and 86 changes with no file the readers could read as source were set aside, not classified.)
- [x] AC-03: The scorer replays any guardrail set on any split and prints prevented cases, all cases, control alarms and the rule behind each catch; the same input gives the same output.
- [x] AC-04: `reports/rounds.md` lists every round with its change, train, validation and alarm numbers and the decision, dropped rounds included. (Accepted departure, December 26, 2026: no validation number per round, because Astra's plan review asked for validation to be scored once, after the freeze.)
- [x] AC-05: The kept guardrails run in the required PR gate of `anton-abyzov/persi`, a new finding fails it, findings already on the merge base do not, swapping one for another does, and the added gate time is reported. (Accepted departures, December 26, 2026: nine checks were kept, five fail the gate and four only warn. GitHub does not require the gate on `main` today, so a red gate is a signal and does not block the merge by itself.)
- [x] AC-06: The validation and blind splits are scored once, after the guardrails are frozen, and reported with its numerator, denominator and interval next to 90%, with what limits it.
- [x] AC-07: GPT-6.3 Astra reviewed the plan and metric, the census and scorer, and the code and final result; its real findings are fixed or listed as open.

## Approach

1. Mine the history into cases with separate agents per split.
2. Build the scorer: lint rules run on the fault files of both trees in one batch; cross-file invariants read a commit through git, so one implementation serves CI and replay.
3. Baseline: the guardrails the required gate runs today.
4. Climb: first enforce what exists, then add rules for the largest train groups.
5. Astra judges every credited catch blind to the rule's author, then the code and the result.
6. Merge the gate change, then score the blind set.

Rejected: recurrence as the headline (a regression test per bug would reach 90% and prevent nothing new); an AI reviewer as a guardrail (not deterministic, costs tokens per pull request); scoring only replayable cases (hides the limit).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The tool is the Persi app; 90% is the share of past bugs prevented.
- D-02 The headline is prevention by general guardrails on blind cases; recurrence is secondary.
- D-03 GPT-6.3 Astra reviews, as Anton named it for this work.
### Open
- none

## Tasks

### T-01 Explain the post
- AC: AC-01 | Files: reports/article.md | Test: test -s .specweave/increments/2065-bug-guardrails-hillclimb/reports/article.md

### T-02 Census of past defects and its audit
- AC: AC-02 | Files: reports/census.md | Test: test -s .specweave/increments/2065-bug-guardrails-hillclimb/reports/census.md

### T-03 Replay scorer and baseline
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-guardrails/ | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-guardrails/replay.test.mjs

### T-04 Climb
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/oxlint-plugin-studio/, repositories/anton-abyzov/specwithcode/scripts/studio-guardrails/, reports/rounds.md | Test: test -s .specweave/increments/2065-bug-guardrails-hillclimb/reports/rounds.md

### T-05 Enforce in the PR gate
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml, repositories/anton-abyzov/specwithcode/vite.config.ts, repositories/anton-abyzov/specwithcode/docs/internals/ | Test: gh pr checks

### T-06 Blind score, reviews and report
- AC: AC-06, AC-07 | Files: reports/results.md, reports/reviews/ | Test: test -s .specweave/increments/2065-bug-guardrails-hillclimb/reports/results.md
