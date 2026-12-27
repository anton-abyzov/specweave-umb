# 1663 Mixed folder and folderless project linking

Builds 1657 D-02, D-08 and D-09 (owner approved "Yes to all six", December 5, 2026). Design: `.specweave/increments/1657-folders-optional-everywhere/reports/folders-optional-design.md` (on M5); decisions in `.specweave/increments/1657-folders-optional-everywhere/spec.md`.

## Problem

1647 D-02 makes `ProjectLink` refuse linking a folderless copy to a folder-backed project (`repository_mismatch`), so a machine cannot join a code project "identity only". The shipped identity check is pairwise at accept and sees only the kept copy's fingerprint (`apps/server/src/project/ProjectLink.ts:663-679`), prepare can adopt a new logical identity before accept refuses (`ProjectLink.ts:635-660,715-722`), and `keptContent` seeds only a folderless joiner (`ProjectLink.ts:672-680`).

## Scope

In: the `mixedFolderProjectLink` capability, group-level repository identity, mixed accept/prepare/preview, two-way goal and instructions seeding, "No folder on {machine}" in copy-to-another-machine. Out: settings UI (next increment), migration cards, Board reads, detach changes, Percy, cloud VMs.

## Acceptance Criteria

- [ ] AC-01: Both peers advertise `mixedFolderProjectLink` before any link write: a 1647-era peer gets `needs_update` (never `repository_mismatch`) from prepare, preview and accept, in both kept/joining directions, and a refused or lost prepare leaves no adopted identity on either side.
- [ ] AC-02: With the capability on both sides, a folderless copy links to a folder-backed project as a "no folder here" member; memory, goal, threads and plans sync by project ID.
- [ ] AC-03: The linked group records the repository/layout identity of its folder-backed members; a member joining with a folder, or attaching or changing one later, is validated against it, and an unrelated repository is refused without explicit user confirmation, including when it arrives through a folderless intermediary.
- [ ] AC-04: The last folder-backed member detaching, a stale identity claim, concurrent changes and an unavailable peer each resolve deterministically per the design (section 4) and are covered by tests.
- [ ] AC-05: Seeding runs both ways: an empty joiner takes the kept copy's goal and instructions whether or not the kept copy has a folder; a joiner with its own non-empty values keeps them and the preview says so.
- [ ] AC-06: Copy-to-another-machine offers "No folder on {machine}": it links identity only, transfers no Git state and no secrets, and the new member appears as "No folder — managed workspace".
- [ ] AC-07: Attach, detach and identity-only joins leave coordinator placement, routine ownership, membership generations and epoch fencing unchanged, covered by tests against `ProjectLink.ts:728-744,1034-1087`.

## Approach

Order: wire the capability and gate (server + web preview), introduce the group identity record and validation, extend prepare/accept seeding, then the copy-dialog option. All in `repositories/anton-abyzov/specwithcode`: `apps/server/src/project/ProjectLink.ts`, `ProjectFolderChange.ts`, `apps/web/src/studio/projectLink.ts`, the copy dialog component, plus server and web tests. Risks: wire compatibility with 1647 peers (rules only tighten; `needs_update` is the safe refusal), partial-commit recovery in prepare.

## Decisions

### Asked
- D-01 All policy decisions were asked and approved in 1657 (owner, December 5, 2026); nothing new to ask.

### Defaulted (change any before sw-do)
- D-02 Group identity record lives with the logical project membership (same store as `logicalProject.members`), one record per linked group, versioned for wire compatibility (reversible).
- D-03 Identity-only join reuses the existing kept/joining disclosure UI with a "no folder" variant rather than a new dialog (reversible).

### Open
- none

## Tasks

### T-01 Capability gate before any write
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/__tests__/ProjectLink.mixed.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npm --prefix apps/server test -- ProjectLink.mixed

### T-02 Group repository identity record and validation
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectFolderChange.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/__tests__/GroupRepositoryIdentity.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npm --prefix apps/server test -- GroupRepositoryIdentity

### T-03 Mixed link and two-way seeding
- AC: AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/__tests__/ProjectLink.seeding.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npm --prefix apps/server test -- ProjectLink.seeding

### T-04 "No folder on {machine}" in the copy dialog
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectFolderCopies.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/__tests__/ProjectFolderCopies.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npm test -- ProjectFolderCopies
