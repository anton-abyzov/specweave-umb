# Artifacts: one home, this project only

## Problem

Anton's screenshot of the specweave project (December 17, 2026) shows four artifact counters at once: `Artifacts 256` in the coordinator header, a shapes pill `1` beside it, `Artifacts 256` on the Overview tab bar, and `Artifacts 182` inside the Threads tab. He asked why it is duplicated and expected the list to be filtered by project.

Traced in `repositories/anton-abyzov/specwithcode` at `ab1fa3bb9c`:

- One hook, `useProjectArtifacts`, feeds everything. The header button, the tab badge and the Library row all print `artifacts.length` (256). The header button renders unconditionally, so it sits beside the tab it opens.
- The Threads-tab shelf prints the same list after the deliverables filter of 1264 (182 = 256 minus 74 code, data and log files), under the same word "Artifacts".
- The pill `1` is the coordinator conversation's own list (`ThreadArtifactsMenu`), a different scope drawn with the same icon and no tooltip.
- Scope is by project identity for designs, apps, published pages and thread entries, but by folder for files. Tidebreak Run's root is nested in the umbrella and its increments (1832, 1899) live in the umbrella's `.specweave`. 49 of the newest 120 top-level report files in the umbrella belong to Tidebreak. Output files carry no owner, and the office scan does not skip a nested project root that has no `.git`.

## Scope

In: one visible project counter at a time; the shelf relabelled as a preview; the thread chip made distinct and linked to the project list; files of increments that only another project's threads worked on left out of this project's list and count, reachable through one "Other projects" chip; nested project roots skipped by the office scan.

Out: sharing between accounts (1747, 1784); listing an increment's reports in the project that owns it when they sit in another project's folder; the Library tab's file browser, which keeps listing the folder as it is; syncing thread snapshots across devices.

## Acceptance Criteria

- [ ] AC-01: With the Overview tab bar showing, the coordinator header has no `Artifacts N` button. With the Overview closed, or a thread open in the panel, the button shows, opens the Artifacts tab and moves focus to that tab.
- [ ] AC-02: The Threads-tab shelf of a project with artifacts is titled `Latest` with no count. Its View all card shows the same number as the Artifacts tab badge.
- [ ] AC-03: The thread chip uses the file-stack icon, not the project's shapes. Its name and tooltip say "in this thread", its list is headed "Artifacts in this thread", and inside a project the list ends with "All project artifacts", which opens the Artifacts tab.
- [ ] AC-04: An output file in an increment that threads of another project claimed, and no thread of this project claimed from any folder, is not in this project's artifacts, badge or shelf. An increment with no claim, with a claim from this project, or claimed only from an unrelated repository, stays.
- [ ] AC-05: The office scan does not list boards, sheets or forms under another registered project's root nested in this project's folder.
- [ ] AC-06: When such files exist, the Artifacts tab shows an `Other projects N` chip. Pressing it lists those files in place of this project's, each row naming its project; the tab badge does not change. A file that is pinned, hub-registered or named by one of this project's threads always counts as this project's.
- [ ] AC-07: Headless before and after screenshots of the project view show the counters of AC-01 and AC-02. An older client reading a newer server lists this project's files only; a newer client reading an older server lists what it lists today.

## Approach

Model: an artifact belongs to a project when one of its threads made it, or it sits in the project's folder and no other project owns it. The Artifacts tab is the project's one home and carries the one count. The shelf is a preview of it. A thread's chip lists that thread only. The Library tab is the folder's files.

1. `packages/contracts/src/projectLibrary.ts`: `ProjectLibrarySnapshot.otherOutputs`, optional, each an output plus `project: { projectId, title }`. `outputs` stays this project's files, capped at 120 as today, so an older client lists fewer files, never more.
2. `apps/server/src/project/ProjectOutputOwners.ts` (new). `readThreadClaims(claimsDir)` reads SpecWeave's thread claims (`threadId`, `incrementId`, `root`, validated as `claimedBinding` does), reused while the folder's mtime and entry count are unchanged, at most 60 s. `foreignIncrements(...)` is pure: an increment whose folder exists in this root is foreign when no thread of this project claims it from any root, and a thread of another active project claims it from this root or another checkout of the same repository. `ProjectWorkspaceService.readLibrary` maps claim threads to projects with one `json_each` read and `projects.list`, and passes the result and the nested project roots to `readProjectLibrary`. Any failure there leaves every file with this project.
3. `apps/server/src/project/ProjectLibrary.ts`: `readProjectLibrary(root, options?)`; without options it behaves as today (`knowledgeSources.ts`). Folders are split by owner before any file is read, each side has its own file budget and each folder a cap, and increments are walked newest first, so one increment's thousands of frames no longer starve the rest. `scanOfficeFiles` takes folders to skip (real paths strictly inside the root, case-folded); the reuse key includes them.
4. `apps/web/src/studio/projectArtifacts.ts` and `useProjectArtifacts.ts`: optional `ProjectArtifact.otherProject`. `merge` keeps it only when every source carries it, and a pin clears it, so registered, pinned and thread-named files are this project's. `collectProjectArtifacts` still returns one list; `splitProjectArtifacts` gives `artifacts` (this project's) and `others`.
5. `ArtifactsPane.tsx` and `ProjectArtifactsLibrary.tsx`: the `Other projects N` chip switches the list to `others`; the row shows the project's title where the thread goes; search and the thread sort read it.
6. `ProjectWorkspaceSurface.tsx` with a pure rule in `ProjectWorkspaceSurface.logic.ts`: the header button only when the tab bar is not showing, no pressed state, focus to `#sws-pane-tab-artifacts`. `ProjectArtifactShelf.tsx`: `Latest`, no count. `ThreadArtifacts.tsx` and `ArtifactShelfList.tsx`: `FileStackIcon`, tooltip, heading, the project link through an optional `onShowProjectArtifacts` (absent in `ChatHeader`). `QuickGuides.tsx`: the text points at the Artifacts tab.
7. `apps/web/tests/project-workspace`: library data behind `?artifacts` in a new `artifacts-fixture.ts`, and `artifacts-check.mjs`, which saves screenshots. The fixture is committed first so the unchanged interface gives the before image.

Rejected:
- Removing the header button outright: with the Overview closed it is the only one-click way in.
- Removing the shelf: the owner asked for it in 1148; it can still be collapsed.
- Showing both 182 and 256 with labels: two numbers for one list still read as a mismatch.
- Titling the shelf `Recent`: the tab's Recent chip means changed in 7 days, a different set.
- Adding other projects' rows to this project's list: the All chip would stop matching the badge.
- Tagging foreign files inside `outputs`: an older client would count them, up to 240.
- Matching claims by root equal to the project root: 109 of this project's increments are claimed only from worktrees.
- Dropping thread-named files outside the project folder: evidence is kept outside repositories by rule, and this project's thread made them.
- Ownership from `thread_increment_links`: the table is empty on M5; claims exist for 1,635 threads.
- Ownership from increment `metadata.json`: `project` is the folder name, the same for every increment.

Risks: a claim file keeps only a thread's latest increment, so an increment loses its owner once every claiming thread moved on; it then counts as this project's, as today. Claims are read from this machine only. A thread names a file on a device only after its chip was opened there, so such a file can move from Other projects to this project's list.

## Decisions

### Asked
- none. The brief allows proceeding when one design is dominant and reversible.
### Defaulted (change any before sw-do)
- D-01 header button → kept only while the tab bar is hidden (reversible).
- D-02 shelf → kept, titled `Latest`, no count; the empty state keeps `Artifacts`, as no count shows then (reversible).
- D-03 thread chip → new icon and tooltip, not removed (reversible).
- D-04 other projects' files → hidden by default behind one chip, never deleted or moved (reversible).
- D-05 Library tab's Artifacts row → unchanged; 1567 asked for its count and it always equals the badge.
### Open
- none

## Tasks

### T-01 Own each output file on the server
- AC: AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectLibrary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectOutputOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectOutputOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLibrary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLibrary.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectOutputOwners.test.ts apps/server/src/project/ProjectLibrary.test.ts

### T-02 This project's list, and the Other projects chip
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ArtifactsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/artifacts.css | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/projectArtifacts.test.ts apps/web/src/components/studio/shell/ProjectArtifactsLibrary.test.tsx

### T-03 One counter at a time: header, shelf and thread chip
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/QuickGuides.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/panes.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadArtifacts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadArtifacts.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ArtifactShelfList.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectWorkspaceSurface.logic.test.ts apps/web/src/components/studio/shell/ProjectArtifactShelf.test.tsx apps/web/src/components/chat/ThreadArtifacts.test.tsx

### T-04 Headless before and after screenshots
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/artifacts-fixture.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/artifacts-check.mjs, .specweave/increments/1905-artifacts-one-home-project-scope/reports/ | Test: test -s .specweave/increments/1905-artifacts-one-home-project-scope/reports/screenshots/after-overview-open.png

### T-05 Report for the owner
- AC: AC-07 | Files: .specweave/increments/1905-artifacts-one-home-project-scope/reports/artifacts-model.md | Test: test -s .specweave/increments/1905-artifacts-one-home-project-scope/reports/artifacts-model.md
