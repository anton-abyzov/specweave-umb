# Form artifact cross-platform proof moved out of 1515

## Problem

Increment 1515 declared more acceptance criteria than the 8-AC closure cap allows, so on December 4, 2026 (Board triage, owner's direction that over-strict criteria should be resolved, not left open) the criteria it could not prove at close moved here. The headless fixture and cross-platform proof task was recorded, but a fresh check on current main is owed.

## Scope

In: the 1 criteria below, moved from [1515](../1515-form-artifact/spec.md). Out: 1515's own kept criteria (closed there).

## Acceptance Criteria

- [ ] AC-01: The feature uses no native module or platform-specific path: a headless fixture renders the editor and the fill-in view, and paths with backslashes resolve, so it works on macOS, Windows and Linux. (was 1515 AC-09)

## Approach

Re-run each criterion's original check from 1515 on current main, fix what fails, then one cross-family review (Gemini 4 Neon, GPT-6.2 Sol fallback) before closing.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Planned, not active: nobody is working it yet.
### Open
- none

## Scope narrowed on December 29, 2026

Anton's direction, relayed by the board coordinator on December 29, 2026: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog". The agent working this batch chose the item below under that direction. Anton did not pick it by name.

| Criterion | Decision | Accepted limitation | Still unverified | Where it lives now |
|---|---|---|---|---|
| AC-01, the three-system render | accepted as-is | The editor and the fill-in view were rendered headless on macOS only. The code has no native module, and tests resolve backslash and UNC paths. | A render on Windows and on Linux. | nowhere, dropped |

The fixture itself was removed on purpose in PR 1457 (increment 1744). It was put back for one run and not restored to the repository.

## Tasks

### T-01 Re-prove the delivered criteria on current main
- AC: AC-01 | Files: .specweave/increments/1634-form-1515-followups/reports/ | Test: each criterion's check from 1515 passes on current main (code through `specweave-studio checks run`, reports by reading them against their public links)
