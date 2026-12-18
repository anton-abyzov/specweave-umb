# SpecWithCode vs T3 Code, Orca and bb: source of the Nikita Vels post, feature matrix and campaign plan

## Problem

On December 4, 2026 the owner pasted a Russian Telegram post by Nikita Vels, "T3 Code - как работать с Claude Code, Codex и другими агентами в одном окне". It recommends T3 Code, Orca and bb to about 41,000 Russian-speaking readers and does not mention SpecWithCode. The owner wants a comparison campaign: a full feature comparison, a long video and reels, and speed benchmarks.

We have no current, checked comparison. Project notes about T3 Code date from October 20 and November 24 and are partly stale (the repository was expected to close on November 24 and is still public on December 4). Without checked facts, a comparison post would either repeat marketing claims or make claims about a competitor that we cannot prove.

## Scope

In: research and the plan. Where the post comes from; a dated list of T3 Code's features and claims; a feature matrix of SpecWithCode, T3 Code, Orca, bb, Claude Code desktop and the Codex app with a source per cell; T3 Code gaps reproduced on a real install; what "Claude projects" means; counts of delivered work; a campaign plan with a benchmark list.

Out: the video, the speed benchmark runs, any post or page going live, any change to app code. Other workers own the video and the benchmarks. Nothing is published without the owner's approval.

## Acceptance Criteria

- [ ] AC-01: `reports/post-source.md` gives the post's verbatim text, its date or the reason the date could not be read, the public material each claim matches (URL, date, quoted line), a verdict of original or rewrite, and the star counts read from the GitHub API on the day.
- [ ] AC-02: `reports/t3-code-features.md` lists T3 Code's features and public claims at a named version and commit, each with a URL or `path:line`.
- [ ] AC-03: `reports/feature-matrix.md` compares SpecWithCode, T3 Code, Orca, bb, Claude Code desktop and the Codex app; every cell is marked verified (install or source) or claimed, with its source and date.
- [ ] AC-04: Every T3 Code gap named as proven has a step list run on a real install in a scratch folder and a screenshot or log under `reports/evidence/`; gaps not reproduced are labelled so.
- [ ] AC-05: `reports/claude-projects-and-proof.md` says what "Claude projects" refers to and its release status with a dated Anthropic source, and gives counts of closed increments, merged pull requests and releases with the command that produced each.
- [ ] AC-06: `reports/campaign-plan.md` holds the message, the comparison page outline, the long-video and reel outlines, and the benchmark list for the benchmark worker.
- [ ] AC-07: No report says SpecWithCode came from, was built on or forked from another product, or the reverse; no report gives SpecWeave an age; every competitor claim carries a date and a source.

## Approach

Read-only research in parallel lanes, each returning a file with a source per claim: (1) the post's source, (2) T3 Code at today's HEAD and its public material, (3) Orca, bb, Claude Code desktop, the Codex app and "Claude projects", (4) what SpecWithCode ships, its open gaps and its delivery counts. Then a real T3 Code install in `~/.specwithcode/m4/scratch/2026-12-04-t3-comparison/` on an isolated data folder and port, driven headless, to check the gap candidates. The matrix and the plan are written last, from the lane files.

Rejected: reusing the October and November notes as they stand (stale); naming gaps from reading alone (the owner asked for proof on an install); speed claims before the benchmark worker has numbers.

Risks: the Telegram channel is private, so the post's date may only come from the owner; X posts cannot be read logged out and are marked claimed; a T3 Code install finds the machine's Claude and Codex sign-ins, so agent turns stay minimal and no T3 account is created.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The owner's request for a comparison replaces the November 3 note "don't compare it to T3 Code" for this campaign; the origin rule of December 2 stays in full.
- D-02 T3 Code is tested at the latest stable release users get, plus source at today's HEAD for feature facts.
- D-03 No T3 Connect or other vendor account is created; those cells stay "claimed".
### Open
- Which reading of "Claude projects" the owner means, if research leaves two.

## Tasks

### T-01 Source of the post
- AC: AC-01 | Files: .specweave/increments/1617-t3-code-comparison-campaign/reports/post-source.md | Test: test -s .specweave/increments/1617-t3-code-comparison-campaign/reports/post-source.md

### T-02 T3 Code features and claims
- AC: AC-02 | Files: .specweave/increments/1617-t3-code-comparison-campaign/reports/t3-code-features.md | Test: test -s .specweave/increments/1617-t3-code-comparison-campaign/reports/t3-code-features.md

### T-03 Other products and "Claude projects"
- AC: AC-03, AC-05 | Files: .specweave/increments/1617-t3-code-comparison-campaign/reports/other-products.md | Test: test -s .specweave/increments/1617-t3-code-comparison-campaign/reports/other-products.md

### T-04 SpecWithCode shipped features, gaps and delivery counts
- AC: AC-03, AC-05 | Files: .specweave/increments/1617-t3-code-comparison-campaign/reports/specwithcode-facts.md, .specweave/increments/1617-t3-code-comparison-campaign/reports/claude-projects-and-proof.md | Test: test -s .specweave/increments/1617-t3-code-comparison-campaign/reports/claude-projects-and-proof.md

### T-05 T3 Code install and gap proofs
- AC: AC-04 | Files: .specweave/increments/1617-t3-code-comparison-campaign/reports/t3-install-proofs.md, .specweave/increments/1617-t3-code-comparison-campaign/reports/evidence/ | Test: test -s .specweave/increments/1617-t3-code-comparison-campaign/reports/t3-install-proofs.md

### T-06 Feature matrix
- AC: AC-03, AC-07 | Files: .specweave/increments/1617-t3-code-comparison-campaign/reports/feature-matrix.md | Test: test -s .specweave/increments/1617-t3-code-comparison-campaign/reports/feature-matrix.md

### T-07 Campaign plan and summary report
- AC: AC-06, AC-07 | Files: .specweave/increments/1617-t3-code-comparison-campaign/reports/campaign-plan.md, .specweave/increments/1617-t3-code-comparison-campaign/reports/report.md | Test: test -s .specweave/increments/1617-t3-code-comparison-campaign/reports/campaign-plan.md
