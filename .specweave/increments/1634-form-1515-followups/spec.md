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

## Tasks

### T-01 Re-prove the delivered criteria on current main
- AC: AC-01 | Files: .specweave/increments/1634-form-1515-followups/reports/ | Test: each criterion's check from 1515 passes on current main (code through `specweave-studio checks run`, reports by reading them against their public links)
