# Office clipboard, whiteboard tools, parity, cross-platform and security moved out of 1451

## Problem

Increment 1451 declared more acceptance criteria than the 8-AC closure cap allows, so on December 4, 2026 (Board triage, owner's direction that over-strict criteria should be resolved, not left open) the criteria it could not prove at close moved here. AC-04, AC-12 and AC-14 were never proven (their tasks were skipped as good enough on December 4, 2026); AC-09, AC-10 and AC-13 shipped in PRs 848, 852 and 853 but need their own proof on current main.

## Scope

In: the 6 criteria below, moved from [1451](../1451-office-in-specwithcode-editable-sheets-with-excel-import-and-export-and-an-excalidraw-compatible-whiteboard/spec.md). Out: 1451's own kept criteria (closed there).

## Acceptance Criteria

- [ ] AC-01: Copying a range to Excel or Google Sheets and pasting from them keeps values and the grid shape (TSV plus HTML table on the clipboard). (was 1451 AC-04)
- [ ] AC-02: Whiteboard edits autosave (debounced) with a revision check; a change on disk while editing shows the same reload/keep banner as Sheets; theme follows the app (light/dark); export PNG, SVG and `.excalidraw` work; the editor loads and draws with no network (fonts and assets bundled). (was 1451 AC-09)
- [ ] AC-03: `whiteboard_write` takes a skeleton (shapes with labels, arrows with from/to, text, zones), lays out bound text and arrow bindings correctly (no empty boxes), and `whiteboard_read` returns elements and labels; both work for every provider and are listed in the agent instructions. (was 1451 AC-10)
- [ ] AC-04: The editors build and pass their tests on macOS, Windows and Linux CI (windows-tests label), and the desktop app on each OS opens a sheet, a whiteboard and a document (headless captures in `reports/`). (was 1451 AC-12)
- [ ] AC-05: A parity report from REA on the installed Claude desktop lists each Sheet and Whiteboard behaviour and hotkey with ours beside it; every gap is either fixed here or named as a follow-up. (was 1451 AC-13)
- [ ] AC-06: Security: files are parsed as data only (no HTML, script or eval from file content; Excalidraw embeddables and links off by default, images only as data URLs from the file), zip inputs are size- and entry-bounded like the existing OOXML reader, and new third-party code is listed in `THIRD_PARTY_NOTICES.md`. (was 1451 AC-14)

## Approach

Re-run each criterion's original check from 1451 on current main, fix what fails, then one cross-family review (Gemini 4 Neon, GPT-6.2 Sol fallback) before closing.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Planned, not active: nobody is working it yet.
### Open
- none

## Tasks

### T-01 Re-prove the delivered criteria on current main
- AC: AC-02, AC-03, AC-05 | Files: .specweave/increments/1638-office-1451-followups/reports/ | Test: each criterion's check from 1451 passes on current main (code through `specweave-studio checks run`, reports by reading them against their public links)

### T-02 Finish the criteria 1451 never delivered
- AC: AC-01, AC-04, AC-06 | Files: .specweave/increments/1638-office-1451-followups/reports/ | Test: the check named in each criterion, run on current main
