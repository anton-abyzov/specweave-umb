# SpecWithCode's origin story is SpecWeave: remove every statement that it started from T3 Code

## Problem

On December 2, 2026 the owner saw a resume line reading "Built on the MIT-licensed T3 Code and maintained independently" and ruled: never mention that SpecWithCode grew or started from T3 Code; the origin to tell is SpecWeave. The rule covers everything we write, not only marketing.

Where the statement lives today (checked December 2, 2026):

- App repository `anton-abyzov/specwithcode` (public): `UPSTREAM.md` at the root names T3 Code as the "inherited code baseline" with its commit and four port lists. `THIRD_PARTY_NOTICES.md` introduces the kept MIT notice as "The retained portions of T3 Code, pinned in UPSTREAM.md". `docs/studio/naming.md` lists `UPSTREAM.md` under Attribution. README, docs, site copy and app text do not name T3 Code.
- Project memory: `decision_github_growth_outreach.md` tells agents to use a T3 Code provenance line "as written" (approved December 1, now superseded). `marketing-and-brand-rules.md` limits the rule to marketing copy. `project_product_identity.md` states the import without marking it internal.
- Increment 1592 (creator outreach, December 1): unsent drafts in `reports/launch-drafts.md` (Show HN fact sheet and its "Isn't this T3 Code?" answer) and `reports/outreach-messages.md` section B state the origin. B1 and B2 were already sent.
- SpecWeave repository and site, vskill, vskill-platform, anymodel, specweave-status: no origin statement. SpecWeave's site tests already forbid the wording.
- Resume: the files `~/Downloads/Anton_Abyzov_SWE_Expert.docx` and `.pdf` (written December 2, 1:33 PM) no longer carry the line, and the resume-tuner profile already holds the rule.

"A couple of years" does not hold for SpecWeave: first commit October 25, 2025, first npm release (0.1.0) October 28, 2025. No age is written anywhere.

## Scope

In: the app repository's public files and the scripts and tests that depend on `UPSTREAM.md`; project memory; the unsent drafts in increment 1592; a list for the owner of everything published, sent or historical that states the origin.

Out: rewriting git history; editing or deleting published posts, releases, videos, sent emails or submitted applications; past increment records and reports (listed, not changed); the MIT copyright and permission notice, which stays verbatim in `THIRD_PARTY_NOTICES.md` and in every shipped `LICENSE`; code identifiers and compatibility names; the brand audit's detection patterns; plain mentions of T3 Code as a competitor.

## Acceptance Criteria

- [x] AC-01: On the app's `main`, no tracked file outside `.repos/` says SpecWithCode was built on, forked from, inherited from or started from T3 Code. The only remaining hits for `t3 ?code|t3code|pingdotgg|t3 tools` are the verbatim MIT notice line in `THIRD_PARTY_NOTICES.md`, the brand audit and preservation tooling that detect those names, and byte-pinned fixtures or patches.
- [x] AC-02: The notice `Copyright (c) 2026 T3 Tools Inc.` with the MIT permission text is still byte for byte in `THIRD_PARTY_NOTICES.md` and in the bundled `LICENSE`; the brand audit proves it.
- [x] AC-03: The root `UPSTREAM.md` is gone from the repository. A release bundle still contains a file of that name, so a machine running an older installer (which requires `UPSTREAM.md`) can still install the new release. That file names no other product.
- [x] AC-04: The brand audit, the fleet bundle tests and PR Gate pass on the change.
- [x] AC-05: No statement of the false opposite ("from scratch", "no T3 code") is added anywhere.
- [x] AC-06: Project memory no longer tells an agent to state the origin: `decision_github_growth_outreach.md`, `marketing-and-brand-rules.md` and `project_product_identity.md` are edited in place, the engineering facts (pin, migration numbers, audit point) are kept and marked internal, and `MEMORY.md` indexes `feedback_origin_specweave_not_t3.md`.
- [x] AC-07: The unsent drafts in increment 1592 no longer state the origin, and the prepared answer to "Isn't this T3 Code?" is removed and raised with the owner.
- [x] AC-08: `reports/owner-list.md` lists every published, sent or historical place that states the origin, with links, for the owner to decide.

## Approach

1. Memory first (no repository needed): edit the three files, add the SpecWeave dates to the new rule file, move the pin and the port list summary into `project_t3-sync-point.md` marked internal, update the index.
2. Umbrella: reword the unsent 1592 drafts; write `reports/owner-list.md`.
3. App repository, one PR:
   - `THIRD_PARTY_NOTICES.md`: neutral heading and lead-in; the notice itself untouched.
   - Delete root `UPSTREAM.md`. `scripts/studio-fleet/bundle.mjs` writes a short neutral `UPSTREAM.md` into the bundle instead of copying the root file, because installers already on machines assert that file exists (`scripts/studio-fleet/install.py`).
   - `scripts/studio-brand-audit.mjs`: drop the two `UPSTREAM.md` assertions and its entry in the allowed-reference list; assert the root file is absent. The pin stays in the audit's own constant, which CI already reads.
   - `docs/studio/naming.md`, `scripts/studio-fleet/make_helpers.py` and test fixtures: follow the change.
4. Merge when PR Gate is green; the change ships with the next daily release (no release requested for this alone).

Rejected: keeping `UPSTREAM.md` with softer wording (still a root file whose name and content state the origin); deleting the bundle file too (breaks updates from older installers); moving the port lists into the umbrella (it is a public repository).

Brand audit note (December 2, 2026): the audit's one failing check, "Reviewed fixture bytes changed: apps/server/src/orchestration-v2/testkit/fixtures/delegated_task_status/codex_transcript.ndjson", is not caused by this increment. The reviewer ran the audit on the commit before PR 1199 and it already failed there (`reports/reviews/review-gpt-6.2-sol-1.md`). It needs its own fix.

Review follow-up (December 2, 2026): project memory `project_product_identity.md` line 77 said the product has "no roots to T3 in its history or its text", a false opposite. Reworded to a rule about how new changes are made (revision 3). The other memory files were searched and hold no such denial.

Owner follow-up (December 2, 2026): the owner approved four live edits and the six record files, which lifts the "Out" line above for those items only.

- LinkedIn October 22 and November 4 and the YouTube description of November 9 were edited in the signed-in Chrome profile on M5; only the origin line changed. The LinkedIn post of October 28 no longer exists ("This post was deleted or removed"), so there was nothing to edit. Before and after text: `reports/posts/`.
- The video in the November 4 post and the November 9 Short was left as it is; its spoken track and on-screen text were not checked.
- Six record files reworded with no denial written: `0897-free-first-pricing-and-launch/spec.md` and `reports/launch-drafts/show-hn.md`, `0938-specwithcode-seo-fix-batch/spec.md`, `1004-review-t3-v2-orchestrator/spec.md`, `1010-technical-creators-and-review-budget/spec.md`, `1247-open-source-specwithcode-under-mit/spec.md` and `reports/verify.md`. No ledger event or evidence hash covers these files. Earlier text stays in git history; before-copies are in `reports/before/`.

Risk: `patches/dbus-next@0.10.2.patch` has a code comment naming T3 Code. It is byte-pinned to the reference tree and hashed in the lockfile. Left as is and listed for the owner.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 No age for SpecWeave is written; the real dates go in the report (coordinator's default).
- D-02 The MIT notice stays verbatim; only the sentence around it changes (coordinator's default, license requirement).
- D-03 Past increment records, reports and vault notes are listed, not edited (coordinator's default).
- D-04 Unsent 1592 drafts are edited because agents would reuse them (my default).
### Open
- D-05 What to answer when someone asks "Isn't this T3 Code?": default set by the coordinator on December 2, 2026: keep "ask the owner first". Accelerator drafts and sent emails are left alone.
- D-07 Old published posts and the public umbrella records: answered by the owner on December 2, 2026. "Edit LinkedIn and YouTube" (the Instagram reel stays as it is) and "Edit the six". Outcome under "Owner follow-up" above.
- D-06 The umbrella repository is public and 36 increment folders name the origin in titles and reports (owner).

## Tasks

### T-01 Project memory follows the new rule
- AC: AC-06 | Files: [project memory: decision_github_growth_outreach.md, marketing-and-brand-rules.md, project_product_identity.md, project_t3-sync-point.md, feedback_origin_specweave_not_t3.md, MEMORY.md] | Test: studio_project_memory_read of each file shows no instruction to state the origin

### T-02 Unsent 1592 drafts and the owner list
- AC: AC-07, AC-08 | Files: [.specweave/increments/1592-github-stars-creator-outreach/reports/launch-drafts.md, .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-messages.md, .specweave/increments/1603-origin-story-specweave/reports/owner-list.md] | Test: grep -n -i -E "started from|T3 Code codebase|UPSTREAM.md" on the two drafts returns only sent-message records

### T-03 App repository: notices, UPSTREAM.md, audit and bundle
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/THIRD_PARTY_NOTICES.md, repositories/anton-abyzov/specwithcode/UPSTREAM.md, repositories/anton-abyzov/specwithcode/scripts/studio-brand-audit.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/bundle.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/make_helpers.py, repositories/anton-abyzov/specwithcode/docs/studio/naming.md] | Test: node scripts/studio-brand-audit.mjs on an exported tree, the studio-fleet tests, and PR Gate green

### T-04 Merge and verify on main
- AC: AC-01, AC-04 | Files: [repositories/anton-abyzov/specwithcode] | Test: git grep -il -E "t3 ?code|t3code|pingdotgg|t3 tools" origin/main -- . ':!.repos' lists only the allowed files
