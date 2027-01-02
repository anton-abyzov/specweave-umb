# GitHub stars outreach execution moved out of 1592

## Problem

Increment 1592 declared more acceptance criteria than the 8-AC closure cap allows, so on December 4, 2026 (Board triage, owner's direction that over-strict criteria should be resolved, not left open) the criteria it could not prove at close moved here. These outreach-execution criteria were logged in 1592 reports, which stay on M5 only (gitignored); each needs a fresh check of its log against the public links.

## Scope

In: the 5 criteria below, moved from [1592](../1592-github-stars-creator-outreach/spec.md). Out: 1592's own kept criteria (closed there).

## Acceptance Criteria

- [ ] AC-01: Awesome-list submissions without a star gate are filed, each with its URL in `reports/outreach-log.md`. (was 1592 AC-05)
- [ ] AC-02: A personalised message exists for each creator with a public business contact; every message sent is logged in `reports/outreach-log.md` with date, recipient route and status; unsent drafts are marked as drafts with the reason. (was 1592 AC-07)
- [ ] AC-03: `reports/engagement-targets.md` lists 100 or more YouTube videos and X posts, each with link, audience and a comment-fit mark. (was 1592 AC-09)
- [ ] AC-04: Every public reply is logged in `reports/outreach-log.md` with its target, its own link and visibility status; `reports/report.md` states counts, account warnings and a ranked paid shortlist. (was 1592 AC-10)
- [ ] AC-05: The steps that need no approval are started and logged in `reports/outreach-log.md`; the held items are finished in `reports/launch/` and put to the owner in one question card. (was 1592 AC-12)

## Approach

Re-run each criterion's original check from 1592 on current main, fix what fails, then one cross-family review (Gemini 4 Neon, GPT-6.2 Sol fallback) before closing.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Planned, not active: nobody is working it yet.
### Open
- none

## Tasks

### T-01 Re-prove the delivered criteria on current main
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: .specweave/increments/1635-stars-1592-followups/reports/ | Test: each criterion's check from 1592 passes on current main (code through `specweave-studio checks run`, reports by reading them against their public links)
