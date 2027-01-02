# Folder copy review fixes moved out of 1469

## Problem

Increment 1469 fixed two rounds of GPT-6.2 Sol findings on folder copy, with 16 acceptance criteria. The 8-AC closure cap kept it from closing, so on December 4, 2026 (Board triage, owner's direction that over-strict criteria should be resolved, not left open) its AC-09 to AC-16 moved here. Their code merged in specwithcode PRs 884 (merge fbd360fc8d) and 903 (merge cfd094cbf6, Sol ship at 95054c35e5), but each still needs its own proof on current main. AC-04 (old AC-12) is not settled: 1092's closing review at daab97f1a (November 30) found that a Replace everything click saved without a destination revision still approves a re-compared plan (`handoffCopyAuto.ts:152`, `:162`).

## Scope

In: re-proving the eight criteria below on current main, and the flow decision plus fix for AC-04. Out: 1469's own criteria (closed there), the scan-inventory redesign in 1473.

## Acceptance Criteria

- [ ] AC-01: A registered worktree whose parent is replaced by a file is labelled missing; the scan does not abort. (was 1469 AC-09)
- [ ] AC-02: After Refresh, saved "missing worktree registration" notices are replaced by the fresh inventory's notices. (was 1469 AC-10)
- [ ] AC-03: A recorded disk shortage clears when the comparison is recomputed, and it no longer disables Copy: approving measures space again and refuses only if it is still short. (was 1469 AC-11)
- [ ] AC-04: "Replace everything" approves a re-compared plan only when the destination contents are the ones the click saw: previewed statuses carry `destinationRevision` (the destination scan fingerprint, unchanged by choices), the bulk basis records it, and a different or missing revision needs review. The fingerprint walks whole every destination folder replacing could move (a folder under a source file, or a folder where a source repository lands that is not the same repository), and any part it cannot read makes it unmatchable. Older destinations that send none stay unbound. (was 1469 AC-12)
- [ ] AC-05: A secret file any window left out never travels from another: exclusions and "secrets off" are kept in an add-only record apart from the pointer, a save records only what differs from the choice that window showed, and the record is unioned in wherever a list is staged or approved (dialog and closed-dialog watcher). Staging repeats when the choice changes mid-send, the approval names the staged list (empty when none is listed), and the watcher asks for review when the choice changed after staging. Each note records its owner (window and destination machine); "Sync again with secrets" takes back only that window's notes for that machine. (was 1469 AC-13)
- [ ] AC-06: The pinned lookup takes one name at a time from the pinned root (macOS `/.vol/<dev>/<ino>/<name>`, Linux `O_NOFOLLOW|O_DIRECTORY` opens under the parent's descriptor); a folder below the root that became a link cannot lead it to another tree. (was 1469 AC-14)
- [ ] AC-07: Every captured read, streamed or buffered, is stamped when the read starts, so a slow pack write cannot age a racy stamp. (was 1469 AC-15)
- [ ] AC-08: An agent copy approves with the `previewRevision` of the preview it checked clean. (was 1469 AC-16)

## Approach

Rerun the focused regression tests 1469 added for each criterion on current main through the checks runner, then decide AC-04 with the owner (explicit re-review when a click carries no destination revision, or refusing such clicks against older destinations) and fix it with a regression test. Coordinate with 1092, which holds the same finding.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Planned, not active: nobody is working it yet.
### Open
- D-02 AC-04 flow: re-review a revision-less Replace everything click, or refuse it. Owner's call.

## Scope narrowed on December 29, 2026

Anton's direction, relayed by the board coordinator on December 29, 2026: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog". The agent working this batch chose the item below under that direction. Anton did not pick it by name.

| Criterion | Decision | Accepted limitation | Still unverified | Where it lives now |
|---|---|---|---|---|
| AC-04, last sentence only ("Older destinations that send none stay unbound") | omitted, obsolete | Increment 1092 (PR 1639) chose the stricter rule: a click without a destination revision goes back to review, so an older destination needs one more click. | nothing | 1092 (completed) |

The rest of AC-04 stands. D-02 was marked as the owner's call. The merged code took the review option, which never replaces a file unseen; no separate answer from the owner was found.

AC-01 has no regression test for a parent replaced by a file any more. It was checked with a scratch script on December 28, 2026.

## Tasks

### T-01 Re-prove AC-01 to AC-03 and AC-05 to AC-08 on current main
- AC: AC-01, AC-02, AC-03, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1632-folder-copy-1469-followups/reports/ | Test: the 1469 regression tests for each criterion pass on main through specweave-studio checks run

### T-02 Settle Replace everything without a destination revision
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/handoffCopyAuto.ts | Test: a regression test where a revision-less click against a changed destination does not approve
