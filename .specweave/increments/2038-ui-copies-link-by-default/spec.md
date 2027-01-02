# Every screen that copies a project to another machine links by default, and a folder inside a repository can be linked

## Problem

Increment 2037 made the agent tools, the CLI and the sidebar offer find an existing copy first and link by default. Four screens still copy on their own, and one kind of project cannot be linked at all.

- The Add dialog keeps its clone job in the browser's storage, so a closed tab leaves a clone that is registered and never linked.
- Handoff > Copy files skips its own guard when another project of the folder exists (`apps/web/src/studio/useCopyLink.ts:81-84`).
- The command palette clones a tracked repository with no search for a copy on the other machines.
- The machine picker in a draft thread shows several matching copies and links none.
- A project that is a tracked folder below a repository's root cannot be linked: a link compares the repository at the root of each folder, and such a folder has none. Since 2037 the agent tool refuses it unless `separate: true`.
- `matchRemoteProject`, `machinesSettings.logic.ts` and `ProjectLinkDialog.tsx` still build their own repository key instead of `sameRepositoryPlaceKey`.

Evidence: `~/.specwithcode/m4/scratch/2026-12-25-project-duplicates/findings.md` and round 1 of the 2037 review.

## Scope

In: the four screens, linking a folder inside a repository, the three remaining key copies. Out: unregistered folders in the Add dialog (1543), moving routines between copies.

## Acceptance Criteria

- [ ] AC-01: A clone started in the Add dialog is linked or reported when the dialog is reopened on any device; no clone is left registered and unlinked after the tab closes.
- [ ] AC-02: Handoff > Copy files links the copy to the project it came from, also when another project of that folder exists.
- [ ] AC-03: The command palette's clone to another machine finds an existing copy there first and links it, with the same refusals as `studio_project_add_to_machine`.
- [ ] AC-04: The machine picker with several matching copies asks which one to link and links the chosen one.
- [ ] AC-05: Two projects that are the same tracked folder of the same repository link, and `studio_project_add_to_machine` adds such a project linked without `separate: true`. Different folders of one repository still do not link.
- [ ] AC-06: Every comparison of "same repository and place" in the server and the web app goes through `sameRepositoryPlaceKey`.
- [ ] AC-07: `docs/user/shared-projects.md` describes each screen's behaviour and the folder-inside-a-repository case.

## Approach

Start with AC-05 in `packages/contracts/src/projectLink.ts` (`compareFingerprints`) and `apps/server/src/project/ProjectLink.ts`: carry the place inside the repository in the fingerprint and match root repository plus place. Then route each screen through the same server call the agent tool uses. Risk: older machines send fingerprints without a place; treat a missing place as the root.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A screen never links silently when the copy has threads; it opens the Link dialog (reversible).
### Open
- none

## Tasks

### T-01 Link a tracked folder inside a repository
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectFingerprint.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/addToMachine.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectLink.test.ts apps/server/src/mcp/toolkits/project/addToMachine.test.ts

### T-02 Add dialog and command palette find the copy first
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/AddProjectDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/

### T-03 Copy files and the machine picker link
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/useCopyLink.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/DraftMachinePicker.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/

### T-04 One comparison everywhere, and the docs
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/remoteWorkerMatching.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machinesSettings.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectLinkDialog.tsx, repositories/anton-abyzov/specwithcode/docs/user/shared-projects.md | Test: node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json
